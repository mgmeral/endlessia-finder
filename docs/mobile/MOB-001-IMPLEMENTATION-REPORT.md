# MOB-001 — Capacitor Teknik Spike'ı: Uygulama Raporu

| | |
|---|---|
| Tarih | 2026-11-24 |
| Dal / taban | `v26.11.24` @ `fd00b0b`. Değişiklikler **commit edilmedi** (commit yetkisi verilmedi). |
| Kapsam | Yalnızca MOB-001. Puzzle, bölüm, yeni auth, şema ya da çevrimdışı özellik yok. |
| Çalışma ortamı | Windows 11, Node 24.22.1, npm 11.19.1. **Java, Android SDK, Gradle ve Xcode yok.** |

> **Özet:** Capacitor 8.6.2 entegre edildi. Android ve iOS projeleri oluşturuldu ve senkronize edildi. Ayrı mobil giriş noktası `dist-mobile/` üretiyor, web build'i (`dist/`) dosya kümesi düzeyinde değişmedi. Mevcut motor mobil giriş noktasından değiştirilmeden çalışıyor; masaüstü Chrome'da portre görünüm alanında render, kaydırma, pinch zoom, yaşam döngüsü ve API erişimi doğrulandı. **Native derleme ve gerçek cihaz testi yapılamadı** (araçlar yok). Ölçüm, mobil için kritik bir engel gösterdi: sınırsız doku büyümesi (§10).

---

## 1. Oluşturulan dosyalar

| Dosya | Amaç |
|---|---|
| `capacitor.config.ts` | appId `fun.endlessia.app`, appName `Endlessia`, webDir `dist-mobile`, `CapacitorHttp` açık (§8) |
| `mobile.html` | Mobil giriş HTML'i (`viewport-fit=cover`, `user-scalable=no`, CDN font yok) |
| `vite.mobile.config.ts` | Mobil build ve dev sunucusu (5174); `mobile.html` → `dist-mobile/index.html` |
| `src/core/config.ts` | Tek API adresi yapılandırması: `API_BASE`, `apiUrl()` |
| `src/mobile/main.tsx` | Mobil React girişi (`initLang` → `App`) |
| `src/mobile/App.tsx` | Tek ekran: `ExploreScreen` |
| `src/mobile/screens/ExploreScreen.tsx` | Tam ekran motor; Önizleme ve Misafir modları; yükleniyor ve hata durumları; zoom; teşhis |
| `src/mobile/components/PerfOverlay.tsx` | FPS, p95 kare süresi, renderer, doku sayısı, heap; API kontrolü; 10 sn'de bir `[perf]` JSON log'u |
| `src/mobile/lifecycle.ts` | `@capacitor/app` `appStateChange` + `visibilitychange` → `onAppActive()` |
| `src/mobile/strings.ts` | Spike etiketleri (tr/en). MOB-002'de `src/i18n`'e taşınacak. |
| `src/mobile/styles/mobile.css` | Portre kabuğu, safe-area, `touch-action`, 44 px dokunma hedefleri |
| `android/` | Capacitor 8 Android projesi (şablon + portre kilidi) |
| `ios/` | Capacitor 8 iOS projesi (SPM, iOS 15 + portre kilidi) |
| `docs/mobile/MOB-001-IMPLEMENTATION-REPORT.md` | Bu rapor |

## 2. Değiştirilen dosyalar

| Dosya | Değişiklik | Web'e etkisi |
|---|---|---|
| `src/api.ts`, `src/engine/sources.ts`, `src/engine/game.ts`, `src/i18n/index.ts` | 18 `/api` ve `/auth` çağrısı `apiUrl(...)` ile sarıldı (`sendBeacon` dahil) | Yok: web'de `API_BASE = ''`, URL'ler aynen göreli |
| `src/iso/IsoEngine.ts` | +32 satır: `setPaused()`, `webglcontextlost/restored` dinleyicileri (ticker'ı durdurur ve başlatır, temizlik `cleanup`'a eklendi) | Web sayfaları `setPaused` çağırmıyor. Context kaybında artık ölü bağlama çizilmiyor, bekleniyor. |
| `src/pages/WorldCanvas.tsx` | İsteğe bağlı `onError` prop'u (motor başlatılamazsa) | Yok (web prop'u geçmiyor) |
| `src/vite-env.d.ts` | `VITE_ENDLESSIA_API_BASE` tipi | Yok |
| `package.json` | Bağımlılıklar + script'ler (§3, §5) | Yok |
| `tsconfig.json` | `include`'a `vite.mobile.config.ts`, `capacitor.config.ts` eklendi | Yok |
| `.gitignore` | `dist-mobile` eklendi | Yok |
| `android/app/src/main/AndroidManifest.xml` | `android:screenOrientation="portrait"` | — |
| `ios/App/App/Info.plist` | iPhone yalnızca Portrait; iPad Portrait + UpsideDown + `UIRequiresFullScreen` | — |
| `docs/mobile/01-…md`, `07-…md` | Düzeltme: `public/_headers` mevcut, ama yalnızca cache başlıkları içeriyor | — |

