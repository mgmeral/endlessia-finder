# 08 — Uygulama Yol Haritası

> Durum işaretleri: ☐ başlanmadı · ◐ sürüyor/kısmi · ☑ **doğrulanmış olarak** tamamlandı.
> Öncelik: P0 temel/engel · P1 ilk oynanabilir sürüm · P2 yayın · P3 yayın sonrası.
> Efor: kişi-gün (1 geliştirici + yapay zekâ desteği). Aralık verilenler belirsizliği gösterir.

## Karar etkileri (2026-11-24)

| Karar | Yol haritasına etkisi |
|---|---|
| **U-7 / ADR-011** (sonsuz mod mobil MVP'de yok) | PERF-002 (`TextureCache`) ve PERF-003 (hücre tahliyesi) → **P3**. Endless soak (PERF-006) bölüm soak'ına dönüştü. Yeni **PERF-009** (P2): bölüm kapsamlı cache temizliği. MOB-001 kabuğundaki misafir/sonsuz ekranı yalnızca teşhis amaçlı (MOB-001.10). |
| **U-8 / ADR-012** (native bearer token) | Yeni **API-005** (CORS allowlist) AUTH-001'den önce. Yeni **MOB-001.11**: CapacitorHttp'nin kapatılıp doğrulanması. AUTH-005'e Apple token iptali eklendi. Yeni **SEC-010** (`timingSafeEqual`). |
| Proje yerel (push yok) | QA-001'deki "GitHub Actions" yerine yerel `npm run check` (+ isteğe bağlı pre-commit kancası). Yayın deploy'u bu yol haritasının dışında. |
| MOB-001 incelemesi | Yeni **MOB-001.10** (M-1 `appCategory`, L-3 `publicDir`, M-2 misafir modu kısıtı). Ayrıntılar: `DECISION-CLOSURE-AND-MOB-001-REVIEW.md`. |

## Karar etkileri (2026-11-29)

| Karar | Yol haritasına etkisi |
|---|---|
| **STR-1** Ürün önce (Faz 1 → Faz 2) | Bütün M0–M6 görevleri **Faz 1**'de kalır. Büyük refactor ve depo temizliği **Faz 2**'ye taşındı (aşağıda). Mevcut depo Faz 1 boyunca tek doğruluk kaynağı; silinmez, geçmişi yeniden yazılmaz. |
| ADR-005…010 PO onaylı | M3 (puzzle motoru) ve M4 için mimari onay engeli kalktı. Başlangıç sırası değişmedi: önce native doğrulama ve MOB-002. |
| ADR-012 süreleri onaylı | AUTH-001 kabul ölçütüne 30/180 ve 180 gün süre testleri girdi. |
| U-1 `capacitor-secure-storage-plugin` 0.14.2 | AUTH-006: kabul için **iki platformda** gerçek cihaz senaryoları şart. |
| U-2 `@capgo/capacitor-social-login` | AUTH-004 eklentiyi kullanır. AUTH-002/005: sunucuda token doğrulamasının her kontrolü için negatif test şart. |
| U-3 | SEC-001 zorunlu ve PO işlemi. Geçmiş yeniden yazılmaz; kalan risk 07 §5.1'de. |
| U-5 ertelendi | MOB-016 (web'de bölüm modu) M4 sonunda yeniden değerlendirilir. |
| U-6 tr + en | CH001-004 yalnızca iki dil. I18N-001 (kalan diller) P3'te kalır. |
| U-9 | Native doğrulamada misafir testi yalnızca geliştirme API'siyle. Üretim build'inde misafir sekmesinin **olmadığı** doğrulanır. |
| QA-F1 ertelendi | `WORLD_VERSION` 24'te kalır. `it.todo` korunur. Ayrı bir PO kararı olmadan düzeltilmez. |
| Native doğrulama ve MOB-002 onaylı | Sıradaki görev **NATIVE-VAL-001** (`NATIVE-VALIDATION-TASK.md`). MOB-002 native doğrulamanın ardından başlar. |

**Güncel sıra (2026-11-29):** SEC-001 (PO) ∥ **NATIVE-VAL-001** (Android → iOS) → PERF-009 tasarımı → MOB-002 (QA-003 → API-005 → AUTH-001 → AUTH-003 → AUTH-006 → AUTH-002/004 → MOB-001.11 → MOB-002.1–.3) → M3 → M4 → M5 → M6 → **Faz 1 kabulü (PO)** → Faz 2. QA-001/002 tamam; regresyon koruması olarak her adımda `npm run check` çalışır.

## Karar etkileri (2026-12-05): kimlik doğrulama ertelendi

Ayrıntılar: `DECISION-2026-12-05-AUTH-DEFERRED.md`. Bu karar aynı günkü "(b) MOB-002 → M3 → M4" kararının yerini alıyor.

| Karar | Yol haritasına etkisi |
|---|---|
| Google/Apple girişi ilk oynanabilir sürümden sonra | AUTH-004, AUTH-005, AUTH-006, AUTH-007, MOB-001.11 **⏸ ertelendi**. API-005, AUTH-001/002/003, SEC-006/007 tamam ve korunuyor (yerel, yayında değil). |
| Sıradaki büyük hedef: oynanabilir dikey dilim | Yeni **VS** görev grubu (aşağıda): puzzle motoru (yerel), Bölüm 001, yerel ilerleme, MuMu doğrulaması |
| Yerel ilerleme, giriş yok | API-001…004 ⏸. Puzzle değerlendirmesi `LocalAuthority` ile cihazda (VS-1). PUZ-006 sızıntı kontrolü ⏸ (VS-2). |
| Üretimde misafir oturumu yok | Bölüm modu ağ kullanmıyor |

**PO kararı (2026-12-05, VS-007.1 incelemesi):** VS-007 ve VS-007.1 kod doğrulaması düzeyinde onaylandı. Şu anki dilim ürün temelidir. Bundan sonra yalnızca emülatör gerektirmeyen, odaklı ürün iyileştirmeleri yapılacak. Yeni bir geniş test turu yapılmayacak. IsoEngine ve puzzle motoru, gösterilmiş bir kusur olmadan refactor edilmeyecek. Auth ve depo temizliği ertelenmiş durumda kalıyor. Görsel, oynanış ve native kabul yok.

**Güncel sıra (2026-12-05):** **VS-001…VS-008 ve DOC-002** (aşağıdaki tablo) → MuMu'da baştan sona oynanış → PO dikey dilim incelemesi → auth geri döner (AUTH-006 → AUTH-004 → RemoteAuthority + API-001…004) → M5 → M6 → Faz 1 kabulü. SEC-001 PO işi olarak duruyor.

### Dikey dilim · VS (2026-12-05)

M3 ve M4'ün oynanış için gereken kısmı. Sunucuya bağlı parçalar (API-*, sızıntı kontrolü) bu grupta yok.

| ID | Görev | Karşılık geldiği | Kabul ölçütü |
|---|---|---|---|
| VS-001 | Puzzle motoru: tipler, Requirement/Effect kayıt defterleri, tip handler'ları, `apply()`, içerik doğrulaması, grafik ve döngü kontrolü, ipucu hedefi, çözücü | PUZ-001…005, PUZ-008 (PUZ-002'nin Zod'u yerine elle yazılmış doğrulayıcı: yeni bağımlılık yok) | Birim testleri; motorda tip başına `switch` yok; çözücü Bölüm 1'i çözüyor; döngülü sahte içerik reddediliyor; ≥ 10 negatif içerik testi |
| VS-002 | Bölüm 001 içeriği (public + secret), tr + en metinler | CH001-003, CH001-004 | Doğrulayıcı geçiyor; iki dilde eksik anahtar testi |
| VS-003 | `ChapterSource`, `visitLayer:false`, `invalidate(x,y)`; 5 hücrelik harita | ENG-001…003, CH001-001 | Kilitli arşive kamera girmiyor, açılınca sis kalkıyor; rastgele kalabalık yok; web oyun modu ve sonsuz dünya değişmiyor |
| VS-004 | Yeni prop'lar ve duvar sanatı (05 §10) | CH001-002 | Varsayılan zoom'da okunuyor (MuMu ekran görüntüsü) |
| VS-005 | `ChapterAuthority` + `LocalAuthority` + `ProgressStore` (Preferences), şema sürümü ve `migrate()` kancası | PUZ-007'nin yerel kısmı | Kapatıp açınca aynı oda, envanter, günlük; bozuk kayıt temiz başlangıca düşüyor (test) |
| VS-006 | Mobil arayüz: inceleme paneli eylemleri, envanter + kullanma modu, günlük (4 sekme), tuş takımı, ipucu paneli (3 seviye, seviye 3 onayı), bölüm sonu, kayıtlar | CH001-005…009 | Bölüm yalnızca dokunarak baştan sona bitiyor |
| VS-007 | **PO düzeltmesi (2026-12-05): yalnızca kod düzeyinde doğrulama**; emülatör ve elle oynanış yok | CH001-010'un öncesi | ◐ Otomatik testler ve statik inceleme geçti (`VS-007-CODE-VALIDATION-REPORT.md`). ✅ **Kod doğrulaması düzeyinde onaylandı (PO, 2026-12-05).** Görsel, oynanış ve native kabul **yok**; ürün oynanabilir ya da yayına hazır değil. Açık belirsizlikler: `VS-BACKLOG.md`. |
| VS-007.1 | Motor regresyon testleri (yalnızca kod) | VS-001…006 | ◐ 27 test (`tests/iso/`), 2 kusur düzeltildi (D-5 kilitli arşiv başlık/kayıt, D-6 tolerans saydam kutu). `VS-007-1-ENGINE-REGRESSION-REPORT.md`. ✅ **Kod doğrulaması düzeyinde onaylandı (PO, 2026-12-05).** Görsel, oynanış ve native kabul **yok**. |
| VS-008 | Oda başlığı düzeltmesi, P-1/P-2: başlık bağlamı (`RoomTitle`) | VS-007.2 | ✅ **PO onayı (2026-12-05): kod doğrulaması ve MuMu fonksiyonel doğrulaması tamamlandı** (7 yeni test, 3/3 mutasyon yakalandı; MuMu bir emülatör). `VS-008-ROOM-TITLE-FIX-REPORT.md`. Gerçek cihaz ve iOS kabulü **yapılmadı**; görsel kabul **verilmedi**. P-3 ve P-4 backlog'da açık (BL-V3, BL-U8). |
| VS-BL | Açık görsel, UX ve oynanış belirsizlikleri (R-1…R-11, U-1…U-9) | VS-007, VS-007.1 | 📋 `VS-BACKLOG.md` içinde kayıtlı; hiçbiri başlatılmadı. Emülatörsüz, odaklı iyileştirmeler yalnızca PO göreviyle yapılır. |
| DOC-002 | Rapor ve belge güncellemesi (eski kimliği VS-008; PO kararıyla 2026-12-05'te yeniden adlandırıldı. DOC-001 README işine ait olduğu için DOC-002 seçildi.) | — | `VS-IMPLEMENTATION-REPORT.md`, 00, `DEVAM-NOTU.md` |

## Fazlar (STR-1, PO kararı 2026-11-29)

**Faz 1: Oynanabilir ürün.** Android ve iOS'ta çalışan bir oyun:
- native uygulama
- güvenli kimlik doğrulama ve oturum yönetimi
- puzzle motoru
- bölüm tabanlı ilerleme
- envanter ve ipucu sistemleri
- üç kademeli ipucu sistemi
- kaydetme ve kaldığı yerden devam
- Bölüm 1: Sessiz Gözlemevi
- Türkçe ve İngilizce
- gerçek cihaz doğrulaması

Kapsam M0–M6'dır.

**Kurallar:**
1. Oynanabilir işlev mimari mükemmellikten önce gelir.
2. Çalışan davranış korunur.
3. Özellik geliştirirken büyük refactor yapılmaz. Yalnızca görevin dokunduğu kod, gerektiği kadar değişir.
4. Teknik olarak bitmiş olmak ürün kabulü demek değildir. Her görev ☑ alabilir; Faz 1 ise yalnızca PO kabulüyle biter.
5. Her büyük özelliğin kabul ölçütü var (aşağıdaki tablolar).
6. Ürün "oynanabilir" ilan edilmeden önce gerçek Android **ve** iOS cihazında test edilir.
7. Uygulama raporları ve bu yol haritası her görevde güncellenir.
8. Açık PO onayı olmadan commit, push ya da PR yok.

**Faz 1 çıkış ölçütü (PO kabulü):** CH001-010 geçti; Sessiz Gözlemevi gerçek bir Android ve gerçek bir iOS cihazında baştan sona oynanıyor; giriş, kaydetme ve devam etme iki platformda çalışıyor; tr + en tamam; PO yazılı olarak kabul etti.

**Faz 2: Temiz depo.** Yalnızca PO Faz 1'i açıkça kabul ettikten sonra başlar.

| ID | Görev |
|---|---|
| CLN-001 | Kaynak kodun tamamının denetimi: eski, kopya ve kullanılmayan modüller |
| CLN-002 | Nihai hedef mimari: domain, uygulama ve altyapı katmanlarının ayrılması |
| CLN-003 | Kanıtlanmış oyun motoru işlevlerinin korunacağı sınırların belirlenmesi |
| CLN-004 | Gereksiz eski kodun kaldırılması (ölü kod, TD listesi) |
| CLN-005 | Test, güvenlik ve performans iyileştirmeleri |
| CLN-006 | Temiz build ve deploy hatları |
| CLN-007 | Temiz git geçmişiyle yeni depo. Yalnızca onaylanmış ve doğrulanmış işlevler taşınır. Mevcut depo, yeni depo doğrulanana kadar doğruluk kaynağı olarak kalır. |

Faz 2'nin efor tahmini CLN-001 denetiminden sonra yapılacak.

## 0. Aşamalar ve kilometre taşları

| Aşama | Kilometre taşları | Çıkış ölçütü |
|---|---|---|
| **Teknik spike** | M0, M1 | Mevcut motor Android ve iOS kabuğunda çalışıyor; ölçümler var; go/no-go kararı verildi |
| **İlk oynanabilir** | M2 (kısmi), M3, M4 | Sessiz Gözlemevi Android'de baştan sona oynanıyor, sunucu doğruluyor, ilerleme kalıcı |
| **MVP** | M5 | Kısmi çevrimdışı, bellek bütçesi, iOS paritesi, tr+en |
| **Genel yayın** | M6 + SEC tamamı | Mağaza gereksinimleri, gizlilik, çökme izleme, cihaz matrisi |
| **Yayın sonrası** | P3 | Yeni puzzle tipleri, Bölüm 2, push, web'de bölüm modu |

```mermaid
flowchart LR
  M0[M0 Doğrulama ✔] --> M1[M1 Spike<br/>MOB-001]
  SEC1[SEC-001 secret rotasyonu] -.paralel.-> M1
  QA1[QA-001/002 test temeli] --> M3
  M1 --> M2[M2 Mobil temel<br/>MOB-002, AUTH]
  M2 --> M3[M3 Puzzle motoru<br/>PUZ, API]
  M3 --> M4[M4 Sessiz Gözlemevi<br/>CH001, ENG]
  M4 --> M5[M5 Çevrimdışı + performans<br/>OFF, PERF]
  M5 --> M6[M6 Yayın hazırlığı<br/>SEC, MOB-012/013]
```

---

## M0 — Depo ve mimari doğrulama

| ID | Görev | P | Durum | Kabul ölçütü |
|---|---|---|---|---|
| DOC-000 | 01–09 belgeleri | P0 | ☑ | `docs/mobile/01…09` mevcut ve birbiriyle tutarlı |
| DOC-001 | README ve project.md tutarsızlıklarının düzeltilmesi (01 bulgu 10) | P2 | ☐ | README mimari bölümü gerçek dosyaları anlatıyor; deploy ve migration anlatımı tek ve doğru |

## Güvenlik (paralel ilerler)

| ID | Görev | P | Bağımlılık | Efor | Kabul ölçütü |
|---|---|---|---|---|---|
| SEC-001 | Google client secret'ını değiştir; geçmişteki `SESSION_SECRET`'in yayında kullanılmadığını doğrula | P0 | — | 0,5 | Yeni secret Cloudflare'de; `curl /api/config` → `google:true`; giriş çalışıyor. Kullanıcı eylemi gerektirir. |
| SEC-002 | `/api/*/cells` uç noktalarına Rate Limiting binding'i | P1 | — | 1 | 120/dk'yı aşan istek `429` alıyor; entegrasyon testi var |
| SEC-003 | `games.version` + duraklatma faturası (06 §6) | P2 | QA-003 | 2 | Paralel 10 `pick` isteğinden en fazla 1'i değerlendirmeye giriyor; pause/pick döngüsüyle saniye başına puan artmıyor (test) |
| SEC-004 | `parseCoord` koordinat doğrulaması | P2 | — | 0,5 | `x=1e300` → `400`; testler |
| SEC-005 | Güvenlik başlıkları (CSP önce Report-Only) | P2 | — | 1 | securityheaders.com sonucu en az A; web'de bozulma yok |
| SEC-006 | `DELETE /api/me` + uygulama içi ve web'de silme | P2 | AUTH-001 | 2 | Silme sonrası D1'de kullanıcıya ait satır kalmıyor (test); web sayfası çalışıyor ✅ API + web 2026-12-05 (`SEC-006-IMPLEMENTATION-REPORT.md`); uygulama içi düğme MOB-002.1 ile |
| SEC-007 | Eski misafirlerin Cron ile temizlenmesi | P2 | AUTH-001 | 1 | Geçerli oturumu kalmayan misafir siliniyor: native misafirde 180 gün boşta kalma (ADR-012), web misafirinde mevcut 30 günlük çerez ömrü (test, zaman taklidiyle) ✅ 2026-12-05 (`SEC-007-IMPLEMENTATION-REPORT.md`, yayında değil) |
| SEC-008 | Gizlilik politikası, Data Safety, App Privacy | P2 | SEC-006 | 1–2 | Yayınlanmış URL; formlar dolduruldu |
| SEC-010 | OAuth `state` ve Apple `nonce` karşılaştırmasında `crypto.subtle.timingSafeEqual` (`worker/index.ts:115`) | P2 | — | 0,25 | Birim testi; web girişi çalışıyor |

## Kalite temeli

| ID | Görev | P | Efor | Kabul ölçütü |
|---|---|---|---|---|
| QA-001 | Vitest + yerel `npm run check` (typecheck, test, build, build:mobile). Proje yerel olduğu için CI yerine yerel script. Sızıntı taraması script'i PUZ-006'ya kaldı. | P0 | 1 | ☑ 2026-11-24: `npm test` ve `npm run check` yeşil (QA-001-002 raporu) |
| QA-002 | Dünya determinizmi: A–F (aynı girdi, varyasyon, sıra bağımsızlığı, chunk'lar, sürüm, golden 18 oda) + `shared/game` testleri | P0 | 0,5 | ☑ 2026-11-24: 62 test, 3 çalıştırmada kararlı. Negatif kontrolde golden test üretim değişikliğini ve sürüm uyuşmazlığını yakaladı. QA-F1 (dünya modu turunda duvarlar) **ertelendi** (PO, 2026-11-29): `WORLD_VERSION` 24'te kalır, `it.todo` korunur. |
| QA-003 | `@cloudflare/vitest-plugin` (eski adı vitest-pool-workers) + yerel D1 test düzeneği | P1 | 1,5 | Mevcut `/api/world/explore` için bir entegrasyon testi geçiyor ✅ 2026-12-05 (`QA-003-IMPLEMENTATION-REPORT.md`) |

---

## M1 — Mobil teknik spike · **MOB-001**

**Amaç:** Mevcut React + Pixi 8 motorunun, ayrı bir mobil giriş noktasıyla Capacitor 8 Android/iOS kabuğunda çalıştığını kanıtlamak. Puzzle, bölüm ya da yeni auth **yok**.

| ID | Alt görev | P | Bağımlılık | Efor | Durum | Kabul ölçütü |
|---|---|---|---|---|---|---|
| MOB-001.1 | Capacitor 8 bağımlılıkları + `capacitor.config.ts` (appId `fun.endlessia.app`, webDir `dist-mobile`) | P0 | — | 0,5 | ☑ | Kurulu sürümler 8.x (alfa değil); `npx cap doctor` raporu |
| MOB-001.2 | `mobile.html` → `src/mobile/main.tsx`; ayrı Vite yapılandırması → `dist-mobile/` | P0 | — | 0,5 | ☑ | `npm run build` yalnızca `dist/` üretiyor ve web çıktısı değişmiyor; `npm run build:mobile` `dist-mobile/` üretiyor; `wrangler.toml` değişmiyor |
| MOB-001.3 | Tek API taban adresi yapılandırması (`src/core/config.ts`); web göreli, mobil `https://endlessia.fun` | P0 | — | 1 | ☑ | Bütün `fetch` çağrıları tek yardımcıdan geçiyor; web'de ağ istekleri aynen (göreli) |
| MOB-001.4 | Mobil keşif ekranı: tam ekran Pixi, safe-area, yükleniyor ve hata durumları, portre | P0 | .2 | 1 | ◐ tarayıcıda ☑, cihazda ☐ | Ekran açılıyor; sayfa kaydırması ve çift dokunma zoom'u yok |
| MOB-001.5 | Motor yaşam döngüsü: arka plan/ön plan ticker, context kaybı dinleyicisi, tek engine örneği | P0 | .4 | 1 | ◐ `visibilitychange` ☑, native `appStateChange` ve context kaybı ☐ | Arka plandayken kare üretilmiyor (log); ikinci bir `Application` oluşmuyor |
| MOB-001.6 | Android projesi (`android/`), portre kilidi | P0 | .1 | 0,5 | ◐ proje + sync ☑, Gradle derlemesi ☐ (JDK/SDK yok) | `npx cap sync android` başarılı. Gradle derlemesi **araç varsa**. |
| MOB-001.7 | iOS projesi (`ios/`, SPM), portre kilidi | P0 | .1 | 0,5 | ◐ proje + sync ☑, Xcode derlemesi ☐ (macOS yok) | `ios/` mevcut. Xcode derlemesi **macOS + Xcode 26 ile** (U-4). |
| MOB-001.8 | Cihazda doğrulama ve ölçüm (FPS, p95, renderer, WebView sürümü, bellek). Görev tanımı: **NATIVE-VAL-001** (`NATIVE-VALIDATION-TASK.md`). | P0 | .6/.7 | 1–2 | ☐ PO onaylı (2026-11-29), başlanmadı. Masaüstü bellek ölçümü sınırsız doku büyümesi gösterdi. | Ölçüm tablosu MOB-001 raporunda; go/no-go kararı |
| MOB-001.9 | MOB-001 uygulama raporu | P0 | hepsi | 0,5 | ☑ | `docs/mobile/MOB-001-IMPLEMENTATION-REPORT.md` |
| MOB-001.10 | İnceleme düzeltmeleri: `android:appCategory="game"` (M-1), mobil `publicDir` (L-3), misafir/sonsuz ekranı yalnızca debug ya da yayın dışı API'de (M-2) | P0 | .9 | 0,5–1 | ☑ 2026-11-24 (PO onaylı; doğrulama MOB-001 raporu "MOB-001.10" bölümünde. Merged manifest ve native derleme cihaz doğrulamasına kaldı.) | Typecheck ve iki build yeşil; `dist/` aynı; `dist-mobile`'da `_headers` yok; release build'de misafir sekmesi yok |
| MOB-001.11 | ⏸ (PO 2026-12-05) CapacitorHttp'nin kapatılması: API-005 + AUTH-001 sonrası iki platformda `enabled:false` ile bütün çağrılar çalışıyor → yapılandırmadan kaldır | P1 | API-005, AUTH-001, .6, .7 | 0,5 | ☐ | Android ve iOS'ta preflight + bearer istekleri başarılı (DevTools Network) |

> Masaüstü ölçümünde (MOB-001 raporu §10.2) doku sayısı 70 sn keşifte 4.920'den 15.182'ye çıktı. **ADR-011 (U-7):** sonsuz mod mobil MVP'de olmadığı için PERF-002 ve PERF-003 P3'e taşındı; MVP için PERF-009 eklendi. Sorun düzeltilmiş sayılmaz.

**Riskler:** Cihaz ve Xcode erişimi; giriş gerektiren uç noktaların çerez olmadan çalışmaması (bilinen bir durum; MOB-002/AUTH çözecek).

---

## M2 — Mobil temel · **MOB-002** + AUTH

| ID | Görev | P | Bağımlılık | Efor | Kabul ölçütü |
|---|---|---|---|---|---|
| MOB-002.1 | Mobil kabuk: `MemoryRouter`, sekme çubuğu (Keşif, Envanter, Günlük, Kayıtlar, Profil), alt panel bileşeni | P1 | MOB-001 | 2 | 5 sekme arasında geçiş yapılıyor; Android geri tuşu doğru çalışıyor |
| MOB-002.2 | `@capacitor/app`, `@capacitor/haptics`, `@capacitor/preferences` entegrasyonu | P1 | MOB-001 | 1 | Ayar değişikliği yeniden açılışta korunuyor; haptik kapatılabiliyor |
| MOB-002.3 | Dokunma toleransı (22 CSS px) + nesneye kamera odağı (`IsoEngine.focus`) | P1 | MOB-001 | 1,5 | 10 küçük hedefte %95 isabet (elle test protokolü) |
| API-005 | CORS allowlist (`https://localhost`, `capacitor://localhost`; `GET/POST/DELETE`; `Authorization, Content-Type`; credentials yok; Max-Age 600), auth katmanından önce | P1 | QA-003 | 1 | 09'daki preflight tablosu entegrasyon testinde; izinsiz origin ACAO almıyor; web istekleri değişmiyor ✅ 2026-12-05 (`API-005-IMPLEMENTATION-REPORT.md`, yayında değil) |
| AUTH-001 | `sessions` tablosu (0004, ADR-012 şeması) + bearer/çerez middleware (bearer varsa çerez okunmaz) + süre politikası (30/180, 180) | P1 | API-005, QA-003 | 2 | Bearer ile `/api/me` 200; geçersiz, süresi dolmuş ya da iptal edilmiş token 401; kayıtlı hesapta 30 gün boşta kalma ve 180 gün mutlak sınır, misafirde 180 gün (zaman taklidiyle test); D1'de ham token yok, yalnızca SHA-256 hash (test D1'deki satırları tarar); web çerezi değişmeden çalışıyor (test) ✅ 2026-12-05 (`AUTH-001-IMPLEMENTATION-REPORT.md`, yayında değil) |
| AUTH-002 | `POST /auth/mobile/google` (JWKS doğrulaması, `jose`) | P1 | AUTH-001 | 1,5 | Sunucuda doğrulanıyor (06 §4.1.1). Sahte imza, yanlış `iss`, yanlış `aud`, izinsiz `azp`, süresi geçmiş token, `email_verified=false` ve (destekleniyorsa) yanlış `nonce` reddediliyor (test) ✅ 2026-12-05 (`AUTH-002-IMPLEMENTATION-REPORT.md`, yayında değil) |
| AUTH-003 | `POST /auth/mobile/guest` + logout | P1 | AUTH-001 | 0,5 | Misafir token'ı ile keşif çalışıyor. Native testler yalnızca geliştirme API'sine karşı (U-9). ✅ sunucu tarafı 2026-12-05 (`AUTH-003-IMPLEMENTATION-REPORT.md`, yayında değil) |
| AUTH-004 | ⏸ **Ertelendi (PO 2026-12-05).** Native giriş: `@capgo/capacitor-social-login` (U-2) Android + iOS | P1 | AUTH-002, AUTH-006 | 2 | İlk adım: eklentinin Google `nonce` desteği doğrulanıp 06 §4.1.1'e yazılıyor. Gerçek Android ve iOS cihazında Google ile giriş → token güvenli depoda; sunucu ID token'ı doğruladı |
| AUTH-006 | ⏸ **Ertelendi (PO 2026-12-05).** Güvenli depo: `capacitor-secure-storage-plugin` 0.14.2 (U-1) | P1 | MOB-001, NATIVE-VAL-001 | 0,5–1 | **Android ve iOS gerçek cihazda** 07 §5.2'deki 5 senaryo geçiyor: yaz/oku/sil, yeniden açılış, yeniden kurulum, yedekten geri yükleme, başka depoda token yok. Bir platformda geçmezse eklenti o platform için reddedilir ve PO'ya dönülür. |
| AUTH-005 | ⏸ (PO 2026-12-05) Sign in with Apple + hesap silmede Apple token iptali (`/auth/token` + `/auth/revoke`, `.p8` anahtarı Worker secret'ı) | P2 | AUTH-001, SEC-006 | 3 | iOS'ta Apple ile giriş çalışıyor; sunucuda imza, `iss`, `aud`, `exp` ve `nonce = SHA-256(rawNonce)` doğrulanıyor, her biri için negatif test var; hesap silme Apple'da iptal çağrısı yapıyor (Apple TN3194) |
| AUTH-007 | Misafirden kayıtlı hesaba ilerleme birleştirme | P2 | API-003 | 1 | 4 senaryonun testi (06/08 ADR-008 kuralı) |

## M3 — Puzzle motoru · PUZ + API

> 2026-12-05: PUZ-001…005, PUZ-007'nin yerel kısmı ve PUZ-008 **VS-001/VS-005** olarak yapılıyor. PUZ-006 ve API-001…004 sunucu otoritesine kadar ⏸.

| ID | Görev | P | Bağımlılık | Efor | Kabul ölçütü |
|---|---|---|---|---|---|
| PUZ-001 | `shared/puzzle/model.ts`: tipler | P1 | QA-001 | 1 | Tipler derleniyor; `shared/puzzle` DOM ve D1 import etmiyor (lint kuralı ya da test) |
| PUZ-002 | Zod içerik şeması + içerik doğrulama (bölüm kuralları, 04 §3.1) | P1 | PUZ-001 | 1,5 | Geçersiz içerik örnekleri anlamlı hata veriyor (≥ 10 negatif test) |
| PUZ-003 | Kayıt defterleri + `engine.apply()` | P1 | PUZ-001 | 2 | Her Requirement ve Effect türü için birim testi; motorda tip başına `switch` yok |
| PUZ-004 | Tip handler'ları: hidden-object, document, environmental-reveal, numeric-lock, symbol-cipher | P1 | PUZ-003 | 2 | Her tip için doğru, yanlış ve geçersiz testi |
| PUZ-005 | İpucu hedef seçimi + seviye kuralı | P1 | PUZ-003 | 1 | Bölüm 1'in 5 hedefi ve özel durum (§6) testli |
| PUZ-006 | Sır ayrımı: Vite eklentisi + `dist*` canary taraması | P1 | MOB-001 | 1 | İstemciden `worker/` import'u build'i kırıyor; tarama CI'da |
| PUZ-007 | İçerik sürümleme + `migrate()` kancası | P2 | PUZ-003 | 1 | v1 → v2 sahte göç testi; ilerleme kaybı yok |
| PUZ-008 | Çözücü (otomatik oynanış) + döngü kontrolü | P1 | PUZ-004 | 1,5 | Bölüm 1 çözülüyor; döngülü sahte içerik reddediliyor |
| API-001 | Migration 0005 (`chapter_progress`, `progress_events`) | P1 | QA-003 | 0,5 | Yerel D1'e uygulanıyor; geri alınamaz işlem yok |
| API-002 | `GET /api/chapters`, `GET /api/chapters/:id` (+ reveals, ETag) | P1 | API-001, PUZ-002 | 1,5 | 200/304 testleri; yanıtta sır yok (test) |
| API-003 | `POST /api/chapters/:id/actions` (toplu gönderim, idempotency, iyimser kilit) | P1 | API-002, PUZ-004 | 3 | Aynı `eventId` iki kez → tek etki; 10 paralel istek → tutarlı `version`; `changes()` deseni doğrulandı |
| API-004 | Actions için rate limit + kilit deneme sınırı | P1 | API-003 | 0,5 | 1,5 sn ve 30/10 dk testleri |

## M4 — Sessiz Gözlemevi · CH001 + ENG

> 2026-12-05: ENG-001…003 ve CH001-001…009 **VS-002…VS-006** olarak yapılıyor (yerel otoriteyle). CH001-005'teki 429 ve çevrimdışı durumları sunucu otoritesine kadar ⏸.

| ID | Görev | P | Bağımlılık | Efor | Kabul ölçütü |
|---|---|---|---|---|---|
| ENG-001 | `ChapterSource` (CellSource) | P1 | MOB-001 | 1 | Kilitli alana kamera girmiyor; açılınca sis kalkıyor |
| ENG-002 | `visitLayer:false` + `p.iid` etkileşim kimlikleri | P1 | ENG-001 | 1 | Bölümde rastgele NPC yok; dokunulan nesnenin `iid`'si dönüyor; sonsuz ve oyun modu davranışı değişmiyor (regresyon kontrolü) |
| ENG-003 | `invalidate(x,y)` + `showIf/hideIf` | P1 | ENG-001 | 1 | Lens alınınca tüp görünümü değişiyor, yazıt reveal sonrası beliriyor |
| CH001-001 | 5 hücrelik elle yazılmış harita (`shared/content/chapters/chapter-001/map.ts`) | P1 | ENG-001 | 2 | Kapılar 05 §2'deki tabloyla aynı; döngüsel gezinme çalışıyor |
| CH001-002 | Yeni prop'lar ve duvar sanatı (05 §10, ≈ 17 asset) | P1 | — | 5–8 | Hepsi hem varsayılan hem en yakın zoom'da okunur; görsel inceleme |
| CH001-003 | Bölüm içeriği: etkileşimler, puzzle'lar, efektler + secret dosyası | P1 | PUZ-004 | 1,5 | Çözücü testi geçiyor; sızıntı testi geçiyor |
| CH001-004 | Metinler yalnızca tr + en (U-6, PO onaylı) (≈ 60 + 15 sunucu anahtarı) | P1 | CH001-003 | 1 | Eksik anahtar testi iki dilde geçiyor; başka dillerde İngilizceye düşülüyor |
| CH001-005 | Tuş takımı modalı | P1 | MOB-002.1, API-003 | 1 | Doğru, yanlış, 429 ve çevrimdışı durumları |
| CH001-006 | Günlük ekranı (Belgeler, Notlar, Semboller, Kayıtlar) | P1 | MOB-002.1 | 2 | Tablo ve yazıt aynı ekranda gösterilmiyor (04 §8) |
| CH001-007 | Envanter + kullanma modu | P1 | MOB-002.1 | 1,5 | Mercek hedefe uygulanıyor; iptal edilebiliyor |
| CH001-008 | İpucu paneli (3 seviye, seviye 3 için onay) | P1 | PUZ-005 | 1 | Seviye atlanamıyor |
| CH001-009 | Bölüm sonu ekranı + kayıt görüntüleyici | P1 | CH001-003 | 1 | Bölüm sonu ve istatistikler doğru |
| CH001-010 | 5 kişilik oyun testi | P1 | hepsi | 1 | 05 §11 madde 4 karşılanıyor |

**İlk oynanabilir sürümün çıkış ölçütü:** CH001-010 geçti, Android cihazda baştan sona oynanıyor, ilerleme uygulama kapatılıp açıldığında korunuyor. Bu teknik bir ara noktadır. Ürünün "oynanabilir" ilan edilmesi Faz 1 çıkış ölçütüne bağlıdır: iOS cihazında da oynanmalı ve PO kabul etmeli.

## M5 — Çevrimdışı ve performans (MVP)

| ID | Görev | P | Bağımlılık | Efor | Kabul ölçütü |
|---|---|---|---|---|---|
| OFF-001 | IndexedDB deposu: içerik, ilerleme, kuyruk | P2 | API-003 | 1,5 | Uçak modunda açılış: son durum görünüyor |
| OFF-002 | Senkronizasyon kuyruğu + uzlaştırma | P2 | OFF-001 | 2 | 09 §7'deki 8 senaryo geçiyor |
| OFF-003 | Ağ durumu arayüzü (`@capacitor/network`) | P2 | OFF-001 | 0,5 | Bağlantı gerektiren düğmeler devre dışı + açıklama |
| PERF-001 | Debug performans katmanı (FPS, p95, doku sayısı ve baytı, heap) | P0 | MOB-001 | 1 | MOB-001.8 ölçümleri bununla toplanıyor |
| PERF-009 | Bölüm kapsamlı cache temizliği: bölümden çıkışta prop/person cache'lerini boşalt ve dokuları yok et; bölüm soak testi (ADR-011) | P2 | PERF-001, ENG-002 | 1,5 | 10 giriş/çıkış + 15 dk sonrası doku sayısı başlangıca göre ≤ %5 |
| PERF-002 | `TextureCache` (referans sayımı + LRU) props/people/landmark | **P3** (ADR-011; sonsuz mod mobile gelirse zorunlu) | PERF-001 | 3 | 30 dk soak testinde büyüme ≤ %10 |
| PERF-003 | CellSource hücre tahliyesi | **P3** (ADR-011) | — | 1 | 30 dk sonsuz keşifte `cells.size` sınırlı |
| PERF-004 | Mobil bundle kod bölme (landmark kodu lazy) | P2 | MOB-001 | 1,5 | Bölüm modunda başlangıç JS'i ≤ 350 KB gzip |
| PERF-005 | Kalite kademeleri (otomatik düşürme) | P2 | PERF-001 | 1 | Düşük segment cihazda p95 ≤ 33 ms |
| PERF-006 | Soak testi betiği (MVP: bölüm modu; sonsuz mod için olan P3) | P2 | PERF-001 | 1 | Rapor otomatik üretiliyor |
| PERF-007 | WebGL context kaybından kurtulma | P2 | MOB-001.5 | 1 | `WEBGL_lose_context` ile zorlanan kayıptan sonra sahne geri geliyor |
| PERF-008 | Pixi 8.6.6 → en güncel 8.x | P2 | PERF-001 | 1 | Görsel karşılaştırma (5 oda ekran görüntüsü) aynı; FPS gerilemesi yok |

## M6 — Yayın hazırlığı

| ID | Görev | P | Bağımlılık | Efor | Kabul ölçütü |
|---|---|---|---|---|---|
| MOB-011 | Erişilebilirlik (44 pt, metin ölçeği, kontrast, hareket azaltma, etkileşimler listesi) | P2 | M4 | 2 | 09 §6 erişilebilirlik kontrol listesi |
| MOB-012 | İkonlar, splash, imzalama, mağaza girişleri, yaş derecelendirmesi | P2 | M5 | 2 | TestFlight ve Play kapalı test sürümleri yüklendi |
| MOB-013 | `@sentry/capacitor` | P2 | MOB-001 | 1 | Test çökmesi Sentry'de görünüyor, PII yok |
| MOB-014 | Cihaz matrisi test turu | P2 | hepsi | 2 | 09 §6 matrisi yeşil |
| SEC-* | SEC-003…008 | P2 | — | — | Yukarıdaki ölçütler |

## Yayın sonrası (P3)
PUZ-009 mechanical · PUZ-010 sequence · PUZ-011 multi-stage · CH002 Bölüm 2 · MOB-015 push · MOB-016 web'de bölüm modu · I18N-001 kalan 8 dil · MOB-017 deep link · rozetler.

---

## Efor özeti

| Aşama | Kişi-gün |
|---|---|
| M1 spike (MOB-001) | 6–7 |
| M2 temel (MOB-002, AUTH, PERF-001) | 13–14 |
| M3 puzzle motoru | 18 |
| M4 Sessiz Gözlemevi | 19–22 |
| QA temeli | 3 |
| **İlk oynanabilir sürüme kadar** | **≈ 60 (≈ 12 hafta)** |
| M5 çevrimdışı ve performans | 15 |
| M6 + SEC | 17–18 |
| **Genel yayına kadar toplam** | **≈ 92–98 kişi-gün (≈ 19–20 hafta)** |

**Revizyon (2026-11-24, U-7/U-8 sonrası):** Eklenenler: MOB-001.10/.11, API-005, PERF-009, SEC-010 ve Apple token iptali (≈ +5 g). P3'e taşınanlar: PERF-002, PERF-003 ve sonsuz soak (≈ −5 g). **İlk oynanabilir ≈ 63–66 kişi-gün; genel yayın ≈ 90–96 kişi-gün.**

En büyük belirsizlik CH001-002 (sanat). İlk iki prop'tan sonra yeniden tahmin edilecek.
