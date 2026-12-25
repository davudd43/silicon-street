import { createClient, RealtimeChannel, SupabaseClient } from '@supabase/supabase-js';
import {
  AuctionLot,
  NetworkStatus,
  PlayerState,
  PublicListing,
  RemotePlayerState,
  ShopPlot,
  TradeMessage,
} from '../types/models';

const CONFIG_KEY = 'silicon_street_supabase_cfg_v1';

interface StoredConfig {
  url: string;
  anonKey: string;
}

export interface SupabaseCallbacks {
  onRemotePlayersChange: (players: RemotePlayerState[]) => void;
  onTradeMessage: (msg: TradeMessage) => void;
  onPlotClaimed: (plotId: number, ownerId: string, ownerName: string, branchName: string) => void;
  onAuctionBid: (lotId: string, bid: number, bidderId: string, bidderName: string) => void;
  onListingAdded: (listing: PublicListing) => void;
  onListingRemoved: (listingId: string) => void;
  onStatusChange: (status: NetworkStatus) => void;
}

function readEnvCredentials(): StoredConfig {
  const envUrl = (import.meta.env?.VITE_SUPABASE_URL as string | undefined) ?? '';
  const envKey = (import.meta.env?.VITE_SUPABASE_ANON_KEY as string | undefined) ?? '';
  if (envUrl.trim() && envKey.trim()) {
    return { url: envUrl.trim(), anonKey: envKey.trim() };
  }
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredConfig;
      if (parsed.url && parsed.anonKey) return parsed;
    }
  } catch {
    // ignore
  }
  return { url: '', anonKey: '' };
}

export class SupabaseService {
  private client: SupabaseClient | null = null;
  private channel: RealtimeChannel | null = null;
  private remoteMap = new Map<string, RemotePlayerState>();
  private lastBroadcastAt = 0;
  private callbacks: SupabaseCallbacks;
  private status: NetworkStatus = {
    mode: 'HYBRID_LOCAL',
    connected: false,
    label: 'Yerli Məhəllə (Supabase hazır)',
    url: '',
    onlinePlayers: 1,
    lastSyncAt: null,
  };

  constructor(callbacks: SupabaseCallbacks) {
    this.callbacks = callbacks;
  }

  public getStatus(): NetworkStatus {
    return { ...this.status };
  }

  public getSavedConfig(): StoredConfig {
    return readEnvCredentials();
  }

  public async connectFromSavedOrEnv(localPlayer: PlayerState): Promise<void> {
    const cfg = readEnvCredentials();
    if (!cfg.url || !cfg.anonKey || !cfg.url.startsWith('https://')) {
      this.status = {
        mode: 'HYBRID_LOCAL',
        connected: false,
        label: 'Yerli Məhəllə Rejimi',
        url: '',
        onlinePlayers: 1,
        lastSyncAt: null,
      };
      this.callbacks.onStatusChange(this.getStatus());
      return;
    }
    await this.connect(cfg.url, cfg.anonKey, localPlayer);
  }

  public async saveAndConnect(url: string, anonKey: string, localPlayer: PlayerState): Promise<void> {
    const cleanUrl = url.trim().replace(/\/+$/, '');
    const cleanKey = anonKey.trim();
    if (!cleanUrl || !cleanKey) {
      localStorage.removeItem(CONFIG_KEY);
      await this.disconnect();
      this.status = {
        mode: 'HYBRID_LOCAL',
        connected: false,
        label: 'Yerli Məhəllə Rejimi',
        url: '',
        onlinePlayers: 1,
        lastSyncAt: null,
      };
      this.callbacks.onStatusChange(this.getStatus());
      return;
    }
    localStorage.setItem(CONFIG_KEY, JSON.stringify({ url: cleanUrl, anonKey: cleanKey }));
    await this.connect(cleanUrl, cleanKey, localPlayer);
  }

  private async disconnect(): Promise<void> {
    if (this.channel && this.client) {
      try {
        await this.client.removeChannel(this.channel);
      } catch {
        // ignore
      }
    }
    this.channel = null;
    this.client = null;
    this.remoteMap.clear();
    this.callbacks.onRemotePlayersChange([]);
  }

