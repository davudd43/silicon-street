import {
  CosmeticBadge,
  CosmeticRarity,
  PLAYER_SKINS,
  SHOP_THEMES,
} from '../data/cosmeticsCatalog';
import { FounderAccountRow } from '../net/SupabaseService';
import { PlayerState } from '../types/models';

export type StoreTab = 'SHOP_THEME' | 'PLAYER_SKIN' | 'FOUNDER_ADMIN';

const RARITY_META: Record<CosmeticRarity, { label: string; color: string; border: string; bg: string }> = {
  ADI: { label: 'Adi', color: '#9aa7b6', border: 'var(--border-subtle)', bg: 'transparent' },
  NADIR: { label: 'Nadir', color: '#38bdf8', border: '#1d6f94', bg: 'linear-gradient(135deg, rgba(18,184,196,0.12), rgba(15,23,42,0.2))' },
  EFSANEVI: { label: 'Əfsanəvi', color: '#f59e0b', border: '#b45309', bg: 'linear-gradient(135deg, rgba(229,145,62,0.16), rgba(59,19,27,0.25))' },
  MIFIK: { label: 'Mifik', color: '#ffd04d', border: '#d4a31e', bg: 'linear-gradient(135deg, rgba(255,208,77,0.18), rgba(125,226,255,0.12))' },
  IMPERATOR: { label: 'İmperator', color: '#f5c542', border: '#d4a31e', bg: 'linear-gradient(135deg, rgba(245,197,66,0.22), rgba(20,25,35,0.45))' },
  OZEL: { label: 'Özəl', color: '#ffbe2e', border: '#c7921e', bg: 'linear-gradient(135deg, rgba(255,190,46,0.2), rgba(15,23,42,0.35))' },
};

const GITHUB_LOGO_SVG = `<svg width="20" height="20" viewBox="0 0 16 16" fill="#ffffff" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8a8 8 0 0 0 5.47 7.59c.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.65 7.65 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>`;

const CROWN_SVG = `<svg width="16" height="16" viewBox="0 0 16 16" fill="#ffbe2e" stroke="#92610c" stroke-width="0.9" aria-hidden="true"><path d="M2 13V5l3.5 3L8 3l2.5 5L14 5v8H2z"/></svg>`;

function badgeIconHtml(badge?: CosmeticBadge): string {
  if (badge === 'GITHUB') return GITHUB_LOGO_SVG;
  if (badge === 'FOUNDER') return CROWN_SVG;
  if (badge === 'OG') {
    return `<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><polygon points="8,1 15,8 8,15 1,8" fill="#4fd1c5" stroke="#ffd04d" stroke-width="1.2"/></svg>`;
  }
  return '';
}

