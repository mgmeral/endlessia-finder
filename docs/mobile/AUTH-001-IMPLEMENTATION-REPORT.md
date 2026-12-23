# AUTH-001 — Native Bearer Oturumları

> Tarih: 2026-12-05 · Dal: `v26.11.24` · HEAD: `fd00b0b` · **Commit edilmedi, yayına alınmadı.**

## 1. Özet

| Kabul ölçütü (08) | Sonuç |
|---|---|
| Bearer ile `/api/me` 200 | ✅ |
| Geçersiz, süresi dolmuş, iptal edilmiş token 401 | ✅ (7 biçim hatası, bilinmeyen token, iptal, kullanıcı silinmesi) |
| Kayıtlı: 30 gün boşta, 180 gün mutlak; misafir: 180 gün (zaman taklidiyle) | ✅ 29 g → 200, 31 g → 401; her gün kullanılsa bile 181. gün → 401; misafir 179 g → 200, 181 g → 401; misafirin mutlak sınırı yok |
| D1'de ham token yok, yalnızca SHA-256 hash (test satırları tarıyor) | ✅ |
| Web çerezi değişmeden çalışıyor | ✅ (QA-003 ve API-005 testleri + bu dosyadaki çerez senaryoları) |

`npm run check`: **PASS** (119 test + 1 todo, web ve mobil build'leri).
**Mutasyon kontrolü:** (1) "geçersiz bearer'da çereze düş" → 2 test düştü; (2) "mutlak sınırı yok say" → 1 test düştü.

## 2. Değişiklikler

| Dosya | Değişiklik |
|---|---|
| `migrations/0004_sessions.sql` | **Yeni.** 06 §2'deki şema, değiştirilmeden |
| `worker/bearer.ts` | **Yeni.** `createSession`, `authenticate`, `revokeSession`, `revokeUserSessions`, `hashToken`, `ensureSessions` |
| `worker/index.ts` | Oturum middleware'i: `Authorization` varsa yalnızca bearer; `authKind: 'cookie' \| 'bearer'` bağlamda |
| `worker/db.ts` | `deleteUser` kullanıcının bearer oturumlarını da siliyor |
| `tests/worker/bearer.test.ts` | **Yeni.** 27 test |

**Yeni bağımlılık yok.** Hash ve rastgelelik Workers'ın `crypto` API'sinden.

## 3. Davranış

- **Token:** 32 rastgele bayt, base64url (43 karakter). Yalnızca sunucuda üretiliyor; istemcinin önerdiği token kabul edilmiyor.
- **D1:** `token_hash` = hex SHA-256(token), birincil anahtar. Ham token hiçbir yere yazılmıyor ve log'lanmıyor.
- **Biçim:** `Bearer <43 karakter base64url>` dışındaki her değer 401.
- **Öncelik:** `/api/*` ve `/auth/mobile/*` üzerinde `Authorization` başlığı varsa yalnızca o değerlendiriliyor. Geçersizse 401 dönüyor, çerez okunmuyor. Bu, herkese açık uç noktalar (ör. `/api/config`) için de geçerli.
- **Süre:** `expiresAt = min(idle_expires_at, absolute_expires_at)`. Süresi dolmuş satır ilk denemede siliniyor. Kullanım boşta kalma süresini en fazla 24 saatte bir uzatıyor (D1 yazma sayısını sınırlamak için).
- **Bearer yanıtları çerez yazmıyor.**

## 4. Tasarım kararları (belgelerde açık olmayan noktalar)

1. **Web giriş yolları bearer'ı yok sayıyor.** `/auth/guest`, `/auth/logout`, `/auth/google*` yalnızca çerezle çalışıyor; bu yollarda `Authorization` başlığı dikkate alınmıyor. Bu yolların hepsi çerez yazıyor, native istemci bunları kullanmıyor. Native giriş ve çıkış `/auth/mobile/*` altında olacak (AUTH-002/003).
2. **Tablo ilk kullanımda da oluşturuluyor.** `ensureSessions`, `db.ts`'deki `ensureScores` ile aynı yöntem. Git'e bağlı yayın migration çalıştırmıyor; tablo yoksa bearer istekleri 500 verirdi. İfadeler migration 0004 ile aynı.
3. **`deleteUser` oturumları da siliyor.** Web'de misafir çıkışı ve misafirin Google ile girişi artık `sessions` tablosuna bir `DELETE` yapıyor (tablo yoksa önce oluşturuluyor). Silinen kullanıcının token'ı zaten `requireUser`'da 401 alıyordu; bu adım veritabanında artık satır bırakmamak için.

## 5. Kapsam dışı (sonraki görevler)

- Token veren uç noktalar: `POST /auth/mobile/guest` ve `/auth/mobile/logout` (**AUTH-003**), Google (AUTH-002/004), Apple (AUTH-005). Şu an token'lar yalnızca testlerde `createSession` ile üretiliyor; yayında bearer ile giriş yapmanın bir yolu yok.
- Süresi dolmuş satırların ve oturumu kalmayan misafirlerin Cron ile temizlenmesi (SEC-007).
- `DELETE /api/me` (SEC-006); `revokeUserSessions` hazır.
- Rate limit (`/auth/mobile/guest` için IP başına 5/dk), AUTH-003 ile.

## 6. Sıradaki

**AUTH-003:** `POST /auth/mobile/guest` + `POST /auth/mobile/logout`. Misafir token'ı ile keşif. Native testler yalnızca geliştirme API'sine karşı (U-9).
