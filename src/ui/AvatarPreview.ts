import { PlayerSkinItem, ShopThemeItem, getPlayerSkin } from '../data/cosmeticsCatalog';

export const SNOWFLAKE_SVG = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#e0f2fe" stroke-width="1.35" aria-hidden="true"><path d="M8 1v14M1.9 4.5l12.2 7M14.1 4.5l-12.2 7M8 3.2L6.4 1.8M8 3.2l1.6-1.4M8 12.8l-1.6 1.4M8 12.8l1.6 1.4M3.5 5.4L1.5 6M12.5 10.6l2-.6M12.5 5.4l2 .6M3.5 10.6l-2-.6"/></svg>`;

export const LIGHTBULB_SVG = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 1v1.6M2.8 3.2l1.1 1.1M13.2 3.2l-1.1 1.1M1.5 7.5h1.5M13 7.5h1.5" stroke="#fde68a" stroke-width="1.2"/><path d="M8 3.8a3.6 3.6 0 0 0-2.1 6.5c.4.3.6.7.6 1.2V12h3v-.5c0-.5.2-.9.6-1.2A3.6 3.6 0 0 0 8 3.8z" fill="#fbbf24" stroke="#92400e" stroke-width="0.9"/><rect x="6.4" y="12.2" width="3.2" height="1.3" fill="#cbd5e1"/><rect x="6.9" y="13.7" width="2.2" height="1.1" fill="#94a3b8"/></svg>`;

export const VIZIER_CROWN_SVG = `<svg width="16" height="16" viewBox="0 0 16 16" fill="#d8e1ec" stroke="#64748b" stroke-width="0.9" aria-hidden="true"><path d="M2 13V5l3.5 3L8 3l2.5 5L14 5v8H2z"/></svg>`;

