import { MarketNewsEvent } from '../types/models';

export const CUSTOMER_NAMES_AZ = [
  'Kamran',
  'Rəşad',
  'Tural',
  'Elmir',
  'Sənan',
  'Nihad',
  'Vüsal',
  'Elnur',
  'Cavid',
  'Orxan',
  'İlkin',
  'Murad',
  'Fərid',
  'Zaur',
  'Emil',
  'Samir',
  'Nicat',
  'Ayaz',
  'Məhəmməd',
  'Kənan',
];

export const SELL_DIALOGUES_AZ = {
  clean: [
    'Salam usta, öz kompüterimdən çıxarmışam, təzə kimidir. Yoxla, razılaşaq.',
    'Yüksəltmə elədim deyə satıram. Cəmi bir il işləyib, problemsizdir.',
    'Təcili pul lazımdır, səliqəli detal verirəm. Qiyməti öldürmə.',
  ],
  risky: [
    'Qardaş, xaricdən gətiriblər, test etməyə vaxtım olmadı. İstəyirsənsə al.',
    'Oyunda bir az qızır deyəsən, amma normal işləyir. Ucuz verirəm.',
    'Zəmanət yoxdur, mənim adıma yoxdur, sadəcə satıram.',
  ],
  scammer: [
    'And içirəm orijinaldır, qutusunu atmışam. Yoxlamağa nə ehtiyac var?',
    'Tələsirəm, tez pulu ver gedim. Bu qiymətə belə model tapmarsan.',
    'BIOS-u təzə yeniləmişəm, raket kimi işləyir. Alsan uduzmarsan.',
  ],
};

export const ORDER_TEMPLATES_AZ = [
  {
    purpose: 'Büdcəli ev və internet kompüteri',
    minBenchmark: 42,
    minRamGb: 8,
    budget: 850,
    preferredCategory: 'OFFICE' as const,
  },
  {
    purpose: 'Ofis və dərs üçün səssiz sistem',
    minBenchmark: 55,
    minRamGb: 16,
    budget: 1050,
    preferredCategory: 'OFFICE' as const,
  },
  {
    purpose: '1080p CS2 və Valorant oyun kompüteri',
    minBenchmark: 76,
    minRamGb: 16,
    budget: 1450,
    preferredCategory: 'GAMING' as const,
  },
  {
    purpose: 'Qrafik dizayn və montaj iş stansiyası',
    minBenchmark: 95,
    minRamGb: 32,
    budget: 2650,
    preferredCategory: 'WORKSTATION' as const,
  },
  {
    purpose: '1440p yüksək FPS oyun sistemi',
    minBenchmark: 118,
    minRamGb: 32,
    budget: 3450,
    preferredCategory: 'GAMING' as const,
  },
  {
    purpose: '3D render və ağır yayım sistemi',
    minBenchmark: 138,
    minRamGb: 32,
    budget: 4800,
    preferredCategory: 'WORKSTATION' as const,
  },
];

export const MARKET_NEWS_POOL: Omit<MarketNewsEvent, 'id' | 'day' | 'expiresDay'>[] = [
  {
    title: 'Kripto dalğası yenidən qalxdı',
    description: 'Ekran kartlarına tələbat kəskin artdı. Topdan stoklar azalır.',
    multipliers: { GPU: 1.55, PSU: 1.2 },
    stockMultiplier: 0.7,
  },
  {
    title: 'Yaddaş zavodunda elektrik qəzası',
    description: 'SSD və RAM istehsalı 2 günlüyə dayandı. Qiymətlər bahalaşdı.',
    multipliers: { STORAGE: 1.48, RAM: 1.35 },
    stockMultiplier: 0.75,
  },
  {
    title: 'Yeni nəsil prosessor buraxılışı',
    description: 'Köhnə prosessor və ana platalarda ciddi ucuzlaşma başladı.',
    multipliers: { CPU: 0.78, MOTHERBOARD: 0.85 },
    stockMultiplier: 1.3,
  },
  {
    title: 'Gömrükdə böyük texnika partiyası açıldı',
    description: 'Məhəllədə bol detal var. Korpus və qida blokları ucuzlaşdı.',
    multipliers: { CASE_COOLER: 0.76, PSU: 0.82 },
    stockMultiplier: 1.4,
  },
  {
    title: 'Mayninq fermaları bağlandı',
    description: 'İkinci əl bazarına ucuz, lakin yorğun ekran kartları axışır.',
    multipliers: { GPU: 0.72 },
    stockMultiplier: 1.25,
  },
  {
    title: 'Oyun turniri mövsümü başladı',
    description: 'Müştərilər hazır oyun kompüteri və güclü soyutma axtarır.',
    multipliers: { GPU: 1.24, CPU: 1.2, CASE_COOLER: 1.3 },
    stockMultiplier: 0.9,
  },
];

export const SHADY_DEALER_LINES_AZ = [
  'Sakit ol, burada çəkiliş yoxdur. Sənədsiz maldır, bazarın yarı qiymətinə verirəm.',
  'Yoxlama reydi düşsə vitrində saxlama, yoxsa ağır cərimə kəsərlər.',
  'Limandan düşüb, sənəd soruşma. Alırsansa tez seç.',
];

export const RIVAL_CHAT_LINES_AZ = [
  'Gömrük hərracında bu gün ağır GPU paleti olacaq, hazır olun.',
  'Kimdə təmiz B550 ana plata var? Mərkəzi Prospektə gətirin, yaxşı qiymətə alıram.',
  'Ehtiyatlı olun, məhəllədə saxta BIOS yazılmış RX 580 kartları fırlanır.',
  'Qida blokuna qənaət eləməyin, dünən bir müştəri yanmış sistemlə qayıtdı.',
];
