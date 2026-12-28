import { HARDWARE_CATALOG, getSpecsByCategory } from '../data/hardwareCatalog';
import { HardwareSpec, PartCategory } from '../types/models';

export type CatalogTab = PartCategory | 'COMPAT';

const TAB_LABELS: Array<[CatalogTab, string]> = [
  ['GPU', 'Ekran Kartı (9)'],
  ['CPU', 'Prosessor (9)'],
  ['MOTHERBOARD', 'Ana Plata (8)'],
  ['RAM', 'RAM (6)'],
  ['STORAGE', 'Disk (5)'],
  ['PSU', 'Blok / PSU (6)'],
  ['CASE_COOLER', 'Korpus (6)'],
  ['COMPAT', 'Uyğunluq'],
];

const PART_STRENGTH_NOTES: Record<string, string> = {
  // GPUs
  'gpu-gtx-1050ti': '75W qənaətcil, köhnə ofis və yüngül oyun',
  'gpu-gtx-1060': 'Ucuz 1080p giriş səviyyəsi',
  'gpu-rx-580': 'Ucuz 8GB, yüksək TDP (185W) və mayninq riski',
  'gpu-rtx-2060': 'Orta büdcəli 1080p oyun sistemi',
  'gpu-rx-6600': 'Az enerji (132W), sərin və yüksək 1080p FPS',
  'gpu-rtx-3060ti': 'Güclü 1080p / 1440p keçid kartı',
  'gpu-rtx-4070': 'Sərin 200W, yüksək 1440p oyun və render',
  'gpu-rx-7800xt': '16GB VRAM, 1440p yüksək FPS lideri',
  'gpu-rtx-4090': '24GB 4K flaqman · Böyük korpus (336mm+) və 850W+ blok istəyir',

  // CPUs
  'cpu-i3-10100f': 'Ən ucuz ofis və büdcə bazası (LGA1200)',
  'cpu-i5-10400f': '6 nüvəli stabil orta büdcə (LGA1200)',
  'cpu-r5-3600': 'Sərfəli AM4 başlanğıc oyun prosessoru',
  'cpu-r5-5600': 'Qiymət və oyun performansı çempionu (AM4)',
  'cpu-r7-5800x3d': '3D keş sayəsində AM4 platformasının ən güclü oyun çipi',
  'cpu-i5-13400f': '10 nüvəli universal oyun və iş (LGA1700)',
  'cpu-i7-14700k': '20 nüvəli ağır iş/render · Güclü VRM və 220W+ soyutma şərtdir',
  'cpu-r5-7600x': 'Yeni nəsil sürətli AM5 + DDR5 giriş lideri',
  'cpu-r7-7800x3d': 'Oyunda ən yüksək FPS verən flaqman AM5 çip',

  // Motherboards
  'mb-h410m': 'Sadə ofis platası (zəif VRM, yalnız i3/i5)',
  'mb-b460m': 'Orta səviyyə LGA1200 DDR4 bazası',
  'mb-a520m': 'Ucuz AM4 giriş platası (ağır Ryzen 7 üçün zəifdir)',
  'mb-b550-tomahawk': 'Güclü 3 pilləli VRM, bütün AM4 çipləri rahat açır',
  'mb-b660m-d4': 'i5 13400F üçün sərfəli DDR4 LGA1700 platası',
  'mb-z790-d5': '4 pilləli flaqman VRM, i7 14700K və DDR5 üçün ideal',
  'mb-b650m': 'Sərfəli və güclü AM5 DDR5 oyun platası',
  'mb-x670e': 'Maksimum VRM gücü, flaqman AM5 iş və oyun bazası',

  // RAM
  'ram-8-d4-2666': 'Yalnız sadə ofis sifarişləri üçün',
  'ram-16-d4-3200': 'Standart DDR4 oyun sistemləri üçün ən çox gedən',
  'ram-32-d4-3600': 'Yüksək sürətli DDR4 montaj və ağır oyun',
  'ram-16-d5-5200': 'Başlanğıc DDR5 sistemlər üçün',
  'ram-32-d5-6000': 'AM5 və Z790 oyun sistemləri üçün ideal sürət',
  'ram-64-d5-6400': 'Ağır 3D render və iş stansiyaları üçün maksimum həcm',

  // Storage
  'st-hdd-1tb': 'Çox yavaş mexaniki disk (benchmark balı aşağıdır)',
  'st-ssd-256': 'Ucuz ofis kompüterləri üçün SATA SSD',
  'st-nvme-500': 'Sürətli və sərfəli orta oyun diski',
  'st-nvme-1tb': 'Yüksək sürətli Gen4 oyun və montaj diski',
  'st-nvme-2tb': 'Flaqman sürət və yüksək həcm',

  // PSUs
  'psu-400-noname': 'TƏHLÜKƏLİ: 260W üstü sistemdə yanır, müştəri geri qaytarır!',
  'psu-500-noname': 'TƏHLÜKƏLİ: Yalnız zəif ofis sisteminə yarayır',
  'psu-550-bronze': 'RX 6600 / RTX 2060 səviyyəli orta sistemlər üçün etibarlı',
  'psu-650-bronze': 'RTX 3060 Ti / RTX 4070 sistemləri üçün sağlam seçim',
  'psu-750-gold': 'Yüksək effektivlik, RX 7800 XT və i7 sistemlər üçün',
  'psu-1000-plat': 'RTX 4090 və ən ağır flaqman sistemlər üçün tam qoruma',

  // Cases & Coolers
  'cc-office-matx': 'Yalnız mATX plata, qısa GPU (250mm) və 65W prosessor',
  'cc-mesh-matx': 'mATX plata, 300mm GPU və orta qüllə soyutma (135W)',
  'cc-air-atx': 'Tam ATX dəstəyi, 325mm GPU və 160W hava soyutması',
  'cc-pro-atx': 'Geniş 350mm korpus və güclü 220W iki qülləli soyuducu',
  'cc-aio-atx': '240mm maye soyutma (260W), isti prosessorlar üçün',
  'cc-full-aio': 'Maksimum ölçü (410mm, RTX 4090 sığır) və 360mm AIO (320W)',
};

