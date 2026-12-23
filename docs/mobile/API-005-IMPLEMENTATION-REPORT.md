# API-005 — Native Uygulamalar için CORS Allowlist

> Tarih: 2026-12-05 · Dal: `v26.11.24` · HEAD: `fd00b0b` · **Commit edilmedi, yayına alınmadı.**

## 1. Özet

| Kabul ölçütü (08) | Sonuç |
|---|---|
| 09'daki preflight tablosu entegrasyon testinde | ✅ `tests/worker/cors.test.ts`, 19 test |
| İzinsiz origin ACAO almıyor | ✅ 5 origin denendi |
| Web istekleri değişmiyor | ✅ Origin'siz istek yalnızca `Vary: Origin` alıyor; çerezle giriş ve `/api/me` çalışıyor; çerez nitelikleri aynı |

`npm run check`: **PASS** (92 test + 1 todo, web ve mobil build'leri).
**Mutasyon kontrolü:** CORS middleware'i geçici olarak kapatıldığında 7 test düştü; testler gerçekten bu kodu ölçüyor.

## 2. Değişiklik

Tek dosya: `worker/index.ts`, +13 satır. `hono/cors` (Hono 4.13.21, yeni bağımlılık yok).

| Ayar | Değer |
|---|---|
| Yollar | `/api/*`, `/auth/mobile/*` (web giriş yolları `/auth/guest`, `/auth/logout`, `/auth/google` **dahil değil**) |
| Origin'ler | `https://localhost` (Android), `capacitor://localhost` (iOS); joker yok |
| Yöntemler | `GET, POST, DELETE` |
| Başlıklar | `Authorization, Content-Type` |
| Credentials | Yok (`Access-Control-Allow-Credentials` gönderilmiyor) |
| `Max-Age` | 600 |
| Sıra | Bütün middleware'lerden önce, `SESSION_SECRET` kontrolü dahil. Preflight auth katmanına ulaşmadan 204 dönüyor. |

## 3. Test tablosu

| İstek | Beklenen | Sonuç |
|---|---|---|
| Preflight, `https://localhost` / `capacitor://localhost` | 204, ACAO = origin, ACAM, ACAH, Max-Age 600, credentials yok, `Vary: Origin` | ✅ |
| Preflight, `https://evil.example`, `http://localhost`, `https://localhost:8100`, `https://endlessia.fun.evil.example`, `null` | ACAO yok | ✅ |
| Preflight, `PUT` | Tarayıcı reddeder | ✅ |
| Preflight, `x-foo` başlığı | Tarayıcı reddeder | ✅ |
| Preflight, oturumsuz: `/api/me`, `/api/world/state`, `/api/game/start`, `/auth/mobile/guest` | 204 | ✅ |
| Preflight, web giriş yolları | ACAO yok | ✅ |
| `GET`, native origin | 200, ACAO = origin, `Vary: Origin` | ✅ |
| `GET /api/me`, native origin, oturumsuz | 401 ve ACAO var (uygulama hata yanıtını okuyabilir) | ✅ |
| `GET`, yabancı origin | ACAO yok | ✅ |
| Web: Origin yok / `Origin: https://endlessia.fun` | `Access-Control-*` yok | ✅ |
| Web: misafir girişi → `/api/me` (çerez) | 200 | ✅ |
| Web: çerez nitelikleri | `HttpOnly`, `SameSite=Lax`, `Secure` | ✅ |

"Tarayıcı reddeder" satırlarını testteki `browserAllows` yardımcısı değerlendiriyor: ACAO, ACAM ve ACAH başlıklarını tarayıcının yaptığı gibi kontrol ediyor.

## 4. Bilinen durumlar

- **Yayında değil.** Değişiklik ancak `npm run deploy:workers` ile yayına girer. Yayına almak senin kararın.
- `CapacitorHttp` hâlâ açık ve **kapatılmamalı**. MOB-001.11 için CORS yeterli değil: AUTH-001 (bearer) de gerekli, ayrıca bunların yayında olması ve iki platformda `enabled:false` ile doğrulanması gerekiyor.
- `/api/*` altında var olmayan bir yola gelen preflight da 204 dönüyor (Hono davranışı). Asıl istek yine 404 alır; güvenlik etkisi yok.
- Express sunucusuna (`server/`) CORS eklenmedi. Mobil geliştirme sunucusu Vite proxy'si üzerinden aynı origin'den çalışıyor.

## 5. Sıradaki

**AUTH-001:** `sessions` tablosu (migration 0004), bearer/çerez middleware'i ve süre politikası (kayıtlı hesapta 30 gün boşta kalma ve 180 gün mutlak sınır, misafirde 180 gün).
