# 00 — Durum Özeti: Yapılanlar, Eksikler, Planlar

> Son güncelleme: 2026-12-05 akşam: **PO kimlik doğrulamayı erteledi; hedef oynanabilir dikey dilim** (`DECISION-2026-12-05-AUTH-DEFERRED.md`, 08 VS-001…008). VS-001…006 kodu yazıldı, MuMu'da henüz denenmedi. Ayrıntı: `DEVAM-NOTU.md` §2.1.
> Önceki güncelleme: 2026-11-29 (PO karar onayı + ürün önce stratejisi)
> Dal: `v26.11.24` · HEAD: `fd00b0b`
> **Proje yerel: push yok, PR yok. Hiçbir şey commit edilmedi.**
> Ayrıntılar: 01–09, `MOB-001-IMPLEMENTATION-REPORT.md`, `DECISION-CLOSURE-AND-MOB-001-REVIEW.md`, **`DECISION-CLOSURE-2026-11-29.md`**, **`NATIVE-VALIDATION-TASK.md`**.
>
> **Strateji (STR-1, PO 2026-11-29):** Önce **Faz 1: oynanabilir ürün** (Android + iOS, güvenli auth, puzzle motoru, Bölüm 1, tr + en, gerçek cihaz testi). **Faz 2: temiz depo**, ancak PO oynanabilir sürümü kabul ettikten sonra. Mevcut depo Faz 1 boyunca tek doğruluk kaynağı.

---

## 1. Kısa özet

| Alan | Durum |
|---|---|
| Depo analizi | ✅ |
| Ürün sahibi kararları | ✅ **Açık karar kalmadı** (2026-11-29). U-1, U-2 koşullu onaylı; U-5 ve QA-F1 ertelendi. Liste: `DECISION-CLOSURE-2026-11-29.md`. |
| Mimari kararlar | ADR-001–004 PO tabanı (uygulandı) · ADR-005–012 **PO onaylı** |
| MOB-001 yazılım tarafı | ✅ Tamam, incelendi: 2 yüksek, 5 orta, 5 düşük bulgu; kritik yok |
| MOB-001.10 düzeltmeleri | ✅ Uygulandı ve doğrulandı: M-1 `appCategory="game"`, L-3 `publicDir:false`, M-2 misafir modu üretim build'inden derleme anında çıkarıldı |
| QA-001 test altyapısı | ✅ Vitest 5.1.1; `npm test`, `npm run test:coverage`, `npm run test:golden:update`, `npm run check` |
| QA-002 deterministik dünya testleri | ✅ 62 test (+1 todo), 3 çalıştırmada kararlı; golden fixture 18 oda (`WORLD_VERSION 24`). Determinizm hatası yok. **QA-F1:** dünya modunda bir tur sonra duvarlar farklı; **ertelendi**, `WORLD_VERSION` 24'te kalıyor. |
| MOB-001 native doğrulama | ◐ **Android, MuMu emülatöründe (2026-11-29):** derleme, kurulum, A1–A13, A15, A17 geçti; A14 kısmi; A16 bilinen T-1 nedeniyle kaldı. Ara öneri: Go (emülatör, koşullu). Fiziksel Android cihaz ve iOS bekliyor. Sonuçlar: MOB-001 raporu, "NATIVE-VAL-001" bölümü. |
| QA-003 Worker + D1 test düzeneği | ✅ 2026-12-05: `@cloudflare/vitest-plugin` 1.9.0, `/api/world/explore` için 11 entegrasyon testi. Rapor: `QA-003-IMPLEMENTATION-REPORT.md`. |
| MOB-002, puzzle motoru, Bölüm 1 | ◐ PO 2026-12-05: dikey dilim yerine mevcut plan (b). QA-003 tamam (yalnızca test altyapısı, donanım beklerken öne alındı). API-005, AUTH-001, AUTH-003, AUTH-002 tamam (yerel, yayında değil). Kalan MOB-002 işleri cihaz istiyor: AUTH-006, AUTH-004, MOB-001.11. |

