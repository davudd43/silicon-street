# Silikon Məhəlləsi (`v4.1.0`)

2D quş baxışı (top-down) online kompüter mağazası, diaqnostika emalatxanası və məhəllə biznes simulyatoru.

**Canlı oyun:** [fazilmemmedzade.github.io/silicon-street](https://fazilmemmedzade.github.io/silicon-street/)

![Silikon Məhəlləsi v4.0 əsas dünya](docs/screenshots/01-main-world.png)

## v4.0.0 İnterfeys, Notlar və Ayarlar

| Güncəlləmə Notları (`v4.0.0`) | Ayarlar (Oyun Səsləri Toggle) |
| --- | --- |
| ![Güncəlləmə Notları](docs/screenshots/15-release-notes.png) | ![Ayarlar](docs/screenshots/16-settings-modal.png) |

| Giriş Ekranı və Hüquqi Qeyd (`v4.0.0`) |
| --- |
| ![Giriş Ekranı](docs/screenshots/17-login-screen.png) |

## Oyun Dünyası, Stoksy ERP və Mexanikalar

| Stoksy ERP (Filiallar və `1F / 2F / 3F`) | Stoksy ERP (8 İşçi Rolu) |
| --- | --- |
| ![Stoksy ERP Filiallar](docs/screenshots/02-stoksy-erp.png) | ![Stoksy ERP İşçilər](docs/screenshots/03-erp-staff.png) |

| PC Yığım Masası (`B`) | Detallar və Güc Kataloqu (`K`) |
| --- | --- |
| ![PC Yığım Masası](docs/screenshots/04-pc-builder.png) | ![Detallar və Güc Kataloqu](docs/screenshots/05-parts-catalog.png) |

| Məhəllə Parkı (Mini Oyunlar) | Fikir Göndər və İdeya İşığı |
| --- | --- |
| ![Məhəllə Parkı](docs/screenshots/06-park-minigames.png) | ![Fikir Göndər](docs/screenshots/10-ideas-modal.png) |

## Canlı Ünsiyyət və Sosial Sistem

| Qlobal Çat | Dostlar və Xüsusi Çat (DM) |
| --- | --- |
| ![Qlobal Çat](docs/screenshots/07-global-chat.png) | ![Dostlar və Xüsusi Çat](docs/screenshots/08-friends-dm.png) |

| Liderlər Cədvəli (Online) |
| --- |
| ![Liderlər Cədvəli](docs/screenshots/09-leaderboard.png) |

> Çat ekran görüntülərində nümunə mesajlar göstərilib; real oyunçu mesajları Supabase Realtime üzərindən canlı işləyir.

## Dəyərli və Eksklüziv Skinlər

### Dəyərli Dəstlər (45K ₼ → 1.8M ₼)

| Dəyərli Xarakter Skinləri | Dəyərli Dükan Dizaynları |
| --- | --- |
| ![Dəyərli Xarakter Skinləri](docs/screenshots/11-skins-valuable-characters.png) | ![Dəyərli Dükan Dizaynları](docs/screenshots/12-skins-valuable-shops.png) |

### Eksklüziv Mükafat və Hədiyyə Skinləri

| Eksklüziv Xarakter Skinləri | Eksklüziv Dükan Dizaynları |
| --- | --- |
| ![Eksklüziv Xarakter Skinləri](docs/screenshots/13-skins-exclusive-characters.png) | ![Eksklüziv Dükan Dizaynları](docs/screenshots/14-skins-exclusive-shops.png) |

| Dəst / Skin | Nadirlik | Qiymət / Əldə Etmə |
| --- | --- | --- |
| `Vulkan Ustası` / `Vulkan Ocağı` | Mifik | `550,000 ₼` |
| `Səhra Hakimi` / `Səhra Qalası` | İmperator | `850,000 ₼` |
| `Mərmər İmperator` / `Ağ Mərmər Saray` | İmperator | `1,200,000 ₼` |
| `Karbon Pilot` / `Karbon F1 Fləqman` | İmperator | `1,800,000 ₼` |
| `Qış Ustası` / `Qış Emalatxanası` | Özəl (Qış) | Hamıya pulsuz (`01.03.2027` tarixinədək) + `20× RTX 5090 32GB` |
| `Oyun Qurucusu` / `Founder Qərargahı` | Özəl (Founder) | Yalnız oyun qurucusu |
| `Baş Vəzir` | Özəl (Vəzir) | Gümüşü Vəzir skini (`vegax` özəl) |
| `GitHub Töhfəçisi` / `GitHub Emalatxanası` | Özəl (GitHub) | Repo töhfəçilərinə verilir |
| `İdeya İşığı` / `İşıq Studiyası` | Özəl (İdeya) | Bəyənilən fikir müəlliflərinə verilir |
| `İlk Üçlük OG` / `İlk Üçlük Salonu` | Özəl (OG) | İlk 3 oyunçu hədiyyəsi |

## Əsas Mexanikalar

* **Stoksy ERP (`I`) və 3 Mərtəbəli Dükanlar (`1F / 2F / 3F`)**: Filiallar, vitrin rəfləri, mərtəbə yüksəltmələri, stok və işçilər tək sənaye panelində idarə olunur. Bir hesabla maksimum `5` filial açmaq mümkündür (yeni filial açmaq üçün əvvəlki filial `3F` səviyyəsinə yüksəldilməlidir). Gəzilə bilən pilləkən və çöldən `2F / 3F` bina görünüşü var. Pul `100 ₼` altına düşəndə **Təcili Qazanc** bölməsi açılır.
* **8 İşçi Rolu**: `Kassir`, `Usta`, `Müdir`, `Vitrinçi`, `Yığımçı`, `Marketoloq`, `Mühafizəçi` və `VIP Konsultant` (çoxlu `2× / 3×` heyət və mərtəbəyə bağlı açılış).
* **Bakı AZN İqtisadiyyatı**: Realistik detal qiymətləri (`RTX 5090 32GB: 8,500 ₼`), `1.20×`–`1.38×` PC satış balansı və `45K ₼`–`1.8M ₼` lüks skin seriyası.
* **4 Mərhələli Test və Təmir Stendi**: Soyuducunun 4 vintini açıb lazer çip kodu ilə saxta BIOS yazılmış GPU-nu aşkarla, multimetrlə `12V / 5V / Vcore / VRAM / BIOS` xətlərini ölç, stress testi işə sal, termopasta yenilə, kondensator/MOSFET/VRAM lehimlə və pulsuz `BIOS Yaz`.
* **PC Yığım Masası (`B` və dükan stendi)**: `60` detal (`RTX 5090 32GB`, `Core Ultra 9 285K`, `Ryzen 9 9950X3D`, `Z890 Meg Godlike DDR5`, `128GB DDR5`, `1600W 80+ Titanium`, `Custom Water Loop` və s.). Soket, `DDR4/DDR5`, korpus ölçüsü, PSU gücü və soyutma yoxlanılır. Müştəri PC sifarişləri üçün avtomatik mənfəətli yığım planı işləyir.
* **77×58 Məhəllə, 32 Obyekt və Ortaq Server Saatı**: `Ustalar Döngəsi`, `Mərkəzi Prospekt`, `Gömrük Meydanı`, `Topdan Anbar`, `Məhəllə Parkı` və `Arxa Küçə`. Bütün oyunçular `get_server_time` əsasında eyni dünya günü, saatı və bazar xəbəri ilə oynayır. Saat `20:00` sonrası Arxa Küçədə 4 gecə bazarı satıcısı açılır və dinamik polis reydi riski var.
* **Məhəllə Parkı**: `Bəxt Çarxı` (`150 ₼`), `Retro Arkada` (`80 ₼`), `Kafe & Çay` (`60/120/200 ₼`, etibar və sürət bonusu) və `Hədəf Tir` (`100 ₼`, 5 atışlı mini oyun).
* **Qlobal Çat, Dostlar (`F`) və Liderlər (`L`)**: Yalnız real oyunçular, hər oyunçunun öz skin baş avatarı, online yaşıl nöqtə və yalnız artan xal sistemi. Xüsusi çatda (DM) yeni mesaj gələndə yazılan mətn və fokus qorunur.
* **Adı Dəyiş və 18+ Söz Filtri**: Hesab menyusundan oyunçu adını istənilən vaxt dəyişmək mümkündür (`change_username_auth`); filiallar, liderlər, vitrinlər və çat avtomatik yenilənir. Genişləndirilmiş AZ/TR/RU/EN söyüş və uyğunsuz ifadə filtri qeydiyyatda/ad dəyişmədə bloklayır, çat/DM/ad/fikirlərdə avtomatik `***` ilə sansürləyir.
* **Güncəlləmə Notları, Ayarlar və Qaranlıq UI**: Üst və mobil menyuda ayrıca **Notlar** (`v4.1.0`, `v4.0.0` və `v3.0.0` buraxılış tarixçəsi + `@fazilmemmedzade` / `@xv3gasx` / `@davudd43` kreditləri) və **Ayarlar** (`Oyun Səsləri` toggle) bölmələri, eləcə də Windows Chromium daxil bütün pəncərələrdə sabit qaranlıq scrollbar stili var.
* **Fikir Göndər və Founder Panel**: Rich text redaktorla oyun daxilində yeni fikir göndər; bəyənilən fikir sahiblərinə `İdeya İşığı` skini və `İşıq Studiyası` filialı verilir.
* **Mobil Dəstək**: Telefon ekranında `44px` üst panel, 2 sütunlu `Menyu` çekmecesi, tam ekran modallar, dairəvi joystick və böyük `E` düyməsi.

## Klaviatura İdarəetməsi

| Düymə | Fəaliyyət |
| --- | --- |
| `WASD` / Oxlar / Klik | Hərəkət |
| `E` / `Space` | Qarşılıqlı əlaqə |
| `I` / `Tab` | Stoksy ERP (filial, stok və işçilər) |
| `B` | PC Yığım Masası |
| `K` | Detallar və Güc Kataloqu |
| `M` | Dizayn Mağazası |
| `N` | Yol Göstər (naviqasiya oxu) |
| `L` | Liderlər Cədvəli |
| `F` | Dostlar və Xüsusi Çat |
| `H` / `?` / `/` | Bələdçi |
| `Esc` | Pəncərəni bağla |

## Texnologiya və Struktur

* TypeScript, Vite 6, HTML5 Canvas, Web Audio, Supabase JS v2
* `src/core/` oyun mühərriki (`GameEngine.ts`)
* `src/data/` xəritə, detal kataloqu, kosmetika, buraxılış notları (`releaseNotes.ts`) və söz siyahısı (`profanityWords.ts`)
* `src/systems/` diaqnostika, PC yığımı, müştəri AI, iqtisadiyyat, saxlama və sansür filtri (`ProfanityFilter.ts`)
* `src/graphics/` Canvas renderer və sprite generator
* `src/ui/` modallar (`ShopManagerModal.ts`, `FriendsModal.ts`, `IdeasModal.ts`, `ParkModal.ts`, `StyleStoreModal.ts`, `HardwareGuideModal.ts` və s.)
* `src/net/` Supabase bağlantı və realtime sinxronizasiya
* `public/stoksy-erp-logo.png` Stoksy ERP brend loqosu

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
3. `.env.example` faylından `.env` yaradıb `VITE_SUPABASE_URL` və `VITE_SUPABASE_ANON_KEY` dəyərlərini yaz, ya da oyunun içindəki **Şəbəkə (`Yerli`)** pəncərəsindən daxil et.
4. Qeyd: Hesab, ad dəyişimi, ortaq saat, liderlər cədvəli, filial kilidləmə/buraxma, vitrin sinxronizasiyası, dostluq/DM, fikirlər və eksklüziv skin funksiyaları Supabase tərəfində uyğun RPC funksiyalarını tələb edir (`register_account`, `login_account`, `resume_session`, `logout_session`, `change_username_auth`, `save_account_state`, `get_server_time`, `get_leaderboard`, `claim_plot_auth`, `release_plot_auth`, `sync_my_shelf_listings_auth`, `check_update_gift_pending_auth`, `claim_update_gift_auth`, `claim_og_gift_auth`, `claim_winter_gift_auth`, `founder_list_accounts`, `founder_set_github_skin`, `founder_set_idea_skin`, `submit_game_idea`, `list_my_ideas`, `founder_list_ideas`, `founder_review_idea`, eləcə də dostluq/DM RPC funksiyaları).

## GitHub Actions CI və Canlıya Açma

1. `.github/workflows/ci.yml` bütün PR və `main` push əməliyyatlarında `npm test` və `npm run build` yoxlamasını işə salır (canlı sayta toxunmur).
2. **Settings > Pages > Source** bölməsində **GitHub Actions** seç və Repo Secrets bölməsinə `VITE_SUPABASE_URL` ilə `VITE_SUPABASE_ANON_KEY` əlavə et.
3. `.github/workflows/deploy.yml` yalnız manual olaraq (`Actions > Deploy Silicon Street to GitHub Pages > Run workflow`) və ya yeni GitHub Release yayımlananda `dist/` qovluğunu canlıya açır (`vite.config.ts` içində `base: './'` təyin olunub).

## Hüquqi Qeyd / Legal & Trademark Disclaimer

* **AZ:** **Silikon Məhəlləsi (`silicon-street`)** tamamilə ödənişsiz, reklamsız və qeyri-kommersiya məqsədli açıq-mənbə tədris/biznes simulyasiya layihəsidir. Oyunda adı çəkilən bütün şirkət, brend və məhsul adları müvafiq hüquq sahiblərinin əmtəə nişanlarıdır. Bu adların istifadəsi heç bir rəsmi tərəfdaşlıq, sponsorluq və ya təsdiq ifadə etmir. Oyundakı texniki nasazlıq, təmir, ikinci əl bazarı və saxta çip aşkarlama mexanikaları tamamilə bədii simulyasiya ssenariləridir və real məhsulların keyfiyyəti barədə iddia daşımır.
* **EN:** **Silicon Street (`silicon-street`)** is a free, ad-free, non-commercial, open-source educational and business simulation game. All company, product, and brand names mentioned in the game are trademarks or registered trademarks of their respective owners. Their inclusion is strictly for nominative/educational simulation purposes and does not imply any affiliation with, sponsorship, or endorsement by the trademark holders. All hardware fault, repair, secondhand market, and counterfeit-detection mechanics are purely fictional gameplay scenarios and do not reflect the reliability or quality of real-world products. Rights holders with any concerns may open an issue on GitHub for prompt good-faith removal or renaming.
