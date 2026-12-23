# 02 — Mimari Karar Kayıtları (ADR)

> Her ADR, 01-REPOSITORY-ANALYSIS.md'deki doğrulanmış bulgulara dayanır. Geçmiş ADR metinleri yeniden yazılmaz; değişiklikler yeni ADR'lerle ve "Durum güncellemesi" notlarıyla eklenir.

## Karar durumu (son güncelleme: 2026-11-29)

| ADR | Konu | Durum | Kaynak |
|---|---|---|---|
| ADR-001 | Mobil çatı: Capacitor 8 | **PO tabanı** (MOB-001 talimatında temel olarak verildi) | Ürün sahibi |
| ADR-002 | Render: PixiJS 8 + WebGL | **PO tabanı** | Ürün sahibi |
| ADR-003 | Ortak çekirdek, monorepo yok | **PO tabanı** | Ürün sahibi |
| ADR-004 | Ayrı mobil giriş noktası | **PO tabanı** | Ürün sahibi |
| ADR-005 | Puzzle motoru | **PO onaylı** | Ürün sahibi, 2026-11-29 |
| ADR-006 | İçerik modeli | **PO onaylı** | Ürün sahibi, 2026-11-29 |
| ADR-007 | Backend ve kimlik doğrulama | **PO onaylı**. ADR-012'nin değiştirdiği noktalarda (oturum süresi, CORS, CapacitorHttp) ADR-012 geçerli. | Ürün sahibi, 2026-11-29 |
| ADR-008 | Kalıcılık ve çevrimdışı | **PO onaylı** | Ürün sahibi, 2026-11-29 |
| ADR-009 | Native entegrasyonlar | **PO onaylı**. U-1 ve U-2 seçildi; ikisi de native doğrulama şartlı. | Ürün sahibi, 2026-11-29 |
| ADR-010 | Test ve gözlemlenebilirlik | **PO onaylı**. CI maddesi, proje yerel kaldıkça yerel `npm run check` ile karşılanır. | Ürün sahibi, 2026-11-29 |
| **ADR-011** | Sonsuz mod mobil MVP'den ertelendi (U-7) | **PO onaylı** | Ürün sahibi, 2026-11-24 |
| **ADR-012** | Native mobil kimlik doğrulama: bearer token (U-8) | **PO onaylı**: karar 2026-11-24, oturum süreleri 2026-11-29 | Ürün sahibi |

"PO tabanı": Ürün sahibinin MOB-001 için temel aldığı kararlar. Bunlar kodda uygulandı.

"PO onaylı" bir ADR, kararın kendisinin onaylandığı anlamına gelir. Uygulama hâlâ ilgili görevlerin kabul ölçütlerine bağlıdır (08). Eklenti seçimleri (U-1, U-2) native cihaz doğrulamasından geçmeden kesinleşmiş sayılmaz. Bütün kararlar ve bağımlılıklar: `DECISION-CLOSURE-2026-11-29.md`.

İçindekiler: ADR-001 Mobil çatı · ADR-002 Render motoru · ADR-003 Ortak oyun çekirdeği · ADR-004 Mobil arayüz ayrımı · ADR-005 Puzzle motoru · ADR-006 İçerik modeli · ADR-007 Backend ve kimlik doğrulama · ADR-008 Kalıcılık ve çevrimdışı · ADR-009 Native entegrasyonlar · ADR-010 Test ve gözlemlenebilirlik · ADR-011 Sonsuz modun ertelenmesi · ADR-012 Bearer token kimlik doğrulaması

---

## ADR-001 — Mobil çatı: Capacitor 8

**Bağlam.** İstemci yaklaşık 50 bin satır React + TypeScript + PixiJS kodu. Bunun büyük kısmı prosedürel çizim kodu (`src/iso/**`): her prop ve karakter kodla canvas'a çiziliyor, ortada görsel dosyası yok. Bu kod tarayıcı API'lerine bağlı: `HTMLCanvasElement`, `CanvasRenderingContext2D`, WebGL.

**Değerlendirilen seçenekler**