function getTierTag(score: number): { label: string; cls: string } {
  if (score >= 115) return { label: 'Flaqman', cls: 'warn' };
  if (score >= 74) return { label: 'Güclü', cls: 'ok' };
  if (score >= 48) return { label: 'Orta', cls: '' };
  return { label: 'Büdcə', cls: '' };
}

function formatTechSpecs(sp: HardwareSpec): string {
  switch (sp.category) {
    case 'GPU':
      return `${sp.tdpWatts}W · ${sp.gpuLengthMm}mm · Çip: ${sp.siliconDieCode}`;
    case 'CPU':
      return `${sp.socket} · ${sp.tdpWatts}W · ${sp.siliconDieCode}`;
    case 'MOTHERBOARD': {
      const vrm = '■'.repeat(sp.vrmTier ?? 1) + '□'.repeat(4 - (sp.vrmTier ?? 1));
      return `${sp.socket} · ${sp.ramType} · ${sp.formFactor} · VRM ${vrm}`;
    }
    case 'RAM':
      return `${sp.ramType} · ${sp.ramGb}GB · ${sp.ramMhz}MHz`;
    case 'STORAGE':
      return `${sp.storageGb}GB · ${sp.storageKind?.replace('_', ' ')}`;
    case 'PSU':
      return `${sp.psuWatts}W · ${sp.psuQuality}`;
    case 'CASE_COOLER':
      return `${sp.formFactor} · GPU ≤${sp.maxGpuLengthMm}mm · Soyutma ${sp.coolingTdp}W`;
  }
}

