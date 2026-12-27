import { CharacterPalette } from '../graphics/SpriteGenerator';

export type CosmeticRarity = 'ADI' | 'NADIR' | 'EFSANEVI' | 'MIFIK' | 'OZEL';
export type CosmeticBadge = 'FOUNDER' | 'GITHUB' | 'OG';

export interface ShopThemeItem {
  id: string;
  name: string;
  price: number;
  rarity: CosmeticRarity;
  exclusive?: CosmeticBadge;
  badgeKind?: CosmeticBadge;
  wallColor: string;
  awningColor: string;
  floorTone: string;
  note: string;
}

export interface PlayerSkinItem {
  id: string;
  name: string;
  price: number;
  rarity: CosmeticRarity;
  exclusive?: CosmeticBadge;
  badgeKind?: CosmeticBadge;
  note: string;
  palette: CharacterPalette;
}

export const SHOP_THEMES: ShopThemeItem[] = [
  {
    id: 'classic',
    name: 'Klassik Mis',
    price: 0,
    rarity: 'ADI',
    wallColor: '#36414f',
    awningColor: '#d9822b',
    floorTone: '#2a241d',
    note: 'Standart emalatxana',
  },
  {
    id: 'graphite_steel',
    name: 'Qrafit Polad',
    price: 1200,
    rarity: 'ADI',
    wallColor: '#2a3038',
    awningColor: '#60748a',
    floorTone: '#232830',
    note: 'Sənaye üslubu',
  },
  {
    id: 'rose_atelier',
    name: 'Qızılgül Atelye',
    price: 2000,
    rarity: 'ADI',
    wallColor: '#3d2431',
    awningColor: '#e26b9a',
    floorTone: '#291b22',
    note: 'Çəhrayı dizayn',
  },
  {
    id: 'emerald_lab',
    name: 'Zümrüd Lab',
    price: 2800,
    rarity: 'ADI',
    wallColor: '#1f332c',
    awningColor: '#2ea043',
    floorTone: '#1b2622',
    note: 'Təmiz laboratoriya',
  },
  {
    id: 'cobalt_studio',
    name: 'Kobalt Studiya',
    price: 4800,
    rarity: 'ADI',
    wallColor: '#223144',
    awningColor: '#3b82f6',
    floorTone: '#1d242e',
    note: 'Mühəndis zalı',
  },
  {
    id: 'obsidian_gold',
    name: 'Obsidian Qızıl',
    price: 9500,
    rarity: 'NADIR',
    wallColor: '#1d1d21',
    awningColor: '#c9a227',
    floorTone: '#26231c',
    note: 'Premium salon',
  },
  {
    id: 'arctic_minimal',
    name: 'Arktik Minimal',
    price: 14500,
    rarity: 'NADIR',
    wallColor: '#3f4954',
    awningColor: '#cbd5e1',
    floorTone: '#2d333b',
    note: 'Aydın memarlıq',
  },
  {
    id: 'carbon_titanium',
    name: 'Karbon Firuzə',
    price: 200000,
    rarity: 'NADIR',
    wallColor: '#132026',
    awningColor: '#12b8c4',
    floorTone: '#1b2830',
    note: 'Məhdud buraxılış',
  },
  {
    id: 'imperial_bronze',
    name: 'İmperial Yaqut',
    price: 500000,
    rarity: 'EFSANEVI',
    wallColor: '#3b131b',
    awningColor: '#e5913e',
    floorTone: '#29171b',
    note: 'Kolleksiya seriyası',
  },
  {
    id: 'sovereign_gold',
    name: 'Suveren Qızıl',
    price: 1000000,
    rarity: 'MIFIK',
    wallColor: '#141923',
    awningColor: '#ffd04d',
    floorTone: '#2d2412',
    note: 'Milyonçu salonu',
  },
  {
    id: 'platinum_monolith',
    name: 'Buz Platin',
    price: 2500000,
    rarity: 'MIFIK',
    wallColor: '#0e1729',
    awningColor: '#7de2ff',
    floorTone: '#1d2b3d',
    note: 'Tək nümunəlik bina',
  },
  {
    id: 'founder_hq',
    name: 'Founder Qərargahı',
    price: 0,
    rarity: 'OZEL',
    exclusive: 'FOUNDER',
    badgeKind: 'FOUNDER',
    wallColor: '#0c1017',
    awningColor: '#ffbe2e',
    floorTone: '#1f1a11',
    note: 'Yalnız oyun qurucusu',
  },
  {
    id: 'github_hq',
    name: 'GitHub Emalatxanası',
    price: 0,
    rarity: 'OZEL',
    exclusive: 'GITHUB',
    badgeKind: 'GITHUB',
    wallColor: '#0d1117',
    awningColor: '#f0f6fc',
    floorTone: '#1b2028',
    note: 'GitHub töhfəçisi',
  },
  {
    id: 'og_pioneer_hq',
    name: 'İlk Üçlük Salonu',
    price: 0,
    rarity: 'OZEL',
    exclusive: 'OG',
    badgeKind: 'OG',
    wallColor: '#12232b',
    awningColor: '#4fd1c5',
    floorTone: '#19252b',
    note: 'İlk 3 oyunçu hədiyyəsi',
  },
];

