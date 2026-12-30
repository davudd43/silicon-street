export const GAME_VERSION = '4.1.0';

export interface ReleaseGiftItem {
  specId: string;
  qty: number;
  label: string;
}

export interface ReleaseNoteConfig {
  version: string;
  title: string;
  giftSpecId: string | null;
  giftQty: number;
  giftLabel: string;
  gifts?: readonly ReleaseGiftItem[];
  contributors?: readonly string[];
  highlights: readonly string[];
}

export const RELEASE_3_0_0: ReleaseNoteConfig = {
  version: '3.0.0',
  title: 'Əvvəlki Güncəlləmə',
  giftSpecId: null,
  giftQty: 0,
  giftLabel: '',
  contributors: ['fazilmemmedzade', 'xv3gasx'],
  highlights: [
    'Xüsusi çatda (DM) yeni mesaj gələndə yazılan mətn və fokus artıq silinmir',
    'Bütün pəncərələrdə qaranlıq (dark) scrollbar stili qorunur',
    'Giriş ekranı və Kataloqa qeyri-kommersiya və əmtəə nişanı qeydi əlavə olundu',
    'Söyüş və uyğunsuz söz filtri genişləndirildi, ad və mesajlarda avtomatik sansürlənir',
    'Bu güncəlləmədəki töhfələrinə görə vegax-a təşəkkürlər!',
  ],
};

export const RELEASE_4_0_0: ReleaseNoteConfig = {
  version: '4.0.0',
  title: 'Böyük Güncəlləmə',
  giftSpecId: 'gpu-rtx-5080',
  giftQty: 3,
  giftLabel: 'v4.0.0 Fləqman Dəsti (Ryzen 9 9950X3D + RTX 5080 + X870E)',
  gifts: [
    { specId: 'cpu-r9-9950x3d', qty: 1, label: 'AMD Ryzen 9 9950X3D' },
    { specId: 'gpu-rtx-5080', qty: 1, label: 'RTX 5080 16GB' },
    { specId: 'mb-x870e-apex', qty: 1, label: 'X870E Crosshair Extreme' },
  ],
  contributors: ['fazilmemmedzade', 'xv3gasx'],
  highlights: [
    '3 mərtəbəli dükan yüksəltmələri (1F / 2F / 3F), gəzilə bilən pilləkən və çöldən 2F/3F bina görünüşü',
    '8 işçi rolu (çoxlu 2×/3× heyət, yeni Marketoloq, Mühafizəçi və VIP Konsultant) və 3F filial şərti',
    'Realistik Bakı AZN detal qiymətləri (RTX 5090: 8,500 ₼), 45K–1.8M ₼ lüks skinlər və 1.20×–1.38× PC satış balansı',
    'İnflyasiya tarazlaması: alıcılıq gücü və liderlik sırası qorunaraq kassalar pilləli yeniləndi (0–10K: 1:1, 10K–100K: ÷2, 100K–1M: ÷3, 1M+: ÷10)',
    'Pulsuz v4.0.0 Fləqman Hədiyyə Dəsti: 1× Ryzen 9 9950X3D + 1× RTX 5080 16GB + 1× X870E Crosshair Extreme',
    '3 mərtəbəli dükan, 8 işçi rolu və iqtisadi balans töhfələrinə görə vegax-a təşəkkürlər!',
  ],
};

export const LATEST_RELEASE: ReleaseNoteConfig = {
  version: GAME_VERSION,
  title: 'Filial Limiti və İdarəetmə Güncəlləməsi',
  giftSpecId: null,
  giftQty: 0,
  giftLabel: '',
  contributors: ['fazilmemmedzade', 'davudd43'],
  highlights: [
    'Hesab başına maksimum filial limiti 7-dən 5-ə endirildi; əvvəl 7 filialı olan oyunçuların ən zəif axınlı 2 filialı alınaraq real xərci (3F + heyət + 6/7-ci filial depoziti) kassaya kompensasiya edildi',
    'Azərbaycan klaviaturası (W/Ü) dəstəyi, maneələrdən keçən ağıllı yol tapma (BFS) və pəncərə dəyişəndə avtomatik dayanma əlavə olundu',
    'Mobil ekran və toxunuşlu idarəetmə optimizasiyaları tətbiq edildi',
    'İdarəetmə və mobil düzəlişlərə görə @davudd43-ə təşəkkürlər!',
  ],
};

export const RELEASE_HISTORY: readonly ReleaseNoteConfig[] = [
  LATEST_RELEASE,
  RELEASE_4_0_0,
  RELEASE_3_0_0,
];
