# Endlessia

Sonsuz, keşfedilebilir bir pixel-art bina. Proje adı ve slogan `app.config.json` dosyasından okunur.

## Ortamlar

| Ortam | Adres | Çalışan | Ayarlar |
|---|---|---|---|
| `development` | http://localhost:5173 | Express + Vite | `.env.development` |
| `workers` (yerel) | http://localhost:8787 | Cloudflare Worker (`wrangler dev`) + yerel D1 | `.dev.vars` |
| `workers` (yayın) | **https://endlessia.fun**, alternatif: https://endlessia.metehanmeral.workers.dev | Cloudflare Worker + D1 | `wrangler.toml` + Cloudflare secret'ları |
| `production` | yedek (endlessia.fun artık Worker'da) | Express | `.env.production` |

Gerçek ayar dosyaları git'e girmez; repoda yalnızca `.example` şablonları durur. Yayına alma, Google girişi ve Cloudflare ayarlarının adım adım listesi: **[project.md](project.md)**.

## Yerelde çalıştırma

### Tek komutla başlat / durdur

| | macOS / Linux | Windows |
|---|---|---|
| Express + Vite (http://localhost:5173) | `./start.sh` | `start.bat` |
| Cloudflare Worker + yerel D1 (http://localhost:8787) | `./start.sh worker` | `start.bat worker` |
| Hepsini durdur | `./stop.sh` | `stop.bat` |
| Yalnızca birini durdur | `./stop.sh dev` / `./stop.sh worker` | `stop.bat dev` / `stop.bat worker` |

- Sunucu arka planda çalışır, terminal kapansa da durmaz; çıktısı `.local/<mod>.log` dosyasındadır.
- İlk çalıştırmada `node_modules` yoksa `npm install` yapılır, ayar dosyası (`.env.development` ya da `.dev.vars`) yoksa şablonundan kopyalanır; değerlerini doldurmak gerekir (bkz. [project.md](project.md)).
- Port zaten doluysa başlatmaz; `stop` elle `npm run dev` ile açılmış sunucuyu da portundan bulup kapatır.

### Express + Vite (günlük geliştirme)

```bash
npm install
cp .env.development.example .env.development   # değerleri doldur (Google için bkz. project.md)
npm run dev                                    # http://localhost:5173
```

- Vite (5173) ve Express API (3001) birlikte çalışır; Vite `/api` ve `/auth` isteklerini API'ye yönlendirir.
- `DEV_LOGIN=true` iken ana sayfada Google olmadan çalışan **yerel test girişi** görünür. Yalnızca `development` ortamında ve bu bilgisayardan gelen isteklerde çalışır.
- Express ortamı `APP_ENV=<ad>` ya da `--env=<ad>` ile seçilir (`server/env.ts`), verilmezse `development`. Makinede tanımlı ortam değişkenleri dosyadakilerin önüne geçer.
- `npm run build` ve ardından `npm start`: Express derlenmiş siteyi de sunar.

### Cloudflare Worker (yayındaki sürümün aynısı)

```bash
cp .dev.vars.example .dev.vars   # APP_URL=http://localhost:8787 kalsın, SESSION_SECRET'a bir değer yaz
npm run dev:worker               # derler, yerel D1'e şemayı uygular, http://localhost:8787
```

## Yayına alma (endlessia.fun)

Site Cloudflare'de `endlessia` adlı Worker olarak yayındadır. Worker Git'e bağlı olduğu için `main`'e gelen her push otomatik deploy edilir; elle deploy için `npm run deploy:workers`. İlk kurulum (Google istemcisi, secret'lar, D1, alan adı, build ayarları) [project.md](project.md)'de sırasıyla anlatılır.

### Worker nasıl çalışır

- Express'teki API'nin aynısını sunar (`/api/*`, `/auth/*`, kodu `worker/`); geri kalan her şey `dist/` klasöründeki Vite derlemesidir ve Workers Static Assets'ten gelir.
- Kullanıcılar ve keşfedilen hücreler D1'dedir (şema `migrations/`).
- Dünya hücreleri her istekte `shared/world` ile deterministik olarak üretilir, Worker belleğinde küçük bir önbellekte tutulur; diske yazılmaz.
- Oturum, `SESSION_SECRET` ile HMAC imzalı bir çerezdir. Yerel test girişi (`DEV_LOGIN`) Worker'da yoktur.
- Google girişi başladığı adrese döner; izin verilen adresler `APP_URL` (endlessia.fun) ve `ALT_URLS` (workers.dev). Başka bir adresten gelen istek `APP_URL`'e döner.
- Ücretsiz planda istek başına CPU sınırı 10 ms'dir. Bir `/api/world/cells` isteği en fazla 16x16 hücre üretebilir (yerelde ~11 ms); normalde yalnızca keşfedilen hücreler ve komşuları üretildiği için çok daha azdır. Sınıra takılırsa çözüm, hücreleri KV'de parça (chunk) olarak önbelleğe almaktır. `wrangler dev` bu sınırı uygulamaz.

Google'dan yalnızca ad ve e-posta alınır; yaş sorulmaz.

## Mimari

```
app.config.json        proje adı + slogan
shared/world/          dünya kuralları (sunucu ve istemci ortak)
  constants.ts         hücre geometrisi sözleşmesi (250x150, kat çizgileri)
  rng.ts               koordinat + seed ile deterministik rastgelelik
  edges.ts             kenar sözleşmesi: ortak kenar, kenarın kendi koordinatından türetilir
  concepts.ts          64 ana konsept + 8x8 dışı için komşu tekrarını önleyen seçim
  generator.ts         hücre üretimi: 1-3 oda, mobilya, karakter, sürpriz, hikâye
worker/                Cloudflare Worker (Hono): aynı API, D1 + imzalı çerez oturumu
migrations/            D1 şeması
project.md             yayına alma ve hesap ayarları (Google, Cloudflare)
wrangler.toml          Cloudflare Worker ayarları: isim, D1, statik dosyalar, APP_URL
server/
  worldStore.ts        ortak dünya cache'i (bellek + data/world/v<sürüm>/ diski)
  users.ts             kullanıcılar + kullanıcı başına keşif haritası
  auth.ts              Google OAuth (code flow)
src/
  assets/              modüler asset sistemi (bkz. public/assets/README.md)
  engine/              PixiJS motoru: kamera, giriş, hücre görünümleri, sis
  i18n/                10 dil: tr en de ru es fr it pt ja zh (tarayıcı diline göre)
  pages/               giriş sayfası, dünya
```

### Temel kurallar

- **Deterministik dünya**: Aynı koordinat herkese her zaman aynı sahneyi verir. Express'te hücreler 8x8'lik parçalar halinde bir kez üretilir, diske yazılır ve herkese oradan sunulur; Worker'da her istekte yeniden üretilir, sonuç aynıdır. Üretim kuralları değişince `shared/world/constants.ts` içindeki `WORLD_VERSION` artırılır, yeni bir cache klasörü açılır.
- **Kenar sözleşmesi**: Duvar, kapı, kolon ve merdiven boşlukları ortak kenarın koordinatından hesaplanır, bu yüzden komşu hücreler her zaman birbirine uyar. Zemin, tuğla ve beton desenleri dünya koordinatıyla çizilir.
- **Tarihi yerler ve dağılım**: 8x8'in dışında 1000 evrenin (64 ızgara evreni, 5 ek evren, 931 gerçek mekân, `shared/world/landmarks.ts` + `landmarks2.ts` + `rows4/`) her biri eşit olasılıkla çıkar; bu yüzden dış hücrelerin yaklaşık %93'ü tarihi bir yerdir. Sağ tık, 2 saniye basılı tutma ya da klavyede Enter (ekranın ortasındaki oda), Wikipedia'dan bir fotoğraf, yerin ülkesi (mini bayrak + tarayıcı dilinde ülke adı, `shared/world/countries.ts`) ve Google Haritalar linki içeren kartı açar.
- **Dil**: 10 dil var (tr, en, de, ru, es, fr, it, pt, ja, zh; `src/i18n`). Önce cihazın dil listesine bakılır; hiçbiri desteklenmiyorsa ziyaretçinin ülkesi (`GET /api/geo`, Worker'da Cloudflare'in bildirdiği ülke) ana dili desteklenen bir ülkeyse o dil seçilir; o da olmazsa İngilizce. `?lang=xx` testte dili zorlar.
- **Giriş isteğe bağlı**: Açılış sayfasında *Google ile giriş yap* ya da *Giriş yapmadan başla* seçilir. Misafir için `POST /auth/guest` rastgele bir `guest_…` kullanıcısı açar; kimliği yalnızca oturum çerezinde durur ve doğrudan dünyaya girer. Misafir çıkış yaparsa kullanıcısı ve haritası tamamen silinir; menüden Google ile giriş yaparsa misafir hesabı silinir ve Google hesabına geçilir (misafir haritası taşınmaz).
- **Kullanıcı menüsü**: Sağ üstteki isme tıklayınca Çıkış, İlk yere git ve Haritayı sıfırla (onay penceresiyle; `POST /api/world/reset`) çıkar.
- **Mod seçimi (Sonsuz mod / Dünya modu / Oyun modu)**: İsmin solundaki menü üç mod arasında geçiş yapar; mod değiştirmek haritayı sıfırlamaz (sıfırlama kullanıcı menüsündedir). *Sonsuz mod* (`/world`) yukarıdaki kurallarla çalışan bildik dünyadır. *Dünya modu* (`/map`) aynı odaları kullanır ama her gerçek yer dünyadaki konumunda durur: ekranın sağı doğu, yukarısı kuzeydir (`shared/world/worldmap.ts`, koordinatlar `shared/world/geo.ts`). Projeksiyon 40. paralele göre eşdikdörtgendir; doğuya bir birim 50 km'dir. Aynı odaya düşen yerler (İstanbul, Paris gibi şehirler) en yakın boş odaya kayar. Aradaki odalara hayali evrenler (ofis, dükkân, kafe...) rastgele serpilir. Dünya yuvarlak olduğu için doğu-batı yönünde sarmaldır: 180° boylamı geçince aynı dünya kesintisiz devam eder (`PERIOD` = 614 doğu birimi); kuzey-güneyde hayali evrenlerle sonsuza uzanır. Bu modda sis ve sıralı keşif yoktur, her oda açıktır; hücreler `GET /api/map/cells` ile gelir. Açılış odası kullanıcıya en yakın gerçek yerdir: önce tarayıcının konumu (izin verilirse), yoksa Cloudflare'ın IP'den tahmini (`GET /api/map/locate`, saklanmaz), o da yoksa Ayasofya. Mini haritada gezilen odalar yeşil, gerçek yerler küçük altın noktadır; sayaç bu modda "gezilen oda" sayısıdır. Kullanıcı menüsündeki "İlk yere git" bu modda "Bana en yakın yere git" olur; "Haritayı sıfırla" bu modda gezilen odaları unutup en yakın yere döner.
- **Oyun modu** (`/game`; kurallar `shared/game/hidden.ts`, oyun `shared/game/session.ts`, istemci `src/engine/game.ts` + `src/pages/GameHud.tsx`): Oyun sunucuda oynanır. Ortadaki *Başlat* (`POST /api/game/start`) sunucuda yeni bir oyun açar: gizli tohum, sonsuz mod dünyasında tohumdan seçilen rastgele bir başlangıç odası (merkeze en fazla 5000 oda uzaklıkta; her oyun başka bir yerden başlar, yalnızca o oda açık) ve sunucunun tuttuğu saat. Her evrende yalnızca hâlâ kapalı olan her kenar için bir gizli nesne vardır (başlangıç odasında 4, komşudan girilen odada en fazla 3); hangilerinin gizli olduğunu yalnızca sunucu bilir (tohum tarayıcıya gitmez). Tarayıcı her tıklamada imlecin altındakileri (önden arkaya en fazla 4 kimlik) ve zemin noktasını gönderir (`POST /api/game/pick`); sunucu doğrular ve kapalı komşuyu açar. Açık bir kenarın nesnesi artık gizli sayılmaz (tıklanınca sıradan ıska); 4 kenarı açık evrende bulunacak bir şey kalmaz. Adaylar her ziyarette aynı çizilen şeylerdir: eşyalar (çok küçükler hariç), odaya ait insanlar, duvardaki resim ve yazılar, anıtlarda siluetin 3 gizli noktası; çok boş odalarda zeminde bir nokta. 25 saniye bulunamazsa sunucu bir ipucu verir (`POST /api/game/hint`) ve o nesne parlar. Süre sunucudadır: sayfa gizlenince ya da kapanınca `POST /api/game/pause` (beacon) durdurur, geri gelince `resume`, *Bitir* (`POST /api/game/finish`) bitirir; 150 ms'den sık tıklamalar yok sayılır. **Puan** = açılan oda × 10000 / oda başına ortalama saniye (ortalama 1 saniyenin altına inmez, `shared/game/score.ts`). Bitince harita ekranda kalır; puan ilk 10'a girerse takma ad sorulur (Google ile girenlerde adı hazır gelir) ve `POST /api/game/score` yalnızca adı alır: oda, süre ve puan sunucunun kendi sayımıdır, her oyun bir kez kaydedilir. Liste oyun bazlıdır: aynı oyuncu birden çok sırada yer alabilir, ilk 10'a giren yeni puan araya girer ve 11.'ye düşen silinir (Worker'da `runs` tablosu, yerelde `data/runs.json`). Üstteki *Puan* düğmesi en iyi 10'u ve en altta oyuncunun şu anki puanını menü gibi açar (×, Esc ya da dışarı tıklama kapatır); *Yeni oyun* haritayı sıfırlayıp Başlat'a döner. Worker'da `games` ve `runs` tabloları ilk kullanımda oluşur ve eski `scores` tablosundaki en iyi puanlar bir kez `runs`'a taşınır (`migrations/0002_scores.sql`, `0003_runs.sql`). Sayfa yenilenince süren oyun devam eder; yeni sekme Başlat ile açılır. Kalan zayıflık: imleç altındaki kimlikleri tarayıcı bildirdiği için, adayları otomatik deneyen bir betik insandan hızlı oynayabilir (tek tıklamada 4 kimlik ve 150 ms sınırı bunu yavaşlatır, engellemez).
- **Kaldığın yer**: Sayfa yenilenince aynı odada kalınır (son oda `sessionStorage`'da, yalnızca yenilemede okunur). Yeni ya da yeniden açılan sekme başlangıç odasından açılır, keşfedilen odalar durur. Çıkış yapınca (`POST /auth/logout`) keşfedilen harita da sıfırlanır; tekrar girişte yalnızca başlangıç odası açıktır. **Başlangıç odası** her yeni haritada rastgeledir (`randomStart`, merkeze en fazla 5000 oda uzaklıkta): Worker'da `starts` tablosunda (ilk kullanımda oluşur), yerelde `data/explored/<id>.json` içinde `start` olarak tutulur. Haritayı sıfırlamak ya da çıkış yapmak yeni bir rastgele başlangıç verir; bu değişiklikten önce keşfedilmiş haritalar (0,0)'da kalır.
- **Her ziyarette değişenler**: Oda ve anıt herkes için aynıdır; ama bir odaya her dönüşte istemci yeni bir katman üretir (`src/iso/visit.ts`, `src/iso/crowd.ts`): tarihi yerlerde kalabalık, diğer odalarda gelip geçenler, ekrandaki mesaj ve açık havada hava durumu (açık, bulutlu, yağmur, kar, sis, gün batımı). Bu, deterministik dünya kuralının bilinçli tek istisnasıdır.
- **Sıralı keşif**: Kullanıcı yalnızca keşfettiği bir hücreye komşu olan hücreye geçebilir. Sunucu bunu doğrular (`POST /api/world/explore`) ve sadece keşfedilmiş hücreleri ve bunların komşularını gönderir. Keşfedilmemiş komşular sisli görünür.
- **Kamera ve dünya ayrı**: Sadece görünen hücreler ve çevresindeki bir halka bellekte tutulur. Sprite'lar ortak atlas sayfalarında toplanır.