export function renderSkinHeadAvatarHtml(skinId?: string, size = 28): string {
  const skin = getPlayerSkin(skinId);
  const p = skin.palette;
  const isFounder = skin.badgeKind === 'FOUNDER';
  const isVizier = skin.badgeKind === 'VIZIER';
  const isGithub = skin.badgeKind === 'GITHUB';
  const isOg = skin.badgeKind === 'OG';
  const isWinter = skin.badgeKind === 'WINTER';
  const isIdea = skin.badgeKind === 'IDEA';
  const id = skin.id;

  const borderColor = isFounder
    ? '#ffbe2e'
    : isVizier
      ? '#cbd5e1'
      : isGithub
        ? '#f0f6fc'
        : isOg
          ? '#4fd1c5'
          : isWinter
            ? '#7dd3fc'
            : isIdea
              ? '#fbbf24'
              : id === 'magma_forger'
                ? '#e8521c'
                : id === 'desert_sheikh'
                  ? '#0e7470'
                  : id === 'gilded_emperor'
                    ? '#e5a91a'
                    : id === 'apex_racer'
                      ? '#d91e2a'
                      : '#3d4c5e';

  const bg = isVizier
    ? '#1a2029'
    : isGithub
      ? '#0d1117'
      : isWinter
        ? '#132436'
        : isIdea
          ? '#161f2e'
          : id === 'magma_forger'
            ? '#261410'
            : id === 'desert_sheikh'
              ? '#2e2418'
              : id === 'gilded_emperor'
                ? '#1d222b'
                : id === 'apex_racer'
                  ? '#111419'
                  : '#141b24';

  let headgear = `<rect x="4" y="4" width="16" height="5" fill="${p.hair}"/>`;
  let visorOverlay = '';
  let collarExtra = '';
  let frameOverlay = '';
  let hideEyes = false;

  if (isFounder) {
    headgear = `
      <path d="M5 6V2l3 2.5L12 1l4 3.5L19 2v4H5z" fill="#ffbe2e" stroke="#92610c" stroke-width="0.7"/>
      <rect x="4.5" y="6" width="15" height="3.5" fill="${p.hair}"/>
    `;
  } else if (isVizier) {
    headgear = `
      <path d="M5 6V2l3 2.5L12 1l4 3.5L19 2v4H5z" fill="#d8e1ec" stroke="#64748b" stroke-width="0.7"/>
      <rect x="4.5" y="6" width="15" height="3.5" fill="${p.hair}"/>
    `;
  } else if (isWinter) {
    headgear = `
      <rect x="10.2" y="0.6" width="3.6" height="2.4" fill="#f8fafc"/>
      <rect x="4" y="2.8" width="16" height="4.2" fill="#dc2626"/>
      <rect x="3.5" y="6.2" width="17" height="2.8" fill="#f8fafc"/>
    `;
    collarExtra = `<rect x="4" y="18.2" width="16" height="2.4" fill="#7dd3fc"/>`;
  } else if (isIdea) {
    headgear = `
      <line x1="12" y1="0.4" x2="12" y2="1.8" stroke="#fef08a" stroke-width="1"/>
      <line x1="8.2" y1="1.8" x2="9.3" y2="2.7" stroke="#fef08a" stroke-width="0.9"/>
      <line x1="15.8" y1="1.8" x2="14.7" y2="2.7" stroke="#fef08a" stroke-width="0.9"/>
      <rect x="10.1" y="2.2" width="3.8" height="3.2" fill="#fbbf24"/>
      <rect x="10.8" y="2.9" width="2.4" height="1.6" fill="#fef9c3"/>
      <rect x="10.6" y="5.3" width="2.8" height="1.1" fill="#94a3b8"/>
      <rect x="4.5" y="6.2" width="15" height="3" fill="${p.hair}"/>
    `;
    collarExtra = `<rect x="9" y="18.4" width="6" height="2.4" fill="#fbbf24"/>`;
  } else if (id === 'magma_forger') {
    headgear = `
      <rect x="4" y="4" width="16" height="4.2" fill="${p.hair}"/>
      <rect x="4" y="7" width="16" height="2" fill="#e8521c"/>
    `;
    visorOverlay = `<rect x="6" y="11" width="12" height="2.2" fill="#ff8a26"/>`;
    hideEyes = true;
  } else if (id === 'desert_sheikh') {
    headgear = `
      <rect x="3" y="4" width="18" height="4.2" fill="#e8d5b7"/>
      <rect x="3.5" y="5.2" width="17" height="1.6" fill="#0e7470"/>
      <rect x="4" y="3.8" width="16" height="1.1" fill="#d4a31e"/>
    `;
    collarExtra = `<rect x="5" y="18.5" width="14" height="2.2" fill="#0e7470"/>`;
  } else if (id === 'gilded_emperor') {
    visorOverlay = `
      <rect x="5.8" y="10.4" width="5" height="2.6" fill="#111419" stroke="#e5a91a" stroke-width="0.6"/>
      <rect x="13.2" y="10.4" width="5" height="2.6" fill="#111419" stroke="#e5a91a" stroke-width="0.6"/>
      <rect x="10.8" y="11.2" width="2.4" height="0.8" fill="#e5a91a"/>
    `;
    collarExtra = `
      <rect x="3" y="18" width="4" height="2.6" fill="#e5a91a"/>
      <rect x="17" y="18" width="4" height="2.6" fill="#e5a91a"/>
    `;
    hideEyes = true;
  } else if (id === 'apex_racer') {
    headgear = `
      <rect x="3.5" y="3.5" width="17" height="6" fill="#181d26"/>
      <rect x="10.5" y="3.5" width="3" height="6" fill="#d91e2a"/>
    `;
    visorOverlay = `<rect x="5.2" y="9.8" width="13.6" height="3.6" fill="#0e1116" stroke="#d91e2a" stroke-width="0.7"/>`;
    hideEyes = true;
  } else if (isGithub) {
    frameOverlay = `<rect x="1.5" y="1.5" width="21" height="21" fill="none" stroke="#f0f6fc" stroke-width="0.9" opacity="0.4"/>`;
  }

  const eyesHtml = hideEyes
    ? ''
    : `<rect x="7.6" y="11.2" width="2.4" height="2.6" fill="#0d1117"/><rect x="14" y="11.2" width="2.4" height="2.6" fill="#0d1117"/>`;

  return `
    <span style="display:inline-flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;background:${bg};border:1.5px solid ${borderColor};flex-shrink:0;overflow:hidden;" title="${skin.name}">
      <svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="18" width="18" height="6" fill="${p.jacket}"/>
        <rect x="9.5" y="18" width="5" height="6" fill="${p.shirt}"/>
        ${collarExtra}
        <rect x="5" y="8" width="14" height="10.5" fill="${p.skin}"/>
        ${headgear}
        ${eyesHtml}
        ${visorOverlay}
        ${frameOverlay}
      </svg>
    </span>
  `;
}

