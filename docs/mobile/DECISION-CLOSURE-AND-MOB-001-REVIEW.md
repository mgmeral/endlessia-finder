# Karar Kapanışı ve MOB-001 İncelemesi

| | |
|---|---|
| Tarih | 2026-11-24 |
| Dal / HEAD | `v26.11.24` @ `fd00b0b`. Değişiklikler commit edilmedi. **Proje yerel: push yok, PR yok.** |
| Kapsam | U-7 ve U-8'in belgelere işlenmesi, MOB-001 kod incelemesi, native doğrulama planı, sonraki görev sırası |
| Bu görevde yapılmayanlar | Bearer auth, eklenti kurulumu, puzzle motoru, Bölüm 1, MOB-002, commit/push |
| Kod değişikliği | **Yok.** Yalnızca `docs/mobile/` belgeleri güncellendi. |

---

## 1. Belgeler

`docs/mobile/` altındaki belgelerin hepsi talimattaki adlarla mevcut, fark yok:

`00-STATUS-SUMMARY.md`, `01`…`09`, `MOB-001-IMPLEMENTATION-REPORT.md`. Bu belge yeni eklendi.

**Bu görevde güncellenenler:** 00, 02, 03, 06, 07 ve 08. **Değişmeyenler:** 01, 04, 05, 09 ve MOB-001 raporu.

---

## 2. İşlenen kararlar

| Karar | Sonuç | Belge |
|---|---|---|
| **U-7: Sonsuz mod mobil MVP'den ertelendi** | ADR-011 (PO onaylı). Mobil MVP yalnızca bölüm tabanlı. Motor ve dünya modülleri korunuyor. Puzzle ve içerik kodu `shared/world`'ün yalnızca tiplerini kullanabilir. Web modları değişmiyor. | 02, 03 §0, 07 §2, 08 |
| **U-8: Native için bearer token** | ADR-012 (karar PO onaylı, ayrıntılar mimar önerisi). Web çerezle devam ediyor. Token D1'de yalnızca SHA-256 hash'i olarak duruyor. Süreler bölünmüş. Doğrulanmış CORS allowlist'i var. CapacitorHttp geçici. | 02, 03 §3.4, 06 §2 ve §4, 07 §5 |

### 2.1 T-1 ve T-2'nin yeniden değerlendirilmesi (sorunlar **düzeltilmedi**)

| Sorun | Bölüm tabanlı mobilde | Ertelenebilen | MVP'de gereken |
|---|---|---|---|
| **T-1** sınırsız doku büyümesi | Kısmen geçerli. 5 sabit oda ve kapalı ziyaret katmanıyla benzersiz anahtar sayısı içerikle sınırlı. Ama modül düzeyindeki cache'ler bölümden çıkınca boşalmıyor, ve bölümler arttıkça oturum boyunca birikiyor. | Tam `TextureCache` (PERF-002) → P3 | **PERF-009 (P2):** bölümden çıkışta cache'leri boşaltma + bölüm soak testi. **ENG-002**'de ziyaret katmanının bölümde kapalı olduğunu doğrulayan bir test, çünkü `Math.random` varyantları sınırsız anahtar üretir. |
| **T-2** sınırsız hücre önbelleği | Geçerli değil; `ChapterSource` sabit hücre tutuyor | PERF-003 → P3 | — |

Not: MOB-001 kabuğundaki "Misafir dünyası" sonsuz keşif kullanıyor. Native doğrulama sırasında bu modda uzun süre kalmak T-1'i tetikler; plan, bu modu kısa ve sınırlı tutuyor (§5).

---

## 3. U-8 ayrıntıları ve araştırma

### 3.1 Native origin'ler (kaynak koddan doğrulandı, tahmin değil)

| Platform | Origin | Kanıt |
|---|---|---|
| Android | `https://localhost` | `node_modules/@capacitor/android/capacitor/src/main/java/com/getcapacitor/CapConfig.java:38-39`: `hostname = "localhost"`, `androidScheme = CAPACITOR_HTTPS_SCHEME` (`"https"`, `Bridge.java:94`) |
| iOS | `capacitor://localhost` | `node_modules/@capacitor/ios/Capacitor/Capacitor/CAPInstanceDescriptor.m:10-11`: `DefaultScheme = "capacitor"`, `DefaultHostname = "localhost"` |
| Yapılandırma | Değiştirilmemiş | `capacitor.config.ts` içinde `server.hostname`, `androidScheme` ya da `iosScheme` yok |

### 3.2 Preflight davranışı (ölçüldü)

**Yayındaki Worker** (salt okunur `curl`, 2026-11-24):

| İstek | Sonuç |
|---|---|
| `OPTIONS /api/world/preview`, `Origin: https://localhost`, ACRH: `authorization` | **404**, `Access-Control-*` yok |
| Aynısı, `Origin: capacitor://localhost` | **404**, `Access-Control-*` yok |
| `GET /api/world/preview`, `Origin: https://localhost` | 200, ACAO **yok** → tarayıcı yanıtı engeller |

**Önerilen politika** (scratchpad betiği, depoya yazılmadı, `hono/cors` 4.13.21, `app.request` ile):