---

## 2. Yapılanlar

### 2.1 Belgeler (`docs/mobile/`)
- 01–09: analiz, ADR'ler, hedef mimari, oyun tasarımı, Bölüm 1, DB/API, performans/güvenlik, yol haritası, test stratejisi.
- `MOB-001-IMPLEMENTATION-REPORT.md`: spike sonuçları ve ölçümler.
- **Yeni:** `DECISION-CLOSURE-AND-MOB-001-REVIEW.md`: U-7/U-8'in işlenmesi, kod incelemesi, Android ve iOS doğrulama planları, yeni görev sırası.
- **Bu turda güncellenenler:** 02 (ADR-011, ADR-012, karar durumu tablosu), 03 (mobil MVP kapsamı, CORS/auth akışı), 06 (`sessions` şeması, middleware, sağlayıcı doğrulaması), 07 (cache önceliği, token depolama, Android 16 yön kuralı) ve 08 (yeni ve taşınan görevler).

### 2.2 Kod (MOB-001 + MOB-001.10, commit edilmedi)
- Yeni: `capacitor.config.ts`, `mobile.html`, `vite.mobile.config.ts`, `src/core/config.ts`, `src/mobile/**`, `android/`, `ios/`.
- MOB-001.10 (bu tur): `AndroidManifest.xml` (`appCategory`), `vite.mobile.config.ts` (`publicDir:false`, mod bazlı misafir bayrağı), `mobile.html` (favicon), `src/mobile/devFeatures.ts` (yeni), `ExploreScreen.tsx`, `src/vite-env.d.ts`, `package.json` (`build:mobile:dev`).
- Değişen: 18 API çağrısı `apiUrl()` üzerinden; `IsoEngine.ts` (+32 satır: `setPaused`, context kaybı); `WorldCanvas.tsx` (`onError`); `package.json`; `tsconfig.json`; `.gitignore`; `src/vite-env.d.ts`.
- Dokunulmayan: `worker/`, `server/`, `wrangler.toml`, `vite.config.ts`, `index.html`, `src/main.tsx`.

### 2.3 Doğrulananlar (tarayıcı ve yerel; native değil)
- Typecheck, web build'i, mobil build'i ve `cap sync` ✅. `dist/` çıktısı değişmedi ✅. Sır sızıntısı yok ✅.
- 390×844 portre ✅; sentetik kaydırma ve pinch ✅; `visibilitychange` ile ticker'ın durup başlaması ✅; tek canvas ✅; WebGL 2 ✅.
- **Native origin'ler kaynak koddan:** Android `https://localhost`, iOS `capacitor://localhost`.
- **Preflight:** Yayındaki Worker `OPTIONS` isteğine 404 dönüyor, CORS başlığı yok. Önerilen `hono/cors` allowlist'i yerelde doğru davranıyor.
- Windows paketleme komutu (`tar`) test edildi: 556 kayıt, 4,4 MB, `node_modules` ve `dist` hariç.

---

## 3. Eksikler

### 3.1 MOB-001 inceleme bulguları (özet)

