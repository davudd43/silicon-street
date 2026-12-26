import { CosmeticRarity, PLAYER_SKINS, SHOP_THEMES } from '../data/cosmeticsCatalog';
import { PlayerState } from '../types/models';

export type StoreTab = 'SHOP_THEME' | 'PLAYER_SKIN';

const RARITY_META: Record<CosmeticRarity, { label: string; color: string; border: string; bg: string }> = {
  ADI: { label: 'Adi', color: '#9aa7b6', border: 'var(--border-subtle)', bg: 'transparent' },
  NADIR: { label: 'Nadir', color: '#38bdf8', border: '#1d6f94', bg: 'linear-gradient(135deg, rgba(18,184,196,0.12), rgba(15,23,42,0.2))' },
  EFSANEVI: { label: 'Əfsanəvi', color: '#f59e0b', border: '#b45309', bg: 'linear-gradient(135deg, rgba(229,145,62,0.16), rgba(59,19,27,0.25))' },
  MIFIK: { label: 'Mifik', color: '#ffd04d', border: '#d4a31e', bg: 'linear-gradient(135deg, rgba(255,208,77,0.18), rgba(125,226,255,0.12))' },
};

function formatPrice(val: number): string {
  return val.toLocaleString('en-US');
}

export function renderStyleStoreModal(
  container: HTMLElement,
  activeTab: StoreTab,
  player: PlayerState,
  actions: {
    onTab: (tab: StoreTab) => void;
    onBuyTheme: (themeId: string) => void;
    onEquipTheme: (themeId: string) => void;
    onBuySkin: (skinId: string) => void;
    onEquipSkin: (skinId: string) => void;
  }
): void {
  const cosmetics = player.cosmetics ?? {
    ownedShopThemes: ['classic'],
    equippedShopTheme: 'classic',
    ownedSkins: ['classic'],
    equippedSkin: 'classic',
  };

  const tabHeader = `
    <div class="tabs">
      <button class="tab-btn ${activeTab === 'SHOP_THEME' ? 'active' : ''}" data-store-tab="SHOP_THEME">Dükan dizaynı (${SHOP_THEMES.length})</button>
      <button class="tab-btn ${activeTab === 'PLAYER_SKIN' ? 'active' : ''}" data-store-tab="PLAYER_SKIN">Xarakter dizaynı (${PLAYER_SKINS.length})</button>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;background:var(--bg-panel);border:1px solid var(--border-subtle);margin-bottom:10px;font-size:12px;">
      <span style="color:var(--text-secondary);">Xəritədən kənar dizayn mağazası</span>
      <strong class="mono" style="color:var(--accent-copper);">Kassa: ${player.cash} ₼</strong>
    </div>
  `;

  let body = '';
  if (activeTab === 'SHOP_THEME') {
    const cards = SHOP_THEMES.map((t) => {
      const owned = cosmetics.ownedShopThemes.includes(t.id) || t.price === 0;
      const equipped = cosmetics.equippedShopTheme === t.id;
      const canAfford = player.cash >= t.price;
      const rm = RARITY_META[t.rarity];
      const actionBtn = equipped
        ? `<button disabled style="width:100%;">Aktivdir</button>`
        : owned
          ? `<button class="btn-success" data-equip-theme="${t.id}" style="width:100%;">Tətbiq et</button>`
          : `<button class="btn-primary" data-buy-theme="${t.id}" ${canAfford ? '' : 'disabled'} style="width:100%;">Al · ${formatPrice(t.price)} ₼</button>`;
      return `
        <div class="box" style="display:flex;flex-direction:column;gap:8px;background:${rm.bg};border-color:${equipped ? 'var(--accent-green)' : rm.border};">
          <div style="display:flex;height:30px;border:1px solid ${rm.border};">
            <div style="flex:1;background:${t.wallColor};" title="Divar"></div>
            <div style="flex:1;background:${t.awningColor};" title="Tent"></div>
            <div style="flex:1;background:${t.floorTone};" title="Döşəmə"></div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:baseline;gap:6px;">
            <strong style="font-size:13px;">${t.name}</strong>
            <span class="mono" style="font-size:10px;color:${rm.color};text-transform:uppercase;">${rm.label}</span>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;">
            <span style="color:#9aa7b6;">${t.note}</span>
            <span class="mono" style="color:${t.price === 0 ? 'var(--accent-green)' : rm.color};">${t.price === 0 ? 'Pulsuz' : `${formatPrice(t.price)} ₼`}</span>
          </div>
          ${actionBtn}
        </div>
      `;
    }).join('');
    body = `<div class="grid-3">${cards}</div>`;
  } else {
    const cards = PLAYER_SKINS.map((s) => {
      const owned = cosmetics.ownedSkins.includes(s.id) || s.price === 0;
      const equipped = cosmetics.equippedSkin === s.id;
      const canAfford = player.cash >= s.price;
      const rm = RARITY_META[s.rarity];
      const actionBtn = equipped
        ? `<button disabled style="width:100%;">Aktivdir</button>`
        : owned
          ? `<button class="btn-success" data-equip-skin="${s.id}" style="width:100%;">Geyin</button>`
          : `<button class="btn-primary" data-buy-skin="${s.id}" ${canAfford ? '' : 'disabled'} style="width:100%;">Al · ${formatPrice(s.price)} ₼</button>`;
      return `
        <div class="box" style="display:flex;flex-direction:column;gap:8px;background:${rm.bg};border-color:${equipped ? 'var(--accent-green)' : rm.border};">
          <div style="display:flex;align-items:center;gap:10px;padding:6px;background:var(--bg-panel);border:1px solid ${rm.border};">
            <div style="display:flex;flex-direction:column;align-items:center;width:24px;">
              <div style="width:12px;height:4px;background:${s.palette.hair};"></div>
              <div style="width:12px;height:7px;background:${s.palette.skin};"></div>
              <div style="width:16px;height:10px;background:${s.palette.jacket};border-left:2px solid ${s.palette.jacket};border-right:2px solid ${s.palette.jacket};position:relative;">
                <div style="width:6px;height:10px;background:${s.palette.shirt};margin:0 auto;"></div>
              </div>
              <div style="width:14px;height:8px;background:${s.palette.pants};"></div>
              <div style="width:14px;height:3px;background:${s.palette.shoes};"></div>
            </div>
            <div style="display:flex;flex-direction:column;gap:2px;">
              <strong style="font-size:13px;">${s.name}</strong>
              <span style="font-size:11px;color:#9aa7b6;">${s.note}</span>
            </div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;">
            <span class="mono" style="font-size:10px;color:${rm.color};text-transform:uppercase;">${rm.label}</span>
            <span class="mono" style="color:${s.price === 0 ? 'var(--accent-green)' : rm.color};">${s.price === 0 ? 'Pulsuz' : `${formatPrice(s.price)} ₼`}</span>
          </div>
          ${actionBtn}
        </div>
      `;
    }).join('');
    body = `<div class="grid-3">${cards}</div>`;
  }

  container.innerHTML = tabHeader + body;

  container.querySelectorAll<HTMLButtonElement>('[data-store-tab]').forEach((b) => {
    b.addEventListener('click', () => actions.onTab(b.dataset.storeTab as StoreTab));
  });
  container.querySelectorAll<HTMLButtonElement>('[data-buy-theme]').forEach((b) => {
    b.addEventListener('click', () => actions.onBuyTheme(b.dataset.buyTheme ?? ''));
  });
  container.querySelectorAll<HTMLButtonElement>('[data-equip-theme]').forEach((b) => {
    b.addEventListener('click', () => actions.onEquipTheme(b.dataset.equipTheme ?? ''));
  });
  container.querySelectorAll<HTMLButtonElement>('[data-buy-skin]').forEach((b) => {
    b.addEventListener('click', () => actions.onBuySkin(b.dataset.buySkin ?? ''));
  });
  container.querySelectorAll<HTMLButtonElement>('[data-equip-skin]').forEach((b) => {
    b.addEventListener('click', () => actions.onEquipSkin(b.dataset.equipSkin ?? ''));
  });
}
