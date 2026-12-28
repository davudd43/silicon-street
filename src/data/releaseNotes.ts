export const GAME_VERSION = '2.8.0';

export interface ReleaseNoteConfig {
  version: string;
  title: string;
  giftSpecId: string | null;
  giftQty: number;
  giftLabel: string;
  highlights: readonly string[];
}

export const LATEST_RELEASE: ReleaseNoteConfig = {
  version: GAME_VERSION,
  title: 'Yeni Güncəlləmə',
  giftSpecId: null,
  giftQty: 0,
  giftLabel: '',
  highlights: [
    'Hesab / Canlı menyusundan oyunçu adını istədiyin vaxt dəyişə bilərsən',
    'Ad dəyişdikdə filiallar, liderlər, vitrinlər və çat avtomatik yenilənir',
    'Qadağan olunmuş sözlər olan oyunçu adları *** ilə gizlədilir',
  ],
};
