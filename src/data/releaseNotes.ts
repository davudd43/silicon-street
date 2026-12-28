export const GAME_VERSION = '3.0.0';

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
    'Xüsusi çatda (DM) yeni mesaj gələndə yazılan mətn və fokus artıq silinmir',
    'Bütün pəncərələrdə qaranlıq (dark) scrollbar stili qorunur',
    'Giriş ekranı və Kataloqa qeyri-kommersiya və əmtəə nişanı qeydi əlavə olundu',
    'Söyüş və uyğunsuz söz filtri genişləndirildi, ad və mesajlarda avtomatik sansürlənir',
    'Bu güncəlləmədəki töhfələrinə görə vegax-a təşəkkürlər!',
  ],
};