**Değişmeyen dosyalar** (SHA-256 ile karşılaştırıldı): `wrangler.toml`, `vite.config.ts`, `index.html`, `src/main.tsx`. `worker/` ve `server/` dosyalarına dokunulmadı.

## 3. Eklenen bağımlılıklar (kurulu sürümler doğrulandı)

| Paket | Sürüm | Tür | Gerekçe |
|---|---|---|---|
| `@capacitor/core` | 8.6.2 | dep | Çalışma zamanı + `CapacitorHttp` |
| `@capacitor/android` | 8.6.2 | dep | Android platformu |
| `@capacitor/ios` | 8.6.2 | dep | iOS platformu |
| `@capacitor/app` | 8.1.2 | dep | Resmi yaşam döngüsü eklentisi (ADR-009) |
| `@capacitor/cli` | 8.6.2 | devDep | `cap add/sync/open` |

npm'de `latest` etiketi 8.6.2'yi gösteriyor; 9.0.0 yalnızca `next` (rc/alfa) etiketinde ve kullanılmadı. `npx cap doctor`: core, cli, android ve ios 8.6.2.

## 4. Capacitor yapılandırması

```ts
{ appId: 'fun.endlessia.app', appName: 'Endlessia', webDir: 'dist-mobile',
  backgroundColor: '#0b0d1a', plugins: { CapacitorHttp: { enabled: true } } }
```
- Android: `minSdkVersion 24`, `compileSdkVersion 36`, `targetSdkVersion 36` (Capacitor 8 varsayılanları), portre.
- iOS: SPM projesi, `IPHONEOS_DEPLOYMENT_TARGET = 15.0`, `CapApp-SPM/Package.swift` → `.iOS(.v15)`. Bilinen "iOS 14 üretilir" sorunu bu projede **görülmedi**.
- `npx cap sync`: başarılı. `@capacitor/app` iki platformda da algılandı.
- `npx cap doctor`: **"Android looking great"**; iOS için **"Xcode is not installed"**.

## 5. Vite build stratejisi

Ayrı bir yapılandırma dosyası seçildi (`vite.mobile.config.ts`). Gerekçe: `vite.config.ts` hiç değişmiyor, dolayısıyla Worker'ın sunduğu `dist/` çıktısı risk altında değil. Mobil yapılandırma kendi `outDir: 'dist-mobile'` ve `input: 'mobile.html'` değerlerini kullanıyor. Küçük bir eklenti HTML'i `index.html` olarak yazıyor, çünkü Capacitor bu adı arıyor.

| Script | Komut | Durum |
|---|---|---|
| `build` | `vite build` (değişmedi) | ✅ |
| `build:mobile` | `vite build --config vite.mobile.config.ts` | ✅ |
| `dev:mobile` | `vite --config vite.mobile.config.ts` → `http://localhost:5174/mobile.html`, `/api` proxy'si 3001'e | ✅ (Express gerekir) |
| `cap:sync` | `npm run build:mobile && cap sync` | ✅ |
| `cap:open:android` | `cap open android` | Android Studio gerekir (bu makinede yok) |
| `cap:open:ios` | `cap open ios` | Yalnızca macOS + Xcode 26 |

API adresi: build'de `https://endlessia.fun`. `VITE_API_BASE=<origin> npm run build:mobile` ile değiştirilebilir (ör. LAN'daki `wrangler dev`). Dev sunucusunda boş bırakılır (same-origin + proxy).

## 6. Mobil giriş noktası

`mobile.html` → `src/mobile/main.tsx` → `App` → `ExploreScreen`.
- Tam ekran `WorldCanvas` (`.m-canvas`, `touch-action: none`). Üst ve alt çubuklar canvas'ın üstünde yüzer ve safe-area boşluklarıyla doldurulur.
- **Önizleme modu** (varsayılan): public `GET /api/world/preview` (16 hücre, giriş gerekmez).
- **Misafir modu:** mevcut `POST /auth/guest` → `ApiWorldSource` (`/api/world/state`, `/api/world/cells`, `/api/world/explore`). Önizlemeye dönülünce mevcut `logout` çağrılır; web'deki davranışla aynı şekilde misafir hesabı silinir.
- Yükleniyor ve hata durumları var. Hata durumunda "Tekrar dene" kaynağı yeniden kurar.
- StrictMode mobil girişte **kullanılmadı**: geliştirme modunda iki kez çalışan efektler ikinci bir motor ve ikinci bir misafir oturumu oluşturuyordu.

## 7. PixiJS entegrasyonu

