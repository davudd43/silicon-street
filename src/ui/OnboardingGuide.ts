import { TILE_SIZE } from '../data/neighborhoodMap';

export interface GuideStep {
  id: string;
  badge: string;
  title: string;
  description: string;
  focusX: number;
  focusY: number;
  boxW: number;
  boxH: number;
  zoom: number;
  revealPlotId?: number;
}

export const ONBOARDING_STEPS: GuideStep[] = [
  {
    id: 'shop-intro',
    badge: '1 / 8 · DÜKANIN',
    title: 'Emalatxana #1',
    description: 'WASD və ya yerə kliklə gəz, siçan təkəri ilə yaxınlaşdır.',
    focusX: 8 * TILE_SIZE,
    focusY: 7 * TILE_SIZE,
    boxW: 8 * TILE_SIZE,
    boxH: 6 * TILE_SIZE,
    zoom: 1.45,
    revealPlotId: 1,
  },
  {
    id: 'cash-counter',
    badge: '2 / 8 · KASSA',
    title: 'Müştəri Masası [E]',
    description: 'Müştərilər burada detal satır, vitrindən alır və ya PC sifariş edir.',
    focusX: 5.5 * TILE_SIZE,
    focusY: 7.5 * TILE_SIZE,
    boxW: 48,
    boxH: 56,
    zoom: 1.9,
    revealPlotId: 1,
  },
  {
    id: 'test-bench',
    badge: '3 / 8 · TEST STENDİ',
    title: 'Diaqnostika və Lehim',
    description: 'Vintləri açıb saxta çipləri tut, multimetrlə ölç və nasaz detalı təmir et.',
    focusX: 6.5 * TILE_SIZE,
    focusY: 5.5 * TILE_SIZE,
    boxW: 44,
    boxH: 44,
    zoom: 1.95,
    revealPlotId: 1,
  },
  {
    id: 'pc-and-shelves',
    badge: '4 / 8 · YIĞIM VƏ VİTRİN',
    title: 'PC Yığımı [B] və Vitrin [I]',
    description: '7 uyğun detaldan kompüter yığ, malları vitrin rəflərinə düzüb qiymət qoy.',
    focusX: 8.5 * TILE_SIZE,
    focusY: 6.5 * TILE_SIZE,
    boxW: 156,
    boxH: 100,
    zoom: 1.85,
    revealPlotId: 1,
  },
  {
    id: 'wholesale-depot',
    badge: '5 / 8 · TOPDAN ANBAR',
    title: 'Təzə Detallar və Ləvazimat',
    description: 'Çatışmayan zavod detallarını və lehim ehtiyatlarını buradan al.',
    focusX: 56.5 * TILE_SIZE,
    focusY: 34.5 * TILE_SIZE,
    boxW: 9 * TILE_SIZE,
    boxH: 7 * TILE_SIZE,
    zoom: 1.3,
  },
  {
    id: 'customs-auction',
    badge: '6 / 8 · GÖMRÜK (14:00)',
    title: 'Canlı Konteyner Hərracı',
    description: 'Hər gün 14:00-da qarışıq texnika paletləri uğrunda rəqiblərlə yarış.',
    focusX: 53.5 * TILE_SIZE,
    focusY: 16 * TILE_SIZE,
    boxW: 160,
    boxH: 90,
    zoom: 1.35,
  },
  {
    id: 'branches-and-rivals',
    badge: '7 / 8 · PROSPEKT',
    title: 'Rəqiblər və Yeni Filiallar',
    description: 'Rəqib vitrinindən mal al, boş obyektlərdə yeni filial açıb kassir götür.',
    focusX: 14 * TILE_SIZE,
    focusY: 19.5 * TILE_SIZE,
    boxW: 18 * TILE_SIZE,
    boxH: 7 * TILE_SIZE,
    zoom: 1.15,
    revealPlotId: 5,
  },
  {
    id: 'back-alley',
    badge: '8 / 8 · ARXA KÜÇƏ (20:00)',
    title: 'Gecə Bazarı',
    description: '20:00-dan sonra ucuz sənədsiz mal al, amma gündüz reydindən qorun.',
    focusX: 9 * TILE_SIZE,
    focusY: 40.5 * TILE_SIZE,
    boxW: 12 * TILE_SIZE,
    boxH: 6 * TILE_SIZE,
    zoom: 1.35,
  },
];

const GUIDE_STORAGE_KEY = 'silicon_street_guide_seen_v1';

export function hasSeenOnboardingGuide(): boolean {
  try {
    return localStorage.getItem(GUIDE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function markOnboardingGuideSeen(): void {
  try {
    localStorage.setItem(GUIDE_STORAGE_KEY, '1');
  } catch {
    // ignore
  }
}
