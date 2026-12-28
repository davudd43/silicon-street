import {
  CosmeticBadge,
  CosmeticRarity,
  PLAYER_SKINS,
  SHOP_THEMES,
} from '../data/cosmeticsCatalog';
import { FounderAccountRow } from '../net/SupabaseService';
import { censorProfanity } from '../systems/ProfanityFilter';
import { PlayerState } from '../types/models';
import {
  LIGHTBULB_SVG,
  SNOWFLAKE_SVG,
  VIZIER_CROWN_SVG,
  renderSkinMiniPreviewHtml,
  renderThemeMiniPreviewHtml,
} from './AvatarPreview';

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
  if (badge === 'VIZIER') return VIZIER_CROWN_SVG;
  if (badge === 'OG') {
    return `<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><polygon points="8,1 15,8 8,15 1,8" fill="#4fd1c5" stroke="#ffd04d" stroke-width="1.2"/></svg>`;
  }
  if (badge === 'WINTER') {
    return SNOWFLAKE_SVG;
  }
  if (badge === 'IDEA') {
    return LIGHTBULB_SVG;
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
    onSetIdeaSkin: (username: string, grant: boolean) => void;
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
          ? `<button class="tab-btn ${safeTab === 'FOUNDER_ADMIN' ? 'active' : ''}" data-store-tab="FOUNDER_ADMIN" style="color:#ffbe2e;">Founder Panel</button>`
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
        <div class="box" style="display:flex;flex-direction:column;gap:8px;background:${t.badgeKind === 'GITHUB' ? 'linear-gradient(135deg, #0d1117, #1c2128)' : t.badgeKind === 'WINTER' ? 'linear-gradient(135deg, #132436, #1b3650)' : t.badgeKind === 'IDEA' ? 'linear-gradient(135deg, #161f2e, #242116)' : rm.bg};border-color:${equipped ? 'var(--accent-green)' : t.badgeKind === 'GITHUB' ? '#f0f6fc' : t.badgeKind === 'WINTER' ? '#7dd3fc' : t.badgeKind === 'IDEA' ? '#fbbf24' : rm.border};">
          ${renderThemeMiniPreviewHtml(t, badge)}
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
        <div class="box" style="display:flex;flex-direction:column;gap:8px;background:${s.badgeKind === 'GITHUB' ? 'linear-gradient(135deg, #0d1117, #1c2128)' : s.badgeKind === 'VIZIER' ? 'linear-gradient(135deg, #1b2028, #28303d)' : s.badgeKind === 'WINTER' ? 'linear-gradient(135deg, #132436, #1b3650)' : s.badgeKind === 'IDEA' ? 'linear-gradient(135deg, #161f2e, #242116)' : rm.bg};border-color:${equipped ? 'var(--accent-green)' : s.badgeKind === 'GITHUB' ? '#f0f6fc' : s.badgeKind === 'VIZIER' ? '#cbd5e1' : s.badgeKind === 'WINTER' ? '#7dd3fc' : s.badgeKind === 'IDEA' ? '#fbbf24' : rm.border};">
          <div style="display:flex;align-items:center;gap:10px;padding:6px;background:var(--bg-panel);border:1px solid ${s.badgeKind === 'GITHUB' ? '#f0f6fc' : s.badgeKind === 'VIZIER' ? '#cbd5e1' : s.badgeKind === 'WINTER' ? '#7dd3fc' : s.badgeKind === 'IDEA' ? '#fbbf24' : rm.border};">
            ${renderSkinMiniPreviewHtml(s)}
            <div style="display:flex;flex-direction:column;gap:2px;flex:1;min-width:0;">
              <strong style="font-size:13px;">${s.name}</strong>
              <span style="font-size:11px;color:#9aa7b6;">${s.note}</span>
            </div>
            ${badge ? `<div style="flex-shrink:0;display:flex;align-items:center;">${badge}</div>` : ''}
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;">
            <span class="mono" style="font-size:10px;color:${s.badgeKind === 'GITHUB' ? '#f0f6fc' : s.badgeKind === 'VIZIER' ? '#cbd5e1' : rm.color};text-transform:uppercase;">${rm.label}</span>
            <span class="mono" style="color:${s.price === 0 ? 'var(--accent-green)' : rm.color};">${priceLabel}</span>
          </div>
          ${actionBtn}
        </div>
      `;
    }).join('');
    body = `<div class="grid-3">${cards}</div>`;
  } else {
    // Founder Admin Panel (GitHub & İşıq skinləri)
    const rows = actions.founderAccounts
      .map((acc) => {
        const hasGh = acc.grantedSkins.includes('github_contrib') || acc.grantedShopThemes.includes('github_hq');
        const hasIdea = acc.grantedSkins.includes('idea_innovator') || acc.grantedShopThemes.includes('idea_studio_hq');
        const safeName = escapeHtml(acc.username);
        const safeDisplayName = escapeHtml(censorProfanity(acc.username));
        return `
          <tr>
            <td><strong>${safeDisplayName}</strong></td>
            <td>
              ${
                hasGh
                  ? `<button data-gh-revoke="${safeName}" style="padding:3px 8px;font-size:11px;border-color:var(--accent-danger);color:#ff9b98;">GH Geri Al</button>`
                  : `<button class="btn-primary" data-gh-grant="${safeName}" style="padding:3px 8px;font-size:11px;">GH Ver</button>`
              }
            </td>
            <td>
              ${
                hasIdea
                  ? `<button data-idea-revoke="${safeName}" style="padding:3px 8px;font-size:11px;border-color:var(--accent-danger);color:#ff9b98;">İşıq Geri Al</button>`
                  : `<button class="btn-success" data-idea-grant="${safeName}" style="padding:3px 8px;font-size:11px;">İşıq Ver</button>`
              }
            </td>
          </tr>
        `;
      })
      .join('');

    body = `
      <div class="grid-2">
        <div class="box" style="display:flex;align-items:center;gap:10px;background:#0d1117;border-color:#f0f6fc;">
          <div style="width:34px;height:34px;display:flex;align-items:center;justify-content:center;border:1px solid #f0f6fc;background:#161b22;flex-shrink:0;">
            ${GITHUB_LOGO_SVG}
          </div>
          <div style="display:flex;flex-direction:column;gap:2px;">
            <strong style="font-size:12.5px;color:#ffffff;">GitHub Töhfəçisi</strong>
            <span style="font-size:10.5px;color:#9aa7b6;">Kod qatqısı mükafatı</span>
          </div>
        </div>
        <div class="box" style="display:flex;align-items:center;gap:10px;background:#161f2e;border-color:#fbbf24;">
          <div style="width:34px;height:34px;display:flex;align-items:center;justify-content:center;border:1px solid #fbbf24;background:#0f172a;flex-shrink:0;">
            ${LIGHTBULB_SVG}
          </div>
          <div style="display:flex;flex-direction:column;gap:2px;">
            <strong style="font-size:12.5px;color:#fef08a;">İdeya İşığı</strong>
            <span style="font-size:10.5px;color:#cbd5e1;">Bəyənilən fikir mükafatı</span>
          </div>
        </div>
      </div>

      <div class="box" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
        <input id="founder-gh-input" type="text" maxlength="18" placeholder="İstifadəçi adı..." style="flex:1;min-width:140px;padding:7px 9px;" />
        <button class="btn-primary" id="btn-founder-gh-grant" style="padding:7px 10px;">GitHub Ver</button>
        <button class="btn-success" id="btn-founder-idea-grant" style="padding:7px 10px;">İşıq Ver</button>
        <button id="btn-founder-gh-refresh" style="padding:7px 10px;">${actions.founderLoading ? '...' : 'Yenilə'}</button>
      </div>

      <div class="box" style="overflow-x:auto;">
        <div class="box-title">Qeydiyyatlı Oyunçular (${actions.founderAccounts.length})</div>
        <table class="data-table">
          <thead><tr><th>İstifadəçi</th><th>GitHub Skini</th><th>İşıq Skini</th></tr></thead>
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
    container.querySelector('#btn-founder-idea-grant')?.addEventListener('click', () => {
      const name = inputEl?.value.trim() ?? '';
      if (name) actions.onSetIdeaSkin(name, true);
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
    container.querySelectorAll<HTMLButtonElement>('[data-idea-grant]').forEach((b) => {
      b.addEventListener('click', () => actions.onSetIdeaSkin(b.dataset.ideaGrant ?? '', true));
    });
    container.querySelectorAll<HTMLButtonElement>('[data-idea-revoke]').forEach((b) => {
      b.addEventListener('click', () => actions.onSetIdeaSkin(b.dataset.ideaRevoke ?? '', false));
    });
  }
}