- Motor **yeniden yazılmadı**. `IsoEngine`, `WorldCanvas`, `PreviewSource` ve `ApiWorldSource` aynen kullanılıyor; renderer tercihi `webgl` olarak kaldı, WebGPU eklenmedi.
- `IsoEngine` eklemeleri: `setPaused(paused)` ve context kaybı/geri gelişi → `syncTicker()`. İlk başlatma, uygulama arka plandayken biterse duraklatma durumu `doInit` sonunda uygulanıyor.
- Dokunma: mevcut Pointer Events mantığı **değiştirilmedi**. Sayfa kaydırması ve çift dokunma zoom'u CSS ile engelleniyor: canvas'ta `touch-action: none`, çubuklarda `manipulation`, `overscroll-behavior: none`, viewport `user-scalable=no`. Global `contextmenu` bastırması mobil girişte **eklenmedi**; uzun basma callout'u yalnızca CSS ile kapatılıyor.

## 8. API erişimi

| Bulgu | Ayrıntı |
|---|---|
| CORS | Worker hiçbir yanıtta `Access-Control-Allow-*` başlığı göndermiyor. WebView origin'i (`https://localhost` / `capacitor://localhost`) üzerinden yapılan **her** `fetch` (public preview dahil) tarayıcı tarafından engellenir. |
| Spike çözümü | `@capacitor/core` içinde gelen resmi `CapacitorHttp` açıldı. Native platformda `fetch` ve XHR native HTTP üzerinden gider, CORS uygulanmaz. **Backend değiştirilmedi, auth gevşetilmedi.** |
| Çerez ve oturum | `CapacitorHttp` ile `Set-Cookie` native çerez deposuna yazılır ve sonraki isteklerde gönderilir. Bu yüzden misafir akışının native platformda çalışması **beklenir**, ama cihazda **doğrulanmadı**. |
| `sendBeacon` | `CapacitorHttp` tarafından yamalanmaz. Yalnızca oyun modunda kullanılıyor, mobil spike'ta yok. MOB-002'de `@capacitor/app` `pause` olayı ile yer değiştirmeli. |
| ADR-007 ile ilişkisi | ADR-007 mobil için CORS allowlist + bearer token öngörüyor. `CapacitorHttp` CORS ihtiyacını ortadan kaldırabilir. Bu, **AUTH-001'de verilecek bir karar** olarak işaretlendi; ADR burada sessizce değiştirilmedi. |

