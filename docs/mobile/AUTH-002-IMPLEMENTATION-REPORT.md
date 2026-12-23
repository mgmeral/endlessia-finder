# AUTH-002 — Native Google Girişi (sunucu doğrulaması)

> Tarih: 2026-12-05 · Dal: `v26.11.24` · HEAD: `fd00b0b` · **Commit edilmedi, yayına alınmadı.**

## 1. Özet

| Kabul ölçütü (08) | Sonuç |
|---|---|
| Sunucuda doğrulanıyor (06 §4.1.1) | ✅ `worker/google.ts`, `jose` 6.2.18 |
| Sahte imza, yanlış `iss`, yanlış `aud`, izinsiz `azp`, süresi geçmiş token, `email_verified=false`, yanlış `nonce` reddediliyor (test) | ✅ 21 negatif senaryo, hepsi 401 |

`npm run check`: **PASS** (177 test + 1 todo, web ve mobil build'leri). `jose` istemci paketlerinde yok, yalnızca Worker'da.
**Mutasyon kontrolü:** `aud`, `azp`, `email_verified`, `nonce`, `iat` ve `iss` kontrollerinin her biri ayrı ayrı kapatıldı; her seferinde ilgili testler düştü.

## 2. Değişiklikler

| Dosya | Değişiklik |
|---|---|
| `worker/google.ts` | **Yeni.** `verifyGoogleIdToken` |
| `worker/index.ts` | `POST /auth/mobile/google`; ortak `underLimit` yardımcısı (misafir uç noktası da onu kullanıyor) |
| `wrangler.toml` | `[[ratelimits]] RL_AUTH` (10/60 sn, `namespace_id = "1002"`, 06 §5'teki gibi) |
| `package.json` | `jose` **6.2.18** (exact, `dependencies`). 6.3.0 aynı gün yayınlandığı için seçilmedi. |
| `vitest.config.ts` | Testler için uydurma `GOOGLE_CLIENT_ID` ve `GOOGLE_NATIVE_CLIENT_IDS` |
| `tests/worker/google.test.ts` | **Yeni.** 41 test |

## 3. Uç nokta

`POST /auth/mobile/google`, gövde `{ idToken, platform: "android" | "ios", nonce? }`, isteğe bağlı olarak misafirin `Authorization: Bearer …` başlığı.

| Durum | Yanıt |
|---|---|
| Geçerli | `200 { token, expiresAt, user: { name, guest: false } }`, `no-store`, çerez yok. Kullanıcı `g_<sub>`: web'deki Google hesabıyla aynı hesap. |
| Doğrulama başarısız | `401 { error: "unauthorized" }`, kullanıcı ve oturum oluşmuyor |
| Gövde hatalı | `400 { error: "bad_request" }` |
| IP başına 10/dk aşıldı | `429 rate_limited` + `Retry-After: 60` |
| `GOOGLE_CLIENT_ID` tanımlı değil | `503 not_configured` |

## 4. Kontroller (`worker/google.ts`)

| Kontrol | Uygulama |
|---|---|
| Biçim | Önce başlık senkron olarak çözülüyor: `alg` RS256 değilse ya da `kid` yoksa jose'ye hiç gitmiyor (`alg: none` dahil) |
| İmza | RS256, Google JWKS (`https://www.googleapis.com/oauth2/v3/certs`); jose anahtarları önbelleğe alıyor, bilinmeyen `kid` gelince yeniliyor |
| `iss` | `https://accounts.google.com` ya da `accounts.google.com` |
| `aud` | `GOOGLE_CLIENT_ID` (web client ID) |
| `azp` | Varsa `GOOGLE_NATIVE_CLIENT_IDS` listesinde olmalı. Web client ID'si de kabul edilmiyor. |
| `exp`, `iat` | Zorunlu; iki yönde 60 sn tolerans |
| `sub` | Zorunlu |
| E-posta | `email_verified === true` (dizge `"true"` reddediliyor); `email` zorunlu |
| `nonce` | İstekte ya da token'da varsa ikisinde de olmalı ve eşit olmalı (`crypto.subtle.timingSafeEqual`). İkisinde de yoksa kabul (06 §4.1.1: eklenti desteklemiyorsa). |

## 5. Misafirden hesaba geçiş

İstekte geçerli bir **misafir** bearer'ı varsa o oturum iptal ediliyor, misafir hesabı ve skoru siliniyor (web'deki `/auth/google/callback` ile aynı davranış), hesap için yeni token üretiliyor. Bir **hesap** bearer'ı gönderildiyse ona dokunulmuyor. Geçersiz ya da süresi dolmuş bir bearer gönderilirse middleware 401 döndürüyor; uygulama o token'ı silip yeniden denemeli.

**İlerlemenin taşınması (ADR-008) bu görevde yok:** bölüm ilerlemesi tabloları (`chapter_progress`, API-001) henüz yok. Taşıma kuralı API-001 / M4 ile birlikte eklenecek.

## 6. Senin yapman gerekenler (yayından önce)

- **`GOOGLE_NATIVE_CLIENT_IDS`:** Google Cloud Console'da Android ve iOS OAuth client'ları oluşturulduğunda, ikisinin client ID'si virgülle ayrılarak Worker değişkeni olarak tanımlanmalı. Client ID gizli değil; `wrangler.toml` `[vars]` altına da yazılabilir. **Tanımlanmadığı sürece native Google girişi reddedilir**, çünkü native SDK'nın token'ında `azp` = Android/iOS client ID'si olur. Bu bilinçli bir "kapalı başla" tercihi.
- `@capgo/capacitor-social-login`'in Google `nonce` desteği AUTH-004'te doğrulanacak. Eklenti nonce gönderiyorsa sunucu zaten zorunlu tutuyor.

## 7. Bilinen durumlar

- Testler gerçek Google'a gitmiyor: JWKS adresi testte yerel bir RSA anahtarıyla taklit ediliyor (`vi.spyOn(globalThis, 'fetch')`). Gerçek Google token'ıyla uçtan uca deneme AUTH-004'te, cihazda yapılacak.
- jose'nin JWKS önbelleği Worker isolate'i başına. Google anahtarlarını döndürdüğünde bilinmeyen `kid` yenilemeyi tetikliyor (en fazla 30 sn'de bir).