  private async connect(url: string, anonKey: string, localPlayer: PlayerState): Promise<void> {
    await this.disconnect();
    try {
      this.client = createClient(url, anonKey, {
        realtime: { params: { eventsPerSecond: 10 } },
      });

      this.channel = this.client.channel('silicon-street-world', {
        config: { broadcast: { self: false }, presence: { key: localPlayer.id } },
      });

      this.channel
        .on('broadcast', { event: 'player_move' }, ({ payload }) => {
          const rp = payload as RemotePlayerState;
          if (!rp || rp.id === localPlayer.id) return;
          this.remoteMap.set(rp.id, { ...rp, lastSeen: Date.now() });
          this.emitPlayers();
        })
        .on('broadcast', { event: 'trade_msg' }, ({ payload }) => {
          const msg = payload as TradeMessage;
          if (msg) this.callbacks.onTradeMessage(msg);
        })
        .on('broadcast', { event: 'plot_claim' }, ({ payload }) => {
          const p = payload as { plotId: number; ownerId: string; ownerName: string; branchName: string };
          if (p) this.callbacks.onPlotClaimed(p.plotId, p.ownerId, p.ownerName, p.branchName);
        })
        .on('broadcast', { event: 'auction_bid' }, ({ payload }) => {
          const b = payload as { lotId: string; bid: number; bidderId: string; bidderName: string };
          if (b) this.callbacks.onAuctionBid(b.lotId, b.bid, b.bidderId, b.bidderName);
        })
        .on('broadcast', { event: 'listing_add' }, ({ payload }) => {
          const l = payload as PublicListing;
          if (l) this.callbacks.onListingAdded(l);
        })
        .on('broadcast', { event: 'listing_buy' }, ({ payload }) => {
          const p = payload as { listingId: string };
          if (p?.listingId) this.callbacks.onListingRemoved(p.listingId);
        })
        .on('presence', { event: 'sync' }, () => {
          this.emitPlayers();
        })
        .subscribe((state) => {
          if (state === 'SUBSCRIBED') {
            this.status = {
              mode: 'ONLINE_SUPABASE',
              connected: true,
              label: 'Online · Supabase Canlı',
              url,
              onlinePlayers: 1 + this.remoteMap.size,
              lastSyncAt: Date.now(),
            };
            void this.channel?.track({ id: localPlayer.id, name: localPlayer.name });
            void this.pullPersistedWorld(localPlayer.id);
          } else if (state === 'CHANNEL_ERROR' || state === 'TIMED_OUT') {
            this.status = {
              mode: 'HYBRID_LOCAL',
              connected: false,
              label: 'Yerli Məhəllə (Əlaqə kəsildi)',
              url,
              onlinePlayers: 1,
              lastSyncAt: null,
              error: 'Supabase kanalına qoşulmaq alınmadı. Açarları və schema.sql faylını yoxlayın.',
            };
          }
          this.callbacks.onStatusChange(this.getStatus());
        });
    } catch (err) {
      this.status = {
        mode: 'HYBRID_LOCAL',
        connected: false,
        label: 'Yerli Məhəllə Rejimi',
        url,
        onlinePlayers: 1,
        lastSyncAt: null,
        error: err instanceof Error ? err.message : 'Qoşulma xətası',
      };
      this.callbacks.onStatusChange(this.getStatus());
    }
  }

  private emitPlayers(): void {
    const cutoff = Date.now() - 12000;
    for (const [k, v] of this.remoteMap.entries()) {
      if (v.lastSeen < cutoff) this.remoteMap.delete(k);
    }
    this.status.onlinePlayers = 1 + this.remoteMap.size;
    this.callbacks.onRemotePlayersChange(Array.from(this.remoteMap.values()));
    this.callbacks.onStatusChange(this.getStatus());
  }

  private async pullPersistedWorld(localPlayerId: string): Promise<void> {
    if (!this.client) return;
    try {
      const { data: branches } = await this.client.from('branches').select('*');
      if (branches) {
        for (const b of branches as Array<{
          plot_id: number;
          owner_id: string;
          owner_name: string;
          branch_name: string;
        }>) {
          if (b.owner_id !== localPlayerId) {
            this.callbacks.onPlotClaimed(b.plot_id, b.owner_id, b.owner_name, b.branch_name);
          }
        }
      }

      const { data: listings } = await this.client
        .from('shop_listings')
        .select('*')
        .eq('sold', false)
        .limit(40);
      if (listings) {
        for (const row of listings as Array<{
          id: string;
          plot_id: number;
          owner_id: string;
          owner_name: string;
          item_json: PublicListing['item'];
          price: number;
          created_at: string;
        }>) {
          if (row.owner_id !== localPlayerId && row.item_json) {
            this.callbacks.onListingAdded({
              id: row.id,
              plotId: row.plot_id,
              ownerId: row.owner_id,
              ownerName: row.owner_name,
              item: row.item_json,
              price: row.price,
              createdAt: new Date(row.created_at).getTime() || Date.now(),
            });
          }
        }
      }

      const { data: messages } = await this.client
        .from('trade_messages')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(15);
      if (messages) {
        for (const m of (messages as Array<{
          id: string;
          sender_id: string;
          sender_name: string;
          text: string;
          kind: TradeMessage['kind'];
          created_at: string;
        }>).reverse()) {
          this.callbacks.onTradeMessage({
            id: m.id,
            senderId: m.sender_id,
            senderName: m.sender_name,
            text: m.text,
            kind: m.kind,
            timestamp: new Date(m.created_at).getTime() || Date.now(),
          });
        }
      }
      this.status.lastSyncAt = Date.now();
      this.callbacks.onStatusChange(this.getStatus());
    } catch {
      // Schema might not be run yet; realtime broadcast still works
    }
  }