**Doğrulanan uç noktalar** (masaüstü Chrome, mobil dev sunucusu → yerel Express proxy'si):

| Uç nokta | Sonuç |
|---|---|
| `GET /api/config` | 200, 33 B, 8 ms |
| `GET /api/geo` | 200, 16 B, 7 ms |
| `GET /api/world/preview` | 200, 71.286 B, 3 ms |
| `POST /auth/guest` → `GET /api/world/state` → `GET /api/world/cells` | Çalıştı; rastgele başlangıç odası (3933, 3231), hücreler geldi, keşif ilerledi |

**Doğrulanmayan:** `https://endlessia.fun`'a native kabuktan erişim (cihaz yok). Yayındaki Worker'a bu çalışmada istek gönderilmedi.

## 9. Yaşam döngüsü

| Olay | Uygulama | Doğrulama |
|---|---|---|
| Arka plan / ön plan | `@capacitor/app` `appStateChange` + `visibilitychange` → `engine.setPaused()` | ✅ Tarayıcıda `visibilitychange` ile: ticker çalışıyor → durdu → yeniden başladı. Native olay **doğrulanmadı**. |
| Sonlandırma | Kalıcı durum yok (kapsam dışı). Sunucu durumu zaten kalıcı. | — |
| WebGL context kaybı | Ticker durur, geri gelince başlar | ⚠ Elle zorlanmış kayıp testi **yapılmadı**. Canvas kaynaklı dokuların geri yüklenmesi doğrulanmadı (PERF-007). |
| Viewport yeniden boyutlandırma | Pixi `resizeTo: host` (mevcut) | ✅ 390×844 iframe'de düzen doğru |
| Tekrarlı motor örneği | Ekran başına tek `WorldCanvas`, StrictMode yok | ✅ DOM'da her zaman tek `canvas`; mod değişiminde eski motor yok ediliyor |
| Dinleyici temizliği | `onAppActive` unsubscribe, motor `cleanup` | ✅ Kod incelemesi |

## 10. Build ve doğrulama sonuçları

| Kontrol | Sonuç |
|---|---|
| `npm run typecheck` (istemci + worker) | ✅ hatasız |
| `npm run build` (web) | ✅. Dosya kümesi önceki 14 dosyayla **aynı** (hash'ler hariç). Ana chunk 1.611,6 → 1.612,3 KB (+0,7 KB, `apiUrl`). |
| `npm run build:mobile` | ✅ `dist-mobile/index.html` + assets. Ana chunk 1.549 KB (gzip 550 KB). |
| `npx cap add android` / `ios`, `npm run cap:sync` | ✅ |
| Android Gradle derlemesi | ⛔ **Çalıştırılmadı**: Java, SDK ve Gradle yok |
| iOS Xcode derlemesi | ⛔ **Çalıştırılmadı**: Windows, Xcode yok |
| Sızıntı taraması (`dist`, `dist-mobile`) | ✅ `SESSION_SECRET`, `GOOGLE_CLIENT_SECRET`, `D1Database`, `hono`, `wrangler`, `cookie-session` iki bundle'da da yok. `endlessia.fun` ve Capacitor yalnızca mobil bundle'da. |
| Başlangıçta konsol hatası (mobil sayfa) | ✅ yok |
| Portre düzeni (390×844 iframe) | ✅ |
| Kaydırma (sentetik `pointerType:'touch'`) | ✅ kamera dx=87,7 / dy=54,8 |
| Pinch (iki sentetik pointer) | ✅ zoom 1 → 2,2, bırakınca 2'ye oturdu |
| Renderer | `webgl`, **WebGL 2** (masaüstü Chrome) |

> Sentetik olaylar motorun Pointer Events mantığını sınar, gerçek dokunmatik donanımı sınamaz. Chrome sentetik olaylarda `setPointerCapture` çağrısını reddettiği için test sırasında yalnızca bu çağrı etkisiz bırakıldı.

### 10.1 Performans ölçümleri (masaüstü Chrome, **cihaz değil**)

| Metrik | Değer | Not |
|---|---|---|
| FPS / p95 | 101–120 fps / 8,5 ms | Masaüstü GPU, dpr 1. **Mobil performans doğrulanmadı.** |
| Cihaz, WebView sürümü | — | Ölçülmedi |

### 10.2 Bellek ölçümü: 70 sn otomatik misafir keşfi (masaüstü Chrome)

| t (sn) | Keşfedilen | Bellekteki hücre | Canlı `RoomView` | **Pixi dokuları** | JS heap |
|---|---|---|---|---|---|
| 0 | 31 | 72 | 2 | 4.920 | 99 MB |
| 14 | 53 | 112 | 12 | 8.890 | 98 MB |
| 26 | 67 | 135 | 10 | 11.286 | 73 MB |
| 39 | 84 | 174 | 7 | 13.378 | 135 MB |
| 50 | 90 | 185 | 2 | 14.584 | 190 MB |
| 70 | 90 | 185 | 6 | **15.182** | 115 MB |

(t=0'daki değerler, zaman aşımına uğrayan bir önceki ölçüm denemesinin keşfini de içeriyor. Önizleme modunda başlangıçta 489 doku vardı.)

**Sonuç:** Aynı anda yalnızca 2–12 oda canlı olduğu halde doku sayısı keşifle **doğrusal ve sınırsız** büyüyor. `props.ts`, `people.ts` ve landmark cache'leri canvas'ları ve `IsoEngine.ts:25`'teki `WeakMap` üzerinden dokuları ölümsüz tutuyor. Hücre önbelleği de sınırsız büyüyor (185 hücre). Mobilde bu, uzun oturumlarda WebView'in bellek nedeniyle kapatılmasına yol açar. **Bellek kararlılığı iddia edilemez.** Spike'ta asgari bir önlem uygulanmadı, çünkü doğru çözüm (referans sayımlı `TextureCache`, PERF-002) motorun doku sahipliğini değiştiriyor ve spike kapsamını aşıyor. Bölüm modunda (5 sabit oda) bu sorun pratikte oluşmaz; sonsuz modda oluşur.

## 11. Bilinen sınırlamalar

1. Native derleme ve gerçek cihaz testi yapılmadı (Android ve iOS).
2. `CapacitorHttp` ile çerez kalıcılığı native platformda doğrulanmadı.
3. Sınırsız doku ve hücre büyümesi (§10.2).
4. Mobil bundle 550 KB gzip. Landmark çizim kodu da içinde (PERF-004).
5. npm, `esbuild`/`workerd` postinstall script'lerini engelliyor (`npm install-scripts approve`). Build'ler bundan etkilenmedi.
6. Spike etiketleri yalnızca tr/en.
7. Android geri tuşu varsayılan davranışta (uygulamadan çıkar).

## 12. Kalan engeller

| Engel | Gereken | Sahip |
|---|---|---|
| Android derleme ve cihaz testi | JDK 21 + Android Studio (SDK 36) ya da CI; bir Android cihaz | Kullanıcı / ekip |
| iOS derleme ve cihaz testi | macOS + Xcode 26 + Apple Developer hesabı (U-4) | Kullanıcı / ekip |
| Mobil performans ölçümü (60 FPS hedefi) | Cihaz + `chrome://inspect` / Safari Web Inspector ile `[perf]` log'ları | MOB-001.8 |
| Uzun oturum bellek kararlılığı | PERF-002 + PERF-003 | M5. Sonsuz mod mobilde sunulacaksa daha erken. |

## 13. Tamamlanma ölçütleri

| Ölçüt | Durum |
|---|---|
| Capacitor 8 entegre | ☑ |
| Android native projesi mevcut | ☑ (derlenmedi) |
| iOS native projesi mevcut | ☑ (derlenmedi) |
| Ayrı mobil giriş noktası | ☑ |
| Mobil build → `dist-mobile` | ☑ |
| Web build → `dist` (değişmedi) | ☑ |
| Motor mobil girişten başlıyor | ☑ (tarayıcı) · ☐ (native) |
| Portre düzeni | ☑ (tarayıcı + native yapılandırma) · ☐ (cihaz) |
| Dokunarak kaydırma | ☑ (sentetik) · ☐ (cihaz) |
| Pinch zoom | ☑ (sentetik) · ☐ (cihaz) |
| Mevcut API'ye mobil kabuktan erişim | ☑ (tarayıcı, proxy) · ☐ (native → endlessia.fun) |
| Yaşam döngüsü | ☑ (`visibilitychange`) · ☐ (native `appStateChange`) |
| Typecheck / web build / mobil build | ☑ / ☑ / ☑ |
| Uygulama raporu | ☑ |

**Karar:** MOB-001'in yazılım tarafı tamam. **Native ve cihaz doğrulaması (MOB-001.6–.8) açık.** Go/no-go kararı cihaz ölçümünden sonra verilecek.

## 14. Önerilen sonraki görev

1. **MOB-001.8, cihaz doğrulaması** (en yüksek değer): Android Studio'nun kurulu olduğu bir makinede `npm run cap:sync && npm run cap:open:android`. Uygulama bir cihazda açılıp Teşhis paneli ve `[perf]` log'larıyla 07 §1 bütçelerine göre ölçülür. iOS için aynısı macOS'ta yapılır.
2. Ardından **MOB-002 (Mobile Foundation)**. İlk iş AUTH-001'de `CapacitorHttp` ile CORS + bearer arasındaki kararı netleştirmek; sonra kabuk, navigasyon ve `@capacitor/app` geri tuşu.
3. Sonsuz mod mobilde sunulacaksa PERF-002 (doku cache'i) M5'ten M2'ye çekilmeli.

---

## MOB-001.10 — Native Readiness Corrections

| | |
|---|---|
| Tarih | 2026-11-24 |
| Onay | Ürün sahibi onayladı (Android kategori meta verisi, mobil bundle temizliği, misafir modu kısıtı) |
| Taban | `v26.11.24` @ `fd00b0b`. Ön kontrolde çalışma ağacı inceleme raporuyla aynıydı (11 değişmiş dosya, +1291/−23). |
| Commit / push / PR | Yok (proje yerel) |

### Değişen dosyalar

| Dosya | Değişiklik |
|---|---|
| `android/app/src/main/AndroidManifest.xml` | `<application>` öğesine `android:appCategory="game"` eklendi. Diğer öznitelikler (`allowBackup`, `icon`, `label`, `roundIcon`, `supportsRtl`, `theme`) ve `activity` ayarları (`screenOrientation="portrait"`, `launchMode`, `configChanges`) değişmedi. |
| `vite.mobile.config.ts` | `publicDir: false`. Build moduna göre `apiSetup()`: misafir bayrağı ve API adresi. Yayındaki adreslere karşı koruma. |
| `mobile.html` | `<link rel="icon" href="/favicon.svg">` kaldırıldı (gerekçesi yorumda) |
| `src/mobile/devFeatures.ts` | **Yeni.** `GUEST_EXPLORATION = MODE !== 'production' && VITE_ENDLESSIA_MOBILE_GUEST === 'true'` |
| `src/mobile/screens/ExploreScreen.tsx` | Misafir sekmesi ve misafir dalı yalnızca `GUEST_EXPLORATION` açıkken; `switchTo('guest')` kapalıyken yok sayılıyor |
| `src/vite-env.d.ts` | `VITE_ENDLESSIA_MOBILE_GUEST` tipi (+2 satır) |
| `package.json` | `build:mobile:dev` script'i (+1 satır) |

**Değişmeyenler:** `capacitor.config.ts` (CapacitorHttp hâlâ açık, bilerek), `src/core/config.ts`, web girişi (`index.html`, `src/main.tsx`, `vite.config.ts`), `wrangler.toml`, `worker/`, `server/`, web misafir kodu (`src/api.ts` bu turda değişmedi, `src/pages/Landing.tsx` hiç değişmedi).

### Android manifest

`android:appCategory="game"` uygulamayı oyun olarak sınıflandırıyor. Android 16'nın (API 36) geniş ekranlarda (sw ≥ 600dp) yön ve yeniden boyutlandırma kısıtlarını yok sayma kuralından oyunlar muaf tutuluyor. Bu öznitelik portre kilidini **her cihazda zorlamaz**: muafiyet bugünkü platform politikasıdır; API 37 ve sonrasındaki davranış ayrıca izlenmeli. Öznitelik API 26 ve sonrasında anlamlı; `minSdk 24` olan cihazlarda yok sayılır.

### Mobil public dosya stratejisi

- İnceleme: `public/` klasöründe `_headers`, `favicon.svg`, `assets/manifest.json` ve `assets/README.md` var. Mobil koddan bunlara hiçbir başvuru yok; tek başvuru `mobile.html`'deki favicon bağlantısıydı.
- Karar: `publicDir: false`. Native WebView favicon göstermiyor ve uygulama ikonları native projelerde (`android/app/src/main/res/mipmap-*`, iOS `Assets.xcassets`). Bu yüzden ayrı bir mobil public klasörü gerekmedi ve favicon bağlantısı kaldırıldı.
- Sonuç: `dist-mobile/` = `index.html` + `assets/*.js|css`.

### Misafir modu kısıtı

| Yapı | Komut | API adresi | Misafir modu |
|---|---|---|---|
| Üretim | `npm run build:mobile` (`cap:sync` bunu kullanır) | `VITE_API_BASE` ya da `https://endlessia.fun` | **Derlemede yok.** `MODE === 'production'` olduğu için bayrak sabit `false`, kod bundle'dan çıkıyor. |
| Geliştirme (native debug) | `ENDLESSIA_DEV_API_BASE=<origin> npm run build:mobile:dev` | `ENDLESSIA_DEV_API_BASE` (**zorunlu**) | Açık |
| Geliştirme (tarayıcı) | `npm run dev:mobile` | Same-origin → proxy `http://localhost:3001` (yapılandırmada açıkça yazılı) | Açık |

Geliştirme build'inde koruma kuralları:
- `ENDLESSIA_DEV_API_BASE` yoksa build hata verir; `endlessia.fun`'a geri düşülmez.
- Değer URL değilse build hata verir.
- Değer `endlessia.fun` ya da `endlessia.metehanmeral.workers.dev` ise build hata verir.

Değişken adı bilerek `VITE_` öneki taşımıyor, çünkü Vite `VITE_` önekli ortam değişkenlerini istemci koduna otomatik olarak açar.

Bu bir **arayüz koruması**, yetkilendirme sınırı değil. Worker'daki `/auth/guest` değişmedi ve herkese açık. Amaç yalnızca mobil arayüzün yanlışlıkla yayında misafir hesabı açmasını önlemek.

### Doğrulama (2026-11-24, gerçekten çalıştırılan komutlar)

| Kontrol | Sonuç | Kanıt |
|---|---|---|
| `npm run typecheck` | **PASS** | exit 0 (istemci + worker) |
| `npm run build` (web) | **PASS** | exit 0; dosya kümesi MOB-001 tabanıyla aynı; `wrangler.toml`, `vite.config.ts`, `index.html`, `src/main.tsx` SHA-256 ile değişmedi; web bundle'ında Capacitor ve misafir bayrağı yok |
| Web misafir akışı (runtime) | **PASS** | Web dev (5173) + yerel Express: "Giriş yapmadan başla" → `/auth/guest` → `/world`, dünya açıldı |
| `npm run build:mobile` (üretim) | **PASS** | exit 0; `dist-mobile/` içinde `_headers`, `assets/README.md`, `assets/manifest.json` ve `favicon.svg` yok; `index.html`'de icon bağlantısı yok |
| Üretim bundle'ında misafir yok (statik) | **PASS** | `/auth/guest` dizgesi `dist-mobile/assets/*.js` içinde 0 kez geçiyor |
| Hatalı ortam değişkeniyle üretim build'i | **PASS** | `VITE_ENDLESSIA_MOBILE_GUEST=true` ile bile `/auth/guest` 0 |
| Üretim misafir girişi (runtime) | **PASS** | `vite preview` (4173): düğmeler yalnızca `Tekrar dene, −, +, Teşhis`; sekme listesi yok; `/auth/guest` isteği 0. Tek API isteği `https://endlessia.fun/api/world/preview`; masaüstü tarayıcıda CORS'a takıldı ve hata ekranı doğru gösterildi (native'de CapacitorHttp ile çalışması beklenir). |
| Geliştirme build'i, adres yok | **PASS** (beklenen hata) | exit 1: `a 'development' build needs ENDLESSIA_DEV_API_BASE …` |
| Geliştirme build'i, yayın adresi | **PASS** (beklenen hata) | `endlessia.fun` ve `endlessia.metehanmeral.workers.dev` reddedildi |
| Geliştirme build'i, `http://localhost:3001` | **PASS** | exit 0; `/auth/guest` 1, `endlessia.fun` 0, `http://localhost:3001` 1 |
| Geliştirme misafir modu (runtime, `dev:mobile`) | **PASS** | Sekme görünüyor; `/auth/guest` → `localhost:5174` (proxy → 3001); yayına istek 0; misafir dünyası açıldı; Önizleme'ye dönüşte `/auth/logout` |
| `npm run cap:sync` | **PASS** | exit 0; Android ve iOS'a kopyalanan web dosyalarında `_headers` ve `README` yok, `/auth/guest` 0 |
| AndroidManifest XML geçerliliği | **PASS** | PowerShell `[xml]` ayrıştırması başarılı; `appCategory=game`; `screenOrientation=portrait`, `allowBackup=true`, `targetSdk 36` değişmedi |
| Gradle'ın birleştirilmiş manifest'i (merged manifest) | **NOT TESTED** | Gradle çalıştırılmadı (JDK/SDK yok); native doğrulamada `app/build/intermediates/merged_manifests` kontrol edilmeli |
| Android / iOS native derleme | **NOT TESTED** | Cihaz doğrulaması görevinin kapsamı |
| Geliştirme build'inin native cihazda misafir modu | **NOT TESTED** | Bkz. sınırlamalar |

### Kalan sınırlamalar

1. **Geliştirme API'si ve native cihaz:** Cihazda `localhost` cihazın kendisidir. Android'de `adb reverse tcp:3001 tcp:3001` kullanılabilir, ama Android (API 28+) ve iOS (ATS) şifresiz `http` isteklerini varsayılan olarak engeller. Native debug'da misafir modu için HTTPS bir geliştirme API'si gerekir (ör. yerel `wrangler dev` önünde bir HTTPS tüneli). Bu görevde ağ güvenliği ayarları değiştirilmedi.
2. `CapacitorHttp` hâlâ açık (H-2); MOB-001.11'de kaldırılacak.
3. Misafir kısıtı yalnızca istemci tarafında. Yayındaki `/auth/guest` uç noktası herkese açık kalıyor; terk edilmiş misafir temizliği SEC-007'de.
4. `allowBackup="true"` (M-4) değişmedi; MOB-002 / AUTH-006'da ele alınacak.

### Önceki rapordaki bir düzeltme

MOB-001 doğrulamasından sonra "yerel sunucular durduruldu" denmişti. Doğru değildi: arka plan görevleri durdurulmuş, ama node alt süreçleri (Express 3001, mobil dev 5174) çalışmaya devam etmişti. Bu turda tespit edilip kapatıldı. Bu turda başlatılan dört sunucu da kapatıldı ve portların boş olduğu doğrulandı.

---

## NATIVE-VAL-001 — Android doğrulaması (MuMu Player, emülatör) · ara sonuç

| | |
|---|---|
| Tarih | 2026-11-29 |
| Hedef | **MuMu Player 6.8.5 emülatörü. Gerçek cihaz değil.** Android 15 (API 35), x86_64, System WebView 110.0.5481.154, GLES 3.2. Taklit kimlik "Samsung SM-A5560", taklit GPU adı "Adreno 640". |
| Build | Üretim mobil build'i (`npm run cap:sync`, API `https://endlessia.fun`, misafir kodu yok) + Gradle `assembleDebug` |
| Araçlar | JDK 21.0.13, AGP 8.13, Gradle 8.14.3, SDK 36, Build-Tools 35.0.0 (DEV-ENV-001) |
| Kod değişikliği | Yok. Commit yok. |
| Ölçüm yöntemi | `adb` (dokunma, tuş, ekran görüntüsü, logcat) + WebView DevTools protokolü (`adb forward ... webview_devtools_remote_<pid>`). Pinch, CDP `Input.dispatchTouchEvent` ile iki parmaklı sentetik dokunuşla denendi. |

> Bütün performans değerleri **emülatör ölçümüdür**; 07 §1 bütçelerinin ve ADR-001 go/no-go ölçütünün kanıtı sayılmaz.

### Derleme

| Adım | Sonuç |
|---|---|
| `npm run check` | PASS: 62 test + 1 todo, iki build |
| `npm run cap:sync` | PASS |
| `gradlew assembleDebug` | PASS: 1 dk 34 sn (ilk derleme, indirmeler dahil); `app-debug.apk` 4,9 MB |
| `adb install` | PASS |
| Soğuk açılış (`am start -W`, ilk kare) | 3442 ms (ilk kurulum), 2172 ms (ikinci) — emülatör |

### Kontrol listesi

| # | Adım | Sonuç | Kanıt / not |
|---|---|---|---|
| A1 | Açılış | **PASS (emülatör)** | Beyaz ekran yok; önizleme dünyası çiziliyor |
| A2 | WebView hata ayıklama | **PASS** | `webview_devtools_remote_<pid>` soketi var; DevTools bağlantısı kuruldu (origin `https://localhost`) |
| A3 | Konsol | **PASS, bulgularla** | Uygulama hatası yok. N-1: ilk açılışta 2× `Error injecting safe area CSS` (Capacitor 8.6.2 `SystemBars.java:288`; DOM hazır olmadan enjekte ediliyor; ikinci açılışta görülmedi). N-2: `favicon.ico` 404 (Chromium'un otomatik isteği; `mobile.html`'de bilerek favicon yok) |
| A4 | Renderer | **PASS (emülatör)** | `webgl2`, "WebGL 2.0 (OpenGL ES 3.0 Chromium)", max doku 4096; teşhis paneli "webgl (WebGL 2)" |
| A5 | Canvas sayısı | **PASS** | 1 (açılışta, arka plandan dönüşte ve context kaybından sonra) |
| A6 | Portre | **PASS (emülatör davranışı)** | MuMu yatay pencereyi uygulama için 900×1600 portreye çevirdi. Tablet/katlanabilir: uygulanamaz. |
| A7 | Kaydırma | **PASS (emülatör)** | `adb input swipe` kamerayı taşıyor (Room 1,1 → 3,2); `scrollX/Y` 0. Atalet görülüyor (bırakıldıktan sonra oda değişmeye devam etti). |
| A8 | Pinch / çift dokunma | **PASS (sentetik)** | İki parmaklı CDP dokunuşuyla motor yakınlaşıyor; `visualViewport.scale` 1'de kalıyor. Çift dokunmada sayfa zoom'u yok. Kademeye oturma görsel olarak doğrulanmadı. Gerçek parmakla test fiziksel cihaza kaldı. |
| A9 | API | **PASS** | `/api/config` 200 (112 ms), `/api/geo` 200 (77 ms), `/api/world/preview` 200 (109 ms, 71 KB). Yalnızca GET; CapacitorHttp üzerinden. |
| A10 | Misafir sekmesi (U-9) | **PASS** | Üretim build'inde misafir sekmesi yok; üst çubukta yalnızca "Preview". Misafir oturumu açılmadı. |
| A10b | Geliştirme API'siyle misafir | NOT TESTED | HTTPS geliştirme API'si yok |
| A11 | Arka plan / ön plan | **PASS (emülatör)** | HOME → 30 sn → geri: aynı süreç, sahne ve animasyon sürüyor |
| A12 | Ticker duruyor mu | **PASS** | `[perf]` log'larında `frames` arka plan süresince 3191'de sabit kaldı, dönüşte 3571 → 4151 |
| A13 | Context kaybı | **PASS (emülatör)** | `loseContext()` → çizim duruyor; 3 sn sonra `restored`, sahne bütün dokularıyla geri geldi, canvas 1 |
| A14 | Performans (60 sn gezinme) | **KISMİ (emülatör)** | Gezinme + boşta karışık ~3,5 dk: fps 54–60, p95 16,7 ms. Ayrı 60 sn gezinme ölçümü iki kez yarıda kaldı (aşağıda "Kesintiler"). Heap: `performance.memory` WebView'de 9,5 MB'ta sabit görünüyor; güvenilir değil. |
| A15 | WebView sürümü | **PASS** | Chrome/110.0.5481.154 (`wv`) |
| A16 | Bellek (2 dk önizleme) | **FAIL (bilinen T-1)** | Doku sayısı sabitlenmiyor: önizlemede ~3,5 dk içinde 598 → 707 → 1079 → 1755 → 2300 → 2776 (pinch-zoom sırasında sıçrama). Ziyaret katmanının rastgele karakter/prop varyantları sürekli yeni doku üretiyor. ADR-011 ve PERF-009 ile bölüm modunda ziyaret katmanı kapalı olacak; önizleme/sonsuz mod için düzeltilmiş sayılmaz. |
| A17 | Birleştirilmiş manifest | **PASS** | `appCategory="game"`, `screenOrientation="portrait"`, minSdk 24 / targetSdk 36, yalnızca INTERNET izni, `usesCleartextTraffic` tanımsız (varsayılan false), `debuggable=true` (debug build) |
| A18 | `allowBackup` | Not edildi | `true` (M-4, AUTH-006'da) |

### Kesintiler

Uygulama iki kez kapatıldı (17:26:47 ve 17:31:26). Logcat: `Killing <pid>:fun.endlessia.app ... fully stop fun.endlessia.app/0 by user request`. **Çökme değil:** ActivityManager uygulamayı kullanıcı isteğiyle durdurdu. Aynı dönemde başlatıcıdan uygulama simgesine dokunulduğu da görülüyor. Test betikleri bu komutları göndermedi; MuMu penceresinin test sırasında elle kullanıldığı düşünülüyor. A14'ün ayrı 60 sn ölçümü bu yüzden tekrarlanacak.

### Bulgular

| ID | Seviye | Bulgu | Öneri |
|---|---|---|---|
| N-1 | Düşük | Capacitor `SystemBars` safe-area CSS enjeksiyonu ilk açılışta DOM hazır olmadan çalışıp konsola hata yazıyor | Capacitor sürümüyle ilgili; 8.6.3 notları kontrol edilsin. Görsel etki görülmedi (üst çubuk durum çubuğunun altında). Gerçek cihazda safe-area değerleri doğrulanmalı. |
| N-2 | Bilgi | `favicon.ico` 404 | Değişiklik gerekmez |
| N-3 | Orta (bilinen T-1) | Önizlemede doku sayısı sınırsız artıyor | PERF-009 + ENG-002 (bölüm modunda ziyaret katmanı kapalı); önizleme yalnızca teşhis amaçlı (ADR-011) |
| N-4 | Bilgi | `performance.memory` WebView 110'da sabit/kuantize | Heap için Android Studio Profiler ya da `dumpsys meminfo` kullanılmalı |

### Ara karar önerisi

**Go (emülatör, koşullu).** Derleme, kurulum, açılış, WebGL2, API, yaşam döngüsü ve context kaybından dönüş emülatörde çalışıyor; engelleyen bir bulgu yok. Kalanlar:
1. A14'ün ayrı 60 sn ölçümü (emülatör, MuMu'ya dokunmadan)
2. Fiziksel Android cihaz testi (performans go/no-go ve Faz 1 kabulü için şart)
3. iOS doğrulaması (Mac + Xcode 26)
