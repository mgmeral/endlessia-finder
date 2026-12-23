# 06 — Veritabanı ve API Tasarımı

> İlke: Az tablo, tek satırda atomik bölüm durumu, istemciden yalnızca niyet. Mevcut tablolar (`users`, `explored`, `starts`, `games`, `runs`, `scores`) **değişmez**. Tek istisna SEC-003: `games` tablosuna `version` sütunu eklenir.
>
> **PO onayı (2026-11-29):** ADR-007, ADR-008 ve ADR-012 (süreler dahil) onaylandı. Bu belgedeki auth tasarımı için bağlayıcı kısıtlar:
> 1. D1'de ham bearer token saklanmaz; `sessions.token_hash` = SHA-256.
> 2. Kayıtlı hesap: 30 gün boşta kalma + 180 gün mutlak üst sınır. Misafir: 180 gün.
> 3. Google ve Apple kimlik token'ları **sunucuda** doğrulanır (§4.1.1). Giriş eklentisi (`@capgo/capacitor-social-login`, U-2) yalnızca istemcidedir ve güvenilir kaynak sayılmaz.
> 4. Web çerez oturumu değişmez. Bearer yalnızca native istemciler içindir.
> 5. `POST /auth/mobile/guest` üretim API'sinde native **testlere** açılmaz (U-9). Native geliştirme build'leri açıkça yapılandırılmış bir geliştirme API'sine bağlanır.

## 1. Varlıklar

| Varlık | Saklandığı yer | Neden |
|---|---|---|
| Kullanıcı | `users` (mevcut) | — |
| Mobil oturum | `sessions` (**yeni**) | İptal edilebilir bearer token |
| Bölüm ilerlemesi (envanter, ipuçları, çözülenler, bayraklar, alanlar, kayıtlar, ipucu kullanımı, deneme sayıları, mevcut alan) | `chapter_progress.state` JSON (**yeni**) | Tek satır olduğu için atomik ve küçük (≈ 2–6 KB). Bölüm sınırının dışında sorgu ihtiyacı yok. |
| İşlenmiş olay sonuçları | `progress_events` (**yeni**) | Tekrar eden istekleri (idempotency) önlemek için |
| Bölüm içeriği | Kod (`shared/content`, `worker/content`) | Veritabanına girmez |
| StoryRecord koleksiyonu | `chapter_progress` satırlarından türetilir | Ayrı tablo gerekmez (Kural 9) |

`ChapterProgress.state` biçimi (Zod ile doğrulanır):
```ts
interface ChapterProgressState {
  currentArea: AreaId;
  areas: AreaId[];          // girilebilir alanlar
  items: ItemId[];          // envanter
  clues: ClueId[];
  docs: DocId[];            // okunan belgeler (günlük)
  solved: PuzzleId[];
  flags: FlagId[];
  records: RecordId[];
  collectibles: CollectibleId[];
  hints: Record<PuzzleId, 1 | 2 | 3>;   // görülen en yüksek seviye
  attempts: Record<PuzzleId, number>;   // en fazla 999
}
```

## 2. SQL şeması önerisi