export function renderHardwareGuideModal(
  container: HTMLElement,
  activeTab: CatalogTab,
  multipliers: Record<PartCategory, number>,
  onTab: (tab: CatalogTab) => void
): void {
  const tabsHtml = `
    <div class="tabs" style="flex-wrap:wrap;">
      ${TAB_LABELS.map(
        ([id, lbl]) =>
          `<button class="tab-btn ${activeTab === id ? 'active' : ''}" data-ctab="${id}">${lbl}</button>`
      ).join('')}
    </div>
  `;

  if (activeTab === 'COMPAT') {
    const gpuCodes = getSpecsByCategory('GPU')
      .map(
        (g) =>
          `<tr><td><strong>${g.name}</strong></td><td class="mono" style="color:var(--accent-copper);">${g.siliconDieCode}</td><td class="mono">${g.tdpWatts}W</td><td class="mono">${g.gpuLengthMm}mm</td></tr>`
      )
      .join('');

    container.innerHTML = `
      ${tabsHtml}
      <div class="grid-2">
        <div class="box">
          <div class="box-title">Soket və Yaddaş Qaydaları</div>
          <table class="data-table">
            <thead><tr><th>Soket</th><th>Prosessorlar</th><th>Uyğun RAM</th></tr></thead>
            <tbody>
              <tr><td><strong class="mono">LGA1200</strong></td><td>i3 10100F, i5 10400F</td><td class="mono">DDR4</td></tr>
              <tr><td><strong class="mono">AM4</strong></td><td>Ryzen 3600, 5600, 5800X3D</td><td class="mono">DDR4</td></tr>
              <tr><td><strong class="mono">LGA1700</strong></td><td>i5 13400F, i7 14700K</td><td class="mono">Plata seçiminə görə DDR4 / DDR5</td></tr>
              <tr><td><strong class="mono">AM5</strong></td><td>Ryzen 7600X, 7800X3D</td><td class="mono">Yalnız DDR5</td></tr>
            </tbody>
          </table>
          <div style="margin-top:8px;display:flex;flex-direction:column;gap:4px;font-size:11.5px;color:var(--text-secondary);">
            <div>· <strong>ATX ana plata</strong> yalnız ATX korpusa sığır (mATX korpusa girmir).</div>
            <div>· <strong>Qida bloku (PSU):</strong> Ümumi sistem gücündən ~30% yüksək və 80+ sertifikatlı seç.</div>
          </div>
        </div>

        <div class="box">
          <div class="box-title">Orijinal GPU Lazer Çip Kodları (Saxta Kart Yoxlaması)</div>
          <table class="data-table">
            <thead><tr><th>Model</th><th>Əsl Çip Kodu</th><th>TDP</th><th>Ölçü</th></tr></thead>
            <tbody>${gpuCodes}</tbody>
          </table>
        </div>
      </div>
      <div style="font-size:10.5px;color:var(--text-muted);line-height:1.4;padding:4px 2px 0;">
        Hüquqi qeyd: Kataloqdakı bütün brend və model adları müvafiq sahiblərinin əmtəə nişanlarıdır, yalnız qeyri-kommersiya tədris/simulyasiya istinadı kimi göstərilir. Oyundakı nasazlıq və saxtakarlıq mexanikaları tamamilə bədii simulyasiyadır, real məhsulların keyfiyyətini əks etdirmir.
      </div>
    `;
  } else {
    const list = [...getSpecsByCategory(activeTab)].sort((a, b) => a.perfScore - b.perfScore);
    const maxScore = Math.max(100, ...HARDWARE_CATALOG.filter((s) => s.category === activeTab).map((s) => s.perfScore));
    const mult = multipliers[activeTab] ?? 1;

    const rows = list
      .map((sp) => {
        const pct = Math.max(8, Math.min(100, Math.round((sp.perfScore / maxScore) * 100)));
        const tier = getTierTag(sp.perfScore);
        const marketPrice = Math.round(sp.basePrice * mult);
        const barColor =
          sp.psuQuality === 'NONAME'
            ? 'var(--accent-danger)'
            : sp.perfScore >= 115
              ? 'var(--accent-copper)'
              : 'var(--accent-green)';
        return `
          <tr>
            <td>
              <div style="display:flex;align-items:center;gap:6px;">
                <strong>${sp.name}</strong>
                <span class="tag ${tier.cls}">${tier.label}</span>
              </div>
              <div class="mono" style="font-size:10.5px;color:#9aa7b6;margin-top:2px;">${formatTechSpecs(sp)}</div>
            </td>
            <td style="width:155px;">
              <div style="display:flex;align-items:center;gap:6px;">
                <div style="flex:1;height:7px;background:var(--bg-void);border:1px solid var(--border-subtle);">
                  <div style="width:${pct}%;height:100%;background:${barColor};"></div>
                </div>
                <span class="mono" style="font-weight:700;min-width:26px;text-align:right;">${sp.perfScore}</span>
              </div>
            </td>
            <td style="font-size:11.5px;color:var(--text-secondary);">${PART_STRENGTH_NOTES[sp.id] ?? ''}</td>
            <td class="mono" style="font-weight:700;white-space:nowrap;color:var(--accent-green);">${marketPrice} ₼</td>
          </tr>
        `;
      })
      .join('');

    container.innerHTML = `
      ${tabsHtml}
      <div class="box">
        <table class="data-table">
          <thead>
            <tr>
              <th>Model və Texniki Göstərici</th>
              <th>Güc Balı</th>
              <th>Güclü Tərəfi və Təyinatı</th>
              <th>Bazar</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <div style="font-size:10.5px;color:var(--text-muted);line-height:1.4;padding:4px 2px 0;">
        Hüquqi qeyd: Kataloqdakı bütün brend və model adları müvafiq sahiblərinin əmtəə nişanlarıdır, yalnız qeyri-kommersiya tədris/simulyasiya istinadı kimi göstərilir. Oyundakı nasazlıq və saxtakarlıq mexanikaları tamamilə bədii simulyasiyadır, real məhsulların keyfiyyətini əks etdirmir.
      </div>
    `;
  }

  container.querySelectorAll<HTMLButtonElement>('[data-ctab]').forEach((b) => {
    b.addEventListener('click', () => onTab(b.dataset.ctab as CatalogTab));
  });
}
