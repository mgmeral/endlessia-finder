# 01 — Depo Analizi

> Kapsam: Endlessia'nın mobil gizem macerasına evrilmesi için mevcut kodun doğrulanmış analizi.
> Tarih: 2026-11-24 · İncelenen dal: `v26.11.24` · HEAD: `fd00b0b` (`origin/main` ile aynı)
> Bu belgedeki her bulgu kaynak koddan doğrulanmıştır; doğrulanamayanlar §9'da ayrıca listelenmiştir.

---

## 1. Depo durumu

| Öğe | Değer |
|---|---|
| Çalışılan dal | `v26.11.24` (günlük dal; `origin/v26.11.24`'ü izler) |
| HEAD | `fd00b0b` — "oyun modunda düğmeler tek satır, hikâye kutusu yazı kadar…" |
| Prompttaki baz | `fba9c6d` (v26.11.24). HEAD bunun **2 commit ilerisinde**: `28fe7a9` (rastgele başlangıç odası, yaş sorusu kaldırıldı, ülkeye göre dil), `fd00b0b` (oyun modu HUD düzeni). |
| Çalışma ağacı | Analiz başında temizdi. Bu çalışmada yalnızca `docs/mobile/*` eklendi; kaynak kod değiştirilmedi. |
| Yerel not | Analiz başladığında yerel kopya eski `v26.11.23` dalında (`1a79b55`) duruyordu. Depo kuralına (`.claude/skills/git-flow/SKILL.md`) uygun olarak `origin/v26.11.24` izlenerek günün dalına geçildi. Geçmiş yeniden yazılmadı. |
| Boyut | Yaklaşık 55 bin satır TS/TSX (lockfile hariç). En büyük modüller prosedürel çizim kodu: `src/iso/lm4/*.ts` (her biri 3,4–4,6 bin satır), `src/iso/lm3/*.ts`, `src/iso/landmarkProps*.ts`. |

### 1.1 Çalıştırılan doğrulamalar

| Komut | Sonuç | Not |
|---|---|---|
| `npm ci` | ✅ başarılı | Node v24.22.1, npm 11.19.1. `esbuild`/`workerd` postinstall script'leri npm tarafından onay bekliyor (uyarı). |
| `npm run typecheck` (`tsc` istemci + `worker/tsconfig.json`) | ✅ hatasız | ~5 sn |
| `npm run build` (Vite 6.4.6) | ✅ başarılı | Ana chunk **1.611 KB (gzip 577 KB)**, tek parça. Vite 500 KB uyarısı verdi. Pixi WebGL/WebGPU renderer'ları ayrı chunk. |
| Test | ⛔ yok | `package.json` içinde test script'i, test dosyası ya da test bağımlılığı yok. |
| Lint | ⛔ yok | ESLint/Prettier yapılandırması yok. |
| Hücre üretim ölçümü (scratchpad betiği, `tsx`) | 256 hücre: soğuk **10,7 ms**, ılık **8,1 ms** (masaüstü Node) | Aynı koordinat iki kez üretildiğinde JSON birebir aynı (determinizm ✔). 64 hücrelik chunk JSON'u ≈ 80 KB. |
| `gh repo view` | ⛔ çalıştırılamadı | `gh` CLI kurulu değil, bu yüzden deponun herkese açık mı özel mi olduğu doğrulanamadı (bkz. §9). |

Kullanılan bağımlılık sürümleri (`node_modules` içinden okunmuştur): `pixi.js 8.6.6`, `react 18.3.1`, `hono 4.13.21`, `vite 6.4.6`, `wrangler 4.167.0`.

---

## 2. Doğrulanmış mimari

```
endlessia/
├── app.config.json          proje adı + slogan (Vite title eklentisi de buradan okur)
├── index.html               tek giriş noktası (src/main.tsx)
├── shared/                  sunucu ve istemcinin ortak, DOM'suz TypeScript'i
│   ├── world/               deterministik dünya üretimi
│   │   ├── constants.ts     WORLD_SEED, WORLD_VERSION=24 (satır 7), START_SPREAD=5000 (satır 34)
│   │   ├── rng.ts           hash() + mulberry32 Rng
│   │   ├── concepts.ts      64 ızgara evreni + dış evren seçimi
│   │   ├── landmarks*.ts, rows4/, geo.ts, countries.ts, worldmap.ts   gerçek yerler ve dünya modu
│   │   ├── build.ts         ROOM_STYLE, makeLook (+ eski yan görünümden kalan ölü yardımcılar)
│   │   └── iso/             izometrik üretim: generate.ts, plan.ts, kits/*.ts, types.ts
│   └── game/                gizli nesne modu: hidden.ts, session.ts, score.ts
├── src/                     React 18 + PixiJS 8 istemci
│   ├── main.tsx             yönlendirme: / , /world, /map, /game
│   ├── api.ts               fetch yardımcıları (göreli URL)
│   ├── engine/              CellSource uygulamaları (sources.ts) + oyun modu istemcisi (game.ts)
│   ├── iso/                 izometrik motor (IsoEngine.ts), bake, prop/person çizimleri, ziyaret katmanı
│   ├── pages/               Landing, WorldPage (717 satır), GameHud, WorldCanvas
│   └── i18n/                10 dil, tipli Strings arayüzü
├── worker/                  Cloudflare Worker (Hono) — yayındaki backend (endlessia.fun)
│   ├── index.ts             tüm /api ve /auth rotaları
│   ├── db.ts                D1 erişimi
│   └── session.ts           HMAC imzalı çerez oturumu
├── migrations/              D1 şeması (0001_init, 0002_scores, 0003_runs)
├── server/                  Express: yerel geliştirme + yedek "production" (JSON dosyaları)
└── wrangler.toml            Worker, D1 binding, statik dosyalar (dist/)
```

**Yayındaki sistem:** `endlessia.fun` → Cloudflare Worker `endlessia` (`wrangler.toml`). `/`, `/api/*` ve `/auth/*` önce Worker'a gider, geri kalan her şey Workers Static Assets'ten (`dist/`) gelir. Kalıcı veri D1'dedir. Express (`server/`) yalnızca `localhost:5173` geliştirmesi ve yedek için duruyor.

---

## 3. Çalışma zamanı akışları

### 3.1 Uygulama açılışı
1. `index.html` → `src/main.tsx:13`: `initLang()` önce dili belirler (cihaz dili, değilse `GET /api/geo` ile ülke), sonra React render edilir.
2. Rotalar (`src/main.tsx:18-26`): `/` → `Landing`; `/world`, `/map`, `/game` → aynı `WorldPage`, farklı `mode` ile.
3. Worker, giriş yapmış ziyaretçiyi `/` adresinden sunucu tarafında `/world`'e yönlendirir (`worker/index.ts:378-382`).

### 3.2 Dünyanın başlatılması ve çizimi
1. `WorldPage` moda göre bir `CellSource` seçer: `ApiWorldSource` (sonsuz mod, sis + sıralı keşif), `MapWorldSource` (dünya modu), `GameSource` (oyun modu). Arayüz: `src/engine/sources.ts:4-13`.
2. `WorldCanvas` → `IsoEngine.init()` (`src/iso/IsoEngine.ts:695`): `Application.init({ resolution: min(dpr,2), preference: 'webgl', roundPixels: true })`.
3. Her karede `frame()` görünen oda aralığını hesaplar, `source.ensure()` ile 8×8 chunk'ları arka planda ister, eksik `RoomView`'ları **karede en fazla bir tane** kurar ve ekran dışına çıkanları yok eder.
4. `RoomView` (`IsoEngine.ts:307-372`) şunları yapar: statik odayı tek bir canvas'a "bake" eder (`src/iso/bake.ts`), eşyaları `propSprite()` ile, insanları `personCanvas()` ile sprite'a çevirir ve **ziyaret katmanını** ekler (her ziyarette `Math.random` ile hava, kalabalık, ambient eşya ve mesaj; `IsoEngine.ts:308`, `src/iso/visit.ts`).

### 3.3 Dokunma ve fare girişi (`IsoEngine.ts:820-900`)
- Tek parmak/fare: kamerayı kaydırır, ataletle devam eder. İki parmak: pinch zoom; parmaklar kalkınca zoom en yakın kademeye oturur.
- Tekerlek ve klavye (WASD, oklar, +/−) da kamerayı yönetir.
- Kısa ve kıpırdamadan yapılan dokunuş (< 600 ms, < 7 px) oyun modunda `pickAt()` çağırır. 2 sn basılı tutmak ya da sağ tık `inspect` açar.
- `tryMove()` kameranın `source.canEnter()` izin vermeyen bir odaya girmesini engeller. Keşif kuralı kamera seviyesinde de uygulanır.

### 3.4 API isteği ve kimlik doğrulama
- Web oturumu: `endlessia` adlı, HMAC-SHA256 imzalı, 30 günlük `HttpOnly; SameSite=Lax` çerez (`worker/session.ts:224-255`). `SESSION_SECRET` yoksa her istek 500 döner (`worker/index.ts:47-51`).
- Google: Authorization Code akışı ve `state` kontrolü (`worker/index.ts:88-145`). ID token'ın imzası doğrulanmaz; token doğrudan Google'ın token uç noktasından alındığı için claim'ler kabul edilir (`:131-135`). PKCE ve nonce yok.
- Misafir: `POST /auth/guest` rastgele bir `guest_…` kullanıcısı açar (`:151-155`).
- Bütün istemci çağrıları **göreli URL** kullanıyor (`/api/...`). 5 dosyada 20 `fetch`/`sendBeacon` çağrısı var: `src/api.ts`, `src/engine/sources.ts`, `src/engine/game.ts`, `src/i18n/index.ts`, `src/pages/WorldPage.tsx`.

### 3.5 Oyun durumunun saklanması
- Sonsuz mod: `explored(user_id,x,y)` ve `starts` tabloları. `starts` ilk kullanımda çalışma anında oluşturuluyor (`worker/db.ts:121-142`).
- Oyun modu: oyuncu başına `games(user_id, state JSON)`. `getGame` → değişiklik → `putGame` şeklinde oku-değiştir-yaz yapılıyor, sürüm ya da kilit kontrolü yok (`worker/db.ts:92-103`).
- Liderlik tablosu: `runs` tablosu, ilk 10 tutulur (`worker/db.ts:81-89`).

### 3.6 Gizli nesne etkileşimi (oyun modu)
1. `POST /api/game/start` → `newGame(seed)`. Tohum sunucuda kalır (`shared/game/session.ts:57-71`).
2. İstemci dokunulan noktanın altındaki en fazla 4 kimliği (`i<n>` eşya, `p<n>` insan, `a<n>` duvar sanatı, `h<n>` anıt noktası) ve zemin noktasını gönderir (`IsoEngine.ts:1082-1120`). İsabet testi alfa kanalına göre piksel hassasiyetinde yapılır (`IsoEngine.ts:1063-1080`).
3. Sunucuda `pick()` (`shared/game/session.ts:112-149`) `hiddenIn(cell, seed)` (`shared/game/hidden.ts:208-217`) ile hangi nesnelerin gizli olduğunu hesaplar, doğrular ve kapalı komşuyu açar.
4. İpucu: 25 sn bulunamazsa `POST /api/game/hint` (`session.ts:152-165`).
5. Puan: `10000 × oda² / aktif saniye` (`shared/game/score.ts`). Puanı yalnızca sunucu sayar.

---

## 4. Yeniden kullanılabilir varlıklar

| Varlık | Konum | Mobil gizem oyununda kullanımı |
|---|---|---|
| Deterministik dünya üretimi | `shared/world/**` | Serbest keşif modu olarak **aynen** korunur. |
| `IsoCell` veri modeli | `shared/world/iso/types.ts` | **Saf veri** (duvar tipleri, zemin, `items[]`, `people[]`, `art[]`). Elle yazılmış bir IsoCell'i mevcut `RoomView` çizebilir. Bölüm haritalarının temeli budur. |
| `CellSource` soyutlaması | `src/engine/sources.ts:4-13` | Yeni bir `ChapterSource` yazılır; `canEnter` alan kilitlerine bağlanır. Kamera kilitli alana kendiliğinden giremez. |
| Sis ve açılma animasyonu | `RoomView.reveal()` | Arşiv kapısı açıldığında kullanılır. |
| Piksel hassas isabet testi | `IsoEngine.hitSprite/pickAt` | Nesneye dokunarak inceleme. Mobil için dokunma toleransı eklenmeli (bkz. 07). |
| Prop kütüphanesi | `src/iso/*Props.ts` | `bookshelf`, `readingTable`, `libraryLadder`, `armchair`, `globe`, `cabinet`, `workbench`, `pegboard`, `chalkboard`, `painting`, `window`, `clock` hazır. `telescope`, `keypad`, `lectern`, `starChart` yok, yeni çizilmesi gerekiyor. |
| Sunucu otoriteli oyun deseni | `shared/game/session.ts` + `worker/index.ts:279-359` | Puzzle doğrulaması için **kanıtlanmış** desen: istemci yalnızca niyetini bildirir, sırrı sunucu tutar. |
| İmzalı oturum ve misafir hesabı | `worker/session.ts`, `/auth/guest` | Mobilde bearer token ile genişletilir. |
| Tipli i18n | `src/i18n/strings.ts` | Bölüm metinleri aynı mekanizmayla eklenir. |
| Worker hücre LRU'su | `worker/index.ts:57-76` | Sınırlı (4096 hücre). Örnek alınabilecek bir desen. |

---

## 5. Teknik borç

| # | Borç | Kanıt | Etki |
|---|---|---|---|
| TD-1 | Test ve lint yok; CI yok | `package.json` | Determinizm ve puzzle doğruluğu hiçbir testle korunmuyor. |
| TD-2 | Dev boyutlu modüller | `IsoEngine.ts` 1151 satır (motor + RoomView + giriş + isabet testi), `WorldPage.tsx` 717 satır | Mobil arayüzü bu dosyalara eklemek bakımı zorlaştırır. |
| TD-3 | Rotalar iki backend'de iki kez yazılmış | `server/index.ts` (25 rota) ve `worker/index.ts` (30 rota). Domain kodu ortak (`shared/game`), HTTP katmanı kopya. | Yeni puzzle API'si iki kez yazılırsa kopya iki katına çıkar. |
| TD-4 | Şema hem migration'da hem çalışma anında oluşturuluyor | `worker/db.ts:51-69`, `:121-129` (`CREATE TABLE IF NOT EXISTS`) | Migration'a güvenilemiyor. Yeni tablolarda bu desen sürdürülmemeli. |
| TD-5 | Ölü kod (yan görünümden kalma) | `src/assets/procedural/kits.ts` ve `people.ts` hiçbir yerden import edilmiyor. `shared/world/build.ts` içindeki `Packer`, `subtract`, `decorateWall` hiçbir yerde kullanılmıyor. | Bundle'a girmiyor (tree-shaking), ama okuyanı yanıltıyor. |
| TD-6 | Prop dağıtıcısı uzun bir switch | `src/iso/props.ts:456-505` | Mevcut desen bu. Puzzle motoru bu deseni **kopyalamamalı**. |
| TD-7 | Tek parça 1,6 MB bundle | build çıktısı | Mobilde soğuk açılışı yavaşlatır. Landmark çizim kodu (`lm3`, `lm4`) bölüm modunda gereksiz. |
| TD-8 | Kullanılmayan `age` sütunu | `migrations/0001_init.sql`, `worker/db.ts:29-33`. Yaş sorusu `28fe7a9` ile kaldırıldı. | Kişisel veri envanterinde gereksiz alan. |
| TD-9 | Express deposu her istekte senkron JSON okuyor | `server/users.ts:20`, `:29`, `:41` | Yalnızca yerel geliştirmeyi ilgilendiriyor. Yayın D1'de. |

---

## 6. Geçmiş denetim bulgularının yeniden doğrulanması

| # | Geçmiş bulgu | Durum | Kanıt ve açıklama |
|---|---|---|---|
| 1 | Git geçmişinde gerçek gibi görünen `.env` | **DOĞRULANDI** | `.env`, `09d5a23` (2026-11-23) commit'inde eklenmiş ve `f32c14c` (2026-11-24) ile kaldırılmış. Bu aradaki 16 commit boyunca geçmişte duruyor. Dolu olan değişkenler (değerler yazdırılmadı): `PORT`, `APP_URL` (21 karakter, `http://localhost:5173` ile aynı uzunlukta), `SESSION_SECRET` (64 karakter), `GOOGLE_CLIENT_ID` (73 karakter), **`GOOGLE_CLIENT_SECRET` (35 karakter, Google'ın `GOCSPX-…` biçimiyle uyumlu)**, `DEV_LOGIN`. Bugünkü `.gitignore` `.env` ve `.env.*` dosyalarını doğru şekilde dışarıda tutuyor. |
| 2 | Duraklat/sürdür ile süre suistimali | **DOĞRULANDI** | `pick()` her dokunuşta saati yeniden başlatıyor (`session.ts:124`), `pause()` ise her an çağrılabiliyor (`worker/index.ts:317-323`). Bir betik "pick → pause → pick → pause" döngüsüyle saatin yalnızca istek gidiş-dönüş süresi kadar işlemesini sağlayabilir. Puan formülü `oda²/saniye` olduğu için puan şişer. |
| 3 | D1 oku-değiştir-yaz eşzamanlılığı | **DOĞRULANDI** | `withGame` → `pick` → `putGame` sırasında sürüm kontrolü yok (`worker/index.ts:283-314`, `db.ts:97-103`). Eşzamanlı `pick` istekleri aynı `lastPickAt` değerini okuduğu için **150 ms sınırı paralel isteklerle aşılabiliyor** (`session.ts:122`). Ayrıca son yazan kazanıyor, yani bir bulgu kaybolabilir. `saveScore` önce sıra sayıyor, sonra yazıyor (`db.ts:83-87`): sıra numarası yarış altında yanlış çıkabilir (kozmetik). |
| 4 | Sınırsız cache'ler | **DOĞRULANDI (istemci)** | `props.ts:455`, `people.ts:315`, `landmarkProps.ts:1483` ve `landmarkProps2.ts:1426` sınırsız `Map`. Doku cache'i `WeakMap<canvas,Texture>` (`IsoEngine.ts:25`): canvas'lar yukarıdaki Map'lerde ölümsüz tutulduğu için GPU dokuları hiç serbest kalmıyor. `ApiWorldSource`, `MapWorldSource`, `PreviewSource` ve `GameSource` içindeki `cells` Map'leri hiç boşaltılmıyor (`sources.ts:17,47,194`, `game.ts:27`). **Worker tarafı sınırlı**: 4096 hücrelik LRU (`worker/index.ts:57-76`). |
| 5 | API hız sınırı yok | **DOĞRULANDI** | `worker/`, `server/` ve `wrangler.toml` içinde rate limit yok. `/api/game/cells` ve `/api/map/cells` keşif kontrolü olmadan istek başına 256 hücreye kadar üretiyor. Ölçümde bu ≈ 8–11 ms CPU tuttu, yani Workers ücretsiz planının 10 ms sınırına dayanıyor. Bu hem maliyet hem kötüye kullanım vektörü. |
| 6 | Zayıf koordinat doğrulaması | **KISMEN DOĞRULANDI (düşük risk)** | Doğrulama yalnızca `Math.trunc(Number(q.x))` + `isFinite` ile yapılıyor. `1e300` gibi değerler kabul ediliyor, `hash()` içindeki `|0` bunları int32'ye katlıyor ve D1'e REAL olarak yazılabiliyor. Keşif kuralı `canEnterIn` ile korunduğu için güvenlik açığı değil, ama veri temizliği sorunu. |
| 7 | OAuth ID token sağlamlaştırma | **DOĞRULANDI (web için kabul edilebilir, mobil için yetersiz)** | Web akışında imza doğrulaması atlanıyor (`:131`). Google'ın belgelerine göre token doğrudan token uç noktasından alındığında bu kabul edilebilir. Ama PKCE ve nonce yok. **Mobilde token istemciden geleceği için imza doğrulaması (JWKS) zorunlu.** |
| 8 | Gizlilik ve hesap silme akışı eksik | **DOĞRULANDI** | Kayıtlı (Google) kullanıcı için silme uç noktası yok. `logout` yalnızca haritayı sıfırlıyor, `users` satırı (ad, e-posta) ve `runs` kalıyor (`worker/index.ts:157-165`). Çıkış yapmayan misafirlerin satırları sonsuza kadar birikiyor. App Store 5.1.1(v) ve Google Play bu durumda uygulama içi silme istiyor (bkz. 07). |
| 9 | Güvenlik başlıkları yok | **DOĞRULANDI** | CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy` ya da `frame-ancestors` yok. `public/_headers` (→ `dist/_headers`) mevcut, ama yalnızca `/assets/*` için `Cache-Control` tanımlıyor (`bb1b6c5`). Worker yanıtları da güvenlik başlığı eklemiyor. |
| 10 | Dağıtım ve migration belgelerinde tutarsızlık | **DOĞRULANDI** | `project.md:195` Git'e bağlı deploy komutunun migration uyguladığını söylüyor, `worker/db.ts:43-48` ise tam tersini. README mimari bölümü var olmayan dosyaları anlatıyor: `shared/world/edges.ts`, `generator.ts` (`README.md:73,75`). Motor için `src/engine/` diyor ama motor `src/iso/IsoEngine.ts`. "Sprite'lar ortak atlas sayfalarında" diyor (`README.md:104`) ama atlas yok, her canvas ayrı bir doku. |

---

## 7. Mobil uyumluluk

| Konu | Mevcut durum | Mobil sonucu |
|---|---|---|
| Renderer | Pixi 8, `preference: 'webgl'`, `resolution ≤ 2` | WKWebView ve Android WebView'de WebGL2 kullanılabilir. Tercih zaten doğru (WebGPU'ya zorlanmıyor). |
| Dokunma | Pointer Events, pinch, atalet, uzun basma | Temel hazır. Eksikler: dokunma toleransı, alt panel (bottom sheet) etkileşimi, haptik. |
| Origin ve çerez | Göreli URL + `SameSite=Lax` çerez | Capacitor uygulaması `capacitor://localhost` (iOS) ya da `https://localhost` (Android) origin'inde çalışır. `endlessia.fun` çerezi bu origin'den yapılan `fetch` isteklerinde güvenilir şekilde gönderilmez. **Bearer token ve mutlak API adresi gerekir.** |
| Yaşam döngüsü | `visibilitychange` ve `pagehide` yalnızca oyun modu saatini duraklatıyor (`WorldPage.tsx:455-460`) | Pixi ticker'ı durdurulmuyor. WebGL context kaybı işlenmiyor (`webglcontextlost` hiçbir yerde yok). |
| Yenileme mantığı | `game.ts:49-50` oyunun sürmesini `navigation.type === 'reload'` ile anlıyor | Uygulama ön plana döndüğünde "yeniden yükleme" olmaz. Mobilde farklı bir devam mantığı gerekir. |
| Dış kaynaklar | Google Fonts CDN (`index.html`), Wikipedia görselleri (`WorldPage.tsx:63,75`) | Çevrimdışı çalışma için yazı tipleri paketlenmeli. Wikipedia çevrimiçi kalır. |
| Bağlam menüsü | Sitenin tamamında kapalı (`main.tsx:10`) | Mobil için sorun değil. |
| Bundle | 577 KB gzip | WebView'de kabul edilebilir, ama bölüm modu için kod bölme yapılmalı. |

---

## 8. Güncel riskler (öncelik sırasıyla)

1. **R-1 — Sızmış Google OAuth client secret** (bulgu 1). Depo herkese açıksa ya da hiç açık olduysa aktif bir risk. Değiştirilmesi gerekir.
2. **R-2 — Mobil kimlik doğrulama mimarisi yok.** Çerez tabanlı oturum WebView'de çalışmaz. Mobilin ilk kritik bağımlılığı bu.
3. **R-3 — Uygulama mağazası uyumu.** Hesap silme yok. iOS'ta Google ile giriş sunuluyorsa eşdeğer bir gizlilik dostu giriş seçeneği gerekecek (Guideline 4.8).
4. **R-4 — Uzun oturumlarda bellek büyümesi** (bulgu 4). Mobilde WebView'in kapatılmasına yol açabilir.
5. **R-5 — Worker CPU sınırı.** Hücre üretimi sınıra dayanıyor ve rate limit yok.
6. **R-6 — Test yok.** Puzzle doğrulaması gibi kritik mantık testsiz eklenirse hata riski yüksek.
7. **R-7 — iOS derlemesi macOS + Xcode 26 gerektirir.** Bu çalışma Windows makinede yapıldı. `project.md` içindeki `/Users/metehanmeral/...` yolu bir macOS ortamı olduğunu düşündürüyor, ama doğrulanmadı.

---

## 9. Doğrulanmamış varsayımlar

| Varsayım | Neden doğrulanamadı | Nasıl doğrulanır |
|---|---|---|
| GitHub deposunun görünürlüğü (public/private) | `gh` CLI yok | `gh repo view coolmet/Endlessia --json visibility` ya da GitHub ayarları |
| Geçmişteki `GOOGLE_CLIENT_SECRET`'ın bugün yayında kullanılan istemciye ait olup olmadığı | Değer okunmadı (kasıtlı olarak) | Google Cloud Console > Credentials'ta secret'ın oluşturulma tarihi ve son kullanımı |
| Pixi 8'in WKWebView'de context kaybından sonra canvas kaynaklı dokuları kendiliğinden geri yüklediği | Cihaz testi yapılmadı | MOB-006 spike'ında elle zorlanmış context kaybı testi |
| Orta segment Android'de 60 FPS | Cihaz testi yapılmadı | MOB-006 / PERF-001 ölçümleri |
| D1 batch içinde `changes()` ile koşullu ekleme | Yerel D1'de denenmedi | API-003'ün entegrasyon testi |
| macOS/Xcode 26 erişimi | Ortam bilgisi yok | Ekip onayı |
| Bölüm 1 için çizilecek yeni prop sayısı ve süresi | Sanat iş yükü henüz ölçülmedi | CH001-002 ilk iki prop sonrası yeniden tahmin |
