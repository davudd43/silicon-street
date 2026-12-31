import {
  CosmeticBadge,
  CosmeticRarity,
  PLAYER_SKINS,
  PlayerSkinItem,
  SHOP_THEMES,
  ShopThemeItem,
  getPairedSkin,
  getPairedTheme,
} from '../data/cosmeticsCatalog';
import { FounderAccountRow } from '../net/SupabaseService';
import { censorProfanity } from '../systems/ProfanityFilter';
import { PlayerState } from '../types/models';
import {
  LIGHTBULB_SVG,
  SNOWFLAKE_SVG,
  VIZIER_CROWN_SVG,
  getSkinAccentColor,
  getThemeAccentColor,
  renderBranchBuildingPreviewSvg,
  renderSkinMiniPreviewHtml,
  renderThemeMiniPreviewHtml,
} from './AvatarPreview';

export type StoreTab = 'SHOP_THEME' | 'PLAYER_SKIN' | 'FOUNDER_ADMIN';

const RARITY_ORDER: CosmeticRarity[] = ['ADI', 'NADIR', 'EFSANEVI', 'MIFIK', 'IMPERATOR', 'OZEL'];

const RARITY_META: Record<CosmeticRarity, { label: string; color: string; border: string; bg: string }> = {
  ADI: { label: 'Adi', color: '#cbd5e1', border: 'rgba(148,163,184,0.34)', bg: 'rgba(20,28,42,0.82)' },
  NADIR: { label: 'Nadir', color: '#38bdf8', border: 'rgba(56,189,248,0.48)', bg: 'linear-gradient(145deg, rgba(14,116,144,0.22), rgba(15,23,42,0.86))' },
  EFSANEVI: { label: 'Əfsanəvi', color: '#f59e0b', border: 'rgba(245,158,11,0.52)', bg: 'linear-gradient(145deg, rgba(146,64,14,0.24), rgba(28,16,24,0.88))' },
  MIFIK: { label: 'Mifik', color: '#ffd04d', border: 'rgba(255,208,77,0.58)', bg: 'linear-gradient(145deg, rgba(161,98,7,0.28), rgba(14,32,54,0.88))' },
  IMPERATOR: { label: 'İmperator', color: '#facc15', border: 'rgba(250,204,21,0.65)', bg: 'linear-gradient(145deg, rgba(180,120,16,0.3), rgba(18,22,32,0.92))' },
  OZEL: { label: 'Özəl', color: '#ffbe2e', border: 'rgba(255,190,46,0.65)', bg: 'linear-gradient(145deg, rgba(120,53,15,0.28), rgba(15,23,42,0.92))' },
};

const GITHUB_LOGO_SVG = `<svg width="16" height="16" viewBox="0 0 16 16" fill="#ffffff" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8a8 8 0 0 0 5.47 7.59c.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.65 7.65 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>`;

const CROWN_SVG = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M1.5 13V4.5l3 2.8L6.2 3.8 7.4 6.5 8 2l.6 4.5 1.2-2.7 1.7 3.5 3-2.8V13h-13z" fill="#ffbe2e" stroke="#92400e" stroke-width="0.9"/><rect x="3.5" y="9" width="1.6" height="1.6" fill="#10b981"/><rect x="7" y="8.6" width="2" height="2" fill="#ef4444"/><rect x="10.9" y="9" width="1.6" height="1.6" fill="#38bdf8"/></svg>`;

// Lightweight UI-only preview/filter state
let rarityFilter: 'ALL' | CosmeticRarity = 'ALL';
let previewThemeId: string | null = null;
let previewSkinId: string | null = null;
let branchViewMode: 'EXTERIOR' | 'INTERIOR' = 'EXTERIOR';
let branchPreviewFloors: 1 | 2 | 3 = 1;
let skinBackView = false;

