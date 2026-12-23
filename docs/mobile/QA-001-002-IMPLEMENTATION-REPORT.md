# QA-001 + QA-002 — Test Altyapısı ve Deterministik Dünya Testleri: Uygulama Raporu

| | |
|---|---|
| Tarih | 2026-11-24 |
| Dal / HEAD | `v26.11.24` @ `fd00b0b`. Ön kontrolde çalışma ağacı MOB-001.10 sonundaki durumla aynıydı. |
| Commit / push / PR | Yok (proje yerel) |
| Kaynak kod değişikliği | **Yok.** `src/`, `shared/`, `worker/`, `server/`, native projeler ve yapılandırma dosyaları dokunulmadı (zaman damgasıyla doğrulandı). `WORLD_VERSION` değişmedi. |

---

## 1. Test çatısı ve yapılandırma

| Öğe | Değer |
|---|---|
| Çatı | **Vitest 5.1.1** (+ `@vitest/coverage-v8` 5.1.1). Mevcut Vite 6.4.6 ile uyumlu (`peerDependencies.vite: ^6.4.0 …`), Node 24 destekli. Kök Vite sürümü değişmedi. |
| Neden Vitest | Projenin Vite/TypeScript ayarlarını doğrudan kullanıyor; ayrı bir Babel/ts-jest katmanı gerekmiyor. Hafif: 24 paket eklendi. |
| Yapılandırma | `vitest.config.ts` (**ayrı dosya**; `vite.config.ts` ve `vite.mobile.config.ts` değişmedi). `environment: 'node'`, `include: tests/**/*.test.ts`, coverage yalnızca `shared/**`. |
| Ortam | Yalnızca Node. Tarayıcı, ağ, D1 ya da dış servis gerekmiyor. |
| Typecheck | `tsconfig.json` `include` listesine `tests` ve `vitest.config.ts` eklendi. Testler `shared/` altına **konmadı**: `worker/tsconfig.json` `shared/` klasörünü yalnızca Workers tipleriyle derliyor ve `node:crypto` import'u orada hata verirdi. |

**Script'ler** (`package.json`):

