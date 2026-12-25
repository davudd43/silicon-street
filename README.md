# Silikon Məhəlləsi

Quş baxışı (2D top-down) online kompüter mağazası, diaqnostika emalatxanası və məhəllə biznes simulyatoru.

## Əsas Mexanikalar
* **4 mərhələli Test və Təmir Stendi**: Soyuducunun 4 vintini açıb çipin üzərindəki lazer kodunu oxu (saxta BIOS yazılmış ekran kartlarını aşkarla), multimetrlə `12V / 5V / Vcore / VRAM / BIOS` xətlərini ölç, stress testi işə sal, termopasta yenilə və kondensator/MOSFET lehimlə.
* **Real PC Yığım və Uyğunluq Yoxlaması**: Soket (`AM4`, `AM5`, `LGA1200`, `LGA1700`), `DDR4/DDR5`, korpus ölçüsü, qida bloku gücü (Watt) və soyutma hesablanır. Ucuz Çin qida bloku və ya nasaz detal qoysan, müştəri 1 gün sonra qəzəbli şəkildə dükana qayıdır və pulunu geri alır.
* **Canlı Məhəllə və Çoxlu Filial**: 12 obyekt, `Ustalar Döngəsi`, `Mərkəzi Prospekt`, `Gömrük Meydanı` (saat 14:00 canlı konteyner hərracı), `Topdan Anbar` və `Arxa Küçə` (20:00 sonra sənədsiz gecə bazarı və reyd riski). Boş obyektləri icarəyə götürüb öz filiallarını aç, kassir/usta/müdir işə götür.
* **Hybrid Online (Supabase)**: Açar olmadan yerli simulyasiyada (4 rəqib mağaza ilə) işləyir; Supabase açarları daxil edilən kimi real oyunçular eyni məhəllədə canlı gəzir, vitrinlərdən alış-veriş edir və hərracda yarışır.

## Lokal İşlətmə
```bash
npm install
npm run dev
npm test
npm run build
```

## Supabase Quraşdırılması (Online Rejim)
1. Supabase-də yeni layihə aç.
2. SQL Editor bölməsində `supabase/schema.sql` faylının məzmununu işə sal.
3. Oyunda sağ üst menyudakı **Yerli Məhəllə** düyməsini açıb `Project URL` və `Anon Key` dəyərlərini yaz və ya GitHub repo Secrets bölməsinə `VITE_SUPABASE_URL` və `VITE_SUPABASE_ANON_KEY` kimi əlavə et.

## GitHub Pages ilə Canlıya Açma
1. Bu qovluğu GitHub reposuna `main` branch kimi göndər.
2. GitHub repo ayarlarında **Settings > Pages > Source** bölməsində **GitHub Actions** seç.
3. `.github/workflows/deploy.yml` avtomatik olaraq `dist/` qovluğunu canlıya çıxaracaq. `vite.config.ts` içində `base: './'` təyin olunduğuna görə istənilən subpath üzərində problemsiz işləyir.