| İstek | Durum | ACAO | Tarayıcıdaki sonuç |
|---|---|---|---|
| Preflight, `https://localhost` | 204 | `https://localhost` | ✅ izin |
| Preflight, `capacitor://localhost` | 204 | `capacitor://localhost` | ✅ izin |
| Preflight, `https://evil.example` | 204 | **yok** | ❌ engellenir |
| Preflight, `http://localhost` | 204 | **yok** | ❌ engellenir |
| Preflight, yöntem `PUT` | 204 | var, ama ACAM yalnızca `GET,POST,DELETE` | ❌ engellenir |
| Preflight, başlık `x-foo` | 204 | var, ama ACAH yalnızca `Authorization,Content-Type` | ❌ engellenir |
| `GET` + bearer, Android origin | 200 | `https://localhost`, `Vary: Origin` | ✅ |
| Same-origin web isteği (Origin yok) | 200 | yok, yalnızca `Vary: Origin` | ✅ web etkilenmiyor |

**`Authorization` ve CORS:** `Authorization` CORS-safelisted bir başlık değildir. Bu yüzden her bearer'lı istek, ilk seferde ve `Max-Age` dolunca bir preflight tetikler. Sunucu bu başlığa `Access-Control-Allow-Headers` ile açıkça izin vermelidir. Çerez kullanılmadığı için `Access-Control-Allow-Credentials` gönderilmez; bu sayede joker origin tehlikesi de doğmaz (zaten kullanılmıyor). CORS middleware'i auth katmanından **önce** çalışmalı, çünkü preflight istekleri `Authorization` taşımaz.

### 3.3 CapacitorHttp'nin bugünkü durumu

| Soru | Cevap |
|---|---|
| Açık mı? | **Evet**: `capacitor.config.ts:16-19` → `plugins.CapacitorHttp.enabled = true`. Senkronize yapılandırmada da var (`android/app/src/main/assets/capacitor.config.json:7-9`). |
| Ne yapıyor? | Native platformda `window.fetch` ve `XMLHttpRequest` yamalanıyor (`native-bridge.js:458`). Dış origin'e giden GET istekleri yerel bir proxy URL'si üzerinden, POST/DELETE istekleri native eklenti çağrısıyla gidiyor; CORS uygulanmıyor. |
| Bugün neden gerekli? | Yayındaki Worker CORS desteklemiyor (§3.2). Kapatılırsa mobil kabuk hiçbir API'ye ulaşamaz. |
| Ne zaman kaldırılır? | API-005 (CORS) ve AUTH-001 (bearer) yerelde ve yayında doğrulandıktan sonra, iki platformda `enabled: false` ile çalıştığı gösterildiğinde (MOB-001.11). |

### 3.4 Güvenli depo (U-1): karşılaştırma ve öneri (eklenti kurulmadı)

| Seçenek | Lisans ve erişim | Capacitor 8 | iOS | Android | Bakım | Notlar |
|---|---|---|---|---|---|---|
| Resmi Capacitor | — | — | — | — | — | **Yok.** `@capacitor/preferences` şifresiz (UserDefaults / SharedPreferences), token için uygun değil. Ionic Identity Vault Şubat 2025'te ticari olarak durduruldu ([Ionic](https://ionic.zendesk.com/hc/en-us/articles/29726676827415)). |
| Capawesome Secure Preferences | Ücretli üyelik (Insiders); public npm'de yok | Var ([belge](https://capawesome.io/docs/sdks/capacitor/secure-preferences/)) | Keychain | Keystore | Aktif, ticari | Ücretli bağımlılık ve özel kayıt defteri. Lisans şartları doğrulanmadı. |
| `@aparajita/capacitor-secure-storage` 8.0.1 | MIT | Var (8.0.0, 2026-02) | Keychain; `KeychainAccess` enum'u ile `afterFirstUnlockThisDeviceOnly` seçilebiliyor; iCloud senkronizasyonu ayarlanabiliyor | AES-256-GCM + Keystore anahtarı | Tek bakımcı; son sürüm 2026-09-23 | **Risk:** `dependencies` içinde `@capacitor/app`, `@capacitor/keyboard`, `@capacitor/ios`, `@capacitor/android` var, yani peer değil, doğrudan bağımlılık. `keyboard` eklentisini istemeden native projeye ekleyebilir. |
| **`capacitor-secure-storage-plugin` 0.14.2** | MIT | Var (`peerDependencies: @capacitor/core >=8.0.0`) | Keychain, `cap_sec` servisi, iCloud'a **senkronize edilmez**, `afterFirstUnlock` | AndroidKeyStore + SharedPreferences. 0.14.2 yedekten geri yüklenmiş ve çözülemeyen değerleri temizliyor. | Kasım 2026'da 3 sürüm; 2019'dan beri | Yalnızca peer bağımlılık. Sürüm 1.0 öncesi. iOS erişim sınıfı sabit (`ThisDeviceOnly` değil). |
| `@capgo/capacitor-native-biometric` 8.9.3 | MPL-2.0 | Var | Keychain | Keystore | Çok aktif | Biyometrik kimlik bilgisi amaçlı; basit token deposu için fazla. MPL-2.0 dosya düzeyinde copyleft. |

