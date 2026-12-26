import { CharacterPalette } from '../graphics/SpriteGenerator';

export interface ShopThemeItem {
  id: string;
  name: string;
  price: number;
  wallColor: string;
  awningColor: string;
  floorTone: string;
  note: string;
}

export interface PlayerSkinItem {
  id: string;
  name: string;
  price: number;
  note: string;
  palette: CharacterPalette;
}

export const SHOP_THEMES: ShopThemeItem[] = [
  {
    id: 'classic',
    name: 'Klassik Mis',
    price: 0,
    wallColor: '#36414f',
    awningColor: '#d9822b',
    floorTone: '#2a241d',
    note: 'Standart emalatxana',
  },
  {
    id: 'graphite_steel',
    name: 'Qrafit Polad',
    price: 1200,
    wallColor: '#2a3038',
    awningColor: '#60748a',
    floorTone: '#232830',
    note: 'Sənaye üslubu',
  },
  {
    id: 'emerald_lab',
    name: 'Zümrüd Lab',
    price: 2800,
    wallColor: '#1f332c',
    awningColor: '#2ea043',
    floorTone: '#1b2622',
    note: 'Təmiz laboratoriya',
  },
  {
    id: 'cobalt_studio',
    name: 'Kobalt Studiya',
    price: 4800,
    wallColor: '#223144',
    awningColor: '#3b82f6',
    floorTone: '#1d242e',
    note: 'Mühəndis zalı',
  },
  {
    id: 'obsidian_gold',
    name: 'Obsidian Qızıl',
    price: 9500,
    wallColor: '#1d1d21',
    awningColor: '#c9a227',
    floorTone: '#26231c',
    note: 'Premium salon',
  },
  {
    id: 'arctic_minimal',
    name: 'Arktik Minimal',
    price: 14500,
    wallColor: '#3f4954',
    awningColor: '#cbd5e1',
    floorTone: '#2d333b',
    note: 'Aydın memarlıq',
  },
];

export const PLAYER_SKINS: PlayerSkinItem[] = [
  {
    id: 'classic',
    name: 'Usta Mis',
    price: 0,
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
];

export function getShopTheme(id?: string): ShopThemeItem {
  return SHOP_THEMES.find((t) => t.id === id) ?? SHOP_THEMES[0];
}

export function getPlayerSkin(id?: string): PlayerSkinItem {
  return PLAYER_SKINS.find((s) => s.id === id) ?? PLAYER_SKINS[0];
}
