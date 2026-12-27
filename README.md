# Silikon Məhəlləsi

2D quş baxışı (top-down) online kompüter mağazası, diaqnostika emalatxanası və məhəllə biznes simulyatoru.

Canlı versiya: [fazilmemmedzade.github.io/silicon-street](https://fazilmemmedzade.github.io/silicon-street/)

## Ekran Görüntüləri

| Məhəllə və Dükan | Filiallar və İdarəetmə (ERP) |
| --- | --- |
| ![Məhəllə və Dükan](docs/screenshots/01-main-world.png) | ![Filiallar və İdarəetmə](docs/screenshots/02-shop-erp.png) |

| PC Yığım Masası | Detallar və Güc Kataloqu |
| --- | --- |
| ![PC Yığım Masası](docs/screenshots/03-pc-builder.png) | ![Detallar və Güc Kataloqu](docs/screenshots/04-parts-catalog.png) |

| Dizayn Mağazası (Dükan) | Xarakter Dizaynı |
| --- | --- |
| ![Dizayn Mağazası](docs/screenshots/05-design-store.png) | ![Xarakter Dizaynı](docs/screenshots/07-character-design.png) |

| Liderlər Cədvəli (Online) |
| --- |
| ![Liderlər Cədvəli](docs/screenshots/06-leaderboard.png) |

## Əsas Mexanikalar

* **4 Mərhələli Test və Təmir Stendi**: Soyuducunun 4 vintini açıb lazer çip kodu ilə saxta BIOS yazılmış GPU-nu aşkarla, multimetrlə `12V / 5V / Vcore / VRAM / BIOS` xətlərini ölç, stress testi işə sal, termopasta yenilə, kondensator/MOSFET lehimlə və pulsuz `BIOS Yaz`.
* **PC Yığım Masası (`B`)**: 60 detal (`RTX 5090 32GB`, `Core Ultra 9 285K`, `Ryzen 9 9950X3D`, `Z890 Meg Godlike DDR5`, `128GB DDR5`, `1600W 80+ Titanium`, `Full Tower Custom Water Loop` və s.). Soket (`AM4`, `AM5`, `LGA1200`, `LGA1700`), `DDR4/DDR5`, korpus ölçüsü, PSU gücü (Watt) və soyutma yoxlanılır. Açılışda anbardakı ən güclü uyğun detallar avtomatik doldurulur, uyğunsuz və ya xarab detallar üçün dəqiq səbəb və `Təmir` düyməsi çıxır. **Ən Güclünü Al və Yığ** yalnız çatışmayan fləqman detalları alır. Riskli yığım satsan, müştəri 1 gün sonra qəzəbli qayıdıb pulunu geri alır.
* **77×58 Məhəllə və 32 Obyekt**: `Ustalar Döngəsi`, `Mərkəzi Prospekt`, `Gömrük Meydanı`, `Topdan Anbar`, `Məhəllə Parkı` və `Arxa Küçə`. Bot dükanları bağlıdır; bütün obyektlər eyni `8×6` ölçüdədir və oyunçular üçün alına biləndir (bir hesabla maksimum `7` filial). Saat `20:00` sonrası Arxa Küçədə 4 ayrı gecə bazarı satıcısı açılır (`GPU Qaçaqçısı`, `Fləqman CPU & Plata`, `RAM, Disk, PSU & Soyutma`, `Gecə Hurdası`) və reyd riski var.
* **Filiallar və İşçilər (`I`)**: Boş obyektləri icarəyə götürüb öz filiallarını aç, hər filialın vitrin rəflərini ayrı idarə et. `Kassir`, `Usta` və `Müdir` işə götür. İstənilən filialı **Burax** və ya işçini **İşdən çıxar** (tam silmə, pul qaytarılmır; vitrindəki mallar anbara qayıdır). Pul 100 ₼ altına düşəndə **Təcili Qazanc** bölməsi açılır.
* **Dizayn Mağazası (`M`) və Hədiyyələr**: Dükan temaları və xarakter skinləri (`4.5M`, `7M`, `10M`, `15M ₼` fərqli Vulkan / Səhra / Mərmər / Karbon F1 dəstləri daxil) online sinxronlaşır. Bütün oyunçular üçün pulsuz **Qış Hədiyyəsi** (`Qış Ustası` skini, `Qış Emalatxanası` filialı və `20× RTX 5090 32GB`). `Founder`, `GitHub Töhfəçisi` və `OG` eksklüziv görünüşləri dəstəklənir.
* **Liderlər Cədvəli (`L`), Dostlar (`F`) və Qlobal Çat**: Yalnız real oyunçular, hər oyunçunun öz skininin baş avatarı, online yaşıl göstərici və yalnız artan xal sistemi. Dostluq istəyi göndərmə/qəbul etmə və dostlar arası xüsusi çat (DM) canlı bildirişlərlə işləyir.
* **Hybrid Online (Supabase)**: Açar olmadan yerli simulyasiyada (`localStorage`) işləyir. Supabase qoşulduqda hesab girişi, bulud saxlama, canlı oyunçu hərəkəti, paylaşılan filiallar, vitrin alış-verişi, qlobal çat və liderlər cədvəli aktiv olur.

## Klaviatura İdarəetməsi

| Düymə | Fəaliyyət |
| --- | --- |
| `WASD` / Oxlar / Klik | Hərəkət |
| `E` / `Space` | Qarşılıqlı əlaqə |
| `I` / `Tab` | Dükan və filial idarəetməsi (ERP) |
| `B` | PC Yığım Masası |
| `K` | Detallar və Güc Kataloqu |
| `M` | Dizayn Mağazası |
| `N` | Yol Göstər (naviqasiya oxu) |
| `L` | Liderlər Cədvəli |
| `F` | Dostlar və Xüsusi Çat |
| `H` / `?` / `/` | Bələdçi |
| `Esc` | Pəncərəni bağla |

## Texnologiya və Struktur

* TypeScript, Vite 6, HTML5 Canvas, Supabase JS v2
* `src/core/` oyun mühərriki (`GameEngine.ts`)
* `src/data/` xəritə, detal kataloqu, kosmetika və dialoqlar
* `src/systems/` diaqnostika, PC yığımı, müştəri AI, iqtisadiyyat və saxlama
* `src/graphics/` Canvas renderer və sprite generator
* `src/ui/` modallar, bələdçi və ikonlar
* `src/net/` Supabase bağlantı və realtime sinxronizasiya

## Lokal İşlətmə

```bash
npm install
npm run dev
npm test
npm run build
```

## Supabase Quraşdırılması (Online Rejim)

1. Supabase layihəsi yarat.
2. SQL Editor bölməsində `supabase/schema.sql` faylını işə sal (əsas cədvəllər, RLS və Realtime üçün).
3. `.env.example` faylından `.env` yaradıb `VITE_SUPABASE_URL` və `VITE_SUPABASE_ANON_KEY` dəyərlərini yaz, ya da oyunun içindəki **Şəbəkə (`Yerli Məhəllə`)** pəncərəsindən daxil et.
4. Qeyd: Hesab, liderlər cədvəli, filial kilidləmə/buraxma və eksklüziv skin funksiyaları Supabase tərəfində uyğun RPC funksiyalarını tələb edir (`register_account`, `login_account`, `resume_session`, `logout_session`, `save_account_state`, `get_leaderboard`, `claim_plot_auth`, `release_plot_auth`, `claim_og_gift_auth`, `founder_list_accounts`, `founder_set_github_skin`).

## GitHub Pages ilə Canlıya Açma

1. Dəyişiklikləri `main` branch kimi GitHub reposuna göndər.
2. **Settings > Pages > Source** bölməsində **GitHub Actions** seç.
3. Repo Secrets bölməsinə `VITE_SUPABASE_URL` və `VITE_SUPABASE_ANON_KEY` əlavə et.
4. `.github/workflows/deploy.yml` avtomatik olaraq `dist/` qovluğunu yayımlayacaq (`vite.config.ts` içində `base: './'` təyin olunub).
