// Glossy Nano Banana 3 PNG game icons (stored in public/icons/*.png)

const imgIcon = (name: string) =>
  `<img src="./icons/${name}.png" class="game-icon" alt="" draggable="false" />`;

export const Icons = {
  shop: imgIcon('shop'),
  cpu: imgIcon('cpu'),
  gpu: imgIcon('gpu'),
  mobo: imgIcon('mobo'),
  ram: imgIcon('ram'),
  storage: imgIcon('storage'),
  psu: imgIcon('psu'),
  pcCase: imgIcon('pcCase'),
  cash: imgIcon('cash'),
  clock: imgIcon('clock'),
  gavel: imgIcon('trophy'),
  globe: imgIcon('globe'),
  soundOn: `<svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3.5 7.5h3.2L11 4v12l-4.3-3.5H3.5a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z" fill="#4ade80" stroke="#ffffff" stroke-width="1.5" stroke-linejoin="round"/><path d="M13.8 7a4.2 4.2 0 0 1 0 6" stroke="#86efac" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  soundOff: `<svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3.5 7.5h3.2L11 4v12l-4.3-3.5H3.5a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z" fill="#64748b" stroke="#e2e8f0" stroke-width="1.5" stroke-linejoin="round"/><path d="M14 7.5l4 5M18 7.5l-4 5" stroke="#f87171" stroke-width="2" stroke-linecap="round"/></svg>`,
  star: imgIcon('star'),
  chat: imgIcon('chat'),
  target: imgIcon('target'),
  catalog: imgIcon('catalog'),
  alert: imgIcon('alert'),
  compass: imgIcon('compass'),
  trophy: imgIcon('trophy'),
  store: imgIcon('store'),
  users: imgIcon('users'),
  bulb: imgIcon('bulb'),
  code: imgIcon('code'),
  notes: imgIcon('notes'),
  settings: imgIcon('settings'),
  menu: imgIcon('menu'),
  gift: imgIcon('gift'),
  logout: imgIcon('logout'),
};

export function getCategoryIcon(cat: string): string {
  switch (cat) {
    case 'CPU': return Icons.cpu;
    case 'GPU': return Icons.gpu;
    case 'MOTHERBOARD': return Icons.mobo;
    case 'RAM': return Icons.ram;
    case 'STORAGE': return Icons.storage;
    case 'PSU': return Icons.psu;
    case 'CASE_COOLER': return Icons.pcCase;
    default: return Icons.catalog;
  }
}

export type PartPhotoKey =
  | 'cpu'
  | 'gpu'
  | 'gpu-pcb'
  | 'ram'
  | 'motherboard'
  | 'storage'
  | 'psu'
  | 'case';

export function getPartPhotoKey(cat: string): PartPhotoKey {
  switch (cat) {
    case 'CPU': return 'cpu';
    case 'GPU': return 'gpu';
    case 'MOTHERBOARD': return 'motherboard';
    case 'RAM': return 'ram';
    case 'STORAGE': return 'storage';
    case 'PSU': return 'psu';
    case 'CASE_COOLER': return 'case';
    default: return 'cpu';
  }
}

export function getPartPhotoUrl(key: PartPhotoKey): string {
  return `${import.meta.env.BASE_URL}parts/${key}.png`;
}