| Script | Komut | Amaç |
|---|---|---|
| `npm test` | `vitest run` | Testleri bir kez çalıştırır |
| `npm run test:coverage` | `vitest run --coverage` | V8 coverage; özet konsolda, HTML rapor `coverage/` klasöründe (git'e girmiyor) |
| `npm run test:golden:update` | `tsx tests/fixtures/update-world-golden.ts` | Golden fixture'ı yeniden üretir. **Yalnızca** bilinçli bir kural değişikliği ve `WORLD_VERSION` artışından sonra. |
| `npm run check` | `typecheck && test && build && build:mobile` | Yerel bütünleşik doğrulama (proje yerel olduğu için CI yerine) |

## 2. Dizin yapısı ve adlandırma

```
tests/
├── helpers/world.ts               sha(), contentHash(), fingerprint(), chunkCells(), sampleCoords()
├── fixtures/
│   ├── golden-coords.ts           golden odaların listesi ve gerekçeleri
│   ├── update-world-golden.ts     fixture üretici (npm run test:golden:update)
│   └── world-golden.json          18 oda, WORLD_VERSION 24 (8,4 KB)
├── world/
│   ├── determinism.test.ts        QA-002 A–E + dünya modu
│   ├── golden.test.ts             QA-002 F
│   └── rng.test.ts                hash(), Rng, randomStart()
└── game/
    ├── hidden.test.ts             candidates(), hiddenIn(), floorSpot()
    ├── session.test.ts            newGame/view/pick/hint/clock
    └── score.test.ts              gameScore(), cleanName()
```
Kural: `tests/<alan>/<modül>.test.ts`. Testler kaynak modülleri göreli yolla import eder. Test kodunda `Math.random` kullanılmaz; örnek koordinatlar sabit tohumlu bir üreticiden gelir.

## 3. Uygulanan testler (62 test + 1 todo)

### 3.1 QA-002: dünya üretimi

Gerçek sözleşme: Dünyanın tek ve sabit bir tohumu var (`WORLD_SEED = 0x0e11d1a`). Bir oda `(x, y, mode)` girdisinin saf fonksiyonu. Dışarıdan verilen bir "dünya tohumu" parametresi **yok**. Bu yüzden "farklı tohumlar" maddesi iki şekilde sınandı: farklı koordinatlar (her oda kendi tohumunu türetir) ve paylaşılan PRNG'ye verilen farklı tohumlar.

| Grup | Testler |
|---|---|
| **A. Aynı girdi → aynı oda** | Sonsuz ve dünya modunda 60 örnek odanın iki kez üretilmesi birebir aynı. Aynı süreçte 3 tekrar sonrası kayma yok (gizli rastgele durum yok). Hücre kendi `x, y` değerini ve 32 bitlik bir tohumu taşıyor. |
| **B. Farklı odalar farklı** | 400 örnekte oda tohumlarının hepsi benzersiz. İçerik (`x, y, seed` hariç) en az %99 benzersiz (ölçülen %100). Seed grid dışında doğu komşusuyla konsept tekrarı ≤ %1 (ölçülen 0/3600). Bu tekrar önleme sınırlı (5 deneme), garanti değil. |
| **C. Koordinat kararlılığı ve sıra** | İleri, geri ve araya başka iş karışmış sıralarda 80 oda aynı. **Taze modül örnekleri** (`vi.resetModules`): önce dünya modu ya da önce sonsuz mod kullanılsa da sonuç aynı; `worldmap.ts`'teki tembel `layout` önbelleği sırayı etkilemiyor. Negatif koordinatlar destekleniyor ve kararlı. |
| **D. Chunk'lar** | Bir chunk tam CHUNK×CHUNK (64) benzersiz oda; her oda tek başına üretilmiş haliyle aynı (`server/worldStore.ts`'teki sırayla). Origin çevresindeki 2×2 chunk (negatifler dahil) boşluksuz ve örtüşmesiz. Komşu chunk'lar hangi sırayla üretilirse üretilsin aynı. Tekrarlanan istekler aynı. Chunk kenarının iki yanındaki odaların duvarları geçerli (her oda kendi NE/NW duvarının sahibi; kapı aralığı `[20, ROOM−20−DOOR_W]`). Komşuluk simetrik. |
| **E. Sürüm ve seed grid** | `WORLD_VERSION = 24`, `WORLD_SEED = 0x0e11d1a`. 8×8 seed grid'de her oda kendi konseptine sahip: `id = y·8 + x + 1`. |
| **F. Golden fixture** | 18 oda: seed grid satırları, chunk kenarları (−1, −8/−9, 15/16), karışık işaretler, rastgele başlangıç bölgesi, `START_SPREAD` sınırı, 1.000.000; dünya modunda 3 oda + bir gerçek yer (`gizaPyramid`, `mapCellOf` ile bulundu). Her kayıt okunabilir alanlar (konsept, oda türü, duvarlar, zemin, sayılar, hikâye) **ve** odanın tamamının hash'ini içeriyor. Fixture sürümü `WORLD_VERSION` ile eşleşmezse ayrı ve açıklayıcı bir test düşüyor. |
| **Dünya modu** | `PERIOD` çift sayı. Bir tur sonra tohum, konsept, oda türü, duvar renkleri ve zemin aynı. Duvar ve eşya eşitliği `it.todo` olarak işaretli (QA-F1). |
| **RNG** | `hash()` saf, 32 bit, negatifleri destekliyor, sıraya ve her argümana bağlı. `Rng`: aynı tohum aynı dizi; 1000 tohum 1000 farklı dizi; tohum 0 → sabit yedek tohum (belgelenmiş davranış); aralıklar doğru. `randomStart()` verilen kaynak için deterministik ve `START_SPREAD` içinde. |

