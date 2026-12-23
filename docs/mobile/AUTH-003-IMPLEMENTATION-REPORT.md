# AUTH-003 — Native Misafir Girişi ve Çıkış

> Tarih: 2026-12-05 · Dal: `v26.11.24` · HEAD: `fd00b0b` · **Commit edilmedi, yayına alınmadı.**

## 1. Özet

| Kabul ölçütü (08) | Sonuç |
|---|---|
| Misafir token'ı ile keşif çalışıyor | ✅ entegrasyon testi (`/api/world/state` → `/api/world/explore` → state) |
| Native testler yalnızca geliştirme API'sine karşı (U-9) | ⏸ Cihaz testi yok. Üretim mobil build'inde misafir kodu zaten yok (MOB-001.10). |

`npm run check`: **PASS** (136 test + 1 todo, web ve mobil build'leri). `wrangler deploy --dry-run`: paket oluşuyor, `RL_GUEST` bağlaması görünüyor (yükleme yapılmadı).
**Mutasyon kontrolü:** hız sınırı kapatıldığında ilgili test düştü.

## 2. Uç noktalar

| Uç nokta | İstek | Yanıt |
|---|---|---|
| `POST /auth/mobile/guest` | `{ "platform": "android" \| "ios" }` | `200 { token, expiresAt, user: { name, guest: true } }`, `Cache-Control: no-store`, çerez yok. Geçersiz platform → `400 bad_request`. IP başına 5/dk aşılırsa `429 rate_limited` + `Retry-After: 60`. |
| `POST /auth/mobile/logout` | `Authorization: Bearer …` | `200 { ok }`. Token iptal ediliyor. Misafirse kullanıcı, harita, oturumlar ve skor siliniyor (web'deki gibi). Kayıtlı hesapta yalnızca o cihazın oturumu bitiyor. Bearer yoksa (çerez dahil) `401`. |

## 3. Belgelerden sapmalar (karar gerekiyorsa değiştirilebilir)

1. **İstek gövdesi `{}` değil, `{ platform }`.** `sessions.platform` sütunu `NOT NULL CHECK (android, ios)` olduğu için platformun bilinmesi gerekiyor. 06 §4.1 tablosu bu satıra göre güncellendi.
2. **Ayrı `RL_GUEST` bağlaması (5/60 sn).** 06 §4.1 misafir için IP başına 5/dk diyor; 06 §5'teki ortak `RL_AUTH` ise 10/dk (Google ve Apple için). Misafir için ayrı bağlama eklendi (`namespace_id = "1004"`). `RL_AUTH`, AUTH-002 ile gelecek.
3. **`wrangler.toml` değişti** (yalnızca `[[ratelimits]]` bloğu). Workers Rate Limiting konum başına çalışan gevşek bir filtredir; kesin bir sınır değil.
4. **Kayıtlı hesabın mobil çıkışı haritayı sıfırlamıyor.** Web'deki `/auth/logout` kayıtlı hesabın haritasını sıfırlıyor. Mobilde ADR-012 §4 yalnızca oturum satırının silinmesini istiyor; mobil ürün bölüm tabanlı olduğu için harita sıfırlaması eklenmedi.

## 4. Testler (`tests/worker/mobile-auth.test.ts`, 17 test)

- Android ve iOS için misafir girişi: token biçimi, 180 günlük `expiresAt`, `no-store`, çerez yok, `sessions` satırı (`kind=guest`, doğru platform)
- Her çağrı yeni misafir ve yeni token
- Platform eksik, bilinmeyen ya da yanlış tipte → 400; JSON olmayan gövde → 400; GET giriş yapmıyor
- Hız sınırı: aynı IP'den 6. istek 429 + `Retry-After`, başka IP etkilenmiyor
- Misafir token'ı ile `/api/me` ve keşif
- `capacitor://localhost` origin'i yanıtı okuyabiliyor (CORS)
- Çıkış: token sonra 401; tekrar çıkış 401; misafirin `users` ve `sessions` satırları kalmıyor; kayıtlı hesabın diğer cihazı çalışmaya devam ediyor; bearer olmadan ve web çereziyle 401 (çerez oturumu bozulmuyor); bilinmeyen token 401

## 5. Bilinen durumlar

- IP `cf-connecting-ip` başlığından alınıyor; yoksa (yalnızca yerel) tek bir `unknown` anahtarı kullanılıyor.
- Yayında misafir uç noktası açık olacak, ama üretim mobil build'i onu çağırmıyor (U-9, MOB-001.10). Web'deki `/auth/guest` zaten yayında; risk aynı düzeyde.
- Oturumu kalmayan misafirlerin temizlenmesi SEC-007'de.

## 6. Sıradaki

Yol haritasına göre **AUTH-006** (güvenli depo, `capacitor-secure-storage-plugin` 0.14.2). Bu iş **iki platformda cihaz doğrulaması** gerektiriyor; kod tarafı MuMu'da denenebilir, ama kabul için fiziksel Android cihaz ve iPhone gerekiyor. Sunucu tarafında cihazsız ilerleyebilecek iş: **AUTH-002** (Google ID token doğrulaması, `jose`, JWKS taklidiyle testler).