| Ölçüt | Capacitor 8 | React Native | Unity | Native (Kotlin + Swift) |
|---|---|---|---|---|
| Mevcut React kodunun yeniden kullanımı | Yüksek (aynı DOM/React) | Düşük (DOM yok, UI yeniden yazılır) | Yok | Yok |
| PixiJS 8 ve prosedürel canvas çizimi | Değişmeden çalışır (WebView'de WebGL + Canvas2D) | Pixi v8'in RN için resmi desteği yok. Canvas2D çizim kodu (≈40 bin satır) Skia/expo-gl'e taşınmalı. | C#'a yeniden yazılmalı | İki kez yeniden yazılmalı |
| Native özellikler | Resmi eklentiler (App, Haptics, StatusBar, SplashScreen, Network, Preferences, Geolocation, Push) | Çok iyi | Çok iyi | En iyi |
| Android + iOS | Var (iOS 15+, Android API 24+) | Var | Var | İki ayrı kod tabanı |
| Build karmaşıklığı | Düşük: `vite build` + `cap sync` | Orta-yüksek | Yüksek | Yüksek |
| Bakım maliyeti | Tek kod tabanı, web ile ortak | İki UI | Ayrı motor ve uzmanlık | En yüksek |
| Performans | WebView + WebGL. 2D izometrik sahne için yeterli olması beklenir, spike ile ölçülecek. | Native UI çok iyi, oyun kısmı yine GL | En iyi | En iyi |
| Ölçeklenebilirlik | Web ile aynı içerik ve motor | Ayrışma riski | Web sürümüyle ayrışır | Ayrışır |

**Karar.** **Capacitor 8** (güncel kararlı sürüm 8.5). Capacitor 9 alfa aşamasında olduğu için kullanılmayacak.

**Gerekçeler**
1. Çizim kodunun %100'ü değişmeden yeniden kullanılır. Rakip seçeneklerin hepsi bu kodun yeniden yazılmasını gerektiriyor.
2. Ekibin uzmanlığı ve web sürümü aynı kod tabanında kalır.
3. Capacitor 8'in desteklediği taban (iOS 15, Android API 24, Xcode 26) mağaza gereksinimleriyle uyumlu. Apple, 28 Nisan 2026'dan beri Xcode 26 ile derlenmiş gönderim istiyor.

**Sonuçlar.** Yeni `capacitor.config.ts`, `android/`, `ios/` klasörleri ve ayrı bir mobil Vite girişi gelir. iOS projesi Swift Package Manager ile açılır; Capacitor 8'de varsayılan bu. CocoaPods trunk 2 Aralık 2026'da salt okunur hale gelecek.

**Riskler.** WebView performansı düşük segment Android'de yetersiz kalabilir. Bölüm 1 küçük ve statik bir sahne (5 oda) olduğu için bu risk sonsuz moddan daha düşük. Ayrıca `CapApp-SPM/Package.swift` iOS 14 hedefiyle üretilebiliyor (bilinen bir sorun); `cap sync` sonrası kontrol edilmeli.

**Yeniden değerlendirme ölçütleri.** MOB-006 spike'ında orta segment Android'de (ör. Pixel 7a sınıfı) Bölüm 1 sahnesi p95 kare süresi **> 25 ms** çıkarsa ya da iOS'ta context kaybından kurtulma sağlanamazsa React Native + Skia ve native seçenekleri yeniden ölçülür.

Kaynaklar: [Capacitor destek politikası](https://capacitorjs.com/docs/next/main/reference/support-policy), [Capacitor 8 duyurusu](https://ionic.io/blog/announcing-capacitor-8), [Capacitor 8.5](https://ionic.io/blog/capacitor-8-5-released), [8.0'a güncelleme](https://capacitorjs.com/docs/updating/8-0), [Xcode 26 zorunluluğu](https://capawesome.io/blog/xcode-26-requirement-for-capacitor-apps/)

---

## ADR-002 — Render motoru: PixiJS 8 (WebGL), mevcut IsoEngine

**Bağlam.** `IsoEngine` sıralama, sis, isabet testi ve kamerayı zaten çözüyor. Dokular canvas kaynaklı ve `scaleMode: 'nearest'`. Renderer tercihi `webgl` (`IsoEngine.ts:695`). Kurulu sürüm 8.6.6; güncel 8.x sürümü 8.20.x.

**Seçenekler.** (a) Pixi 8, WebGL tercihiyle. (b) Pixi 8, WebGPU tercihiyle. (c) Phaser ya da başka bir 2D motor. (d) Saf Canvas2D.

**Karar.** **(a)** Pixi 8 WebGL tercihiyle kalır. Mobilde WebGPU denenmez. Pixi sürümü, spike ölçümünden sonra 8.6.6'dan en güncel 8.x'e yükseltilir (PERF-008). Yükseltme ayrı bir commit ve ayrı bir görsel regresyon kontrolüyle yapılır.

**Gerekçeler.** WebGL2 bütün hedef WebView'lerde mevcut. WebGPU mobil WebView'de tutarsız ve Pixi'nin son sürümlerinde WebGPU yolu hâlâ hızla değişiyor (8.20 WebGPU ağırlıklı ve kırıcı notlar içeriyor). Motoru değiştirmek, kanıtlanmış sıralama ve isabet testini çöpe atmak demek.

**Mobil gereksinimleri** (motorda yapılacak sınırlı değişiklikler):
1. Uygulama arka plana geçince `app.ticker.stop()`, öne gelince `start()`.
2. `webglcontextlost` / `webglcontextrestored` işlenir; doku cache'i gerekirse yeniden kurulur.
3. Kalite kademeleri: çözünürlük 2 / 1,5 / 1. Düşük kademede ziyaret katmanındaki ambient animasyonlar kapanır.
4. Dokular referans sayımlı bir LRU ile yönetilir (bkz. 07 §2).
5. Dokunma toleransı: piksel isabeti yoksa 22 CSS px yarıçapında en yakın etkileşimli nesne seçilir.

**Riskler.** Canvas kaynaklı dokuların context kaybından sonra geri yüklenmesi doğrulanmadı (01 §9). Doku belleği ölçülmedi.

**Yeniden değerlendirme.** Context kaybından kurtulma çözülemezse ya da doku belleği bütçeyi (07 §1) LRU'ya rağmen aşarsa sprite atlas ve önceden bake edilmiş PNG'ler değerlendirilir. Motor değişikliği ancak bunlar da yetmezse gündeme gelir.

Kaynaklar: [PixiJS blog](https://pixijs.com/blog), [PixiJS 8.17](https://pixijs.com/blog/8.17.0), [PixiJS sürümleri](https://www.Github.com/pixijs/pixijs/releases)

---

## ADR-003 — Ortak oyun çekirdeği: `shared/` genişletilir, monorepo yok

**Bağlam.** `shared/world` ve `shared/game` zaten DOM'suz. Hem Worker (`worker/tsconfig.json` `../shared`'ı içeriyor) hem istemci tarafından kullanılıyor.

**Seçenekler.** (a) Mevcut `shared/` klasörüne `shared/puzzle/` ve `shared/content/` eklemek. (b) npm workspaces / pnpm monorepo (`packages/core`, `apps/web`, `apps/mobile`). (c) Mobil için ayrı depo.

**Karar.** **(a)** seçilir. Bağımlılık yönü kuralı:

```
src/mobile ─┐
src/pages  ─┼─► src/core, src/iso, src/engine ─► shared/{world,game,puzzle,content}
worker     ─┘─────────────────────────────────► shared/*  +  worker/content/*.secret.ts
```
- `shared/**` hiçbir zaman `src/`, `worker/` ya da DOM'a bağımlı olmaz. Pixi, React ve D1 de içeri girmez.
- `worker/content/**` (sırlar) yalnızca `worker/` ve test kodundan import edilebilir.

**Gerekçeler.** Tek `package.json` ve tek `tsconfig` bugün çalışıyor. Monorepo araçları MVP'ye değer katmadan build ve CI karmaşıklığı ekler (Kural 9).

**Sonuçlar.** Import kuralları bir Vite eklentisi (istemci bundle'ında `worker/` import'u build hatası verir) ve bir test (dist içinde canary taraması) ile zorlanır (PUZ-006).

**Yeniden değerlendirme.** Üçüncü bir istemci (ör. masaüstü bölüm modu) gelirse ya da `shared/` ayrı sürümlenmesi gereken bir paket olursa workspaces'e geçilir.

---

## ADR-004 — Mobil arayüz ayrımı: ayrı giriş noktası, ortak motor

**Bağlam.** `WorldPage.tsx` (717 satır) masaüstüne yönelik HUD, menüler ve modları birlikte taşıyor. Mobil gizem oyunu ise farklı ekranlar istiyor: envanter, günlük, kilit, kayıtlar.

**Seçenekler.** (a) `WorldPage`'e duyarlı (responsive) dallar eklemek. (b) Ayrı mobil giriş noktası (`mobile.html` → `src/mobile/main.tsx`), ortak `src/core` + `src/iso`. (c) Ayrı bir React uygulaması deposu.

**Karar.** **(b)**
```
mobile.html                 Vite çok sayfalı build'in ikinci girişi
src/mobile/
  main.tsx, App.tsx         MemoryRouter (WebView'de URL çubuğu yok)
  screens/                  Explore, Inventory, Journal, Records, Chapters, Profile
  components/               BottomSheet, Keypad, HintSheet, TabBar, SafeArea
  state/                    ChapterStore (progress + sync kuyruğu)
src/core/                   web ve mobilin ortak, UI'sız servisleri
  http.ts                   base URL + auth transport (cookie | bearer)
  platform.ts               Capacitor var mı, güvenli depo, haptik soyutlaması
```
Capacitor `webDir` = `dist-mobile`. Web build'i (`dist/`) değişmez.

**Gerekçeler.** Masaüstü deneyimi bozulmaz (Kural 1, 3). Mobil bundle'a `WorldPage` ve landmark çizimleri girmez. Motor ve domain tek yerde kalır.

**Sonuçlar.** Bölüm modu web'de de oynanmak istenirse aynı `src/mobile` ekranları masaüstünde portre sütunu olarak sunulabilir. Bu P3.

**Riskler.** `src/core/http.ts`'ye geçiş, mevcut 20 `fetch` çağrısına dokunmayı gerektirir. Web davranışı değişmemeli (MOB-004'te regresyon kontrolü var).

**Yeniden değerlendirme.** Mobil ve web ekranlarının %70'ten fazlası aynılaşırsa ortak bileşen kütüphanesine geçilir.

---

## ADR-005 — Puzzle motoru: saf reducer + tip kayıt defterleri

**Bağlam.** Gizli nesne modu (`shared/game`) tek bir mekaniğe göre tasarlanmış. Prompt dev switch'lerden kaçınmayı ve yeni puzzle tiplerinin ilgisiz sistemlere dokunmadan eklenebilmesini istiyor.

**Seçenekler.** (a) `shared/game/session.ts`'yi genişletmek. (b) Durum makinesi kütüphanesi (XState). (c) Saf bir `apply(state, action, content, secrets?)` reducer'ı ve üç kayıt defteri: Requirement, Effect, PuzzleType.

**Karar.** **(c)** — `shared/puzzle/`:
```
shared/puzzle/
  model.ts         Chapter, Area, GameObject, Interaction, PuzzleDefinition, Requirement, Effect, ChapterProgress, Action, Outcome
  registry.ts      requirementCheckers: { [K in Requirement['kind']]: Checker<K> }
                   effectAppliers:      { [K in Effect['kind']]: Applier<K> }
                   puzzleTypes:         Map<string, PuzzleTypeHandler>
  engine.ts        apply(): doğrula → gereksinimleri kontrol et → değerlendir → efektleri uygula → Outcome
  types/           hiddenObject.ts, document.ts, environmentalReveal.ts, numericLock.ts, symbolCipher.ts
                   (sonra: mechanical.ts, sequence.ts, multiStage.ts)
  hints.ts         objectiveOf(progress, content) + hintFor(objective, level)
  graph.ts         bağımlılık grafiği, döngü kontrolü, topolojik sıra
```
`PuzzleTypeHandler` arayüzü:
```ts
interface PuzzleTypeHandler<C = unknown, S = unknown, A = unknown> {
  type: string;
  configSchema: ZodType<C>;      // istemciye giden genel ayar
  secretSchema: ZodType<S>;      // yalnızca sunucuda
  answerSchema: ZodType<A>;      // gönderilen cevabın biçimi
  evaluate(answer: A, config: C, secret: S): 'correct' | 'incorrect';
}
```
Yeni bir tip eklemek, `types/` altına bir dosya yazıp kayıt defterine bir satır eklemek demek. Motor ve diğer tipler değişmez.

**Gerekçeler.** Aynı saf motor iki yerde çalışır: sunucuda otoriter olarak, istemcide ise sır gerektirmeyen eylemlerde iyimser tahmin için. Testler deterministik ve hızlı (Kural 7). XState MVP için ağır kalır.

**Sonuçlar.** Gizli nesne modu (`shared/game`) **dokunulmadan kalır**. Bölümlerdeki "gizli nesne" yeni motorun `hiddenObject` tipidir. Sonsuz mod oyunuyla kod paylaşmazlar; yalnızca isabet testi altyapısı ortak.

**Riskler.** Requirement ve Effect birleşim tipleri zamanla büyüyebilir. Yeni bir tür eklemek kayıt defterine tek satır eklemekle sınırlı tutulur.

**Yeniden değerlendirme.** Bölüm başına 30'dan fazla puzzle düğümü olursa ya da paralel kollar ve zamanlayıcılar gerekirse durum makinesi kütüphanesi değerlendirilir.

> **Durum güncellemesi (2026-11-29):** PO onaylı.

---

## ADR-006 — İçerik modeli: Zod ile doğrulanan TypeScript, public ve secret ayrımı

**Seçenekler.** (a) JSON + JSON Schema. (b) Zod ile doğrulanan TypeScript tanımları. (c) Headless CMS.

**Karar.** **(b)** Her bölüm iki parçadan oluşur:

| Dosya | Konum | İçerik | Kim görür |
|---|---|---|---|
| `chapter.ts` | `shared/content/chapters/chapter-001/` | Alanlar, nesneler, etkileşimler, gereksinimler, efektler, metin anahtarları, harita (`IsoCell[]`) | İstemci + sunucu |
| `chapter-001.secret.ts` | `worker/content/` | Cevaplar (kilit kodu), reveal payload'ları (lens ile görünen yazıt), ipucu metinleri (seviye 1–3), canary | **Yalnızca Worker** |

- **Sürümleme:** `chapter.contentVersion: number`. Kimlikler (`id`) değişmez; silinen kimlik `retired: true` ile kalır.
- **Göç:** Her bölümün isteğe bağlı bir `migrate(progress, fromVersion)` fonksiyonu olur. İlerleme okunurken `progress.contentVersion < chapter.contentVersion` ise çalıştırılır ve sonuç yazılır. Bilinmeyen kimlikler sessizce düşürülür, ilerleme asla sıfırlanmaz.
- **Deploy:** İçerik koddur, aynı Worker deploy'uyla çıkar. İstemcinin içerik sürümü sunucununkinden eskiyse sunucu `409 content_outdated` döner. İstemci güncel public içeriği `GET /api/chapters/:id` üzerinden yeniden alır; ayrıca mağaza güncellemesi gerekmez.

**Gerekçeler.** Tip güvenliği, IDE desteği ve testte doğrudan import. Bir CMS'in MVP'de anlamı yok. Zod hem içerik doğrulamasında hem API girdi doğrulamasında kullanılır, ve tek bir bağımlılık olarak gerekçesi var.

**Yeniden değerlendirme.** İçeriği yazar olmayan biri (yazar ya da tasarımcı) üretmeye başlarsa TS tanımları JSON'a derlenip bir editörle düzenlenebilir hale getirilir.

> **Durum güncellemesi (2026-11-29):** PO onaylı.

---

## ADR-007 — Backend: tek Hono Worker. Mobilde bearer token ve native Google ile giriş

**Bağlam.** Yayındaki backend Worker. Express yalnızca geliştirme ve yedek için. Çerez oturumu WebView origin'inde çalışmaz (01 §7).

**Seçenekler.**
- Backend: (a) Puzzle API'si yalnızca Worker'da. (b) Hem Express'te hem Worker'da. (c) Ayrı bir mobil backend.
- Mobil oturum: (a) Çerez + `CapacitorHttp`. (b) Opak bearer token, D1'de hash'lenmiş olarak saklanır. (c) Kendi imzaladığımız JWT ve refresh token.
- Google ile giriş: (a) Sistem tarayıcısı + PKCE + Universal/App Link geri dönüşü. (b) Native Google Sign-In SDK'sından gelen ID token, sunucuda JWKS ile doğrulanır.

**Karar.**
1. **Backend (a):** Yeni bölüm ve puzzle API'si yalnızca `worker/` içinde. Yerel geliştirme `npm run dev:worker` (wrangler dev + yerel D1) ile yapılır. Express mevcut modlar için olduğu gibi kalır ama genişletilmez.
2. **Oturum (b):** `sessions(token_hash, user_id, platform, expires_at, …)`. Token 32 rastgele bayttan oluşur, istemciye bir kez verilir, D1'de SHA-256 hash'i tutulur. 60 gün geçerlidir ve kullanıldıkça uzar. Sunucu tarafında iptal edilebilir. Web çerezle devam eder. Middleware `Authorization: Bearer` ya da çerezden `userId` çıkarır.
3. **Google (b):** Native SDK ile giriş yapılır ve ID token `POST /auth/mobile/google` adresine gönderilir. Worker imzayı Google JWKS ile doğrular (`jose`); ayrıca `iss`, `aud` (izinli istemci kimlikleri listesi), `exp` ve `email_verified` kontrol edilir.
4. **iOS'ta Sign in with Apple** (AUTH-005). Google girişi sunan uygulamalar için App Store Guideline 4.8 eşdeğer bir gizlilik dostu giriş seçeneği istiyor; bu mağaza öncesi bir engel olarak ele alınır.
5. **CORS:** `hono/cors` ile yalnızca `capacitor://localhost` ve `https://localhost`, `Authorization` başlığına izin verilir, `credentials: false`.
6. **Rate limit:** Workers Rate Limiting binding'i (GA) kullanılır. Kullanıcı ve uç nokta sınıfı başına `[[ratelimits]]` tanımlanır. Bu gevşek bir filtredir; asıl kısıtlar domain kurallarındadır (07 §5).

**Gerekçeler.** Native SDK, WebView içinde OAuth yapmanın getirdiği `disallowed_useragent` sorununu ve deep link karmaşıklığını ortadan kaldırır. Opak token iptal edilebilir ve refresh token karmaşıklığı getirmez. Tek backend kopyayı önler (TD-3).

**Riskler.** Eklenti seçimi (Capgo social-login ya da Capawesome Google Sign-In) bakım riski taşır. İkisi de topluluk eklentisi. MOB-002/AUTH-004 sırasında son sürümleri ve Capacitor 8 uyumu kontrol edilir.

**Yeniden değerlendirme.** Eklentiler bakımsız kalırsa sistem tarayıcısı + PKCE + App Link yaklaşımına (Capawesome OAuth eklentisi) geçilir.

> **Durum güncellemesi (2026-11-24):** Bearer token kararı ürün sahibi tarafından onaylandı (U-8) ve ADR-012'de ayrıntılandırıldı. ADR-012 bu ADR'nin üç noktasını değiştiriyor: oturum süresi (60 gün yerine bölünmüş politika), doğrulanmış CORS allowlist'i, ve CapacitorHttp'nin geçici olduğu. Bu ADR'nin geri kalanı (tek backend, native SDK ile giriş, JWKS doğrulaması, Apple ile giriş, rate limit) mimar önerisi olarak geçerli.

> **Durum güncellemesi (2026-11-29):** ADR'nin tamamı PO onaylı. Giriş eklentisi U-2 ile `@capgo/capacitor-social-login` olarak seçildi. Eklenti yalnızca istemci tarafında çalışır; Google ve Apple token'ları her zaman sunucuda doğrulanır (06 §4.1.1). Eklentinin `nonce` desteği AUTH-004'ün başında doğrulanır.

Kaynaklar: [Capgo social login](https://github.com/Cap-go/capacitor-social-login), [Capawesome Google Sign-In](https://cdn.jsdelivr.net/npm/@capawesome/capacitor-google-sign-in@0.1.2/README.md), [Capawesome OAuth](https://capawesome.io/blog/announcing-the-capacitor-oauth-plugin), [WebView'de OAuth sorunu (Ionic forum)](https://forum.ionicframework.com/t/struggling-to-get-google-auth-working-with-cognito-amplify-v6-in-ionic-capacitor/249381), [Workers Rate Limiting](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/), [Rate Limiting GA](https://developers.cloudflare.com/changelog/2025-09-19-ratelimit-workers-ga/)

---

## ADR-008 — Kalıcılık ve çevrimdışı: D1'de anlık görüntü + olay kimliği, istemcide IndexedDB kuyruğu

**Karar.**
- **Sunucu (D1):** Kullanıcı ve bölüm başına tek satır `chapter_progress(state JSON, version)`. Güncelleme iyimser eşzamanlılıkla yapılır (`WHERE version = ?`). Tekrar eden istekleri önlemek için `progress_events(user_id, event_id PK, result)` tutulur; olay kimliği istemcide üretilen bir UUID'dir.
- **İstemci:** IndexedDB (`idb-keyval` düzeyinde küçük bir sarmalayıcı) içinde bölüm public içeriği, son bilinen sunucu ilerlemesi ve bekleyen olay kuyruğu tutulur. Token güvenli depoda saklanır (ADR-009).
- **Otorite:** Sunucu. İstemci, sır gerektirmeyen eylemleri (incele, al, oku, alan değiştir) anında uygular ve kuyruğa ekler. Sır gerektiren eylemler (kod girme, lens ile ortaya çıkarma, ipucu) **bağlantı gerektirir**.
- **Uzlaştırma:** Kuyruk sırayla gönderilir. Sunucu bir olayı reddederse istemci yerel durumunu sunucunun anlık görüntüsüyle değiştirir ve reddedilen olayları atar.
- **Misafirden kayıtlıya geçiş:** Kayıtlı hesapta o bölüme ait ilerleme yoksa misafirin ilerlemesi taşınır (`UPDATE user_id`). İkisinde de varsa daha ileride olan kalır: tamamlanmış > çözülen puzzle sayısı > `updated_at`.

**Neden SQLite değil?** IndexedDB eklenti gerektirmiyor ve web'de de aynı kod çalışıyor. Veri küçük: bölüm başına 10 KB'tan az.

**Risk.** iOS, depolama baskısı altında WebView verisini silebilir. Ama sunucu otoriter olduğu için yalnızca gönderilmemiş kuyruk kaybolur.

**Yeniden değerlendirme.** Sahada kuyruk kaybı ölçülürse ya da içerik paketleri 50 MB'ı geçerse `@capacitor-community/sqlite` değerlendirilir.

> **Durum güncellemesi (2026-11-29):** PO onaylı.

---

## ADR-009 — Native entegrasyonlar: yalnızca gerekenler

| İhtiyaç | Seçim | Öncelik | Not |
|---|---|---|---|
| Yaşam döngüsü, geri tuşu, deep link olayları | `@capacitor/app` (resmi) | P1 | Arka plana geçişte ticker durur ve kuyruk gönderilir. |
| Haptik | `@capacitor/haptics` (resmi) | P1 | Ayarlardan kapatılabilir. |
| Durum çubuğu | `@capacitor/status-bar` (resmi) | P2 | |
| Açılış ekranı | `@capacitor/splash-screen` (resmi) | P2 | |
| Ağ durumu | `@capacitor/network` (resmi) | P2 | Çevrimdışı arayüzü için. |
| Basit ayarlar | `@capacitor/preferences` (resmi) | P1 | Dil, haptik, hareket azaltma. |
| **Güvenli token deposu** | `capacitor-secure-storage-plugin` 0.14.2 (**U-1, PO onaylı, native doğrulama şartlı**) | P1 | Resmi ücretsiz bir eklenti yok. Android ve iOS'ta AUTH-006 senaryoları geçmeden kesinleşmiş sayılmaz. Geçmezse DECISION-CLOSURE-AND-MOB-001-REVIEW §3.4'teki alternatiflere dönülür ve PO'ya yeniden sorulur. |
| Google ve Apple ile giriş | `@capgo/capacitor-social-login` (**U-2, PO onaylı**) | P1 / P2 | Token'lar sunucuda doğrulanmak zorunda (06 §4.1.1). Eklentinin `nonce` desteği AUTH-004'te doğrulanır. |
| Ekran yönü | Native yapılandırma (Info.plist, AndroidManifest `screenOrientation="portrait"`) | P1 | Eklenti gerekmez. |
| Konum | Kullanılmaz (bölüm modu konum istemez) | — | Dünya modu mobile alınırsa `@capacitor/geolocation`, P3. |
| Push bildirimleri | Kullanılmaz | P3 | MVP'de bir değeri yok, izin isteği kullanıcıya yük olur. |
| Deep link (Universal/App Links) | Kullanılmaz | P3 | Native giriş seçildiği için gerekmiyor. |
| Çökme izleme | `@sentry/capacitor` | P2 | Kişisel veri gönderimi kapalı (`sendDefaultPii: false`). |

**Gerekçe.** Kural 9: her eklenti bir bakım ve gizlilik yükü getirir.

> **Durum güncellemesi (2026-11-29):** PO onaylı.

---

## ADR-010 — Test ve gözlemlenebilirlik

**Karar.**
- **Vitest:** `shared/**` birim testleri (puzzle motoru, içerik doğrulama, dünya determinizmi için golden hash'ler).
- **`@cloudflare/vitest-plugin`** (eski adı `vitest-pool-workers`): Worker ve yerel D1 üzerinde API entegrasyon testleri (idempotency, eşzamanlılık, yetki, rate limit).
- **Çözücü testi:** Her bölüm için içerik + sırlar üzerinde otomatik baştan sona oynanış. Bu test bölümün çözülebilir olduğunu ve bağımlılık grafiğinde döngü olmadığını kanıtlar.
- **Sır sızıntısı testi:** `dist/` ve `dist-mobile/` içinde canary dizgesi ve cevap kalıpları taranır.
- **Playwright** (web, portre görünüm alanı): tek bir uçtan uca bölüm akışı. P2.
- **Cihaz testleri:** Elle yürütülen matris (09 §6). Performans ölçümleri Chrome uzaktan hata ayıklama, Safari Web Inspector, Android Studio Profiler ve Xcode Instruments ile yapılır.
- **Uygulama içi gözlem:** Debug yapısında FPS, p95 kare süresi, doku sayısı ve tahmini doku baytını gösteren bir katman (PERF-001). Yayın yapısında Sentry; Worker tarafında `wrangler tail` + Workers Logs.
- **CI:** GitHub Actions'ta her push'ta `typecheck`, `build`, `test` ve sızıntı taraması çalışır.

**Gerekçe.** Mevcut Vite yapılandırmasıyla uyumlu ve ek altyapı gerektirmiyor.

**Yeniden değerlendirme.** Cihaz matrisi elle yürütülemeyecek kadar büyürse bulut cihaz çiftliği değerlendirilir.

> **Durum güncellemesi (2026-11-29):** PO onaylı. Proje yerel kaldıkça "GitHub Actions" maddesinin yerine yerel `npm run check` kullanılır (QA-001).

---

## ADR-011 — Sonsuz mod mobil MVP'den ertelendi (U-7)

**Durum:** PO onaylı (2026-11-24).

**Bağlam.** MOB-001'deki masaüstü ölçümü, sonsuz keşifte doku sayısının sınırsız büyüdüğünü gösterdi (70 sn'de 4.920 → 15.182; MOB-001 raporu §10.2). Mobil MVP'nin ürün hedefi de el yapımı bölümlerden oluşan bir gizem macerası.

**Karar.** İlk mobil sürümde yalnızca bölüm tabanlı oyun olacak. Sonsuz mod, dünya modu ve oyun modu mobil arayüzde **yer almayacak**. Web'deki bu modlar aynen korunacak.

**Kurallar**
1. `IsoEngine`, `RoomView`, `IsoCell`, `CellSource` ve `shared/world` korunur. Prosedürel üretici yeniden tasarlanmaz.
2. `shared/puzzle` ve `shared/content`, `shared/world` modülünden **yalnızca tipleri** (`IsoCell`, `IsoItem`, `WallArt`, `WallSpec`) import edebilir. `generateIsoCell`, `conceptAt`, `hash` ve benzeri üretim kodu import edilmez. Bölüm haritaları bağımsız, elle yazılmış veridir.
3. MOB-001 kabuğundaki "Misafir dünyası" (sonsuz keşif) yalnızca teşhis amaçlıdır. MOB-002'de bölüm kabuğu gelince yayın yapısından çıkarılır, ancak debug yapısında kalabilir.
4. Sonsuz modu mobile getirmek için ayrı bir karar (yeni ADR) ve önce PERF-002/PERF-003 gerekir.

**Sonuçlar ve T-1/T-2'nin yeniden önceliklendirilmesi**

| Sorun | Bölüm modunda geçerli mi? | Yeni öncelik |
|---|---|---|
| T-1 sınırsız doku büyümesi (`props.ts`, `people.ts`, landmark cache'leri + `IsoEngine.ts:25`) | **Kısmen.** Bölümde 5 sabit oda var ve ziyaret katmanı kapalı (ENG-002); benzersiz prop anahtarı sayısı içerikle sınırlı. Ama cache'ler modül düzeyinde olduğu için bölümden çıkınca da serbest kalmıyor, ve bölümler arttıkça oturum boyunca birikiyor. Ziyaret katmanı yanlışlıkla açık kalırsa `Math.random` varyantları sınırsız anahtar üretir. | Tam `TextureCache` (PERF-002) → **P3** (sonsuz mod mobile gelince). Yeni **PERF-009 (P2):** bölümden çıkışta prop/person cache'lerini boşaltıp dokuları yok etmek + bölüm soak testi. |
| T-2 sınırsız istemci hücre önbelleği (`sources.ts`, `game.ts`) | **Hayır.** `ChapterSource` yalnızca bölümün sabit hücrelerini tutuyor. | PERF-003 → **P3** |
| Web'de sonsuz mod | Masaüstünde de aynı sorun var, ama bu karar web'i kapsamıyor | Değişmedi, P3 |

**Yeniden değerlendirme.** Ürün sahibi sonsuz modu mobile istediğinde.

---

## ADR-012 — Native mobil kimlik doğrulama: bearer token (U-8)

**Durum:** Bearer token kararı PO onaylı (2026-11-24). Oturum süreleri ve aşağıdaki ayrıntılar da PO onaylı (2026-11-29).

**Bağlam.** Web, `HttpOnly` imzalı çerezle çalışıyor (`worker/session.ts`). Native uygulama farklı bir origin'den istek yapıyor; Worker bugün CORS desteklemiyor (yayında `OPTIONS` → 404, hiçbir `Access-Control-*` başlığı yok; 2026-11-24 ölçümü). MOB-001, bu engeli geçici olarak CapacitorHttp ile aştı.

**Karar**

1. **Web değişmez:** `HttpOnly; Secure; SameSite=Lax` çerez oturumu ve mevcut giriş akışı aynen kalır. Web'e zorunlu bir bearer geçişi yok.
2. **Native: `Authorization: Bearer <token>`.**
   - Token: `crypto.getRandomValues` ile 32 bayt, base64url (43 karakter).
   - D1'de **yalnızca SHA-256 hash'i** saklanır (`sessions.token_hash` birincil anahtar). Ham token yalnızca giriş yanıtında bir kez döner, asla log'lanmaz.
   - Doğrulama: `SHA-256(token)` ile birincil anahtar araması. Ham token hiçbir yerde karşılaştırılmadığı için arama zamanlaması saldırıya açık değil (saldırganın hash ön görüntüsü üretmesi gerekirdi). Başka gizli karşılaştırmalar (OAuth `state`, Apple `nonce`) Workers'ın `crypto.subtle.timingSafeEqual` fonksiyonu ile yapılır.
3. **Oturum süresi.** Önceki 60 günlük öneri yeniden değerlendirildi:

| Hesap türü | Boşta kalma süresi (kaydırmalı) | Mutlak üst sınır | Gerekçe |
|---|---|---|---|
| Kayıtlı (Google/Apple) | **30 gün** | **180 gün** | Native girişle yeniden giriş tek dokunuş. Kısa boşta kalma süresi, çalınan bir token'ın penceresini daraltır. |
| Misafir | **180 gün** | Yok | Misafir yeniden giriş yapamaz; token hesabın tek anahtarı. 30 günlük bir süre, ara veren oyuncunun ilerlemesini sessizce sildirir. |

   - Yenileme: `last_seen_at` en fazla 24 saatte bir güncellenir (D1 yazma sayısını sınırlamak için). `expires_at = min(last_seen_at + idle, created_at + absolute)`.
   - Süresi dolmuş satır 401 döndürür ve silinir. Bir misafirin son oturumu da sona erdiyse hesabı SEC-007 kapsamında silinir.
4. **İptal.** `POST /auth/mobile/logout` oturum satırını siler. `DELETE /api/me` kullanıcının bütün oturumlarını siler. "Her yerden çıkış" P3.
5. **Session fixation ve yeniden kullanım.**
   - Token yalnızca sunucuda, bir kimlik doğrulama olayından sonra üretilir. İstemcinin önerdiği bir token asla kabul edilmez.
   - Misafirden kayıtlıya geçişte yeni bir token üretilir ve misafir oturumu iptal edilir.
   - Çıkıştan sonra token 401 alır, çünkü satırı yoktur.
6. **Middleware önceliği.**
   - `Authorization` başlığı varsa yalnızca bearer değerlendirilir; geçersizse 401 döner ve **çerez yoklanmaz**.
   - Başlık yoksa çerez okunur (web).
   - `userId` ve `authKind: 'cookie' | 'bearer'` bağlamda tutulur.
7. **Misafir ve kayıtlı davranışı açıkça ayrılır.** `users.id` öneki (`guest_` / `g_` / `a_`) korunur. API yanıtında `guest: boolean` bulunur. Misafirden kayıtlıya geçiş kuralı ADR-008'deki gibidir: hedef hesapta ilerleme yoksa taşı; ikisinde de varsa daha ileride olanı koru.
8. **CORS (native için standart fetch).**
   - Allowlist yalnızca gerçek Capacitor origin'lerini içerir. Origin'ler kaynak koddan doğrulandı; `capacitor.config.ts`'de bunları değiştiren `server` ayarı yok.
     - Android: `https://localhost` (`@capacitor/android` `CapConfig.java:38-39`, `androidScheme` varsayılanı `https`, hostname `localhost`)
     - iOS: `capacitor://localhost` (`@capacitor/ios` `CAPInstanceDescriptor.m:10-11`)
   - Ayarlar: yöntemler `GET, POST, DELETE`; başlıklar `Authorization, Content-Type`; `Access-Control-Allow-Credentials` **yok** (çerez gönderilmiyor); joker origin **yok**; `Access-Control-Max-Age: 600`; `Vary: Origin`.
   - CORS middleware'i `/api/*` ve `/auth/mobile/*` üzerinde, bütün auth middleware'lerinden **önce** çalışır. Preflight isteklerinde `Authorization` gönderilmediği için auth katmanına ulaşmadan yanıtlanmalı.
   - `Authorization` CORS-safelisted bir başlık değildir. Bu yüzden her bearer'lı istek, ilk seferde ve Max-Age dolunca bir `OPTIONS` preflight'ı tetikler. `Content-Type: application/json` de aynı etkiye sahiptir.
   - Doğrulama (2026-11-24, scratchpad testi, `hono/cors` 4.13.21): izinli iki origin için ACAO doğru dönüyor; `https://evil.example` ve `http://localhost` için ACAO dönmüyor; PUT ve izinsiz başlıklar tarayıcıda reddediliyor; aynı origin'den gelen web istekleri yalnızca `Vary: Origin` alıyor.
9. **CapacitorHttp geçicidir.** CORS ve bearer token Worker'a geldiğinde (API-005, AUTH-001), iki platformda `CapacitorHttp: { enabled: false }` ile doğrulanır; ancak bundan sonra yapılandırmadan kaldırılır (MOB-001.11). Kanıtlanmadan kaldırılmaz.
10. **Güvenli depo (U-1, PO onaylı, native doğrulama şartlı).** Token yalnızca Keychain/Keystore'da tutulur; `localStorage`, IndexedDB ve `@capacitor/preferences` kullanılmaz. Eklenti: `capacitor-secure-storage-plugin` 0.14.2. Android **ve** iOS'ta AUTH-006 senaryoları (yaz, oku, sil, uygulamayı yeniden kur, yedekten geri yükle) geçmeden bearer token native'de kalıcı olarak saklanmaz.
11. **Sağlayıcı token doğrulaması (U-2: `@capgo/capacitor-social-login`, PO onaylı).** Ayrıntılar 06 §4.1.1'de. Native uygulamadan gelen bir ID token, uygulamadan geldiği için güvenilir **sayılmaz**; imza, `iss`, `aud`, `exp` ve `nonce` her zaman sunucuda doğrulanır.

**Riskler.** Bearer token'ların doğası gereği cihazdan sızan bir token, süresi dolana ya da iptal edilene kadar kullanılabilir. Kısa boşta kalma süresi, donanım destekli depo ve iptal mekanizması bu riski azaltır.

**Yeniden değerlendirme.** Bir token sızıntısı olayı yaşanırsa ya da web de bearer token'a geçmek isterse refresh token + kısa ömürlü erişim token'ı modeli değerlendirilir.

> **Durum güncellemesi (2026-11-29): PO onayı ve uygulama kısıtları**
> - Süreler onaylandı: kayıtlı hesapta 30 gün boşta kalma ve 180 gün mutlak üst sınır; misafirde 180 gün.
> - D1'de ham bearer token **saklanmaz**, yalnızca SHA-256 hash'i saklanır.
> - Web çerez oturumu aynen korunur.
> - CapacitorHttp, CORS (API-005) ve bearer auth (AUTH-001) **iki native platformda da** çalışmadan kaldırılmaz (MOB-001.11).
> - Üretimdeki misafir girişi native testlere açılmaz (U-9).

---

## Kararlar (2026-11-29: açık karar yok, yalnızca ertelenenler var)

| Kimlik | Karar | Durum | Koşul / bağımlılık |
|---|---|---|---|
| U-1 | Güvenli depo eklentisi | **Onaylandı:** `capacitor-secure-storage-plugin` 0.14.2 | Android ve iOS'ta native doğrulama (AUTH-006) |
| U-2 | Google/Apple giriş eklentisi | **Onaylandı:** `@capgo/capacitor-social-login` | Google ve Apple token'larının sunucuda doğrulanması (06 §4.1.1). `nonce` desteği AUTH-004'te kontrol edilir. |
| U-3 | Git geçmişi temizliği | **Onaylandı:** secret yenilemesi zorunlu (SEC-001); geçmiş şimdilik yeniden yazılmaz | Depo paylaşılırsa ya da dağıtılırsa yeniden değerlendirilir. Kalan risk 07 §5.1'de. Faz 2'deki temiz depo bu riski kalıcı olarak kapatır. |
| U-4 | macOS + Xcode 26 erişimi | Kısmen çözüldü: PO'nun Mac'i var, Xcode kurulacak | iOS native doğrulaması |
| U-5 | Bölüm modu web'de de sunulacak mı | **Ertelendi:** M4'te karar verilecek | M4 |
| U-6 | Bölüm 1 dilleri | **Onaylandı:** yalnızca Türkçe ve İngilizce | CH001-004 |
| **U-7** | Sonsuz mod mobil MVP'de olacak mı | **Çözüldü: Hayır** (PO, ADR-011) | — |
| **U-8** | Native API kimlik doğrulaması | **Çözüldü: Bearer token** (PO, ADR-012) | — |
| U-9 | Native testte yayındaki API'de misafir oturumu | **Onaylandı: Hayır.** Geliştirme build'leri açıkça yapılandırılmış bir geliştirme API'si kullanır (`ENDLESSIA_DEV_API_BASE`). | Misafir testi için HTTPS bir geliştirme API'si gerekir |
| QA-F1 | Dünya modunda bir tur sonra duvar ve eşya farkı | **Ertelendi:** `WORLD_VERSION` 24'te kalır, sessizce düzeltilmez | Ayrı bir PO kararı. Düzeltmek `WORLD_VERSION` artışı ve golden güncellemesi gerektirir. |
| STR-1 | Ürün önce: Faz 1 oynanabilir ürün, Faz 2 temiz depo | **PO kararı** (2026-11-29) | 08 §"Fazlar". Faz 2, PO oynanabilir sürümü kabul edene kadar başlamaz. |