### 3.2 Oyun mantığı (`shared/game`, sahte nesne gerekmeden)

| Modül | Testler |
|---|---|
| `hidden.ts` | Adaylar benzersiz, iyi biçimli, düz zemin dekoru hariç, anıt başına 3 nokta. `hiddenIn` deterministik, 4 farklı kimlik döndürüyor, kimlikler havuzdan ya da `f*`. Farklı oyun tohumları farklı seçimler veriyor (> 100/200; ölçülen 194). Boş odada `f0…f3`, `floorSpot` `[24, 96)` aralığında. |
| `session.ts` | Başlangıç tohumdan türetiliyor ve yalnızca başlangıç odası açık. `view` tohumu ya da gizli nesneleri **içermiyor**. Gizli nesne komşu odayı açıyor. Aynı nesneye ikinci dokunuş bir şey bulmuyor. Bozuk ya da yabancı kimlikler (`../x`, 5 haneli, sayı, `null`, nesne, dizi olmayan değer) yok sayılıyor; tıklama başına en fazla 4 kimlik okunuyor. Durumlar: `slow` (150 ms), `closed`, `over`. Aynı tıklamalar aynı oyunu veriyor. İpucu 25 sn'den önce yok, sonra canlı bir nesne; kapalı odada yok. Saat: pause, resume ve finish süreleri doğru. |
| `score.ts` | `gameScore` formülü; oda başına en az 1 sn; oda yoksa 0; `NaN` girdiler. `cleanName` kontrol ve görünmez karakterleri siliyor, boşlukları sadeleştiriyor, en fazla 24 karakter tutuyor (emoji tek karakter sayılıyor). |

## 4. Doğrulanan determinizm garantileri

1. Aynı `(x, y, mode)` aynı süreçte ve farklı modül örneklerinde birebir aynı odayı verir.
2. Üretim sırası (oda, chunk, mod) sonucu etkilemez.
3. Chunk'lar tek tek üretilen odalarla aynıdır, boşluksuz ve örtüşmesiz döşenir, negatif koordinatlarda da.
4. `WORLD_VERSION 24` için 18 temsilî odanın tamamı golden fixture'a bağlıdır.
5. Oyun mantığı aynı tohum ve aynı tıklamalarla aynı sonucu verir.

Kararlılık: Paket 3 kez çalıştırıldı (ikisi düz, biri coverage ile); her seferinde 62/62 geçti.

## 5. Bulunan hatalar ve bulgular

**Determinizm hatası bulunmadı. Üretim kodu değiştirilmedi.**

