# 03 — Hedef Mimari

> 02-ARCHITECTURE-DECISIONS.md'deki kararların somut hali. "Mevcut" diye işaretlenen her şey bugün depoda var; "yeni" diye işaretlenenler önerilen eklemeler.

## 0. Mobil MVP kapsamı (2026-11-24, PO kararları)

| | Web (mevcut, korunur) | Mobil MVP |
|---|---|---|
| Modlar | Sonsuz, dünya ve oyun modu (`/world`, `/map`, `/game`) | **Yalnızca bölümler** (ADR-011). Sonsuz, dünya ve oyun modu mobilde yok. |
| Hücre kaynağı | `ApiWorldSource`, `MapWorldSource`, `GameSource`, `PreviewSource` | `ChapterSource` (elle yazılmış, sabit hücreler) |
| Prosedürel üretim (`generateIsoCell`) | Kullanılır | Kullanılmaz; puzzle ve içerik kodu ona bağımlı değil |
| Kimlik doğrulama | İmzalı `HttpOnly` çerez | `Authorization: Bearer` (ADR-012) |
| API erişimi | Same-origin | CORS allowlist (`https://localhost`, `capacitor://localhost`). CapacitorHttp yalnızca geçiş dönemi için. |

MOB-001 kabuğundaki "Önizleme" ve "Misafir dünyası" ekranları yalnızca teşhis amaçlı. MOB-002 bunları bölüm kabuğuyla değiştirir.

## 1. Sistem görünümü

```mermaid
flowchart TB
  subgraph Clients
    WEB["Web istemci (mevcut)<br/>index.html → src/main.tsx<br/>/world /map /game"]
    MOB["Mobil istemci (yeni)<br/>mobile.html → src/mobile/<br/>Capacitor 8: Android + iOS"]
  end
  subgraph Shared["Ortak istemci katmanı"]
    CORE["src/core (yeni)<br/>http · platform · auth transport"]
    ISO["src/iso (mevcut)<br/>IsoEngine · RoomView · props"]
    SRC["src/engine (mevcut + ChapterSource)"]
  end
  subgraph Domain["shared/ (DOM'suz)"]
    WORLD["world (mevcut)"]
    GAME["game (mevcut, gizli nesne modu)"]
    PUZ["puzzle (yeni)<br/>engine · registry · hints · graph"]
    CONT["content (yeni)<br/>chapters/chapter-001 (public)"]
  end
  subgraph Backend["Cloudflare"]
    W["Worker (Hono) — mevcut + yeni rotalar"]
    SEC["worker/content/*.secret.ts (yeni)"]
    D1[("D1: users, explored, starts, games, runs<br/>+ sessions, chapter_progress, progress_events")]
    RL["Rate Limiting binding (yeni)"]
    AS["Static Assets: dist/"]
  end
  GOOGLE["Google OIDC / JWKS"]
  APPLE["Sign in with Apple"]

  WEB --> CORE
  MOB --> CORE
  WEB --> ISO
  MOB --> ISO
  ISO --> SRC
  SRC --> WORLD
  MOB --> PUZ
  MOB --> CONT
  CORE -- "HTTPS JSON<br/>web: cookie · mobil: Bearer" --> W
  W --> WORLD & GAME & PUZ & CONT
  W --> SEC
  W --> D1
  W --> RL
  W --> AS
  W --> GOOGLE
  W --> APPLE
```

## 2. Modül sınırları ve bağımlılık yönü