| ID | Seviye | Konu | Engeller mi? |
|---|---|---|---|
| H-1 | Yüksek | Native derleme ve cihaz testi yapılmadı | **Evet** (MOB-001 kabulü) |
| H-2 | Yüksek | CapacitorHttp açık. U-8 ile çelişiyor ama bugün API'ye erişimin tek yolu. | MOB-002'yi engeller (MOB-001.11) |
| M-1 | Orta | `android:appCategory="game"` yok: API 36'da tablette portre kilidi yok sayılır | ✅ Düzeltildi (MOB-001.10); merged manifest native doğrulamada kontrol edilecek |
| M-2 | Orta | Misafir modu native testte yayındaki D1'e misafir hesabı yazar | ✅ Düzeltildi (MOB-001.10): üretim build'inde misafir kodu yok; geliştirme build'i yayın dışı bir API zorunlu tutuyor. U-9 artık yalnızca geliştirme build'i için geçerli. |
| M-3 | Orta | WebGL context geri gelişi test edilmedi | Hayır (doğrulama adımı) |
| M-4 | Orta | `allowBackup="true"`: token deposu ve yerel veri için | Hayır (MOB-002) |
| M-5 | Orta | Mobil bundle 550 KB gzip (landmark kodu dahil) | Hayır (PERF-004) |
| L-1…L-5 | Düşük | POST'ta `signal` yok (CapacitorHttp); Pixi iç alanları; ~~`publicDir`~~ (L-3 ✅ düzeltildi); `UIRequiresFullScreen`; `state !==` | Hayır |

### 3.2 Teknik eksikler (kalanlar)

| # | Eksik | Öncelik (güncel) |
|---|---|---|
| T-1 | Sınırsız doku büyümesi | Bölüm MVP'sinde kısmen geçerli → **PERF-009 (P2)**; tam çözüm PERF-002 **P3**. **Düzeltilmedi.** |
| T-2 | Sınırsız istemci hücre önbelleği | Bölüm MVP'sinde geçerli değil → **P3**. **Düzeltilmedi.** |
| T-3 | Worker'da CORS yok | ✅ API-005 (2026-12-05, yerel; yayına alınmadı) |
| T-4 | Mobil auth yok | ◐ AUTH-001, AUTH-003, AUTH-002 ✅ (2026-12-05, yerel); kalan: AUTH-004/005/006 |
| T-5 | Test yok | ✅ Kısmen kapandı: QA-001/002 (birim + determinizm, 62 test). Worker/D1 entegrasyon düzeneği ✅ QA-003 (11 test). |
| T-6…T-14 | Rate limit, pause suistimali, hesap silme, güvenlik başlıkları, bundle, belgeler, ölü kod, `sendBeacon`, npm script'leri | Değişmedi (08) |

### 3.3 Güvenlik
- **S-1:** Git geçmişinde Google OAuth client secret (`09d5a23`) → **SEC-001, senin işlemin**.
- S-2: Geçmişteki `SESSION_SECRET` yayında kullanılmamalı (doğrula).
- S-3: Mobilde sağlayıcı token'larının imzası sunucuda doğrulanmalı (06 §4.1.1).
- Yeni: SEC-010 (`timingSafeEqual`), Apple token iptali (AUTH-005).

---

## 4. Kararlar

| | Karar | Durum |
|---|---|---|
| STR-1 | Ürün önce: Faz 1 oynanabilir ürün → Faz 2 temiz depo | ✅ PO kararı (2026-11-29) |
| U-7 | Sonsuz mod mobil MVP'de yok | ✅ PO onaylı (ADR-011) |
| U-8 | Native auth: bearer token | ✅ PO onaylı (ADR-012) |
| U-1 | Güvenli depo: `capacitor-secure-storage-plugin` 0.14.2 | ✅ Onaylı, **Android ve iOS cihaz doğrulaması şartıyla** |
| U-2 | Giriş: `@capgo/capacitor-social-login` | ✅ Onaylı, **Google/Apple token'larının sunucuda doğrulanması şartıyla** |
| U-3 | Git geçmişi | ✅ Secret yenilemesi zorunlu; geçmiş şimdilik yeniden yazılmıyor; kalan risk 07 §5.1'de |
| U-4 | macOS + Xcode | ◐ Mac mevcut, Xcode kurulacak |
| U-5 | Bölüm modu web'de | ⏸ M4'e ertelendi |
| U-6 | Bölüm 1 dilleri | ✅ Yalnızca tr + en |
| U-9 | Native testte üretim misafir girişi | ✅ Hayır; geliştirme build'leri açıkça verilen bir geliştirme API'si kullanır |
| ADR-012 | Süreler: kayıtlı 30 gün boşta + 180 gün mutlak; misafir 180 gün | ✅ PO onaylı |
| ADR-005–010 | Puzzle motoru, içerik, backend, kalıcılık, native, test | ✅ PO onaylı |
| QA-F1 | Dünya modu turunda duvarlar | ⏸ Ertelendi; `WORLD_VERSION` 24 |
| — | Native doğrulama ve MOB-002'ye geçiş | ✅ PO onaylı |
| — | MOB-001.10 düzeltmeleri | ✅ Onaylandı ve uygulandı (2026-11-24) |