`migrations/0004_sessions.sql` (ADR-012'ye göre güncellendi)
```sql
-- Native bearer sessions. Only SHA-256(token) is stored; the raw token never reaches D1 or the logs.
CREATE TABLE IF NOT EXISTS sessions (
  token_hash          TEXT    PRIMARY KEY,        -- hex SHA-256 of the 32-byte token
  user_id             TEXT    NOT NULL,
  kind                TEXT    NOT NULL CHECK (kind IN ('guest', 'account')),
  platform            TEXT    NOT NULL CHECK (platform IN ('android', 'ios')),
  created_at          INTEGER NOT NULL,           -- unix ms
  last_seen_at        INTEGER NOT NULL,           -- bumped at most once per 24 h
  idle_expires_at     INTEGER NOT NULL,           -- last_seen_at + 30 d (account) / 180 d (guest)
  absolute_expires_at INTEGER                     -- created_at + 180 d (account), NULL for guests
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS sessions_by_user ON sessions (user_id);
CREATE INDEX IF NOT EXISTS sessions_by_idle ON sessions (idle_expires_at);
```
Web oturumları bu tabloya **yazılmaz**; web imzalı çerezle devam eder (ADR-012 §1).

`migrations/0005_chapter_progress.sql`
```sql
CREATE TABLE IF NOT EXISTS chapter_progress (
  user_id         TEXT    NOT NULL,
  chapter_id      TEXT    NOT NULL,
  content_version INTEGER NOT NULL,
  version         INTEGER NOT NULL DEFAULT 0,      -- optimistic concurrency
  status          TEXT    NOT NULL CHECK (status IN ('active', 'completed')),
  state           TEXT    NOT NULL,                -- ChapterProgressState JSON
  started_at      INTEGER NOT NULL,
  updated_at      INTEGER NOT NULL,
  completed_at    INTEGER,
  PRIMARY KEY (user_id, chapter_id)
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS progress_events (
  user_id    TEXT    NOT NULL,
  event_id   TEXT    NOT NULL,    -- client UUID v4
  chapter_id TEXT    NOT NULL,
  kind       TEXT    NOT NULL,
  result     TEXT    NOT NULL,    -- the response returned for this event (JSON)
  created_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, event_id)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS progress_events_by_age ON progress_events (created_at);
```

`migrations/0006_games_version.sql` (SEC-003)
```sql
ALTER TABLE games ADD COLUMN version INTEGER NOT NULL DEFAULT 0;
```

## 3. Migration stratejisi

1. Yeni tablolar **yalnızca** `migrations/` altına yazılır. `worker/db.ts`'deki "ilk kullanımda oluştur" deseni (TD-4) yeni tablolar için kullanılmaz.
2. DOC-001 deploy belgelerini düzeltir. Git bağlantılı deploy komutu `npx wrangler d1 migrations apply DB --remote && npx wrangler deploy` olmalı (`project.md:195`). Yeni API rotaları, migration uygulanmamışsa `503 schema_not_ready` döner; çalışma anında DDL kullanılmaz.
3. Bütün migration'lar **eklemelidir** (ADD TABLE / ADD COLUMN). `DROP` ve veri silen migration yoktur (Kural 10).
4. İçerik göçleri (ADR-006) SQL değildir; ilerleme okunurken uygulanır ve `content_version` alanını günceller.
5. Her migration önce yerelde test edilir: `wrangler d1 migrations apply DB --local` + entegrasyon testleri (API-001).

## 4. API

Bütün yeni uç noktalar Worker'dadır, `/api/v1` öneki taşımaz (mevcut stil korunur), JSON alıp JSON döndürür.

**Kimlik doğrulama (ADR-012):** Çerez (web) ya da `Authorization: Bearer <token>` (native). Hata biçimi her yerde aynı: `{ "error": "<code>", "detail"?: string }`.

**Middleware sırası (Worker):**
1. `cors` (yalnızca `/api/*` ve `/auth/mobile/*`). Allowlist: `https://localhost`, `capacitor://localhost`. Yöntemler `GET, POST, DELETE`; başlıklar `Authorization, Content-Type`; credentials yok; `Max-Age: 600`. Preflight burada yanıtlanır.
2. `SESSION_SECRET` kontrolü (mevcut, `worker/index.ts:47-51`).
3. `authenticate`:
   - `Authorization` başlığı varsa: `Bearer ` önekiyle 43 karakterlik base64url değer olmalı, yoksa 401.
   - Değerin `SHA-256` hash'i ile `sessions` satırı aranır. Satır yoksa ya da `now > idle_expires_at` veya `now > absolute_expires_at` ise 401 döner (süresi dolmuş satır silinir).
   - Satır geçerliyse `userId` ve `authKind='bearer'` bağlama yazılır; `last_seen_at` 24 saatten eskiyse süre uzatılır.
   - **Çerez hiç okunmaz.**
   - Başlık yoksa mevcut çerez okuması yapılır (`authKind='cookie'`).
4. `requireUser` (mevcut). Hem çerezde hem bearer'da aynı `users` satırını yükler.

**Log kuralı:** `Authorization` başlığı, ham token ve sağlayıcı ID token'ları hiçbir log'a, hata mesajına ya da Sentry olayına yazılmaz. Hata log'larında yalnızca `error` kodu bulunur.

### 4.1 Kimlik doğrulama (yeni)
| Uç nokta | Gövde | Yanıt | Not |
|---|---|---|---|
| `POST /auth/mobile/google` | `{ idToken, platform, nonce? }` (AUTH-002) + isteğe bağlı mevcut misafir `Authorization` başlığı | `200 { token, expiresAt, user: {name, guest:false} }` | §4.1.1. Başlıkta geçerli bir misafir bearer'ı varsa misafirin ilerlemesi birleştirilir ve o oturum iptal edilir. |
| `POST /auth/mobile/apple` | `{ identityToken, authorizationCode, nonce }` + isteğe bağlı misafir başlığı | aynı | AUTH-005, §4.1.1 |
| `POST /auth/mobile/guest` | `{ platform: "android" | "ios" }` (AUTH-003: `sessions.platform` zorunlu) | `200 { token, expiresAt, user: {guest:true} }` | Rate limit: IP başına 5 / dk (`RL_GUEST`, AUTH-003). Native testlerde yalnızca geliştirme API'sine karşı çağrılır (U-9). |
| `POST /auth/mobile/logout` | — (bearer) | `200 { ok }` | Oturum satırı silinir. Misafirse **uygulama bir onay penceresiyle** çıkış yapar; ardından kullanıcı da silinir (web'deki davranışla aynı). |

Ham token yalnızca bu dört uç noktadan **bir kez** döner. Başka hiçbir yanıt token içermez.

#### 4.1.1 Sağlayıcı token doğrulaması (eklentiden bağımsız, sunucuda zorunlu)

U-2 kararı (`@capgo/capacitor-social-login`) bu tabloyu değiştirmez. Eklenti hangi alanları döndürürse döndürsün, aşağıdaki kontrollerin tamamı Worker'da yapılır. Testleri 09 §5'te. AUTH-002 ve AUTH-005, bu tablonun her satırı için bir negatif test olmadan kabul edilmez.

| Kontrol | Google ID token | Apple identity token |
|---|---|---|
| İmza | JWKS: `https://www.googleapis.com/oauth2/v3/certs`, RS256, `kid` eşleşmesi. Anahtarlar `Cache-Control`'e göre önbelleğe alınır. | JWKS: `https://appleid.apple.com/auth/keys`, RS256 |
| `iss` | `https://accounts.google.com` ya da `accounts.google.com` | `https://appleid.apple.com` |
| `aud` | **Web client ID** (native SDK'lar ID token'ı `serverClientId` = web client ID için üretir) | Uygulama bundle ID'si: `fun.endlessia.app` |
| `azp` | Varsa Android/iOS client ID listesinde olmalı (ek savunma) | — |
| `exp` / `iat` | `exp > now − 60 sn`, `iat < now + 60 sn` | Aynı |
| E-posta | `email_verified === true` | `email` ilk girişte gelir ve özel relay adresi olabilir. Kimlik `sub` üzerinden tutulur. |
| `nonce` | İstemci ürettiği rastgele nonce'u isteğe ve sunucuya gönderir; token'daki `nonce` ile `timingSafeEqual` karşılaştırılır. Eklenti destekliyorsa **zorunlu**. Desteklemiyorsa token yalnızca imza ve `aud` ile kabul edilir. `@capgo/capacitor-social-login`'in Google `nonce` desteği AUTH-004'ün ilk adımında doğrulanır ve sonuç buraya yazılır. | **Zorunlu:** token'daki `nonce` = `SHA-256(rawNonce)` |
| Kullanıcı kimliği | `g_<sub>` (web ile aynı, böylece web ve mobil aynı hesap) | `a_<sub>` |
| Hesap silme | — | **Apple token iptali:** `authorizationCode` → `/auth/token` ile refresh token alınıp saklanır (şifreli), hesap silinirken `/auth/revoke` çağrılır. Bunun için bir client secret JWT'si (`.p8` anahtar) Worker secret olarak gerekir. (Apple TN3194) |

Uygulama kütüphanesi: `jose` 6.x (MIT, Workers uyumlu).
| `DELETE /api/me` | `{ confirm: "DELETE" }` | `200 { ok }` | SEC-006. Hem web hem mobil. Tek bir D1 batch'inde `users`, `sessions`, `explored`, `starts`, `games`, `runs`, `chapter_progress` ve `progress_events` satırları silinir. |

### 4.2 Bölümler
`GET /api/chapters` →
```json
{ "chapters": [ { "id": "chapter-001", "contentVersion": 1, "status": "active", "progress": { "solved": 2, "total": 6 } } ] }
```

`GET /api/chapters/:id` (başlık: `If-None-Match: "<contentVersion>"`) →
```json
{
  "content": { "...public ChapterContent (yalnızca sürüm değiştiyse)": true },
  "progress": { "version": 7, "contentVersion": 1, "status": "active", "state": { "...": "ChapterProgressState" } },
  "reveals": { "rv-inscription": { "symbols": ["crescent", "eye", "key", "star"] } }
}
```
- `reveals` yalnızca oyuncunun kazandığı reveal payload'larını içerir. Örneğin `inscription-revealed` bayrağı yoksa boştur.
- İlerleme satırı yoksa oluşturulur (`version: 0`, başlangıç alanları).

`POST /api/chapters/:id/actions`
```json
{
  "contentVersion": 1,
  "baseVersion": 7,
  "events": [
    { "eventId": "6f1c…", "type": "interact", "target": "c-astronomy-journal", "verb": "take" },
    { "eventId": "9a2e…", "type": "use", "item": "item-brass-lens", "target": "d-faint-marks" },
    { "eventId": "b71d…", "type": "submit", "puzzle": "pz-archive-lock", "answer": "2714" },
    { "eventId": "c003…", "type": "hint", "level": 1 },
    { "eventId": "d114…", "type": "enterArea", "area": "library" }
  ]
}
```
Yanıt:
```json
{
  "results": [
    { "eventId": "6f1c…", "ok": true, "effects": [{ "kind": "grantClue", "id": "clue-symbol-table" }] },
    { "eventId": "9a2e…", "ok": true, "effects": [{ "kind": "reveal", "id": "rv-inscription" }], "reveal": { "symbols": ["crescent","eye","key","star"] } },
    { "eventId": "b71d…", "ok": true, "correct": true, "effects": [{ "kind": "unlockArea", "id": "archive" }] },
    { "eventId": "c003…", "ok": true, "hint": { "target": "pz-collect-record", "level": 1, "text": "Arşiv açıldı." } },
    { "eventId": "d114…", "ok": false, "error": "area_locked" }
  ],
  "progress": { "version": 9, "status": "active", "state": { "...": "..." } }
}
```

| Kural | Ayrıntı |
|---|---|
| Toplu gönderim | İstek başına en fazla 20 olay. Olaylar sırayla işlenir; biri reddedilirse sonrakiler yine denenir. |
| Idempotency | `(user_id, event_id)` daha önce işlenmişse kayıtlı `result` aynen döner ve state değişmez. |
| Eşzamanlılık | Her olay için: oku → `apply` → `UPDATE … SET state=?, version=version+1 WHERE user_id=? AND chapter_id=? AND version=?` ve `INSERT INTO progress_events … SELECT … WHERE changes() = 1` aynı `db.batch` içinde. 0 satır etkilenirse yeniden okunur ve en fazla 2 kez tekrar denenir; olmazsa `409 conflict`. |
| `baseVersion` | Bilgi amaçlıdır. Sunucu her zaman güncel state'e uygular. Etkiler idempotent olduğu için ("ver", "aç", "işaretle") iki cihazın birleşmesi güvenli. |
| Doğrulama | Gövde Zod ile doğrulanır. Bilinmeyen `target`/`item`/`puzzle` kimliği `400 unknown_id`, bölüm ya da alan dışı eylem `422 precondition_failed`. |
| İçerik sürümü | `contentVersion` sunucununkinden farklıysa `409 content_outdated`. |
| Yanıt sırrı | Yanlış kod cevabında doğru cevap ya da ipucu sızdırılmaz. Yalnızca `{ correct:false, attempts }` döner. |

### 4.3 Hata kodları
| HTTP | `error` | Anlam |
|---|---|---|
| 400 | `bad_request`, `unknown_id` | Şema ihlali ya da bilinmeyen kimlik |
| 401 | `unauthorized` | Oturum yok ya da süresi dolmuş |
| 403 | `forbidden` | Başka kullanıcının kaynağı |
| 404 | `not_found` | Bölüm yok |
| 409 | `conflict`, `content_outdated`, `already_solved` (bilgi amaçlı, `ok:true` ile birlikte) | |
| 422 | `precondition_failed`, `area_locked`, `item_missing` | Gereksinim karşılanmamış |
| 429 | `rate_limited` + `Retry-After` | |
| 503 | `schema_not_ready` | Migration uygulanmamış |

## 5. Rate limit

`wrangler.toml` (Workers Rate Limiting binding, gevşek ve konum başına çalışan bir filtre):
```toml
[[ratelimits]]
name = "RL_ACTIONS"     # actions: kullanıcı başına
namespace_id = "1001"
simple = { limit = 60, period = 60 }

[[ratelimits]]
name = "RL_AUTH"        # guest/google/apple: IP başına
namespace_id = "1002"
simple = { limit = 10, period = 60 }

[[ratelimits]]
name = "RL_CELLS"       # /api/*/cells: kullanıcı başına (mevcut CPU riski)
namespace_id = "1003"
simple = { limit = 120, period = 60 }
```
Domain düzeyindeki kesin sınırlar `state` içinde tutulur:
- Aynı puzzle'a `submit`: son deneme zamanı `state.attempts` yanında tutulur. 1,5 sn'den sık deneme yapılırsa ya da 10 dk içinde 30 deneme aşılırsa `429` döner.
- `hint`: Sınır yoktur; ama seviye atlanamaz (3. seviye için önce 2. görülmüş olmalı).

## 6. Mevcut API'deki düzeltmeler (bu tasarımın parçası)

| Görev | Değişiklik |
|---|---|
| SEC-003 | `games.version` ile `pick`/`pause`/`resume` iyimser kilitlenir. Böylece paralel istekler 150 ms sınırını aşamaz. **Duraklatma faturası:** 10 sn'den kısa duraklamalar tam süre sayılır; her `resume` en az 3 sn süre ekler. `pick`, duraklatılmış bir oyunu artık otomatik sürdürmez; istemci önce `resume` göndermeli. |
| SEC-004 | Koordinatlar `Number.isSafeInteger` olmalı ve `|v| ≤ 10_000_000` aralığında kalmalı; değilse `400 bad_params`. Tek yardımcı fonksiyon `parseCoord`, hem Worker'da hem Express'te kullanılır. |
| SEC-002 | `RL_CELLS` binding'i `/api/world/cells`, `/api/map/cells` ve `/api/game/cells`'e uygulanır. |
| SEC-006 | `DELETE /api/me`. |
| SEC-007 | Bir Cron Trigger, süresi dolmuş `sessions` satırlarını siler. Hiç geçerli oturumu kalmayan misafirler de silinir: native misafir için 180 gün boşta kalma, web misafiri için 30 günlük çerez ömrü + `users.updated_at`. |