  public broadcastPlayer(player: PlayerState, branchCount: number): void {
    if (!this.channel || !this.status.connected) return;
    const now = Date.now();
    if (now - this.lastBroadcastAt < 110) return;
    this.lastBroadcastAt = now;

    const payload: RemotePlayerState = {
      id: player.id,
      name: player.name,
      x: Math.round(player.x),
      y: Math.round(player.y),
      dir: player.dir,
      walkFrame: Number(player.walkFrame.toFixed(2)),
      currentPlotId: player.activePlotId,
      branchCount,
      reputation: player.reputation,
      accentColor: '#2ea043',
      lastSeen: now,
    };
    void this.channel.send({ type: 'broadcast', event: 'player_move', payload });
  }

  public async publishPlotClaim(plot: ShopPlot, player: PlayerState): Promise<void> {
    if (!this.channel || !this.status.connected) return;
    void this.channel.send({
      type: 'broadcast',
      event: 'plot_claim',
      payload: {
        plotId: plot.plotId,
        ownerId: player.id,
        ownerName: player.name,
        branchName: plot.branchName,
      },
    });
    if (this.client) {
      await this.client
        .rpc('claim_plot', {
          p_plot_id: plot.plotId,
          p_owner_id: player.id,
          p_owner_name: player.name,
          p_branch_name: plot.branchName,
          p_rent_per_day: plot.rentPerDay,
        })
        .then(() => undefined, () => undefined);
    }
  }

  public async publishListing(listing: PublicListing): Promise<void> {
    if (!this.channel || !this.status.connected) return;
    void this.channel.send({ type: 'broadcast', event: 'listing_add', payload: listing });
    if (this.client) {
      await this.client
        .from('shop_listings')
        .upsert({
          id: listing.id,
          plot_id: listing.plotId,
          owner_id: listing.ownerId,
          owner_name: listing.ownerName,
          item_json: listing.item,
          price: listing.price,
          sold: false,
        })
        .then(() => undefined, () => undefined);
    }
  }

  public async markListingSold(listingId: string, buyerId: string): Promise<void> {
    if (!this.channel || !this.status.connected) return;
    void this.channel.send({
      type: 'broadcast',
      event: 'listing_buy',
      payload: { listingId, buyerId },
    });
    if (this.client) {
      await this.client
        .rpc('purchase_listing', { p_listing_id: listingId, p_buyer_id: buyerId })
        .then(() => undefined, () => undefined);
    }
  }

  public async publishAuctionBid(lot: AuctionLot, bid: number, player: PlayerState): Promise<void> {
    if (!this.channel || !this.status.connected) return;
    void this.channel.send({
      type: 'broadcast',
      event: 'auction_bid',
      payload: { lotId: lot.id, bid, bidderId: player.id, bidderName: player.name },
    });
    if (this.client) {
      await this.client
        .rpc('place_auction_bid', {
          p_lot_id: lot.id,
          p_bid: bid,
          p_bidder_id: player.id,
          p_bidder_name: player.name,
        })
        .then(() => undefined, () => undefined);
    }
  }

  public async publishTradeMessage(msg: TradeMessage): Promise<void> {
    if (!this.channel || !this.status.connected) return;
    void this.channel.send({ type: 'broadcast', event: 'trade_msg', payload: msg });
    if (this.client) {
      await this.client
        .from('trade_messages')
        .insert({
          id: msg.id,
          sender_id: msg.senderId,
          sender_name: msg.senderName,
          text: msg.text,
          kind: msg.kind,
        })
        .then(() => undefined, () => undefined);
    }
  }
}