**Öneri (U-1 açık kalıyor):** `capacitor-secure-storage-plugin` 0.14.2.
- **Neden:** MIT; yalnızca peer bağımlılık; Capacitor 8 desteği açıkça beyan edilmiş; davranışı belgelenmiş (iCloud yok, yedekten geri yükleme durumu ele alınmış); aktif bakım.
- **Zayıf yönü:** iOS erişim sınıfı `afterFirstUnlock`. Token şifreli bir cihaz yedeğiyle yeni bir cihaza taşınabilir. Bir oyun oturumu için kabul edilebilir.
- **Gerekenler:** iOS'ta yeniden kurulumda Keychain temizliği (07 §5.2) ve Android'de güvenli depo dosyasının yedek dışında bırakılması.
- **Doğrulama:** AUTH-006'da iki platformda kur, oku, sil ve yeniden kur senaryoları test edilir.

Kaynaklar: [README (0.14.2)](https://www.npmjs.com/package/capacitor-secure-storage-plugin), [aparajita tanımları](https://unpkg.com/@aparajita/capacitor-secure-storage@8.0.0/README.md), [Capawesome karşılaştırması](https://capawesome.io/blog/alternative-to-ionic-secure-storage-plugin/), [Ionic enterprise alternatifleri](https://capawesome.io/blog/alternatives-to-ionic-enterprise-plugins/).

### 3.5 Google ve Apple ile giriş (U-2): sunucu gereksinimleri

U-2 (eklenti seçimi) açık. Eklentiden bağımsız olarak sunucu şunları **her zaman** doğrular (06 §4.1.1):

- **Google**
  - JWKS imzası (`googleapis.com/oauth2/v3/certs`)
  - `iss` ∈ {`https://accounts.google.com`, `accounts.google.com`}
  - **`aud` = web client ID** (native SDK, `serverClientId` = web client ID için token üretir)
  - Varsa `azp` ∈ {Android, iOS client ID}
  - `exp`/`iat` ±60 sn
  - `email_verified === true`
  - Eklenti destekliyorsa `nonce`
  - Kaynak: [Google backend-auth](https://developers.google.com/identity/sign-in/android/backend-auth)
- **Apple (ayrı değerlendirme)**
  - JWKS (`appleid.apple.com/auth/keys`)
  - `iss = https://appleid.apple.com`
  - `aud = fun.endlessia.app`
  - `nonce = SHA-256(rawNonce)` (**zorunlu**)
  - `exp`
  - E-posta ve ad yalnızca ilk girişte gelir ve e-posta özel relay adresi olabilir; kimlik `sub` üzerinden tutulur.
  - **Hesap silmede Apple token iptali (`/auth/revoke`)** gerekir. Bunun için `authorizationCode` → refresh token değişimi ve bir `.p8` anahtarından üretilen client secret JWT'si Worker secret olarak tutulmalı. Kaynak: [Apple TN3194](https://developer.apple.com/documentation/technotes/tn3194-handling-account-deletions-and-revoking-tokens-for-sign-in-with-apple.md)
  - Bu, AUTH-005'e eklenen yeni bir iş kalemi.
- **Mimar önerisi (U-2):** `@capgo/capacitor-social-login` 8.7.13 (Google + Apple tek eklentide, `@capacitor/core >=8`, son sürüm 2026-11-19, MPL-2.0). `nonce` desteği AUTH-004 başında doğrulanacak.

---

## 4. MOB-001 kod incelemesi

İncelenen diff: 11 değişen dosya (+1291/−23, büyük kısmı `package-lock.json`) ve yeni dosyalar (`capacitor.config.ts`, `mobile.html`, `vite.mobile.config.ts`, `src/core/config.ts`, `src/mobile/**`, `android/`, `ios/`).

> Önemli: Tarayıcıdaki testler (sentetik pointer olayları, `visibilitychange`, 390×844 iframe) motor ve kabuk mantığını doğrular; **native davranışı kanıtlamaz.**

### 4.1 Bulgular

| ID | Seviye | Dosya:konum | Kanıt | Neden önemli | Önerilen düzeltme | MOB-001 kabulünü engeller mi? |
|---|---|---|---|---|---|---|
| **H-1** | **Yüksek** | — (araç eksikliği) | Gradle ve Xcode derlemesi çalıştırılmadı; cihaz testi yok | Spike'ın asıl sorusu (motor native'de çalışıyor mu) cevapsız | §5 ve §6'daki planlar | **Evet** |
| **H-2** | **Yüksek** | `capacitor.config.ts:16-19` | `CapacitorHttp.enabled: true`; yayında preflight 404 (§3.2) | U-8 ile çelişiyor; native ağ katmanı web standartlarından sapıyor (POST'ta `AbortSignal` yok, `sendBeacon` yamalanmıyor). Ama şu anda API erişiminin tek yolu bu. | API-005 + AUTH-001 → iki platformda `enabled:false` ile doğrula → kaldır (MOB-001.11). **Şimdilik kaldırma.** | Hayır (spike için kabul edilebilir); MOB-002 kabulünü engeller |
| **M-1** | Orta | `android/app/src/main/AndroidManifest.xml` (`<application>`) | `targetSdkVersion 36` (`android/variables.gradle:4`); `android:appCategory` yok | API 36'da sw ≥ 600dp ekranlarda `screenOrientation="portrait"` yok sayılır; tablette ve katlanabilir iç ekranda yatay düzen açılır ([Android](https://developer.android.com/develop/adaptive-apps/guides/app-orientation-aspect-ratio-resizability)) | `<application android:appCategory="game">` (oyunlar muaf; aynı zamanda doğru meta veri). Tablette görsel test. | Hayır, ama native doğrulamadan önce düzeltilmesi önerilir |
| **M-2** | Orta | `src/mobile/screens/ExploreScreen.tsx` (mod efekti ve `switchTo`) | Misafir moduna her geçiş `POST /auth/guest` çağırıyor; native build `https://endlessia.fun`'a gidiyor | Native test, **yayındaki D1'de** misafir hesabı açar. Uygulama öldürülürse hesap silinmez, birikir. Ayrıca sonsuz keşif U-7 kapsamı dışında. | Misafir modunu yalnızca debug yapısına ya da `VITE_API_BASE` yayın dışı bir adrese ayarlandığında göster; native testte 2 oturumla sınırla (U-9) | Hayır |
| **M-3** | Orta | `src/iso/IsoEngine.ts:710-742` | Ticker kayıpta durup geri gelişte başlıyor. Pixi kendi işleyicisinde `preventDefault` çağırıp geri gelişte `contextChange` yayınlıyor (`GlContextSystem.mjs:176-190`). Canvas kaynaklı dokuların yeniden yüklenmesi test edilmedi. | Arka plandan dönüşte siyah ya da boş sprite riski | §5/§6'daki `WEBGL_lose_context` testi; gerekirse geri gelişte görünür odaları yeniden kuran bir `invalidate` (PERF-007) | Hayır (doğrulama adımı) |
| **M-4** | Orta | `android/app/src/main/AndroidManifest.xml:5` | `android:allowBackup="true"` | Token güvenli depoya girdiğinde yedekten geri yükleme çözülemeyen değer üretir; yerel ilerleme yedeklenip başka cihaza taşınabilir | MOB-002/AUTH-006'da `dataExtractionRules` ile güvenli depo ve IndexedDB dışarıda bırakılır | Hayır |
| **M-5** | Orta | `vite.mobile.config.ts` + mobil bundle | 1.549 KB (gzip 550 KB); landmark çizimleri (`lm3`, `lm4`) dahil | Bölüm MVP'sinde gereksiz; açılış süresini ve belleği artırır | PERF-004: bölüm kabuğu yalnızca ihtiyaç duyulan prop dağıtıcısını import eder | Hayır |
| **L-1** | Düşük | CapacitorHttp `native-bridge.js:458+` | GET yolu `options`'ı web `fetch`'ine geçiriyor (`signal` çalışıyor); POST yolu native çağrı yapıyor ve `signal` kullanılmıyor | `/api/geo` zaman aşımı (GET) çalışır. İleride POST'larda zaman aşımı beklenirse çalışmaz. | CapacitorHttp kaldırılınca kendiliğinden çözülür; o zamana kadar POST'larda abort'a güvenme | Hayır |
| **L-2** | Düşük | `src/mobile/components/PerfOverlay.tsx` (`rendererInfo`) | Pixi iç alanları okunuyor: `context.webGLVersion`, `texture.managedTextures` | Pixi yükseltmesinde (PERF-008) sessizce `—` gösterebilir | Debug aracı; yükseltmede kontrol | Hayır |
| **L-3** | Düşük | `vite.mobile.config.ts` (varsayılan `publicDir`) | `dist-mobile/` içinde `_headers`, `assets/README.md`, `assets/manifest.json` var | Uygulama paketine gereksiz dosyalar giriyor | `publicDir: false` + yalnızca `favicon.svg` kopyalama, ya da ayrı bir `public-mobile/` | Hayır |
| **L-4** | Düşük | `ios/App/App/Info.plist:63-64` | `UIRequiresFullScreen = true` | iPadOS 26'da kullanımdan kaldırıldığı **doğrulanmadı**; Xcode uyarı verebilir | Xcode derleme uyarılarında kontrol edilecek | Hayır |
| **L-5** | Düşük | `worker/index.ts:115` (mevcut kod, MOB-001 dışı) | OAuth `state` `!==` ile karşılaştırılıyor | Zamanlama sızıntısı teorik; `state` tek kullanımlık | SEC-010: `timingSafeEqual` | Hayır |
| I-1 | Bilgi | `package.json` | `@capacitor/*` kök `dependencies` içinde | Cloudflare Git build'i bunları da kurar (bundle'a girmez; `dist` taramasında Capacitor yok) | Gerekirse `optionalDependencies`; şu an sorun değil | Hayır |
| I-2 | Bilgi | ADR-004 ↔ kod | ADR `src/core/http.ts` diyor, kod `src/core/config.ts` | Belge tutarsızlığı | 03 güncellendi | Hayır |
| I-3 | Bilgi | `src/mobile/main.tsx` | StrictMode yok (gerekçesi yorumda) | Bilinçli; geliştirmede çift motor ve çift misafir oturumunu önlüyor | — | Hayır |
| I-4 | Bilgi | Android geri tuşu | Dinleyici yok (varsayılan davranış uygulamadan çıkar) | MOB-002 navigasyonu ele alacak | MOB-002.1 | Hayır |
| I-5 | Bilgi | npm | `esbuild`/`workerd` postinstall script'leri engelli | Build'ler çalışıyor; `wrangler dev` etkilenebilir | `npm install-scripts approve esbuild workerd` (PO kararı) | Hayır |

### 4.2 Kontrol listesi

| # | Konu | Sonuç | Kanıt |
|---|---|---|---|
| 1 | Masaüstü build yalıtımı | ✅ | `vite.config.ts`, `index.html`, `src/main.tsx` ve `wrangler.toml` SHA-256 ile değişmedi; `dist/` 14 dosya, öncekiyle aynı; Capacitor ve `endlessia.fun` web bundle'ında yok |
| 2 | Mobil build yalıtımı | ✅ | Ayrı yapılandırma, `dist-mobile/`, `emptyOutDir` yalnızca kendi klasörü |
| 3 | API adresinin merkezileşmesi | ✅ | 18 çağrı yeri → `apiUrl()`; tek kaynak `src/core/config.ts`; web'de `''` |
| 4 | Capacitor başlatma | ✅ (yapılandırma) / ☐ (native) | `cap sync` ve `cap doctor` (Android) başarılı |
| 5 | Çift Pixi motorunun önlenmesi | ✅ (tarayıcı) | Her durumda tek `canvas`; mod değişiminde eski motor `destroy` ediliyor; StrictMode yok |
| 6 | Olay dinleyicisi temizliği | ✅ (kod incelemesi) | `IsoEngine.cleanup` context dinleyicilerini, `onAppActive` unsubscribe'ı, `PerfOverlay` interval'leri ve ticker dinleyicisini temizliyor |
| 7 | Yaşam döngüsü | ◐ | `visibilitychange` ✅; native `appStateChange` ☐ |
| 8 | WebGL context kaybı | ◐ | Kod var, Pixi ile uyumlu; zorlanmış test yok (M-3) |
| 9 | Dokunma davranışı | ◐ | Sentetik kaydırma ve pinch ✅; CSS `touch-action`; gerçek dokunma ☐ |
| 10 | Hata yönetimi | ✅ | Önizleme ve misafir hataları, motor başlatma hatası (`onError`), Tekrar dene |
| 11 | Bundle ayrımı | ✅ / M-5 | İki bundle ayrı; mobilde landmark kodu gereksiz |
| 12 | Sır sızıntısı | ✅ | `SESSION_SECRET`, `GOOGLE_CLIENT_SECRET`, `D1Database`, `hono`, `wrangler` ve `cookie-session` iki bundle'da da yok |
| 13 | Bağımlılık uyumluluğu | ✅ | Capacitor 8.6.2 / app 8.1.2; Node 24 (Capacitor 8 için Node 22+ gerekli); AGP 8.13.0 + Gradle 8.14.3 + Java 21; iOS 15, SPM |
| 14 | ADR-001…004'e uyum | ✅ | Capacitor 8, Pixi WebGL ve motor yeniden yazılmadı, monorepo yok, ayrı giriş noktası. ADR-007 sapması ADR-012 ile kayda alındı. |

### 4.3 Engelleyici bulgular

- **MOB-001 kabulünü engelleyen:** yalnızca **H-1** (native derleme ve cihaz doğrulaması).
- **Native doğrulamadan önce düzeltilmesi önerilen** (küçük, onay gerekir): **M-1** (`appCategory="game"`) ve **L-3** (`publicDir`). **M-2** için de en azından bir test kuralı (U-9).

**Sonuç: MOB-001 native doğrulamaya hazır.** M-1 düzeltilmeden de test edilebilir; o durumda tablette yön testi beklenen şekilde "yatay açılır" sonucunu verir.

---

## 5. Android doğrulama planı (Windows)

### 5.1 Gereksinimler (projeden okundu)

| Araç | Gereken | Kaynak |
|---|---|---|
| JDK | **21** | `JavaVersion.VERSION_21` (`node_modules/@capacitor/android/capacitor/build.gradle:65-67`, `android/capacitor-cordova-android-plugins/build.gradle:30-32`) |
| Android Gradle Plugin | 8.13.0 | `android/build.gradle:10` |
| Gradle | 8.14.3 (wrapper indirir) | `android/gradle/wrapper/gradle-wrapper.properties:3` |
| SDK | compile/target 36, min 24 | `android/variables.gradle` |
| Android Studio | AGP 8.13'ü destekleyen güncel kararlı sürüm; gömülü JBR 21 kullanılabilir | — |
| Node | 22+ (mevcut: 24.22.1) | Capacitor 8 |

### 5.2 Kurulum (PowerShell, bir kez)

```powershell
winget install --id Google.AndroidStudio -e
# Android Studio'yu açın > More Actions > SDK Manager:
#   SDK Platforms: Android 16 (API 36)
#   SDK Tools: Android SDK Build-Tools 36.x, Platform-Tools, Emulator, Command-line Tools (latest)
# Bir emülatör: Device Manager > Create Device > Pixel 7 > API 36 (x86_64, Google APIs)

[Environment]::SetEnvironmentVariable('JAVA_HOME', 'C:\Program Files\Android\Android Studio\jbr', 'User')
[Environment]::SetEnvironmentVariable('ANDROID_HOME', "$env:LOCALAPPDATA\Android\Sdk", 'User')
$p = [Environment]::GetEnvironmentVariable('Path', 'User')
[Environment]::SetEnvironmentVariable('Path', "$p;$env:LOCALAPPDATA\Android\Sdk\platform-tools;$env:LOCALAPPDATA\Android\Sdk\emulator", 'User')
# Yeni bir terminal açın:
java -version          # "21" görünmeli
adb version
emulator -list-avds
```

### 5.3 Derleme ve çalıştırma

```powershell
cd C:\Projects\coolmet\Endlessia
npm ci
npm run typecheck
npm run build
npm run cap:sync                          # build:mobile + cap sync
npx cap doctor
cd android; .\gradlew.bat assembleDebug; cd ..
# APK: android\app\build\outputs\apk\debug\app-debug.apk
npx cap run android --list                # cihaz/emülatör kimlikleri
npx cap run android --target <ID>
```
Fiziksel cihaz: Geliştirici seçenekleri > USB hata ayıklama açık, `adb devices` ile görünmeli. **Performans ölçümü yalnızca fiziksel cihazda anlamlıdır**; emülatör host GPU'sunu kullanır.

### 5.4 Kontrol listesi (her satırı sonuç tablosuna yazın)

| # | Adım | Beklenen | Nasıl görülür |
|---|---|---|---|
| A1 | Uygulama açılır | Beyaz ekran yok; "Yükleniyor…" sonrası dünya | Göz |
| A2 | WebView hata ayıklama | `chrome://inspect/#devices` altında `fun.endlessia.app` görünür (debug build'de varsayılan açık: `CapConfig.java:286`) | Chrome |
| A3 | Konsol | Hata yok | DevTools Console |
| A4 | Renderer | Teşhis: `webgl (WebGL 2)` | Teşhis paneli |
| A5 | Canvas sayısı | `document.querySelectorAll('canvas').length === 1` | DevTools konsolu |
| A6 | Portre | Telefonda yön değiştirince dönmüyor. Tablet/katlanabilir (sw ≥ 600dp): M-1 düzeltilmediyse **döner** (beklenen). | Göz |
| A7 | Kaydırma | Tek parmakla akıcı; atalet var; sayfa kaymıyor | Göz |
| A8 | Pinch | İki parmakla zoom; bırakınca kademeye oturuyor; çift dokunmayla sayfa zoom'u yok | Göz |
| A9 | API | Teşhis > API kontrolü: üç uç nokta `200` | Teşhis paneli |
| A10 | Misafir (U-9 sınırı) | "Misafir dünyası" açılır, oda koordinatı görünür; sonra **mutlaka Önizleme'ye dön** (misafir silinir) | Üst çubuk |
| A11 | Arka plan / ön plan | Ana ekrana git → 30 sn bekle → geri dön: sahne aynı, animasyon sürüyor, tek canvas | Göz + A5 |
| A12 | Ticker duruyor mu | `[perf]` log'larında `frames` alanı arka plan süresince artmıyor (ya da log'lar duruyor) | DevTools konsolu |
| A13 | Context kaybı | Konsolda: `const gl=document.querySelector('canvas').getContext('webgl2'); const x=gl.getExtension('WEBGL_lose_context'); x.loseContext(); setTimeout(()=>x.restoreContext(),3000)` → çizim durur, 3 sn sonra **dokular eksiksiz** geri gelir | Göz |
| A14 | Performans | Önizlemede 60 sn gezinme: Teşhis'te FPS, p95, heap; `[perf]` JSON'unu kaydet | Teşhis + konsol |
| A15 | WebView sürümü | `navigator.userAgent` içindeki `Chrome/xxx` | `[perf]` log'u |
| A16 | Bellek (kısa) | Önizlemede 2 dk: doku sayısı sabitleniyor mu (önizleme 16 hücre) | Teşhis |

**Sonuç tablosu** (MOB-001 raporuna eklenecek): cihaz modeli, Android sürümü, WebView sürümü, A1–A16 sonuçları, FPS ortalaması ve p95, heap, doku sayısı.

---

## 6. iOS doğrulama planı (macOS)

### 6.1 Önce ortamı inceleyin

```bash
sw_vers
xcodebuild -version              # Xcode 26.x olmalı (Capacitor 8 + App Store şartı)
xcodebuild -showsdks             # iphonesimulator SDK'sı listede olmalı
xcrun simctl list devices available
node -v                          # v22+ olmalı
npm -v
xcode-select -p                  # /Applications/Xcode.app/... olmalı
```
Eksikse: Xcode'u App Store'dan kurun, ardından `sudo xcode-select -s /Applications/Xcode.app/Contents/Developer && sudo xcodebuild -runFirstLaunch`. Simülatör runtime'ı eksikse `xcodebuild -downloadPlatform iOS`.

### 6.2 Projeyi Mac'e taşıma (proje yerel, push yok)

Değişiklikler commit edilmedi. Çalışma ağacını Windows'ta arşivleyip taşıyın:
```powershell
cd C:\Projects\coolmet
tar -a -c -f endlessia-mob001.zip --exclude=node_modules --exclude=dist --exclude=dist-mobile --exclude=data --exclude=.wrangler --exclude=.local --exclude=android/app/build --exclude=android/.gradle Endlessia
```
Mac'te:
```bash
mkdir -p ~/Projects && cd ~/Projects && unzip ~/Downloads/endlessia-mob001.zip && cd Endlessia
```

### 6.3 Derleme ve çalıştırma

```bash
npm ci
npm run typecheck
npm run build:mobile
npx cap sync ios
npx cap doctor                                   # iOS bölümü
grep -n "iOS(" ios/App/CapApp-SPM/Package.swift  # .iOS(.v15) olmalı
ls ios/App/Podfile 2>/dev/null || echo "CocoaPods yok (SPM) — beklenen"
# Simülatör derlemesi (cihaz adını simctl çıktısından alın):
xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Debug \
  -sdk iphonesimulator -destination 'platform=iOS Simulator,name=iPhone 16' \
  -derivedDataPath build/ios CODE_SIGNING_ALLOWED=NO build
npx cap run ios --list
npx cap run ios --target <UDID>
# ya da: npm run cap:open:ios  → Xcode'da ▶
```
**CocoaPods gerekmez:** Proje SPM kullanıyor (`ios/App/CapApp-SPM/Package.swift`), Podfile yok. İlk derlemede SPM paketleri indirileceği için ağ bağlantısı gerekir. Fiziksel cihaz için bir Apple Developer ekibi ve imzalama gerekir (Xcode > Signing & Capabilities).

### 6.4 Kontrol listesi

| # | Adım | Beklenen | Nasıl görülür |
|---|---|---|---|
| I1 | Derleme uyarıları | `UIRequiresFullScreen` (L-4) ve SPM uyarıları not edilir | Xcode Issue navigator |
| I2 | Açılış | WKWebView başlar, dünya görünür | Simülatör / cihaz |
| I3 | Web Inspector | Safari > Ayarlar > Gelişmiş > "Web geliştiricileri için özellikleri göster"; Geliştir > Simülatör > `localhost`. Debug build'de varsayılan açık (`CAPInstanceDescriptor.swift`, `#if DEBUG`). | Safari |
| I4 | Konsol hatası yok, tek canvas | A3, A5 ile aynı | Web Inspector |
| I5 | Renderer | `webgl (WebGL 2)` | Teşhis |
| I6 | Portre | iPhone'da dönmüyor; iPad'de yalnızca iki portre yönü | Simülatör: Device > Rotate |
| I7 | Kaydırma ve pinch | Simülatörde pinch için Option + sürükleme; asıl test cihazda | Göz |
| I8 | Safe area | Çentik / Dynamic Island altında üst çubuk okunuyor; alt çubuk ana ekran çizgisinin üstünde | Göz |
| I9 | API | API kontrolü üç uç noktada `200` | Teşhis |
| I10 | Misafir (U-9) | A10 ile aynı; sonra Önizleme'ye dön | — |
| I11 | Arka plan / devam | Ana ekran (Cmd+Shift+H) → 30 sn → geri: sahne ve animasyon sürüyor | Göz |
| I12 | Context geri gelişi | A13 komutu Web Inspector konsolunda; dokular eksiksiz geri gelmeli | Göz |
| I13 | Performans | Cihazda 60 sn: FPS, p95, `[perf]` JSON (iOS `performance.memory` yok, heap `—` beklenir) | Teşhis |
| I14 | Bellek (cihaz) | Xcode > Debug Navigator > Memory; 2 dk önizleme | Xcode |

> Hiçbir native test bu belgede "geçti" olarak işaretlenmedi; hepsi henüz çalıştırılmadı.

---

## 7. Açık kararlar

| ID | Karar | Kim | Mimar önerisi |
|---|---|---|---|
| U-1 | Güvenli depo eklentisi | PO | `capacitor-secure-storage-plugin` 0.14.2 (§3.4) |
| U-2 | Google/Apple giriş eklentisi | PO | `@capgo/capacitor-social-login` (§3.5) |
| U-3 | Git geçmişi temizliği | PO | Proje yerel olduğu sürece gerekmez; secret'ın yenilenmesi yeterli |
| U-5 | Bölüm modu web'de | PO | M4 sonunda |
| U-6 | Bölüm 1 dili (tr+en) | PO | Evet |
| U-9 | Native testte yayındaki API'de misafir açmak | PO | 2 oturumla sınırla, her seferinde sil |
| ADR-005…010 | Mimar önerileri | PO | Onay |
| ADR-012 ayrıntıları | Süreler (30/180 ve 180), middleware önceliği, CORS ayarları | PO | Onay |
| Onay | MOB-001.10 küçük düzeltmeleri (M-1, L-3, M-2 kuralı) | PO | Onay |

---

## 8. Önerilen sonraki kilometre taşı ve görev sırası

**Sonraki kilometre taşı: "M1 kapanışı".** Native doğrulama ile MOB-001'i kabul edilebilir hale getirmek ve aynı anda test temelini kurmak. MOB-002 ve puzzle motoru bunun ardından gelir.

| Sıra | ID | Görev | Bağımlılık | Kabul ölçütü | Efor | Risk | PO onayı |
|---|---|---|---|---|---|---|---|
| 1 | SEC-001 | Google OAuth client secret'ını yenile | — | Yeni secret Cloudflare'de; eski secret iptal; web girişi çalışıyor | 0,5 g (PO) | Yanlış istemcide değiştirme (`redirect_uri_mismatch`) | **PO işlemi** |
| 2 | MOB-001.10 | İnceleme düzeltmeleri: M-1 `appCategory="game"`, L-3 `publicDir`, M-2 misafir modu yalnızca debug ya da yayın dışı API | — | Typecheck ve iki build yeşil; web çıktısı aynı; `dist-mobile`'da `_headers` yok; release build'de misafir sekmesi yok | 0,5–1 g | Düşük | **Evet** (kod değişikliği) |
| 3 | MOB-001.6/.8-A | Android native doğrulama (§5) | 2 (önerilen) | A1–A16 sonuç tablosu MOB-001 raporunda; go/no-go | 1–1,5 g (PO + analiz) | Fiziksel cihaz yoksa performans sonucu eksik kalır | Cihaz ve kurulum PO'dan |
| 4 | MOB-001.7/.8-I | iOS native doğrulama (§6) | 2; macOS | I1–I14 sonuç tablosu | 1–1,5 g | İmzalama ve SPM indirme sorunları | Mac ve Apple hesabı PO'dan |
| 5 | QA-001 | Vitest + yerel `npm run check` (typecheck + build + test + sızıntı taraması). Proje yerel olduğu için **CI yerine yerel script**; isteğe bağlı git pre-commit kancası. | — | `npm test` ve `npm run check` var ve yeşil | 1 g | Düşük | Evet (yeni devDependency: `vitest`) |
| 6 | QA-002 | Determinizm golden testleri (50 koordinat × 3 mod + `hiddenIn`) | 5 | `WORLD_VERSION` artırılmadan üretim değişirse test kırmızı | 0,5 g | Golden dosyanın gereksiz yere yeniden üretilmesi | Hayır |
| 7 | PERF-009 (tasarım) | Bölüm kapsamlı cache temizliği (07 §2). Tam `TextureCache` (PERF-002) P3. | 3, 4 (cihaz ölçümü) | Tasarım notu + ölçüm planı; uygulama M4'te ENG-002 ile birlikte | 0,5 g (tasarım) + 1,5 g (M4) | Gizli bir canlı referans varken dokuyu yok etmek siyah sprite'a yol açabilir | Hayır |
| 8 | MOB-002 | Mobil temel. İç sıra: **API-005 CORS** → **AUTH-001** bearer middleware + `sessions` (0004) → AUTH-003 misafir → AUTH-006 güvenli depo (U-1) → AUTH-002/004 Google (U-2) → **MOB-001.11** CapacitorHttp kapatma testi → MOB-002.1–.3 kabuk ve navigasyon | 3, 4, 5; U-1, U-2 | 08'deki ölçütler + iki platformda `CapacitorHttp:false` ile bütün API çağrıları çalışıyor | 15–16 g | Eklenti uyumluluğu; yayındaki Worker'a CORS eklemek web'i etkilememeli (Vary testi) | **Evet** (kilometre taşı başlangıcı) |
| 9 | M3 | Puzzle motoru + bölüm API'si | 5, 6, 8 (AUTH-001) | 08 M3 ölçütleri | 18 g | Kapsam büyümesi | Evet (ADR-005/006 onayı) |
| 10 | M4 | Bölüm 1, Sessiz Gözlemevi (PERF-009 uygulaması dahil) | 9 | 05 §11 | 20–23 g | Sanat işi süresi | Evet (U-5, U-6) |

**Güncellenmiş efor:** İlk oynanabilir sürüme kadar ≈ 63–66 kişi-gün. Yayına kadar toplam ≈ 90–96 kişi-gün. PERF-002, PERF-003 ve sonsuz mod soak testi P3'e kaydı; API-005, MOB-001.10/.11 ve PERF-009 eklendi.

---

## 9. Bu görevde değişen dosyalar

| Dosya | Değişiklik |
|---|---|
| `docs/mobile/DECISION-CLOSURE-AND-MOB-001-REVIEW.md` | **Yeni** (bu belge) |
| `docs/mobile/00-STATUS-SUMMARY.md` | Kararlar, inceleme özeti, yeni görev sırası |
| `docs/mobile/02-ARCHITECTURE-DECISIONS.md` | Karar durumu tablosu; ADR-007'ye durum notu; **ADR-011**, **ADR-012**; açık kararlar tablosu |
| `docs/mobile/03-TARGET-ARCHITECTURE.md` | §0 mobil MVP kapsamı; CORS preflight akışı; token süreleri; `shared/puzzle` bağımlılık kuralı |
| `docs/mobile/06-DATABASE-AND-API-DESIGN.md` | `sessions` şeması; middleware sırası; log kuralı; mobil auth uç noktaları; §4.1.1 sağlayıcı doğrulaması; SEC-007 |
| `docs/mobile/07-MOBILE-PERFORMANCE-AND-SECURITY.md` | Bölüm soak bütçesi; cache önceliği; token depolama ve süreleri; yeniden kurulum ve yedekleme; CORS; Android 16 yön kuralı |
| `docs/mobile/08-IMPLEMENTATION-ROADMAP.md` | Karar etkileri, yeni ve taşınan görevler, sıra, efor |

**Kaynak kodda, native projelerde ve yapılandırmada değişiklik yok.** Geçici CORS test betiği ve indirilen tanım dosyası yalnızca oturumun scratchpad klasöründe; depoya yazılmadı.