| ID | Bulgu | Kanıt | Kök neden | Durum |
|---|---|---|---|---|
| **QA-F1** | Dünya modunda "her oda bir tur sonra birebir tekrar eder" sözleşmesi (`worldmap.ts:25-27`, `generate.ts:173` yorumları) **duvarlar ve eşya yerleşimi için tutmuyor** | 100 örnek odada bir tur sonra tohum, konsept, oda türü ve zemin 100/100 aynı; duvarlar **0/100**, eşyalar 26/100, tam içerik 0/100 aynı | `generateIsoCell` duvarları ham koordinatla hesaplıyor (`neWall(x, y)`, `nwWall(x, y)`), sarmalanmış `sx` ile değil. Eşyalar kapı önünü boş bıraktığı için onlar da değişiyor. | **Düzeltilmedi.** Determinizm hatası değil (aynı girdi aynı çıktı). Düzeltmek dünya modu çıktısını değiştirir ve `WORLD_VERSION` artışı gerektirir (sunucu önbelleği sürüm başına). Kullanıcı etkisi düşük: aynı oda ~600 oda doğuda farklı kapılarla görünür. **Ertelendi (PO, 2026-11-29):** `WORLD_VERSION` 24'te kalır, sessizce düzeltilmez. Testte `it.todo`. |
| QA-I1 | Seed grid dışında komşu konsept tekrarı önleme sınırlı (5 deneme) | Ölçüm 0/3600 | Tasarım gereği | Bilgi. Test ≤ %1 eşik kullanıyor. |
| QA-I2 | `Rng(0)` sabit bir yedek tohum kullanıyor (`0x9e3779b9`) | Test | Tasarım gereği (sıfır tohum mulberry32'yi bozar) | Bilgi |

## 6. Çalıştırılan komutlar ve sonuçları

| Komut | Sonuç | Ayrıntı |
|---|---|---|
| `npm run test:golden:update` | PASS | `world-golden.json: 18 cells, WORLD_VERSION 24` |
| `npm test` (1. çalıştırma) | **PASS** | 6 dosya, 62 geçti, 1 todo, 0,9 sn |
| Golden negatif kontrolü (bir hash ve sürüm geçici olarak bozuldu) | **PASS** (beklenen hatalar) | Sürüm testi ve `endless (0,0)` testi düştü; fixture yedekten birebir geri yüklendi (SHA aynı) |
| `npx vitest run` (2. çalıştırma) | **PASS** | 62/62, 1 todo |
| `npm run test:coverage` (3. çalıştırma) | **PASS** | `shared/**`: satır %96,2 · ifade %95,1 · fonksiyon %93,8 · dal %86,7 (büyük veri tabloları — landmark ve geo — oranı yükseltiyor) |
| `npm run check` | **PASS** | typecheck → 62 test → `vite build` → `vite build --config vite.mobile.config.ts`, exit 0 |
| `npm run typecheck` | **PASS** | `check` içinde (istemci + worker + tests) |
| `npm run build` | **PASS** | Web dosya kümesi MOB-001 tabanıyla aynı; `wrangler.toml`, `vite.config.ts`, `index.html`, `src/main.tsx` SHA-256 ile değişmedi |
| `npm run build:mobile` | **PASS** | `dist-mobile`'da yalnızca `index.html` + `assets`; `/auth/guest` 0 |
| Vitest'in bundle'lara sızması | **PASS** | Web ve mobil bundle'da `vitest` geçmiyor |
| Web misafir akışı | **PASS (statik)** | Bu görevde `src/` altında hiçbir dosya değişmedi. Son çalışma zamanı testi MOB-001.10'da yapılmıştı; bu turda tekrar edilmedi. |
| Worker ve üretim yapılandırması | **PASS (statik)** | `worker/`, `server/`, `wrangler.toml` değişmedi |

## 7. Bilinen eksikler

1. **Worker ve D1 entegrasyon testleri yok** (QA-003, `@cloudflare/vitest-pool-workers`). API, auth ve idempotency testleri MOB-002 ile gelecek.
2. **React, PixiJS ve `src/` testleri yok** (bu görevin kapsamı dışı). `src/iso` prop çizimleri canvas gerektiriyor.
3. Express deposu (`server/worldStore.ts`) doğrudan test edilmedi, çünkü import edildiğinde `data/` altına dosya yazıyor. Chunk sırası testte aynı döngüyle (`chunkCells`) yeniden üretildi.
4. Coverage oranı veri tabloları yüzünden şişkin; davranışsal coverage için dosya bazlı HTML raporuna bakılmalı (`coverage/index.html`).
5. QA-F1 açık (PO kararı).
6. Bilinen pause suistimali (01 bulgu 2) testte sabitlenmedi; mevcut davranış korunuyor, SEC-003'te ele alınacak.

## 8. Önerilen sonraki görev

1. **PO kararları:** QA-F1 (düzelt ve `WORLD_VERSION` 25 / olduğu gibi bırak), native doğrulamaya geçiş.
2. **Native doğrulama** (MOB-001.6–.8, DECISION-CLOSURE belgesi §5–6). Kod tarafında engel yok.
3. **QA-003** (Worker test düzeneği) **MOB-002'nin ilk adımı olarak**, çünkü API-005 (CORS) ve AUTH-001 (bearer) entegrasyon testi olmadan yapılmamalı.
