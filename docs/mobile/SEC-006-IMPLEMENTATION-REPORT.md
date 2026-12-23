# SEC-006 — Hesap Silme

> Tarih: 2026-12-05 · Dal: `v26.11.24` · HEAD: `fd00b0b` · **Commit edilmedi, yayına alınmadı.**

## 1. Özet

| Kabul ölçütü (08) | Sonuç |
|---|---|
| Silme sonrası D1'de kullanıcıya ait satır kalmıyor (test) | ✅ Test, `user_id` sütunu olan **bütün** tabloları şemadan kendisi buluyor |
| Web sayfası çalışıyor | ✅ `/account/delete` (yerel Express'e karşı HTTP ile uçtan uca denendi; tarayıcı eklentisi bağlı olmadığı için görsel kontrol yapılamadı) |
| Uygulama içinde silme | ⏸ Profil ekranı yok; MOB-002.1 (mobil kabuk) ile birlikte. API hazır, CORS `DELETE`'e izin veriyor. |

`npm run check`: **PASS** (187 test + 1 todo, web ve mobil build'leri).
**Mutasyon kontrolü:** silme listesinden `runs` tablosu çıkarıldığında test düştü.

## 2. Değişiklikler

| Dosya | Değişiklik |
|---|---|
| `worker/db.ts` | `deleteAccount`: `sessions`, `explored`, `starts`, `games`, `runs`, `scores` ve `users` tek D1 batch'inde. İlk kullanımda oluşturulan tablolar önce garanti ediliyor, böylece batch hiç görmediği bir tabloda düşmüyor. |
| `worker/index.ts` | `DELETE /api/me`: giriş gerekli; gövde `{ confirm: "DELETE" }` değilse 400. Bütün cihazların oturumu bitiyor; web'de çerez de siliniyor. |
| `server/index.ts` | Aynı uç nokta yerel Express sunucusunda (geliştirme ortamı) |
| `src/api.ts` | `deleteAccount()` |
| `src/pages/AccountDelete.tsx`, `src/main.tsx` | **Yeni** `/account/delete` sayfası: giriş yoksa giriş bağlantısı; varsa silinecek hesap (ad, e-posta), açıklama, onay kutusu, kırmızı düğme, sonuç mesajı |
| `src/pages/WorldPage.tsx` | Kullanıcı menüsünde "Hesabı sil" bağlantısı (kırmızı) |
| `src/i18n/strings.ts` | 10 yeni metin, 10 dilde |
| `src/styles.css` | Sayfa ve düğme stilleri |
| `tests/worker/account-delete.test.ts` | **Yeni.** 10 test |

## 3. Testler

- Şema kontrolü: kullanıcı verisi tutan tablolar `explored, games, runs, scores, sessions, starts, users`. Yeni bir tablo eklenip `deleteAccount`'a yazılmazsa test düşer.
- Her tabloda verisi olan bir hesap (iki cihaz, keşif, oyun, skor): bearer ile silme sonrası 0 satır, iki cihazın token'ı da 401
- Başka kullanıcının verisine dokunulmuyor
- Web çereziyle misafir silme: satırlar gidiyor, çerez temizleniyor (`Max-Age=0`)
- Onay yok / boş / başka kelime / küçük harf `delete` → 400, hiçbir şey silinmiyor
- Oturumsuz ve geçersiz token → 401
- Native origin'den `DELETE` preflight'ı 204

## 4. Bilinen durumlar

- **Giriş sonrası dönüş:** `/account/delete` sayfasında giriş yapan kullanıcı Google'dan sonra `/world`'e düşüyor, sayfaya geri gelmiyor. Oradan menüdeki "Hesabı sil" bağlantısıyla sayfaya ulaşıyor. Giriş akışına "dönüş adresi" eklemek açık yönlendirme riski taşıdığı için bu görevde yapılmadı.
- **Apple token iptali** (TN3194) AUTH-005 ile eklenecek.
- **Bölüm ilerlemesi tabloları** (`chapter_progress`, `progress_events`) henüz yok; API-001'de eklenince `deleteAccount` listesine girmeli. Şema testi bunu hatırlatacak.
- `users.age` eski değerlerinin toplu temizlenmesi (07 §7) ayrı bir migration ve onay gerektiriyor; yapılmadı.