function formatPrice(val: number): string {
  return val.toLocaleString('en-US');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderStyleStoreModal(
  container: HTMLElement,
  activeTab: StoreTab,
  player: PlayerState,
  actions: {
    isFounder: boolean;
    founderAccounts: FounderAccountRow[];
    founderLoading: boolean;
    onTab: (tab: StoreTab) => void;
    onBuyTheme: (themeId: string) => void;
    onEquipTheme: (themeId: string) => void;
    onBuySkin: (skinId: string) => void;
    onEquipSkin: (skinId: string) => void;
    onRefreshFounderAccounts: () => void;
    onSetGithubSkin: (username: string, grant: boolean) => void;
  }
): void {
  const cosmetics = player.cosmetics ?? {
    ownedShopThemes: ['classic'],
    equippedShopTheme: 'classic',
    ownedSkins: ['classic'],
    equippedSkin: 'classic',
  };

  const visibleThemes = SHOP_THEMES.filter(
    (t) => !t.exclusive || cosmetics.ownedShopThemes.includes(t.id)
  );
  const visibleSkins = PLAYER_SKINS.filter(
    (s) => !s.exclusive || cosmetics.ownedSkins.includes(s.id)
  );

  const safeTab: StoreTab =
    activeTab === 'FOUNDER_ADMIN' && !actions.isFounder ? 'SHOP_THEME' : activeTab;

  const tabHeader = `
    <div class="tabs">
      <button class="tab-btn ${safeTab === 'SHOP_THEME' ? 'active' : ''}" data-store-tab="SHOP_THEME">Dükan dizaynı (${visibleThemes.length})</button>
      <button class="tab-btn ${safeTab === 'PLAYER_SKIN' ? 'active' : ''}" data-store-tab="PLAYER_SKIN">Xarakter dizaynı (${visibleSkins.length})</button>
      ${
        actions.isFounder
          ? `<button class="tab-btn ${safeTab === 'FOUNDER_ADMIN' ? 'active' : ''}" data-store-tab="FOUNDER_ADMIN" style="color:#ffbe2e;">Founder · GitHub</button>`
          : ''
      }
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;background:var(--bg-panel);border:1px solid var(--border-subtle);margin-bottom:10px;font-size:12px;">
      <span style="color:var(--text-secondary);">Xəritədən kənar dizayn mağazası</span>
      <strong class="mono" style="color:var(--accent-copper);">Kassa: ${formatPrice(player.cash)} ₼</strong>
    </div>
  `;

  let body = '';
  if (safeTab === 'SHOP_THEME') {
    const cards = visibleThemes.map((t) => {
      const owned = cosmetics.ownedShopThemes.includes(t.id) || (t.price === 0 && !t.exclusive);
      const equipped = cosmetics.equippedShopTheme === t.id;
      const canAfford = player.cash >= t.price;
      const rm = RARITY_META[t.rarity];
      const badge = badgeIconHtml(t.badgeKind);
      const priceLabel = t.exclusive ? 'Eksklüziv' : t.price === 0 ? 'Pulsuz' : `${formatPrice(t.price)} ₼`;
      const actionBtn = equipped
        ? `<button disabled style="width:100%;">Aktivdir</button>`
        : owned
          ? `<button class="btn-success" data-equip-theme="${t.id}" style="width:100%;">Tətbiq et</button>`
          : `<button class="btn-primary" data-buy-theme="${t.id}" ${canAfford ? '' : 'disabled'} style="width:100%;">Al · ${formatPrice(t.price)} ₼</button>`;
      return `
        <div class="box" style="display:flex;flex-direction:column;gap:8px;background:${t.badgeKind === 'GITHUB' ? 'linear-gradient(135deg, #0d1117, #1c2128)' : rm.bg};border-color:${equipped ? 'var(--accent-green)' : t.badgeKind === 'GITHUB' ? '#f0f6fc' : rm.border};">
          <div style="display:flex;height:30px;border:1px solid ${t.badgeKind === 'GITHUB' ? '#f0f6fc' : rm.border};position:relative;">
            <div style="flex:1;background:${t.wallColor};" title="Divar"></div>
            <div style="flex:1;background:${t.awningColor};" title="Tent"></div>
            <div style="flex:1;background:${t.floorTone};" title="Döşəmə"></div>
            ${badge ? `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(13,17,23,0.45);">${badge}</div>` : ''}
          </div>
          <div style="display:flex;justify-content:space-between;align-items:baseline;gap:6px;">
            <strong style="font-size:13px;">${t.name}</strong>
            <span class="mono" style="font-size:10px;color:${t.badgeKind === 'GITHUB' ? '#f0f6fc' : rm.color};text-transform:uppercase;">${rm.label}</span>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;">
            <span style="color:#9aa7b6;">${t.note}</span>
            <span class="mono" style="color:${t.price === 0 ? 'var(--accent-green)' : rm.color};">${priceLabel}</span>
          </div>
          ${actionBtn}
        </div>
      `;
    }).join('');
    body = `<div class="grid-3">${cards}</div>`;
  } else if (safeTab === 'PLAYER_SKIN') {
    const cards = visibleSkins.map((s) => {
      const owned = cosmetics.ownedSkins.includes(s.id) || (s.price === 0 && !s.exclusive);
      const equipped = cosmetics.equippedSkin === s.id;
      const canAfford = player.cash >= s.price;
      const rm = RARITY_META[s.rarity];
      const badge = badgeIconHtml(s.badgeKind);
      const priceLabel = s.exclusive ? 'Eksklüziv' : s.price === 0 ? 'Pulsuz' : `${formatPrice(s.price)} ₼`;
      const actionBtn = equipped
        ? `<button disabled style="width:100%;">Aktivdir</button>`
        : owned
          ? `<button class="btn-success" data-equip-skin="${s.id}" style="width:100%;">Geyin</button>`
          : `<button class="btn-primary" data-buy-skin="${s.id}" ${canAfford ? '' : 'disabled'} style="width:100%;">Al · ${formatPrice(s.price)} ₼</button>`;
      return `
        <div class="box" style="display:flex;flex-direction:column;gap:8px;background:${s.badgeKind === 'GITHUB' ? 'linear-gradient(135deg, #0d1117, #1c2128)' : rm.bg};border-color:${equipped ? 'var(--accent-green)' : s.badgeKind === 'GITHUB' ? '#f0f6fc' : rm.border};">
          <div style="display:flex;align-items:center;gap:10px;padding:6px;background:var(--bg-panel);border:1px solid ${s.badgeKind === 'GITHUB' ? '#f0f6fc' : rm.border};">
            <div style="display:flex;flex-direction:column;align-items:center;width:24px;flex-shrink:0;">
              ${s.badgeKind === 'FOUNDER' ? `<div style="width:10px;height:4px;background:#ffbe2e;margin-bottom:1px;"></div>` : ''}
              <div style="width:12px;height:4px;background:${s.palette.hair};"></div>
              <div style="width:12px;height:7px;background:${s.palette.skin};"></div>
              <div style="width:16px;height:10px;background:${s.palette.jacket};border-left:2px solid ${s.palette.jacket};border-right:2px solid ${s.palette.jacket};position:relative;">
                <div style="width:6px;height:10px;background:${s.palette.shirt};margin:0 auto;"></div>
              </div>
              <div style="width:14px;height:8px;background:${s.palette.pants};"></div>
              <div style="width:14px;height:3px;background:${s.palette.shoes};"></div>
            </div>
            <div style="display:flex;flex-direction:column;gap:2px;flex:1;min-width:0;">
              <strong style="font-size:13px;">${s.name}</strong>
              <span style="font-size:11px;color:#9aa7b6;">${s.note}</span>
            </div>
            ${badge ? `<div style="flex-shrink:0;display:flex;align-items:center;">${badge}</div>` : ''}
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;">
            <span class="mono" style="font-size:10px;color:${s.badgeKind === 'GITHUB' ? '#f0f6fc' : rm.color};text-transform:uppercase;">${rm.label}</span>
            <span class="mono" style="color:${s.price === 0 ? 'var(--accent-green)' : rm.color};">${priceLabel}</span>
          </div>
          ${actionBtn}
        </div>
      `;
    }).join('');
    body = `<div class="grid-3">${cards}</div>`;
  } else {
    // Founder · GitHub Admin Panel
    const rows = actions.founderAccounts
      .map((acc) => {
        const hasGh = acc.grantedSkins.includes('github_contrib') || acc.grantedShopThemes.includes('github_hq');
        const safeName = escapeHtml(acc.username);
        return `
          <tr>
            <td><strong>${safeName}</strong></td>
            <td>${hasGh ? '<span class="tag ok">Var</span>' : '<span class="tag">Yox</span>'}</td>
            <td style="text-align:right;">
              ${
                hasGh
                  ? `<button data-gh-revoke="${safeName}" style="padding:3px 9px;font-size:11px;border-color:var(--accent-danger);color:#ff9b98;">Geri Al</button>`
                  : `<button class="btn-primary" data-gh-grant="${safeName}" style="padding:3px 9px;font-size:11px;">Ver</button>`
              }
            </td>
          </tr>
        `;
      })
      .join('');

    body = `
      <div class="box" style="display:flex;align-items:center;gap:12px;background:#0d1117;border-color:#f0f6fc;">
        <div style="width:36px;height:36px;display:flex;align-items:center;justify-content:center;border:1px solid #f0f6fc;background:#161b22;flex-shrink:0;">
          ${GITHUB_LOGO_SVG}
        </div>
        <div style="display:flex;flex-direction:column;gap:2px;">
          <strong style="font-size:13px;color:#ffffff;">GitHub Töhfəçisi Skini (Ağ / Qara)</strong>
          <span style="font-size:11px;color:#9aa7b6;">Layihəyə GitHub-da qatqı edən oyunçulara həm geyim, həm də dükan mövzusu verir.</span>
        </div>
      </div>

      <div class="box" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
        <input id="founder-gh-input" type="text" maxlength="18" placeholder="İstifadəçi adı..." style="flex:1;min-width:160px;padding:7px 9px;" />
        <button class="btn-primary" id="btn-founder-gh-grant" style="padding:7px 12px;">GitHub Skini Ver</button>
        <button id="btn-founder-gh-refresh" style="padding:7px 12px;">${actions.founderLoading ? 'Yüklənir...' : 'Yenilə'}</button>
      </div>

      <div class="box">
        <div class="box-title">Qeydiyyatlı Oyunçular (${actions.founderAccounts.length})</div>
        <table class="data-table">
          <thead><tr><th>İstifadəçi</th><th>GitHub Skini</th><th style="text-align:right;">Əməliyyat</th></tr></thead>
          <tbody>${rows || `<tr><td colspan="3">${actions.founderLoading ? 'Yüklənir...' : 'Siyahı boşdur.'}</td></tr>`}</tbody>
        </table>
      </div>
    `;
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

  if (actions.isFounder && safeTab === 'FOUNDER_ADMIN') {
    const inputEl = container.querySelector<HTMLInputElement>('#founder-gh-input');
    container.querySelector('#btn-founder-gh-grant')?.addEventListener('click', () => {
      const name = inputEl?.value.trim() ?? '';
      if (name) actions.onSetGithubSkin(name, true);
    });
    container.querySelector('#btn-founder-gh-refresh')?.addEventListener('click', () => {
      actions.onRefreshFounderAccounts();
    });
    container.querySelectorAll<HTMLButtonElement>('[data-gh-grant]').forEach((b) => {
      b.addEventListener('click', () => actions.onSetGithubSkin(b.dataset.ghGrant ?? '', true));
    });
    container.querySelectorAll<HTMLButtonElement>('[data-gh-revoke]').forEach((b) => {
      b.addEventListener('click', () => actions.onSetGithubSkin(b.dataset.ghRevoke ?? '', false));
    });
  }
}
