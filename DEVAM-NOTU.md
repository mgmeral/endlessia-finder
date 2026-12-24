# Endlessia Mobil — Devam Notu

> Yazıldığı tarih: 2026-11-24 · Güncelleme: 2026-12-24
> Depo: `github.com/mgmeral/endlessia-finder`. **coolmet'in deposuna ve servislerine hiçbir şey gönderilmez.** `wrangler.toml` hâlâ coolmet'in hesabını gösteriyor: `wrangler deploy` çalıştırma.
> Bu not, kaldığımız yerden devam etmek için tek giriş noktası. Ayrıntılar `docs/mobile/` altında.

---

## 1. Hedef (kısaca)

Endlessia'yı portre yönünde oynanan, bölüm tabanlı bir **mobil gizem macerasına** dönüştürmek (Android + iOS, Capacitor). İlk bölüm: **CHAPTER-001 Sessiz Gözlemevi** (5 oda, mercek → günlük → yazıt → 2714 → arşiv → Meridian Kayıt 001). Web sürümü ve mevcut modlar korunuyor.

## 2. Tamamlananlar

| Görev | Durum | Belge |
|---|---|---|
| Depo analizi + planlama (01–09) | ✅ | `docs/mobile/01…09` |
| Karar kapanışı + MOB-001 kod incelemesi | ✅ | `docs/mobile/DECISION-CLOSURE-AND-MOB-001-REVIEW.md` |
| **MOB-001** Capacitor spike (yazılım tarafı) | ✅ tarayıcıda doğrulandı · ❌ native derleme ve cihaz testi yapılmadı | `docs/mobile/MOB-001-IMPLEMENTATION-REPORT.md` |
| **MOB-001.10** native hazırlık düzeltmeleri | ✅ | aynı raporun "MOB-001.10" bölümü |
| **QA-001** test altyapısı (Vitest) | ✅ | `docs/mobile/QA-001-002-IMPLEMENTATION-REPORT.md` |
| **QA-002** deterministik dünya testleri | ✅ 62 test + 1 todo | aynı rapor |
| PO kararları + ürün önce stratejisi (2026-11-29) | ✅ belgelere işlendi | `docs/mobile/DECISION-CLOSURE-2026-11-29.md` |
| **DEV-ENV-001** Android araç zinciri | ✅ Android Studio 2026.2.2, OpenJDK 21, SDK 36, Build-Tools 35, adb | `docs/mobile/DEV-ENV-001-REPORT.md` |
| **QA-003** Worker + D1 entegrasyon testleri | ✅ 2026-12-05: `@cloudflare/vitest-plugin` 1.9.0, `/api/world/explore` için 11 test, `npm run check` geçiyor | `docs/mobile/QA-003-IMPLEMENTATION-REPORT.md` |
| **API-005** native CORS allowlist | ✅ 2026-12-05, yerel; yayına alınmadı | `docs/mobile/API-005-IMPLEMENTATION-REPORT.md` |
| **AUTH-001** native bearer oturumları | ✅ 2026-12-05, yerel; yayına alınmadı | `docs/mobile/AUTH-001-IMPLEMENTATION-REPORT.md` |
| **AUTH-003** native misafir girişi + çıkış | ✅ 2026-12-05, yerel; yayına alınmadı | `docs/mobile/AUTH-003-IMPLEMENTATION-REPORT.md` |
| **AUTH-002** native Google girişi (sunucu) | ✅ 2026-12-05, yerel; yayına alınmadı | `docs/mobile/AUTH-002-IMPLEMENTATION-REPORT.md` |
| **SEC-006** hesap silme (API + web) | ✅ 2026-12-05, yerel; yayına alınmadı | `docs/mobile/SEC-006-IMPLEMENTATION-REPORT.md` |
| **SEC-007** gece temizliği | ✅ 2026-12-05, yerel; yayına alınmadı | `docs/mobile/SEC-007-IMPLEMENTATION-REPORT.md` |
| **NATIVE-VAL-001 / Android (MuMu emülatörü)** | ◐ APK derlendi ve kuruldu; A1–A13, A15, A17 geçti; A14 kısmi; A16 kaldı (bilinen T-1). Ara öneri: Go (emülatör, koşullu). Gerçek cihaz testi **değil**. | MOB-001 raporu, "NATIVE-VAL-001" bölümü |

## 2.0 Kaldığımız yer (2026-12-24): OTUZ BÖLÜM, ÜÇ HİKÂYE BİTTİ