function badgeIconHtml(badge?: CosmeticBadge): string {
  if (badge === 'GITHUB') return GITHUB_LOGO_SVG;
  if (badge === 'FOUNDER') return CROWN_SVG;
  if (badge === 'VIZIER') return VIZIER_CROWN_SVG;
  if (badge === 'OG') {
    return `<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><polygon points="8,1 15,8 8,15 1,8" fill="#4fd1c5" stroke="#ffd04d" stroke-width="1.2"/></svg>`;
  }
  if (badge === 'OG_ROSE') {
    return `<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><polygon points="8,1 15,8 8,15 1,8" fill="#f472b6" stroke="#ffd04d" stroke-width="1.2"/></svg>`;
  }
  if (badge === 'WINTER') return SNOWFLAKE_SVG;
  if (badge === 'IDEA') return LIGHTBULB_SVG;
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

function getCardActionButton(opts: {
  idAttr: string;
  idVal: string;
  owned: boolean;
  equipped: boolean;
  canAfford: boolean;
  price: number;
  equipLabel: string;
}): string {
  if (opts.equipped) {
    return `<button disabled class="store-action-btn">Aktivdir</button>`;
  }
  if (opts.owned) {
    return `<button class="btn-success store-action-btn" ${opts.idAttr}="${opts.idVal}">${opts.equipLabel}</button>`;
  }
  return `<button class="btn-primary store-action-btn" ${opts.idAttr}="${opts.idVal}" ${opts.canAfford ? '' : 'disabled'}>Al · ${formatPrice(opts.price)} ₼</button>`;
}

function renderFilterBar(items: Array<{ rarity: CosmeticRarity }>): string {
  const present = new Set(items.map((i) => i.rarity));
  const buttons: string[] = [
    `<button class="store-filter-btn ${rarityFilter === 'ALL' ? 'active' : ''}" data-store-filter="ALL">Hamısı (${items.length})</button>`,
  ];
  for (const r of RARITY_ORDER) {
    if (!present.has(r)) continue;
    const count = items.filter((i) => i.rarity === r).length;
    const rm = RARITY_META[r];
    buttons.push(
      `<button class="store-filter-btn ${rarityFilter === r ? 'active' : ''}" data-store-filter="${r}" style="${rarityFilter === r ? `border-color:${rm.color};color:${rm.color};` : ''}">${rm.label} (${count})</button>`
    );
  }
  return `<div class="store-filters">${buttons.join('')}</div>`;
}

function renderThemePreviewStage(
  theme: ShopThemeItem,
  player: PlayerState,
  ownedThemes: string[],
  equippedTheme: string
): string {
  const rm = RARITY_META[theme.rarity];
  const accent = getThemeAccentColor(theme);
  const pairSkin = getPairedSkin(theme.id);
  const badge = badgeIconHtml(theme.badgeKind);
  const owned = ownedThemes.includes(theme.id) || (theme.price === 0 && !theme.exclusive);
  const equipped = equippedTheme === theme.id;
  const priceLabel = theme.exclusive ? 'Eksklüziv' : theme.price === 0 ? 'Pulsuz' : `${formatPrice(theme.price)} ₼`;

  const actionBtn = getCardActionButton({
    idAttr: owned ? 'data-equip-theme' : 'data-buy-theme',
    idVal: theme.id,
    owned,
    equipped,
    canAfford: player.cash >= theme.price,
    price: theme.price,
    equipLabel: 'Tətbiq et',
  });

  return `
    <div class="store-preview-stage" style="border-color:${accent};background:${rm.bg};">
      <div class="store-preview-visual">
        <div class="store-preview-canvas" style="border-color:${accent};">
          ${renderBranchBuildingPreviewSvg(theme, { view: branchViewMode, floors: branchPreviewFloors })}
          ${badge ? `<div class="store-stage-badge" style="border-color:${accent};">${badge}</div>` : ''}
        </div>
        <div class="store-preview-controls">
          <div class="store-seg">
            <button class="store-seg-btn ${branchViewMode === 'EXTERIOR' ? 'active' : ''}" data-branch-view="EXTERIOR">Çöl</button>
            <button class="store-seg-btn ${branchViewMode === 'INTERIOR' ? 'active' : ''}" data-branch-view="INTERIOR">İçəri</button>
          </div>
          ${
            branchViewMode === 'EXTERIOR'
              ? `<div class="store-seg">
                  ${([1, 2, 3] as const).map((f) => `<button class="store-seg-btn ${branchPreviewFloors === f ? 'active' : ''}" data-branch-floor="${f}">${f}F</button>`).join('')}
                </div>`
              : `<span class="store-view-hint">Daxili plan</span>`
          }
        </div>
      </div>
      <div class="store-preview-info">
        <div class="store-stage-head">
          <div>
            <span class="store-rarity-pill" style="color:${rm.color};border-color:${accent};">${rm.label}</span>
            <h3 class="store-stage-title">${escapeHtml(theme.name)}</h3>
            <p class="store-stage-note">${escapeHtml(theme.note)}</p>
          </div>
          <div class="store-stage-price" style="color:${theme.price === 0 ? '#4ade80' : rm.color};">${priceLabel}</div>
        </div>
        <div class="store-swatches">
          <div class="store-swatch"><span style="background:${theme.wallColor};"></span>Divar</div>
          <div class="store-swatch"><span style="background:${theme.awningColor};"></span>Tent</div>
          <div class="store-swatch"><span style="background:${theme.floorTone};"></span>Döşəmə</div>
        </div>
        <div class="store-pair-box" style="border-color:${getSkinAccentColor(pairSkin)};">
          <div class="store-pair-media">${renderSkinMiniPreviewHtml(pairSkin, { size: 48 })}</div>
          <div class="store-pair-meta">
            <span class="store-pair-kicker">Uyğun Xarakter Cütlüyü</span>
            <strong>${escapeHtml(pairSkin.name)}</strong>
          </div>
          <button class="store-pair-btn" data-jump-skin="${pairSkin.id}">Cütlüyə bax</button>
        </div>
        <div class="store-stage-actions">
          ${actionBtn}
          <button class="store-close-preview" data-close-preview="theme">Bağla</button>
        </div>
      </div>
    </div>
  `;
}

function renderSkinPreviewStage(
  skin: PlayerSkinItem,
  player: PlayerState,
  ownedSkins: string[],
  equippedSkin: string
): string {
  const rm = RARITY_META[skin.rarity];
  const accent = getSkinAccentColor(skin);
  const pairTheme = getPairedTheme(skin.id);
  const badge = badgeIconHtml(skin.badgeKind);
  const owned = ownedSkins.includes(skin.id) || (skin.price === 0 && !skin.exclusive);
  const equipped = equippedSkin === skin.id;
  const priceLabel = skin.exclusive ? 'Eksklüziv' : skin.price === 0 ? 'Pulsuz' : `${formatPrice(skin.price)} ₼`;

  const actionBtn = getCardActionButton({
    idAttr: owned ? 'data-equip-skin' : 'data-buy-skin',
    idVal: skin.id,
    owned,
    equipped,
    canAfford: player.cash >= skin.price,
    price: skin.price,
    equipLabel: 'Geyin',
  });

  return `
    <div class="store-preview-stage" style="border-color:${accent};background:${rm.bg};">
      <div class="store-preview-visual store-skin-visual">
        <div class="store-skin-pedestal" style="border-color:${accent};">
          ${renderSkinMiniPreviewHtml(skin, { size: 112, backView: skinBackView })}
          ${badge ? `<div class="store-stage-badge" style="border-color:${accent};">${badge}</div>` : ''}
        </div>
        <div class="store-preview-controls" style="justify-content:center;">
          <div class="store-seg">
            <button class="store-seg-btn ${!skinBackView ? 'active' : ''}" data-skin-view="front">Ön</button>
            <button class="store-seg-btn ${skinBackView ? 'active' : ''}" data-skin-view="back">Arxa</button>
          </div>
        </div>
      </div>
      <div class="store-preview-info">
        <div class="store-stage-head">
          <div>
            <span class="store-rarity-pill" style="color:${rm.color};border-color:${accent};">${rm.label}</span>
            <h3 class="store-stage-title">${escapeHtml(skin.name)}</h3>
            <p class="store-stage-note">${escapeHtml(skin.note)}</p>
          </div>
          <div class="store-stage-price" style="color:${skin.price === 0 ? '#4ade80' : rm.color};">${priceLabel}</div>
        </div>
        <div class="store-pair-box" style="border-color:${getThemeAccentColor(pairTheme)};">
          <div class="store-pair-thumb">${renderThemeMiniPreviewHtml(pairTheme)}</div>
          <div class="store-pair-meta">
            <span class="store-pair-kicker">Uyğun Dükan Cütlüyü</span>
            <strong>${escapeHtml(pairTheme.name)}</strong>
          </div>
          <button class="store-pair-btn" data-jump-theme="${pairTheme.id}">Cütlüyə bax</button>
        </div>
        <div class="store-stage-actions">
          ${actionBtn}
          <button class="store-close-preview" data-close-preview="skin">Bağla</button>
        </div>
      </div>
    </div>
  `;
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

  const ownedThemeCount = visibleThemes.filter(
    (t) => cosmetics.ownedShopThemes.includes(t.id) || (t.price === 0 && !t.exclusive)
  ).length;
  const ownedSkinCount = visibleSkins.filter(
    (s) => cosmetics.ownedSkins.includes(s.id) || (s.price === 0 && !s.exclusive)
  ).length;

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
    <div class="store-topbar">
      <div class="store-topbar-meta">
        <span>${safeTab === 'SHOP_THEME' ? `Sahib: <strong>${ownedThemeCount}/${visibleThemes.length}</strong> filial` : safeTab === 'PLAYER_SKIN' ? `Sahib: <strong>${ownedSkinCount}/${visibleSkins.length}</strong> skin` : 'Xüsusi mükafat idarəetməsi'}</span>
      </div>
      <strong class="mono store-cash">Kassa: ${formatPrice(player.cash)} ₼</strong>
    </div>
  `;

  let body = '';
  if (safeTab === 'SHOP_THEME') {
    const filteredThemes =
      rarityFilter === 'ALL'
        ? visibleThemes
        : visibleThemes.filter((t) => t.rarity === rarityFilter);
    const activePreviewTheme = previewThemeId
      ? visibleThemes.find((t) => t.id === previewThemeId) ?? null
      : null;

    const cards = filteredThemes.map((t) => {
      const owned = cosmetics.ownedShopThemes.includes(t.id) || (t.price === 0 && !t.exclusive);
      const equipped = cosmetics.equippedShopTheme === t.id;
      const canAfford = player.cash >= t.price;
      const rm = RARITY_META[t.rarity];
      const accent = getThemeAccentColor(t);
      const badge = badgeIconHtml(t.badgeKind);
      const pairSkin = getPairedSkin(t.id);
      const priceLabel = t.exclusive ? 'Eksklüziv' : t.price === 0 ? 'Pulsuz' : `${formatPrice(t.price)} ₼`;
      const actionBtn = getCardActionButton({
        idAttr: owned ? 'data-equip-theme' : 'data-buy-theme',
        idVal: t.id,
        owned,
        equipped,
        canAfford,
        price: t.price,
        equipLabel: 'Tətbiq et',
      });
      const isSelected = activePreviewTheme?.id === t.id;

      return `
        <div class="store-card ${isSelected ? 'selected' : ''}" style="background:${rm.bg};border-color:${equipped ? '#4ade80' : isSelected ? accent : rm.border};">
          <div class="store-card-media" data-preview-theme="${t.id}" title="Filial görünüşünə bax">
            ${renderThemeMiniPreviewHtml(t, badge)}
            <span class="store-card-zoom">Bax</span>
          </div>
          <div class="store-card-head">
            <strong class="store-card-title">${escapeHtml(t.name)}</strong>
            <span class="store-rarity-mini" style="color:${rm.color};">${rm.label}</span>
          </div>
          <div class="store-card-note">${escapeHtml(t.note)}</div>
          <button class="store-pair-chip" data-jump-skin="${pairSkin.id}" title="Uyğun xarakter skininə keç">
            <span>Cütlük: <strong>${escapeHtml(pairSkin.name)}</strong></span>
          </button>
          <div class="store-card-price" style="color:${t.price === 0 ? '#4ade80' : rm.color};">${priceLabel}</div>
          <div class="store-card-actions">
            <button class="store-preview-btn" data-preview-theme="${t.id}">Bax</button>
            ${actionBtn}
          </div>
        </div>
      `;
    }).join('');

    body = `
      ${renderFilterBar(visibleThemes)}
      ${activePreviewTheme ? renderThemePreviewStage(activePreviewTheme, player, cosmetics.ownedShopThemes, cosmetics.equippedShopTheme) : ''}
      <div class="store-grid">${cards || `<div class="box" style="grid-column:1/-1;text-align:center;color:#9aa7b6;">Bu filtr üzrə dükan dizaynı tapılmadı.</div>`}</div>
    `;
  } else if (safeTab === 'PLAYER_SKIN') {
    const filteredSkins =
      rarityFilter === 'ALL'
        ? visibleSkins
        : visibleSkins.filter((s) => s.rarity === rarityFilter);
    const activePreviewSkin = previewSkinId
      ? visibleSkins.find((s) => s.id === previewSkinId) ?? null
      : null;

    const cards = filteredSkins.map((s) => {
      const owned = cosmetics.ownedSkins.includes(s.id) || (s.price === 0 && !s.exclusive);
      const equipped = cosmetics.equippedSkin === s.id;
      const canAfford = player.cash >= s.price;
      const rm = RARITY_META[s.rarity];
      const accent = getSkinAccentColor(s);
      const badge = badgeIconHtml(s.badgeKind);
      const pairTheme = getPairedTheme(s.id);
      const priceLabel = s.exclusive ? 'Eksklüziv' : s.price === 0 ? 'Pulsuz' : `${formatPrice(s.price)} ₼`;
      const actionBtn = getCardActionButton({
        idAttr: owned ? 'data-equip-skin' : 'data-buy-skin',
        idVal: s.id,
        owned,
        equipped,
        canAfford,
        price: s.price,
        equipLabel: 'Geyin',
      });
      const isSelected = activePreviewSkin?.id === s.id;

      return `
        <div class="store-card ${isSelected ? 'selected' : ''}" style="background:${rm.bg};border-color:${equipped ? '#4ade80' : isSelected ? accent : rm.border};">
          <div class="store-card-media store-card-avatar-stage" data-preview-skin="${s.id}" style="border-color:${accent};" title="Xarakterə yaxından bax">
            ${renderSkinMiniPreviewHtml(s, { size: 78 })}
            ${badge ? `<div class="store-stage-badge sm" style="border-color:${accent};">${badge}</div>` : ''}
            <span class="store-card-zoom">Bax</span>
          </div>
          <div class="store-card-head">
            <strong class="store-card-title">${escapeHtml(s.name)}</strong>
            <span class="store-rarity-mini" style="color:${rm.color};">${rm.label}</span>
          </div>
          <div class="store-card-note">${escapeHtml(s.note)}</div>
          <button class="store-pair-chip" data-jump-theme="${pairTheme.id}" title="Uyğun filial dizaynına keç">
            <span>Cütlük: <strong>${escapeHtml(pairTheme.name)}</strong></span>
          </button>
          <div class="store-card-price" style="color:${s.price === 0 ? '#4ade80' : rm.color};">${priceLabel}</div>
          <div class="store-card-actions">
            <button class="store-preview-btn" data-preview-skin="${s.id}">Bax</button>
            ${actionBtn}
          </div>
        </div>
      `;
    }).join('');

    body = `
      ${renderFilterBar(visibleSkins)}
      ${activePreviewSkin ? renderSkinPreviewStage(activePreviewSkin, player, cosmetics.ownedSkins, cosmetics.equippedSkin) : ''}
      <div class="store-grid">${cards || `<div class="box" style="grid-column:1/-1;text-align:center;color:#9aa7b6;">Bu filtr üzrə xarakter dizaynı tapılmadı.</div>`}</div>
    `;
  } else {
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
          <div style="width:34px;height:34px;display:flex;align-items:center;justify-content:center;border:1px solid #f0f6fc;border-radius:8px;background:#161b22;flex-shrink:0;">
            ${GITHUB_LOGO_SVG}
          </div>
          <div style="display:flex;flex-direction:column;gap:2px;">
            <strong style="font-size:12.5px;color:#ffffff;">GitHub Töhfəçisi</strong>
            <span style="font-size:10.5px;color:#9aa7b6;">Kod qatqısı mükafatı</span>
          </div>
        </div>
        <div class="box" style="display:flex;align-items:center;gap:10px;background:#161f2e;border-color:#fbbf24;">
          <div style="width:34px;height:34px;display:flex;align-items:center;justify-content:center;border:1px solid #fbbf24;border-radius:8px;background:#0f172a;flex-shrink:0;">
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

  const rerender = () => renderStyleStoreModal(container, safeTab, player, actions);

  container.querySelectorAll<HTMLButtonElement>('[data-store-tab]').forEach((b) => {
    b.addEventListener('click', () => {
      const nextTab = b.dataset.storeTab as StoreTab;
      if (nextTab !== safeTab) rarityFilter = 'ALL';
      actions.onTab(nextTab);
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-store-filter]').forEach((b) => {
    b.addEventListener('click', () => {
      rarityFilter = (b.dataset.storeFilter as 'ALL' | CosmeticRarity) ?? 'ALL';
      rerender();
    });
  });

  container.querySelectorAll<HTMLElement>('[data-preview-theme]').forEach((el) => {
    el.addEventListener('click', () => {
      previewThemeId = el.dataset.previewTheme ?? null;
      branchViewMode = 'EXTERIOR';
      rerender();
      container.scrollTop = 0;
    });
  });

  container.querySelectorAll<HTMLElement>('[data-preview-skin]').forEach((el) => {
    el.addEventListener('click', () => {
      previewSkinId = el.dataset.previewSkin ?? null;
      skinBackView = false;
      rerender();
      container.scrollTop = 0;
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-branch-view]').forEach((b) => {
    b.addEventListener('click', () => {
      branchViewMode = (b.dataset.branchView as 'EXTERIOR' | 'INTERIOR') ?? 'EXTERIOR';
      rerender();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-branch-floor]').forEach((b) => {
    b.addEventListener('click', () => {
      const f = Number(b.dataset.branchFloor);
      branchPreviewFloors = f === 2 ? 2 : f === 3 ? 3 : 1;
      rerender();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-skin-view]').forEach((b) => {
    b.addEventListener('click', () => {
      skinBackView = b.dataset.skinView === 'back';
      rerender();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-close-preview]').forEach((b) => {
    b.addEventListener('click', () => {
      if (b.dataset.closePreview === 'theme') previewThemeId = null;
      else previewSkinId = null;
      rerender();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-jump-skin]').forEach((b) => {
    b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const targetId = b.dataset.jumpSkin ?? '';
      if (!targetId) return;
      previewSkinId = targetId;
      rarityFilter = 'ALL';
      skinBackView = false;
      actions.onTab('PLAYER_SKIN');
      container.scrollTop = 0;
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-jump-theme]').forEach((b) => {
    b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const targetId = b.dataset.jumpTheme ?? '';
      if (!targetId) return;
      previewThemeId = targetId;
      rarityFilter = 'ALL';
      branchViewMode = 'EXTERIOR';
      actions.onTab('SHOP_THEME');
      container.scrollTop = 0;
    });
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