| Modül | Sorumluluk | Bağımlı olabileceği modüller | Bağımlı olamayacağı modüller |
|---|---|---|---|
| `shared/world` | Deterministik dünya | — | Diğer her şey |
| `shared/game` | Sonsuz mod gizli nesne oyunu | `shared/world` | `shared/puzzle`, `src`, `worker` |
| `shared/puzzle` | Bölüm, puzzle ve ilerleme domain'i (saf) | `zod`; `shared/world`'den **yalnızca tipler** (`import type`) | `shared/world`'ün çalışma zamanı kodu (`generateIsoCell`, `conceptAt`, `hash`; ADR-011), `src`, `worker` |
| `shared/content` | Public bölüm içeriği | `shared/puzzle`, `shared/world` (tipler) | `worker` |
| `worker/content` | Sırlar | `shared/puzzle`, `shared/content` | — (yalnızca `worker` ve testler import eder) |
| `worker` | HTTP, auth, D1, rate limit | `shared/*`, `worker/content` | `src` |
| `src/core` | API adresi (`config.ts`, MOB-001'de uygulandı); ileride HTTP istemcisi ve auth transport'u | `@capacitor/*` (dinamik) | `src/pages`, `src/mobile` |
| `src/iso`, `src/engine` | Render ve girdi | `shared/world`, `shared/game`, `pixi.js` | `src/pages`, `src/mobile`, `shared/puzzle` |
| `src/pages` | Web arayüzü | `src/core`, `src/iso`, `src/engine`, `shared/*` | `src/mobile` |
| `src/mobile` | Mobil arayüz | `src/core`, `src/iso`, `src/engine`, `shared/puzzle`, `shared/content` | `src/pages` |

Kuralların zorlanması (PUZ-006):
- `vite.config.ts` içinde, istemci girişlerinden `worker/` ya da `*.secret.ts` import edilmesini engelleyen bir `resolveId` eklentisi.
- `tsconfig` path ayarları değiştirilmez. Kural testle ve eklentiyle korunur.

### 2.1 Motora yapılacak sınırlı genişletmeler

| Değişiklik | Neden | Yer |
|---|---|---|
| `IsoOptions.visitLayer?: boolean` (varsayılan `true`) | Elle yazılmış bölümlerde rastgele kalabalık, hava ve ambient eşya istenmez. | `RoomView` constructor (`IsoEngine.ts:307-372`) |
| `IsoOptions.interact?: (hit) => void` + `IsoItem.p.iid` / `WallArt.p.iid` | `pickables` kimliklerini oyun moduna özgü `i<n>` yerine içerikteki nesne kimliğinden üretmek | `RoomView.pickables`, `pickAt` |
| `IsoEngine.invalidate(x, y)` | Durum değişince (tüp açıldı, yazıt göründü, kapı açıldı) yalnızca o odayı yeniden kurmak | `IsoEngine.views` |
| `IsoEngine.focus(x, y, i, j, zoom?)` | Bir nesneye dokunulunca kameranın ona yumuşakça yaklaşması | kamera |
| `pause()` / `resume()` | Uygulama yaşam döngüsü | `app.ticker` |
| Dokunma toleransı | Parmakla dokunma doğruluğu | `pickAt` |

`ChapterSource implements CellSource` (yeni, `src/engine/chapterSource.ts`):
- `get(x,y)`: Bölüm haritasındaki `IsoCell`'i döndürür. Durumla değişen nesneler (`showIf` / `hideIf` bayrakları) burada süzülür.
- `canEnter(x,y)` / `isExplored(x,y)`: `progress.areas` içindeyse `true`. Kilitli arşiv `false` döner, kamera giremez ve oda sisli görünür.
- `ensure()`: Hiçbir şey yapmaz; harita zaten bellekte.

## 3. Veri akışları

### 3.1 Bölümün açılması
```mermaid
sequenceDiagram
  participant M as Mobil uygulama
  participant L as IndexedDB
  participant W as Worker
  participant D as D1
  M->>L: chapter-001 public içerik + son progress var mı?
  alt önbellekte var
    L-->>M: content(v), progress(v)
    M->>M: hemen çiz (iyimser)
  end
  M->>W: GET /api/chapters/chapter-001 (If-None-Match: contentVersion)
  W->>D: SELECT chapter_progress
  W-->>M: 200 {content?, progress} | 304 {progress}
  M->>L: kaydet
  M->>M: sunucu progress'i yerel durumun yerine geçer, kuyruk yeniden uygulanır
```

### 3.2 Puzzle doğrulama (kod girme)
```mermaid
sequenceDiagram
  participant U as Oyuncu
  participant M as Mobil (Keypad)
  participant W as Worker
  participant E as shared/puzzle engine
  participant S as secret.ts
  participant D as D1
  U->>M: 2-7-1-4 + Onayla
  M->>W: POST /api/chapters/chapter-001/actions<br/>{events:[{eventId, type:'submit', puzzleId:'pz-archive-lock', answer:'2714'}], baseVersion:7}
  W->>W: auth + rate limit (submit sınıfı)
  W->>D: SELECT progress_events WHERE event_id=? (tekrar mı?)
  alt daha önce işlenmiş
    W-->>M: kaydedilen result (aynı yanıt)
  else yeni
    W->>D: SELECT chapter_progress (state, version)
    W->>E: apply(state, action, content, secrets)
    E->>S: secretOf('pz-archive-lock') → {answer:'2714'}
    E-->>W: Outcome{ok, correct, effects:[unlockArea archive, setFlag archive-open]}
    W->>D: BATCH: UPDATE … SET version=version+1 WHERE version=7<br/>INSERT progress_events … WHERE changes()=1
    alt version çakışması
      W->>D: yeniden oku, apply'ı bir kez daha dene
    end
    W-->>M: {results:[…], progress, version:8}
  end
  M->>U: kapı açılma animasyonu + haptik
```

Kurallar:
- İstemci asla `solved`, `unlocked` ya da `completed` alanlarını göndermez. Yalnızca niyet gönderir: `interact`, `use`, `submit`, `hint`, `enterArea`.
- Cevap karşılaştırması sabit zamanlı yapılır, normalize edilmiş dizgeler üzerinde.
- Yanlış cevap durumu değiştirmez; yalnızca `attempts[puzzleId]++` olur ve sınırlı sayıda kaydedilir.

### 3.3 Kalıcılık ve çevrimdışı senkronizasyon
```mermaid
flowchart LR
  A[Eylem] --> B{Sır gerekiyor mu?}
  B -- hayır: incele / al / oku / alan --> C[engine.apply yerelde]
  C --> D[UI anında güncellenir]
  C --> E[(IndexedDB kuyruğu<br/>eventId, baseVersion)]
  B -- evet: submit / reveal / hint --> F{Çevrimiçi mi?}
  F -- hayır --> G["'Bağlantı gerekli' bildirimi<br/>eylem yapılmaz"]
  F -- evet --> H[Önce kuyruğu boşalt, sonra eylemi gönder]
  E -- çevrimiçi olunca / uygulama arka plana geçerken --> I[POST actions, en fazla 20 olay]
  I --> J{Sunucu sonucu}
  J -- kabul --> K[progress ve version güncellenir, kuyruktan düşülür]
  J -- red: precondition / outdated --> L[Sunucu anlık görüntüsü esas alınır, reddedilen olaylar atılır]
```

### 3.4 Kimlik doğrulama (mobil, ADR-012)

**CORS katmanı.** `Authorization` başlığı CORS-safelisted olmadığı için WebView her bearer'lı istekten önce bir preflight gönderir. Preflight `Max-Age` (600 sn) boyunca önbelleğe alınır.
```mermaid
sequenceDiagram
  participant M as WebView (https://localhost | capacitor://localhost)
  participant W as Worker
  M->>W: OPTIONS /api/chapters (Origin, ACRM: GET, ACRH: authorization)
  W-->>M: 204 ACAO: <aynı origin> · ACAM: GET,POST,DELETE · ACAH: Authorization,Content-Type · Max-Age: 600 · Vary: Origin
  M->>W: GET /api/chapters · Authorization: Bearer … · Origin
  W->>W: cors → SESSION_SECRET kontrolü → authenticate (bearer; çerez okunmaz) → requireUser
  W-->>M: 200 + ACAO
```
Allowlist dışındaki bir origin ACAO alamaz ve tarayıcı yanıtı engeller. `Access-Control-Allow-Credentials` gönderilmez, çünkü native istemci çerez kullanmıyor.

**Giriş akışı:**
```mermaid
sequenceDiagram
  participant M as Mobil
  participant N as Native Google SDK
  participant W as Worker
  participant G as Google JWKS
  participant D as D1
  M->>N: signIn()
  N-->>M: idToken (aud = web client id)
  M->>W: POST /auth/mobile/google {idToken, guestToken?}
  W->>G: JWKS (önbellekte, Cache-Control'e göre)
  W->>W: imza + iss + aud ∈ izinliler + exp + email_verified
  W->>D: upsertUser; misafir varsa ilerlemesini birleştir (ADR-008)
  W->>D: INSERT sessions(token_hash, user_id, platform, expires_at)
  W-->>M: {token, expiresAt, user}
  M->>M: token güvenli depoya
  Note over M,W: Sonraki isteklerde Authorization: Bearer <token>.<br/>401 gelirse giriş ekranına dönülür.
```
- Token D1'de yalnızca SHA-256 hash'i olarak tutulur. Süreler: kayıtlı hesap 30 gün boşta kalma + 180 gün mutlak; misafir 180 gün boşta kalma (ADR-012).
- Misafir: `POST /auth/mobile/guest` aynı token biçimini döndürür. Misafirden kayıtlıya geçişte istek misafir bearer'ını taşır; sunucu ilerlemeyi birleştirir, misafir oturumunu iptal eder ve yeni bir token üretir.
- Çıkış: `POST /auth/mobile/logout` sunucudaki oturum satırını siler.
- Hesap silme: `DELETE /api/me` (SEC-006). Kullanıcı, oturumlar, ilerleme, keşif ve sonuçlar silinir.

### 3.5 Native entegrasyon akışı
```mermaid
stateDiagram-v2
  [*] --> Active
  Active --> Background: App 'pause' olayı
  Background --> Active: App 'resume' olayı
  state Active {
    [*] --> Rendering
    Rendering: ticker çalışıyor
  }
  state Background {
    [*] --> Flushing
    Flushing: ticker.stop() · kuyruk gönderilir · IndexedDB yazılır
  }
  Active --> ContextLost: webglcontextlost
  ContextLost --> Active: webglcontextrestored → doku cache'i yeniden kurulur, odalar invalidate edilir
```
- `resume` olayında oturum doğrulanır (`GET /api/me`), bölüm ilerlemesi tazelenir ve kuyruk gönderilir.
- Android geri tuşu: önce açık alt panel ya da modal kapanır, sonra sekme değişir, en son uygulamadan çıkılır.

## 4. Dağıtım topolojisi

| Parça | Nasıl dağıtılır | Not |
|---|---|---|
| Web + Worker | Mevcut: `main`'e push edilince Git bağlantılı deploy | Yeni migration'lar `migrations/0004…`, `0005…` olarak eklenir. Çalışma anında DDL kullanılmaz. Belgelerdeki tutarsızlık DOC-001'de çözülür. |
| Mobil | `npm run build:mobile` → `npx cap sync` → Android Studio / Xcode | Mağaza sürümü uygulama kabuğu ve motor içindir. Bölüm içeriği sunucudan tazelenir (ADR-006). |
| İçerik | Worker deploy'unun parçası | `contentVersion` artırılır. Göç fonksiyonu ve çözücü testi zorunlu. |

## 5. Bölüm 1'in bu mimariyle uygulanabilirliği (kontrol)

| Gereksinim | Karşılayan bileşen | Durum |
|---|---|---|
| Tek, birbirine bağlı izometrik ortam | Bölüm koordinatlarında 5 `IsoCell` + `ChapterSource`; kapılar `WallSpec` ile | ✔ Veri modeli destekliyor. Elle yazılan duvar sahipliği 05 §2'de. |
| Kilitli arşive girilememesi | `ChapterSource.canEnter` + `IsoEngine.tryMove` | ✔ Mevcut mekanizma |
| Gizli mercek | `hiddenObject` tipi + `p.iid` + piksel isabeti | ✔ Küçük motor genişletmesi gerekiyor (ENG-002) |
| Mercekle görünür olan yazıt | `environmentalReveal` tipi + sunucunun döndürdüğü reveal payload + `invalidate` | ✔ |
| Sayısal kilit | `numericLock` tipi + sırrın sunucuda tutulması | ✔ |
| Günlük ve envanter | `ChapterProgress.items` / `clues` + mobil ekranlar | ✔ |
| İpucu | `hints.ts` + sunucudaki metinler | ✔ |
| Kaldığı yerden devam | `chapter_progress` + IndexedDB | ✔ |