- **Bölüm 1–30 bitti.** Üç hikâye tamam: ilk on kayıt (1–10), "Meridian'ı kim kurdu?" (11–20), "Işığı kim yakıyor?" (21–30). Işık bekçisiyle Bölüm 30'da tanışılır: değirmencinin torunu. Oyun 50 bölüm olacak; mimarın ve ışık bekçisinin adı Bölüm 50'de çıkar. Bölüm 31'in kapısı: "Elli birinci lamba kimde?" Bölüm listesi, bekçiler, mimar ve ışık bekçisi: `docs/mobile/04-GAME-DESIGN.md` §3.2 ve §3.3.
- **Dallar:** Bölüm 1–25 `main`'de. Bölüm 26–30 GitHub'da `bolum-26-30` dalında (2026-12-24'te gönderildi), **henüz `main`'e alınmadı**. Dal `main`'in doğrudan devamı; birleştirme düz ileri sarma olur.
- **Son kontrol (2026-12-24):** `npm run check` geçti: 980 test + 1 todo, iki derleme.
- **Mobil uygulama sunucusuz:** bölümler, ilerleme ve cevaplar cihazda. Web sürümünün sunucu kodu duruyor.
- **Her oyun değişir:** başlangıç odası, gizli eşyanın yeri ve cevap (`chapter-NNN/variant.ts`). Varyant 0 tasarlanan oyundur.
- **Yirmi yedi kilit paneli** (`src/mobile/chapter/locks/`): tuş takımı, vanalar, saat, yerler, ışık, ağırlıklar, harita, kordonlar, çanlar, camlar, harfler, makaslar, vitray, dişliler, adımlar, damgalar, maket, film, kartlar, havuzlar, arı dansı, labirent, aynalar, gölge, ölçü kapları, balon, huysuz lambalar.
- Bölüm 4–30 tarayıcıda telefon genişliğinde (320 ve 390 px, Türkçe ve İngilizce) baştan sona oynandı. **Emülatörde ve gerçek cihazda denenmedi.**
- Aşağıdaki bölümler (§2.1 ve sonrası) o günkü durumu anlatır.

## 2.1 Önceki durum (2026-12-05, akşam): DİKEY DİLİM

**PO kararı (2026-12-05, akşam):** Google/Apple girişi ertelendi; sıradaki büyük hedef **oynanabilir dikey dilim**. Ayrıntı: `docs/mobile/DECISION-2026-12-05-AUTH-DEFERRED.md`, görevler 08'de **VS-001…VS-008** (2026-12-05 PO kararı: VS-008 artık oda başlığı düzeltmesi; eski "Rapor ve belge güncellemesi" işi **DOC-002** oldu). AUTH-004/006 yapılmayacak, OAuth client yapılandırılmayacak, AUTH-002 kodu korunuyor, üretimde misafir oturumu yok.

**Yazılan kod (VS-001…VS-006).** MuMu'da denenmedi; PO "testleri sonra yap" dedi.
- Puzzle motoru: `shared/puzzle/{model,registry,engine,graph}.ts`. Kayıt defterleri, apply, doğrulama, Kahn döngü kontrolü, ipucu hedefi, çözücü.
- Bölüm 001: `shared/content/chapters/chapter-001/{content,secret,map,text}.ts`. 5 oda; tr ve en metinler, ipuçları dahil.
- Çizim: `src/assets/procedural/{chapter,symbols}.ts` (duvar sanatı, `bake.ts`'e kayıtlı), `src/iso/chapterProps.ts` (`props.ts` zincirinin sonunda).
- Motor: `IsoEngine`: `visitLayer:false`, `invalidate(x,y)`, `glideTo(x,y)`; masa üstü eşyalar için `p.lift` sıralaması.
- Mobil: `src/mobile/chapter/`:
  - `authority.ts`: ChapterAuthority + LocalAuthority. RemoteAuthority ileride buraya.
  - `store.ts`: Preferences, `SAVE_VERSION`, `migrate`.
  - `ChapterSource`, `useChapter`, `ChapterScreen`.
  - `panels.tsx`: belge, tuş takımı, ipucu, bölüm sonu, giriş.
  - `icons.tsx`.
- Ekranlar: Keşif artık bölümü gösteriyor. Envanter, Günlük ve Kayıtlar dolu. Profil'de "Bölümü baştan başlat" ve "Sonsuz dünya önizlemesi" (`/world`; eski ExploreScreen silinmedi).
- Testler yazıldı: `tests/puzzle/{engine,chapter001}.test.ts`, `tests/mobile/progress.test.ts`. Son `npm test`: 274 geçti, 1 todo. `npm run typecheck` geçti.

**VS-007 (PO düzeltmesi, 2026-12-05):** Emülatör ve elle oynanış YOK; yalnızca kod düzeyinde doğrulama. Rapor: `docs/mobile/VS-007-CODE-VALIDATION-REPORT.md`. `npm run check` geçti (288 test + 1 todo). 4 kusur düzeltildi: sheet ve overlay portal'a taşındı, duvar sanatına dokunma toleransı eklendi, yazıt sırası her incelemede görünüyor, kullanma modu doğru kapanıyor. Görsel davranış, oynanış ve native davranış test edilmedi. ✅ Kod düzeyinde onaylandı (aşağıda).

**VS-007.1 (2026-12-05):** Motor regresyon testleri. Gerçek `IsoEngine`/`RoomView` Node'da, saydamlık tutan sahte tuval ve test ile sürülen ticker üzerinde çalışıyor (`tests/helpers/browser.ts`); 27 yeni test `tests/iso/` altında. 2 kusur düzeltildi: D-5 (kamera kilitli arşivin köşesindeyken başlık "Arşiv" diyordu ve arşiv kayıtlı oda oluyordu → `openAreaAt`, `startRoom`) ve D-6 (tolerans sprite'ın saydam kutusunu ölçüyordu, bitki klavyeyi örtüyordu → `drawnBounds`). `npm run check` geçti (315 test + 1 todo, iki çalıştırmada aynı). Rapor: `docs/mobile/VS-007-1-ENGINE-REGRESSION-REPORT.md`. Görsel ve native test edilmedi. ✅ Kod düzeyinde onaylandı (aşağıda).

**PO incelemesi (2026-12-05, VS-007.1):** VS-007 ve VS-007.1 **kod doğrulaması düzeyinde ONAYLANDI**.
- Onaylananlar: 27 regresyon testi, iki kez çalıştırılan test paketi, 13 mutasyon kontrolü, D-5 ve D-6 düzeltmeleri.
- Dilim görsel olarak **kabul edilmedi**, oynanış olarak **kabul edilmedi**. Native davranış **doğrulanmadı**. Ürün oynanabilir ya da yayına hazır **değil**.
- Kurallar:
  - Commit edilmemiş tüm işler korunacak.
  - Yeni bir geniş test turu yapılmayacak.
  - IsoEngine ve puzzle motoru, gösterilmiş bir kusur olmadan refactor edilmeyecek.
  - Auth ve depo temizliği ertelenmiş durumda kalıyor.
  - Şu anki dilim ürün temelidir. PO buna "iki odalı" diyor; kod haritası 5 oda tanımlıyor. Kapsam değiştirilmedi.
  - Yalnızca emülatör gerektirmeyen, odaklı ürün iyileştirmeleri yapılacak.
  - Commit, push ya da PR yok.
- Açık görsel, UX ve oynanış belirsizlikleri: `docs/mobile/VS-BACKLOG.md` (BL-*). Emülatörsüz yapılabilecek adaylar orada listelendi; hiçbiri başlatılmadı.
- **Sıradaki adım: PO'nun bir sonraki görevi bekleniyor.**

**VS-007.2 (2026-12-05, akşam), MuMu:** Kullanıcı "pc müsait" deyince emülatörde test edildi. Bölüm 1 baştan sona dokunarak bitti; kapatıp açınca ilerleme korunuyor; sıfırlama, ipucu ve geri tuşu çalışıyor. Bulgular: P-1 başlık "Chapter 1"e düşüyor, P-2 başlık yanlış odayı gösteriyor, P-3 boşluk, P-4 Diagnostics düğmesi. Rapor: `docs/mobile/VS-007-2-MUMU-PLAYTEST.md`. Kod değişmedi. Bu bir emülatör sonucu; kabul değil.

**VS-008 (2026-12-05, akşam): oda başlığı (P-1, P-2).** `flow.ts` içinde `RoomTitle` var: kapalı oda ya da boşluk son açık odayı korur, seçilen nesne kendi odasını adlandırır, sürükleme başlığı kameraya geri verir. Kayıt kuralı (D-5) aynı. 322 test + 1 todo (iki çalıştırma), `npm run check` geçti. MuMu'da başlık bulguları kapandı, bölüm sonu ve kapatıp açma bozulmadı. Rapor: `docs/mobile/VS-008-ROOM-TITLE-FIX-REPORT.md`. **PO onayladı (2026-12-05): kod doğrulaması ve MuMu fonksiyonel doğrulaması tamamlandı.** Gerçek cihaz ve iOS kabulü yapılmadı, görsel kabul verilmedi. P-3 (kamera yerleşimi, BL-V3) ve P-4 (Diagnostics görünürlüğü, BL-U8) backlog'da açık. Sıradaki: PO görevi bekleniyor.

**BL-G4 (2026-12-05, gece): günlükte sembol tablosu.** Kullanıcı günlükte sembollerin karşılığını bulamadı; seçenek (a) yapıldı. `documents[].table` (model.ts), günlüğün tablosu (content.ts), `DocumentView` resimli tabloyu çiziyor (panels.tsx, mobile.css). 1 yeni test (tablo + yazıt sırası = kilit kodu; mutasyonla doğrulandı). `npm run check`: 323 test + 1 todo, çıkış 0. MuMu'da Türkçe arayüzde görüldü. Görsel kabul değil.

**Kullanıcı görüşmesi (2026-12-06): bölüm sayısı ve kaynaklar.** Kullanıcı Bölüm 1'i 5–10 dakikada bitirdi (tasarım hedefi 15–20). Hedefi **en az 50–100 bölüm**; zaman sorun değil. Kaynak envanteri (kodda sayıldı):
- Mekân bol: 69 oda teması (`shared/world/concepts.ts`, hepsi kodlu) ve 931 landmark, prosedürel çizim. Bunlar 100+ bölüme yeter, ama bölüm modunda yalnızca gözlemevi odaları denendi.
- Dar olanlar: 5 puzzle tipi (Bölüm 1 beşini de kullanıyor, tekrarsız ~10–15 bölüm), 4 sembol, 1 eşya, 1 bölümlük hikâye ve metin.
- Önerilen yön: yeni puzzle tipleri (mekanik, sıralama, çok aşamalı), yeni semboller ve eşyalar, hikâye; ölçek için şablon ve üreteç, solvability için mevcut çözücü. Hiçbiri başlatılmadı; kapsam değişikliği (MVP 1 bölüm mü, kaç bölüm) **PO kararı**.
- Sıradaki aday işler (kullanıcı seçmedi): birkaç temayı bölüm modunda denemek, yol haritasına "içerik kaynakları" bölümü, üreteç tasarım belgesi.

**Eski liste (VS-007 düzeltmesinden önce):**
1. MuMu'da oynanış: `cap:sync` ve `assembleDebug` başarılı, APK kurulmadı. MuMu bu oturumda başlatıldı.
2. Prop'lar ve duvar sanatı hiç görülmedi; yerleşim ve okunabilirlik kontrol edilecek.
3. `npm run check` (build'ler dahil) çalıştırılmadı.
4. VS-007 (baştan sona oynanış + yeniden açılış) ve VS-008 raporu (bu iş artık DOC-002).
5. Önceki MOB-002.1–.3 açıkları (§2.2) hâlâ açık.

## 2.2 Önceki durum (2026-12-05, öğlen)

**PO kararı (2026-12-05):** Dikey dilim yapılmayacak, **mevcut plan (b)** sürüyor: MOB-002 → M3 → M4.

**Yapılan:** QA-003 tamamlandı. Fiziksel cihaz ve iOS donanım beklediği için yalnızca test altyapısı olan bu iş öne alındı; üretim kodu değişmedi. Planda geçen `@cloudflare/vitest-pool-workers` kullanımdan kalkmış, yerine `@cloudflare/vitest-plugin` kuruldu. Vitest 5.1.1 korunuyor.

**API-005 tamam (2026-12-05):** `worker/index.ts` +13 satır, `hono/cors` ile native allowlist; 19 CORS testi. **Yayına alınmadı.** CapacitorHttp hâlâ açık kalmalı (MOB-001.11).

**AUTH-001 tamam (2026-12-05):** `migrations/0004_sessions.sql`, `worker/bearer.ts`, middleware (`Authorization` varsa yalnızca bearer), `deleteUser` oturumları siliyor; 27 test, süreler zaman taklidiyle. **Yayına alınmadı.** Token veren uç nokta henüz yok.

**AUTH-003 tamam (2026-12-05):** `POST /auth/mobile/guest` (`{ platform }`, IP başına 5/dk, `RL_GUEST` → `wrangler.toml`) ve `POST /auth/mobile/logout`; 17 test. **Yayına alınmadı.**

**AUTH-002 tamam (2026-12-05):** `worker/google.ts` (`jose` 6.2.18), `POST /auth/mobile/google`, `RL_AUTH` 10/dk; 41 test, her kontrol için negatif test. **Yayına alınmadı.** Yayından önce `GOOGLE_NATIVE_CLIENT_IDS` tanımlanmalı (§5).

**SEC-006 tamam (2026-12-05):** `DELETE /api/me` (Worker + Express), web'de `/account/delete` sayfası ve menüde "Hesabı sil"; 10 test. Uygulama içi düğme MOB-002.1 ile gelecek.

**PO kararı (2026-12-05):** sırayla SEC-006 → SEC-007 → MOB-002.1–.3.

**SEC-007 tamam (2026-12-05):** `worker/cleanup.ts`, Cron `17 3 * * *` (`wrangler.toml`), Worker artık `{ fetch, scheduled }` dışa aktarıyor; 8 test. Yayına alınınca ilk gece 31 günden eski web misafirleri silinir (çerezleri zaten dolmuş).

**MOB-002.1–.3 YARIM (2026-12-05, acil kapatıldı):** Kod yazıldı, `npm run check` geçti (209 test). MuMu'da denendi: 5 sekme, alt panel (nesneye dokun → kamera kayar + oda adı/hikâye), boşluğa dokununca kısa not, geri tuşu sırası (panel → Keşif → çıkış), titreşim ayarı yeniden açılışta korunuyor. Hepsi çalıştı.
- Yeni: `src/mobile/back.ts`, `src/mobile/settings.ts`, `src/mobile/components/{BottomSheet,TabBar}.tsx`, `src/mobile/screens/{ChapterTabs,ProfileScreen}.tsx`; değişen: `src/mobile/{App,main}.tsx`, `src/mobile/strings.ts`, `src/mobile/screens/ExploreScreen.tsx`, `src/mobile/styles/mobile.css`, `src/iso/IsoEngine.ts` (`tapToPick`, `tapTolerance`, `focus`, RoomView `pick` bayrağı); `tests/mobile/` (14 test); paketler `@capacitor/haptics` 8.0.2, `@capacitor/preferences` 8.0.1.
- **Kalanlar:** (1) dünya sekme değişiminde yeniden kurulmuyor mu, ekran görüntüsüyle karşılaştırılmadı (s9/s12 scratchpad'de, bakılmadı); (2) 22 px toleransın elle test protokolü (10 küçük hedef, %95) yapılmadı; (3) Profil'de uygulama içi silme yalnızca giriş varken görünüyor, cihazda giriş yok, denenmedi; (4) MOB-002 raporu yazılmadı, 08/00 belgeleri güncellenmedi; (5) web oyun modu regresyonu (IsoEngine değişikliği) tarayıcıda denenmedi.
- MuMu açık bırakıldı; uygulama kurulu, titreşim ayarı kapalı durumda. Kalan MOB-002 işleri (AUTH-006 güvenli depo, AUTH-004 Google eklentisi, MOB-001.11) cihaz istiyor. Cihazsız seçenekler: SEC-006 `DELETE /api/me`, SEC-007 temizlik Cron'u, SEC-002/004, MOB-002.1–.3 mobil kabuk (MuMu'da denenebilir).

**Bekleyen küçük işler:**
- A14'ün ayrı 60 sn performans ölçümünü tekrarlamak. MuMu'ya yaklaşık 4 dakika dokunulmaması gerekiyor; test sırasında uygulama iki kez elle kapatılmıştı.
- Uygulama (`fun.endlessia.app`, debug) MuMu'da kurulu duruyor.

Genel durum tablosu: `docs/mobile/00-STATUS-SUMMARY.md`. Yol haritası ve görev ID'leri: `docs/mobile/08-IMPLEMENTATION-ROADMAP.md`.

## 3. 2026-12-05'teki değişiklikler (artık commit edildi)

**Yeni** (2026-11-29'da ayrıca: `docs/mobile/` altında yeni ve güncellenmiş belgeler; `android/app/build/` derleme çıktısı git dışı):
- `capacitor.config.ts`, `mobile.html`, `vite.mobile.config.ts`, `vitest.config.ts`
- `src/core/config.ts` (tek API adresi: `apiUrl()`)
- `src/mobile/`: `main.tsx`, `App.tsx`, `screens/ExploreScreen.tsx`, `components/PerfOverlay.tsx`, `lifecycle.ts`, `devFeatures.ts`, `strings.ts`, `styles/mobile.css`
- `android/`, `ios/` (Capacitor 8 projeleri; portre kilidi, `appCategory="game"`)
- `tests/` (Vitest testleri + `fixtures/world-golden.json`; `tests/worker/`: Worker + D1 entegrasyon testleri)
- `docs/mobile/` (bütün belgeler) ve bu not

**Değişen:**
- `src/api.ts`, `src/engine/sources.ts`, `src/engine/game.ts`, `src/i18n/index.ts`: 18 API çağrısı `apiUrl()` üzerinden
- `src/iso/IsoEngine.ts`: +32 satır (`setPaused`, WebGL context kaybı)
- `src/pages/WorldCanvas.tsx`: `onError`
- `worker/index.ts`: native CORS (API-005) + bearer/çerez middleware'i (AUTH-001)
- `worker/db.ts`: `deleteUser` bearer oturumlarını da siliyor
- Yeni: `worker/bearer.ts`, `migrations/0004_sessions.sql`
- `wrangler.toml`: `[[ratelimits]] RL_AUTH` (AUTH-002) ve `RL_GUEST` (AUTH-003)
- Yeni: `worker/google.ts`; `package.json`: `jose` 6.2.18
- SEC-006: `server/index.ts` (`DELETE /api/me`), `src/api.ts`, `src/main.tsx`, `src/pages/WorldPage.tsx`, `src/i18n/strings.ts`, `src/styles.css`; yeni `src/pages/AccountDelete.tsx`
- `src/vite-env.d.ts`, `package.json`, `package-lock.json`, `tsconfig.json`, `.gitignore`

**Dokunulmayanlar:** `vite.config.ts`, `index.html`, `src/main.tsx`, `shared/`, veritabanı.


## 4. Kararlar

**2026-12-24, Bölüm 26–30:** Işık bekçisi, 1952'deki yemekte uyuyan değirmencinin torunudur. Onunla Bölüm 30'da tanışılır.

| Bölüm | Mekân | Kilit |
|---|---|---|
| 26 | Eski maden | Aynalarla ışığı dibe ulaştırmak |
| 27 | Gölge müzesi | Eşyaları döndürüp gölge kurmak |
| 28 | Eski eczane | Çizgisiz üç kapla sıvı ölçmek |
| 29 | Balon hangarı | Yüksekliğe göre değişen rüzgârla uçmak |
| 30 | Lambacının atölyesi | Komşularını da değiştiren lambaları yakmak |

**2026-12-24, Bölüm 21–25:** Yeni ana soru "Işığı kim yakıyor?".

| Bölüm | Mekân | Kilit |
|---|---|---|
| 21 | Eski sinema | Kesilmiş film parçalarını sıraya dizmek |
| 22 | Dokuma atölyesi | Delikli kartlarla eksik deseni dokutmak |
| 23 | Kanal havuzları | Kapakları açıp tekneyi yukarı çıkarmak |
| 24 | Arıcının evi | Arı dansından çiçeği bulmak |
| 25 | Labirent bahçe | Dönen çit kapılarıyla ortaya yol açmak |

**2026-12-24, Bölüm 16–20:**

| Bölüm | Mekân | Kilit |
|---|---|---|
| 16 | Cam atölyesi (tünelin ucundaki ışık: hiç sönmeyen fırın) | Kırık bir vitrayın parçalarını yerine oturtmak |
| 17 | Su değirmeni | Dişli çarkları doğru millere takıp taşı doğru yöne döndürmek |
| 18 | Oyuncakçı dükkânı | Kurmalı oyuncağa adımlarını öğretip onu kapıya yürütmek |
| 19 | Pul ve posta müzesi | Damgalara bakıp mektubun gezdiği şehirleri sıraya koymak |
| 20 | Mimarın evi | Elli odanın maketinde odaları döndürüp kapıları bağlamak; 11–19'dan izler |

Mimarın yüzü Bölüm 20'de, adı Bölüm 50'de ortaya çıkar.

**2026-12-23, ikinci hikâye:** Ana soru "Meridian'ı kim kurdu?". Kurucu tek bir mimardır; adı en sonda çıkar. Bölüm 11–15'in mekânları: telefon santrali, çan kulesi, fotoğraf stüdyosu, eski matbaa, hayalet metro durağı.

**2026-12-23:** Oyun 50 bölüm olacak. Bölüm 4–10'un mekânları: tren garı, kukla tiyatrosu, deniz feneri, sera, teleferik istasyonu, harita evi, Meridian'ın merkezi. E.V. devredilen bir unvandır. Belgeler dokununca doğrudan açılır.

**2026-11-29:** Tam liste ve bağımlılıklar: `docs/mobile/DECISION-CLOSURE-2026-11-29.md`.

- **STR-1 ürün önce:** Faz 1 oynanabilir ürün (Android + iOS, auth, puzzle motoru, Bölüm 1, tr+en, gerçek cihaz). Faz 2 temiz depo, yalnızca PO Faz 1'i kabul ettikten sonra. Bu depo silinmez, geçmişi yeniden yazılmaz.
- ADR-001…012 onaylı. Süreler: kayıtlı 30 gün boşta + 180 gün mutlak, misafir 180 gün.
- U-1 `capacitor-secure-storage-plugin` 0.14.2 (iki platformda cihaz doğrulaması şartı) · U-2 `@capgo/capacitor-social-login` (sunucuda token doğrulaması şartı) · U-3 secret yenilemesi zorunlu, geçmiş yeniden yazılmıyor · U-6 tr+en · U-9 üretimde misafir yok, geliştirme API zorunlu.
- Ertelenenler: U-5 (M4), QA-F1 (`WORLD_VERSION` 24'te kalır).
- Kısıtlar: ham token D1'e yazılmaz; CapacitorHttp, CORS ve bearer iki platformda çalışmadan kaldırılmaz; web çerezi korunur. Push yalnızca `mgmeral/endlessia-finder`'a ve PO isteyince.

## 5. Senin yapman gerekenler

1. **SEC-001:** Google client secret'ını yenile (`npx wrangler secret put GOOGLE_CLIENT_SECRET`). Mac'e zip taşımadan önce: arşiv `.git`'i de içeriyor.
1b. **GOOGLE_NATIVE_CLIENT_IDS (AUTH-002):** Google Cloud Console'da Android ve iOS OAuth client'ları oluşturulunca client ID'lerini virgülle ayrılmış olarak Worker değişkeni yap. Tanımlanmadan native Google girişi reddedilir.
2. **Android:** Araçlar kuruldu (DEV-ENV-001). Fiziksel cihaz yok; doğrulama MuMu Player'da (`adb connect 127.0.0.1:16384`, SDK'daki adb ile). Android Studio'yu bir kez açıp ilk açılış sihirbazını tamamla. Faz 1 kabulü için ileride fiziksel bir Android telefon gerekecek.
3. **iOS:** Mac'te Xcode 26 ve fiziksel iPhone.

## 6. Sıradaki adımlar

**Şimdi (2026-12-24):**
1. Bölüm 4–30'u PO oynar; takıldığı yerler düzeltilir.
2. Otuz bölümü telefonda denemek: dokunma, yazı boyu, hız.
3. `bolum-26-30` dalını `main`'e almak (PO isteyince).
4. Bölüm 31 ve sonrası için PO'dan beklenen kararlar: (a) dördüncü hikâyenin sorusu, öneri "Elli birinci lamba kimde?"; (b) Bölüm 31–35'in mekânları ve kilitleri. Kararlar gelmeden 31'e başlanmaz.
5. Kendi Cloudflare hesabımız ve `wrangler.toml` (yalnızca web sürümü yayına alınacaksa).

**Eski liste (2026-12-05):**

0. ~~Karar: dikey dilim mi, mevcut plan mı~~ → (b) mevcut plan (2026-12-05)
1. **NATIVE-VAL-001** (`docs/mobile/NATIVE-VALIDATION-TASK.md`): Android MuMu'da büyük ölçüde tamam (A14 tekrarı kaldı) → fiziksel Android cihaz → iOS → go/no-go
2. PERF-009 tasarımı
3. **MOB-002:** ~~QA-003~~ ✅ → ~~API-005 CORS~~ ✅ → ~~AUTH-001 bearer~~ ✅ → ~~AUTH-003 misafir~~ ✅ → ~~AUTH-002 Google (sunucu)~~ ✅ → **AUTH-006 güvenli depo** (cihaz gerekir) → AUTH-004 → MOB-001.11 → mobil kabuk
4. M3 puzzle motoru → M4 Sessiz Gözlemevi → M5 → M6 → Faz 1 kabulü → Faz 2

Efor: İlk oynanabilir sürüm ≈ 63–66 kişi-gün · mağaza yayını ≈ 90–96 kişi-gün.

## 7. Sık kullanılan komutlar

```powershell
cd C:\Projects\coolmet\Endlessia
npm run check              # typecheck + test + web build + mobil build
npm test                   # yalnızca testler
npm run test:coverage      # coverage (coverage/ klasörü)
npm run build:mobile       # dist-mobile (üretim, sunucusuz: hiçbir yere istek atmaz)
npm run cap:sync           # build:mobile + Android/iOS'a kopyala
npm run dev:mobile         # http://localhost:5174/mobile.html (yerel Express gerekir: npm run dev:server)
                           # .../mobile.html?chapter=10 doğrudan Bölüm 10'u açar (yalnızca geliştirmede; kayıtlar değişmez)
```

Android (araçlar kurulduktan sonra):
```powershell
cd android; .\gradlew.bat assembleDebug; cd ..
npx cap run android --list
npx cap run android --target <ID>
```

Projeyi Mac'e taşıma (test edildi):
```powershell
cd C:\Projects\coolmet
tar -a -c -f endlessia-mob001.zip --exclude=node_modules --exclude=dist --exclude=dist-mobile --exclude=data --exclude=.wrangler --exclude=.local --exclude=android/app/build --exclude=android/.gradle Endlessia
```

Mac (iOS simülatör):
```bash
npm ci && npm run typecheck && npm run build:mobile && npx cap sync ios
xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Debug -sdk iphonesimulator \
  -destination 'platform=iOS Simulator,name=iPhone 16' -derivedDataPath build/ios CODE_SIGNING_ALLOWED=NO build
npx cap run ios --target <UDID>
```

## 8. Dikkat edilecekler

- **Golden testler:** Dünya üretimi bilerek değiştirilirse önce `WORLD_VERSION` artırılır, sonra `npm run test:golden:update` çalıştırılır. Testler bu ikisinden yalnızca biri değişirse bilerek düşer.
- **Sunucu (mobil):** Üretim build'i sunucusuzdur; hesap bölümü ve sonsuz dünya önizlemesi görünmez. Kendi sunucumuz olunca: `VITE_API_BASE=<https adresimiz> npm run build:mobile`. coolmet'in adresleri (`endlessia.fun`, `*.metehanmeral.workers.dev`) build'de reddedilir.
- **Misafir modu (mobil):** Üretim build'inde derleme anında kapalı. Geliştirme build'i: `ENDLESSIA_DEV_API_BASE=<https dev api> npm run build:mobile:dev` (coolmet'in adresleri reddedilir). Cihazda `http` engellenir, HTTPS bir geliştirme API'si gerekir.
- **CapacitorHttp açık:** Worker'da CORS olmadığı için şu an mobilde API'ye erişimin tek yolu bu. MOB-001.11'den önce kapatılmamalı.
- **Doku büyümesi:** Sonsuz keşifte sınırsız (70 sn'de 4.920 → 15.182). Bölüm modunda PERF-009 ile ele alınacak.
- **Yerel sunucular:** Arka planda başlatılan node süreçleri, görev durdurulsa da açık kalabiliyor. Port 3001, 5173, 5174 ya da 4173 doluysa önce eski süreci kapat.
- **npm:** `esbuild`/`workerd` postinstall script'leri engelli; build'ler etkilenmiyor (`wrangler dev` etkilenebilir: `npm install-scripts approve esbuild workerd`).
- **Belge dili:** Türkçe. Kod tanımlayıcıları İngilizce.

## 9. Belge haritası (`docs/mobile/`)

| Dosya | İçerik |
|---|---|
| `00-STATUS-SUMMARY.md` | Güncel durum, eksikler, görev sırası |
| `01-REPOSITORY-ANALYSIS.md` | Mimari, akışlar, teknik borç, güvenlik bulguları |
| `02-ARCHITECTURE-DECISIONS.md` | ADR-001…012, açık kararlar |
| `03-TARGET-ARCHITECTURE.md` | Modül sınırları, akış diyagramları |
| `04-GAME-DESIGN.md` | Oyun tasarımı, Meridian anlatısı |
| `05-CHAPTER-001-SILENT-OBSERVATORY.md` | Bölüm 1 şartnamesi |
| `06-DATABASE-AND-API-DESIGN.md` | D1 şeması, API, auth, CORS |
| `07-MOBILE-PERFORMANCE-AND-SECURITY.md` | Bütçeler, cache, güvenlik, mağaza uyumu |
| `08-IMPLEMENTATION-ROADMAP.md` | Görevler, ID'ler, kabul ölçütleri, efor |
| `09-TEST-STRATEGY.md` | Test stratejisi ve Bölüm 1 senaryoları |
| `DECISION-CLOSURE-AND-MOB-001-REVIEW.md` | U-7/U-8, kod incelemesi, Android/iOS doğrulama planı |
| `MOB-001-IMPLEMENTATION-REPORT.md` | Spike ve MOB-001.10 sonuçları |
| `QA-001-002-IMPLEMENTATION-REPORT.md` | Test altyapısı ve determinizm sonuçları |
| `QA-003-IMPLEMENTATION-REPORT.md` | Worker + D1 entegrasyon test düzeneği |
| `API-005-IMPLEMENTATION-REPORT.md` | Native CORS allowlist |
| `AUTH-001-IMPLEMENTATION-REPORT.md` | Native bearer oturumları |
| `AUTH-003-IMPLEMENTATION-REPORT.md` | Native misafir girişi ve çıkış |
| `AUTH-002-IMPLEMENTATION-REPORT.md` | Native Google girişi, sunucu doğrulaması |
| `SEC-006-IMPLEMENTATION-REPORT.md` | Hesap silme |
| `SEC-007-IMPLEMENTATION-REPORT.md` | Gece temizliği (Cron) |
| `DECISION-CLOSURE-2026-11-29.md` | Bütün kararlar, onay durumu ve bağımlılıklar (2026-11-29) |
| `NATIVE-VALIDATION-TASK.md` | NATIVE-VAL-001: Android ve iOS doğrulama görevi |
| `DEV-ENV-001-REPORT.md` | Android araç zinciri kurulumu ve MuMu analizi |