export function renderSkinMiniPreviewHtml(skin: PlayerSkinItem): string {
  const p = skin.palette;
  const isFounder = skin.badgeKind === 'FOUNDER';
  const isVizier = skin.badgeKind === 'VIZIER';
  const isWinter = skin.badgeKind === 'WINTER';
  const isIdea = skin.badgeKind === 'IDEA';
  const isForge = skin.id === 'magma_forger';
  const isOasis = skin.id === 'desert_sheikh';
  const isMarble = skin.id === 'gilded_emperor';
  const isApex = skin.id === 'apex_racer';

  return `
    <div style="display:flex;flex-direction:column;align-items:center;width:28px;flex-shrink:0;position:relative;">
      ${isFounder ? `<div style="width:12px;height:4px;background:#ffbe2e;margin-bottom:1px;"></div>` : ''}
      ${isVizier ? `<div style="width:12px;height:4px;background:#d8e1ec;border-bottom:1px solid #64748b;margin-bottom:1px;"></div>` : ''}
      ${isIdea ? `<div style="width:7px;height:5px;background:#fbbf24;border-bottom:1px solid #94a3b8;margin-bottom:1px;"></div>` : ''}
      ${isWinter ? `<div style="width:6px;height:3px;background:#f8fafc;"></div><div style="width:14px;height:3px;background:#dc2626;"></div><div style="width:15px;height:2px;background:#f8fafc;"></div>` : ''}
      ${isOasis ? `<div style="width:15px;height:4px;background:#e8d5b7;border-bottom:2px solid #0e7470;"></div>` : ''}
      ${isApex ? `<div style="width:15px;height:5px;background:#181d26;border-left:4px solid #d91e2a;border-right:4px solid #181d26;"></div>` : ''}
      ${!isWinter && !isOasis && !isApex ? `<div style="width:13px;height:4px;background:${p.hair};"></div>` : ''}
      <div style="width:13px;height:7px;background:${p.skin};position:relative;">
        ${isForge ? `<div style="position:absolute;left:1px;right:1px;top:2px;height:2px;background:#ff8a26;"></div>` : ''}
        ${isMarble ? `<div style="position:absolute;left:1px;right:1px;top:2px;height:2.5px;background:#111419;border:1px solid #e5a91a;"></div>` : ''}
        ${isApex ? `<div style="position:absolute;left:1px;right:1px;top:1px;height:3px;background:#0e1116;border-bottom:1px solid #d91e2a;"></div>` : ''}
      </div>
      <div style="width:18px;height:11px;background:${p.jacket};position:relative;border-top:${isWinter ? '2px solid #7dd3fc' : isIdea ? '2px solid #fbbf24' : isMarble ? '2px solid #e5a91a' : isApex ? '2px solid #e2e8f0' : 'none'};border-bottom:${isWinter ? '2px solid #f8fafc' : 'none'};">
        <div style="width:${isForge || isOasis ? '7px' : '5px'};height:100%;background:${p.shirt};margin:0 auto;"></div>
      </div>
      <div style="width:14px;height:7px;background:${p.pants};"></div>
      <div style="width:14px;height:3px;background:${p.shoes};"></div>
    </div>
  `;
}

export function renderThemeMiniPreviewHtml(theme: ShopThemeItem, badgeHtml: string): string {
  const border =
    theme.badgeKind === 'GITHUB'
      ? '#f0f6fc'
      : theme.badgeKind === 'WINTER'
        ? '#7dd3fc'
        : theme.badgeKind === 'IDEA'
          ? '#fbbf24'
          : theme.id === 'volcanic_forge'
            ? '#e8521c'
            : theme.id === 'dune_oasis'
              ? '#0e7470'
              : theme.id === 'solar_marble'
                ? '#e5a91a'
                : theme.id === 'carbon_apex'
                  ? '#d91e2a'
                  : 'var(--border-strong)';

  let overlay = '';
  if (theme.id === 'winter_frost_hq') {
    overlay = `<div style="position:absolute;top:0;left:0;right:0;height:6px;background:#f1f5f9;"></div>`;
  } else if (theme.id === 'idea_studio_hq') {
    overlay = `<div style="position:absolute;inset:0;background:radial-gradient(circle, rgba(251,191,36,0.22) 0%, rgba(22,31,46,0) 70%);"></div>`;
  } else if (theme.id === 'volcanic_forge') {
    overlay = `<div style="position:absolute;inset:8px 36%;background:#e8521c;border:1px solid #ffae42;"></div>`;
  } else if (theme.id === 'dune_oasis') {
    overlay = `<div style="position:absolute;inset:7px 32%;background:#0e7470;border:2px solid #e8d5b7;"></div>`;
  } else if (theme.id === 'solar_marble') {
    overlay = `<div style="position:absolute;inset:6px 38%;background:#e5a91a;transform:rotate(45deg);border:1px solid #fff;"></div>`;
  } else if (theme.id === 'carbon_apex') {
    overlay = `<div style="position:absolute;top:0;bottom:0;left:42%;width:5px;background:#d91e2a;"></div><div style="position:absolute;top:0;bottom:0;left:calc(42% + 7px);width:3px;background:#e2e8f0;"></div>`;
  }

  return `
    <div style="display:flex;height:34px;border:1.5px solid ${border};position:relative;overflow:hidden;">
      <div style="flex:1;background:${theme.wallColor};" title="Divar"></div>
      <div style="flex:1;background:${theme.awningColor};" title="Tent"></div>
      <div style="flex:1;background:${theme.floorTone};" title="Döşəmə"></div>
      ${overlay}
      ${badgeHtml ? `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(13,17,23,0.42);">${badgeHtml}</div>` : ''}
    </div>
  `;
}