---

## 5. Planlar: güncel görev sırası

| Sıra | Görev | Kim | Efor | PO onayı |
|---|---|---|---|---|
| 1 | **SEC-001** Google secret'ını yenile | Sen | 0,5 g | Senin işlemin |
| 2 | ~~**MOB-001.10** inceleme düzeltmeleri (M-1, L-3, M-2)~~ | Ben | — | ✅ Tamamlandı (2026-11-24) |
| 3 | **Android native doğrulama** (NATIVE-VAL-001) | Sen + ben | 1–1,5 g | ✅ Onaylı. Android Studio kurulumu ve cihaz gerekiyor. |
| 4 | **iOS native doğrulama** (NATIVE-VAL-001) | Sen + ben | 1–1,5 g | ✅ Onaylı. Mac'te Xcode ve Apple hesabı gerekiyor. |
| 5 | ~~**QA-001** Vitest + `npm run check`~~ | Ben | — | ✅ Tamamlandı (2026-11-24) |
| 6 | ~~**QA-002** determinizm golden testleri~~ | Ben | — | ✅ Tamamlandı (2026-11-24). QA-F1 ertelendi (2026-11-29). |
| 7 | **PERF-009** tasarımı (uygulaması M4'te) | Ben | 0,5 g | Hayır |
| 8 | **MOB-002**: QA-003 → API-005 → AUTH-001 → AUTH-003 → AUTH-006 → AUTH-002/004 → MOB-001.11 → kabuk | Ben | 15–16 g | ✅ Onaylı; native doğrulamanın Go kararından sonra |
| 9 | M3 puzzle motoru | Ben | 18 g | ✅ ADR-005/006 onaylı |
| 10 | M4 Sessiz Gözlemevi | Ben | 20–23 g | ✅ U-6 onaylı; U-5 M4'te |
| 11 | M5, M6 → **Faz 1 kabulü** | Ben + PO | — | PO kabulü |
| 12 | Faz 2: temiz depo (CLN-001…007) | Ben | CLN-001'den sonra tahmin | Faz 1 kabulünden sonra |

**Efor:** İlk oynanabilir sürüm ≈ 63–66 kişi-gün; genel yayın ≈ 90–96 kişi-gün. Faz 2 bu tahminin dışında.

---

## 6. Senden gerekenler

1. **SEC-001:** Google client secret'ını yenile (`npx wrangler secret put GOOGLE_CLIENT_SECRET`). Projeyi zip ile Mac'e taşımadan önce yap: arşiv `.git` klasörünü, dolayısıyla eski secret'ı da içeriyor.
2. **Android:** Windows'ta Android Studio + JDK 21 (gömülü JBR) + SDK 36 ve fiziksel bir Android cihaz. Bu makinede şu an hiçbiri yok. Komutlar: `NATIVE-VALIDATION-TASK.md` §4.1.
3. **iOS:** Mac'te Xcode 26 ve fiziksel bir iPhone. Komutlar: `NATIVE-VALIDATION-TASK.md` §4.4.
4. (İsteğe bağlı) Misafir akışını native'de test etmek için HTTPS bir geliştirme API'si (U-9).
5. ~~Kararlar~~: kapandı (2026-11-29).