export const PLAYER_SKINS: PlayerSkinItem[] = [
  {
    id: 'classic',
    name: 'Usta Mis',
    price: 0,
    rarity: 'ADI',
    note: 'Standart forma',
    palette: {
      skin: '#eac09e',
      hair: '#1a1918',
      jacket: '#d9822b',
      shirt: '#e6edf3',
      pants: '#232c38',
      shoes: '#11151a',
    },
  },
  {
    id: 'midnight_ops',
    name: 'Gecə Mühəndisi',
    price: 900,
    rarity: 'ADI',
    note: 'Tünd texnik dəsti',
    palette: {
      skin: '#eac09e',
      hair: '#141414',
      jacket: '#263240',
      shirt: '#94a3b8',
      pants: '#12171d',
      shoes: '#090b0e',
    },
  },
  {
    id: 'rose_tech',
    name: 'Çəhrayı Usta',
    price: 1400,
    rarity: 'ADI',
    note: 'Çəhrayı forma',
    palette: {
      skin: '#eac09e',
      hair: '#24181f',
      jacket: '#e26b9a',
      shirt: '#fde8f0',
      pants: '#281d24',
      shoes: '#140e12',
    },
  },
  {
    id: 'forest_tech',
    name: 'Yaşıl Texnik',
    price: 1900,
    rarity: 'ADI',
    note: 'Dəstək servisi',
    palette: {
      skin: '#eac09e',
      hair: '#241b14',
      jacket: '#2ea043',
      shirt: '#e6f4ea',
      pants: '#1f2924',
      shoes: '#0f1411',
    },
  },
  {
    id: 'crimson_pro',
    name: 'Qırmızı Pro',
    price: 3600,
    rarity: 'ADI',
    note: 'Overclock ustası',
    palette: {
      skin: '#eac09e',
      hair: '#1a1918',
      jacket: '#b83b36',
      shirt: '#f1f5f9',
      pants: '#1e1c20',
      shoes: '#0d0c0e',
    },
  },
  {
    id: 'slate_exec',
    name: 'Şifer Direktor',
    price: 7200,
    rarity: 'NADIR',
    note: 'Şəbəkə sahibi',
    palette: {
      skin: '#eac09e',
      hair: '#2b241d',
      jacket: '#4f6d8a',
      shirt: '#e2e8f0',
      pants: '#1d242d',
      shoes: '#0e1116',
    },
  },
  {
    id: 'gold_legend',
    name: 'Qızıl Əfsanə',
    price: 18000,
    rarity: 'NADIR',
    note: 'Fləqman kolleksiyası',
    palette: {
      skin: '#eac09e',
      hair: '#1a1918',
      jacket: '#c9a227',
      shirt: '#18181b',
      pants: '#18181b',
      shoes: '#3b2f10',
    },
  },
  {
    id: 'obsidian_baron',
    name: 'Firuzə Baron',
    price: 200000,
    rarity: 'NADIR',
    note: 'Nadir seriya',
    palette: {
      skin: '#eac09e',
      hair: '#1e293b',
      jacket: '#0ea5b7',
      shirt: '#e0f7fa',
      pants: '#111827',
      shoes: '#0891b2',
    },
  },
  {
    id: 'emerald_magnate',
    name: 'Zümrüd Maqnat',
    price: 500000,
    rarity: 'EFSANEVI',
    note: 'Əfsanəvi kostyum',
    palette: {
      skin: '#eac09e',
      hair: '#1a1612',
      jacket: '#10b981',
      shirt: '#ffd04d',
      pants: '#0d1f19',
      shoes: '#b48a1e',
    },
  },
  {
    id: 'sovereign_founder',
    name: 'Suveren Qurucu',
    price: 1000000,
    rarity: 'MIFIK',
    note: 'Milyonçu geyimi',
    palette: {
      skin: '#eac09e',
      hair: '#2b1016',
      jacket: '#ffd04d',
      shirt: '#7a1c28',
      pants: '#141923',
      shoes: '#e5b842',
    },
  },
  {
    id: 'platinum_architect',
    name: 'Buz Memar',
    price: 2500000,
    rarity: 'MIFIK',
    note: 'Ən nadir görünüş',
    palette: {
      skin: '#eac09e',
      hair: '#e2f4ff',
      jacket: '#dff6ff',
      shirt: '#22c7eb',
      pants: '#0e1729',
      shoes: '#7de2ff',
    },
  },
  {
    id: 'founder_skin',
    name: 'Oyun Qurucusu',
    price: 0,
    rarity: 'OZEL',
    exclusive: 'FOUNDER',
    badgeKind: 'FOUNDER',
    note: 'Yalnız Fazil (Founder)',
    palette: {
      skin: '#eac09e',
      hair: '#121318',
      jacket: '#14171f',
      shirt: '#ffbe2e',
      pants: '#0d1016',
      shoes: '#d99b1e',
    },
  },
  {
    id: 'github_contrib',
    name: 'GitHub Töhfəçisi',
    price: 0,
    rarity: 'OZEL',
    exclusive: 'GITHUB',
    badgeKind: 'GITHUB',
    note: 'GitHub qatqı mükafatı',
    palette: {
      skin: '#eac09e',
      hair: '#0d1117',
      jacket: '#0d1117',
      shirt: '#ffffff',
      pants: '#161b22',
      shoes: '#f0f6fc',
    },
  },
  {
    id: 'og_pioneer',
    name: 'İlk Üçlük OG',
    price: 0,
    rarity: 'OZEL',
    exclusive: 'OG',
    badgeKind: 'OG',
    note: 'İlk 3 oyunçu hədiyyəsi',
    palette: {
      skin: '#eac09e',
      hair: '#10181d',
      jacket: '#132a2e',
      shirt: '#5ce1e6',
      pants: '#0d1518',
      shoes: '#e09f3e',
    },
  },
];

export function getShopTheme(id?: string): ShopThemeItem {
  return SHOP_THEMES.find((t) => t.id === id) ?? SHOP_THEMES[0];
}

export function getPlayerSkin(id?: string): PlayerSkinItem {
  return PLAYER_SKINS.find((s) => s.id === id) ?? PLAYER_SKINS[0];
}
