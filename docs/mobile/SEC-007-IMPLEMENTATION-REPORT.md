# SEC-007 — Gece Temizliği (Cron)

> Tarih: 2026-12-05 · Dal: `v26.11.24` · HEAD: `fd00b0b` · **Commit edilmedi, yayına alınmadı.**

## 1. Özet

| Kabul ölçütü (08) | Sonuç |
|---|---|
| Geçerli oturumu kalmayan misafir siliniyor: native misafirde 180 gün boşta, web misafirinde 30 günlük çerez ömrü (zaman taklidiyle test) | ✅ |

`npm run check`: **PASS** (195 test + 1 todo, web ve mobil build'leri).
**Mutasyon kontrolü:** "canlı oturumu olan misafiri koru" kuralı kapatıldığında ve `guest_` önekindeki `_` joker karaktere dönüştürüldüğünde ilgili testler düştü.

## 2. Değişiklikler

| Dosya | Değişiklik |
|---|---|
| `worker/cleanup.ts` | **Yeni.** `cleanup(db, now)` |
| `worker/index.ts` | Varsayılan dışa aktarım artık `{ fetch, scheduled }`; `scheduled` temizliği çalıştırıyor |
| `wrangler.toml` | `[triggers] crons = ["17 3 * * *"]` (her gece 03:17 UTC) |
| `tests/worker/cleanup.test.ts` | **Yeni.** 8 test |

## 3. Kural

1. Süresi dolmuş bearer oturumları silinir (boşta kalma ya da mutlak sınır geçmiş). `authenticate` zaten reddediyordu; bu adım satırları temizliyor.
2. Şu misafirler, sahip oldukları her şeyle birlikte (`deleteAccount`) silinir: `users.updated_at` 31 günden eski **ve** geçerli native oturumu yok.

**Gerekçe:** Web misafirinin imzalı çerezi yalnızca misafir oluşturulurken yazılıyor ve 30 gün sonra doluyor (`worker/session.ts`); kullanım onu uzatmıyor. Yani 30 günü geçen web misafirine artık kimse ulaşamaz. 1 günlük pay, çerezin misafirden uzun yaşamamasını garanti ediyor. Native misafir, token'ı kullanıldıkça yaşıyor (180 gün boşta kalma); token'ı dolunca 1. adım oturumu siliyor, 2. adım da hesabı.

- **Kayıtlı hesaplara dokunulmuyor**; yalnızca süresi dolmuş oturumları siliniyor. Yeniden giriş her zaman mümkün.
- Bir çalıştırmada en fazla 500 misafir siliniyor; kalanlar ertesi gece.
- `guest_` öneki `LIKE ... ESCAPE` ile harfiyen eşleşiyor (`_` joker sayılmıyor).

## 4. Testler

- 40 günlük web misafiri keşif satırlarıyla birlikte siliniyor; 10 ve 30 günlük olanlar kalıyor
- 200 günlük ama 10 gün önce kullanılmış native misafir kalıyor
- 181 gündür kullanılmayan native misafir: oturum ve hesap siliniyor
- Kayıtlı hesaplar: 31 gün boşta kalan ve 181 günü dolan oturumlar siliniyor, canlı oturum kalıyor; üç hesap da kalıyor
- `guestX_…` gibi benzer kimlikler silinmiyor
- Rapor (`{ sessions, guests }`) doğru; ikinci çalıştırma `0 / 0`
- 503 eski misafir: ilk çalıştırma 500, ikincisi 3
- Cron işleyicisi (`scheduled`) temizliği gerçekten çalıştırıyor

## 5. Bilinen durumlar

- Yayına alınınca Cron tetikleyicisi Cloudflare'de etkinleşir. İlk çalıştırmada yayındaki D1'de 31 günden eski bütün web misafirleri silinir. Bu, mevcut verinin bir defalık temizliği demek: o misafirlerin çerezleri zaten dolmuş olduğu için kimse erişimini kaybetmez, ama veri geri gelmez.
- Express sunucusunda (`server/`) Cron yok; yalnızca yerel geliştirme için.
