import { CharacterPalette } from '../graphics/SpriteGenerator';

export type CosmeticRarity = 'ADI' | 'NADIR' | 'EFSANEVI' | 'MIFIK';

export interface ShopThemeItem {
  id: string;
  name: string;
  price: number;
  rarity: CosmeticRarity;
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
    name: 'Karbon Titan',
    price: 200000,
    rarity: 'NADIR',
    wallColor: '#16191d',
    awningColor: '#8b98a8',
    floorTone: '#1f2328',
    note: 'Məhdud buraxılış',
  },
  {
    id: 'imperial_bronze',
    name: 'İmperial Tunc',
    price: 500000,
    rarity: 'EFSANEVI',
    wallColor: '#241c16',
    awningColor: '#b87333',
    floorTone: '#2e231a',
    note: 'Kolleksiya seriyası',
  },
  {
    id: 'sovereign_gold',
    name: 'Suveren Qızıl',
    price: 1000000,
    rarity: 'MIFIK',
    wallColor: '#171410',
    awningColor: '#e5b842',
    floorTone: '#2a2415',
    note: 'Milyonçu salonu',
  },
  {
    id: 'platinum_monolith',
    name: 'Platin Monolit',
    price: 2500000,
    rarity: 'MIFIK',
    wallColor: '#121518',
    awningColor: '#e8eef5',
    floorTone: '#1f252b',
    note: 'Tək nümunəlik bina',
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
    name: 'Obsidian Baron',
    price: 200000,
    rarity: 'NADIR',
    note: 'Nadir seriya',
    palette: {
      skin: '#eac09e',
      hair: '#0f1115',
      jacket: '#17191d',
      shirt: '#b87333',
      pants: '#0d0f12',
      shoes: '#2b1e14',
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
      hair: '#161412',
      jacket: '#144d35',
      shirt: '#e5b842',
      pants: '#0f1a15',
      shoes: '#1c180f',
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
      hair: '#121212',
      jacket: '#e5b842',
      shirt: '#f8fafc',
      pants: '#121417',
      shoes: '#523f10',
    },
  },
  {
    id: 'platinum_architect',
    name: 'Platin Memar',
    price: 2500000,
    rarity: 'MIFIK',
    note: 'Ən nadir görünüş',
    palette: {
      skin: '#eac09e',
      hair: '#cfd8e3',
      jacket: '#dce4ee',
      shirt: '#171b21',
      pants: '#111419',
      shoes: '#475569',
    },
  },
];

export function getShopTheme(id?: string): ShopThemeItem {
  return SHOP_THEMES.find((t) => t.id === id) ?? SHOP_THEMES[0];
}

export function getPlayerSkin(id?: string): PlayerSkinItem {
  return PLAYER_SKINS.find((s) => s.id === id) ?? PLAYER_SKINS[0];
}
