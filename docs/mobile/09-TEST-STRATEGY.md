# 09 — Test Stratejisi

> Bu belge hedef test piramidini ve Bölüm 1 senaryolarını tanımlar.

## 0. Uygulama durumu (2026-11-24, QA-001 + QA-002)

| Katman | Durum | Nerede |
|---|---|---|
| Birim (Vitest 5.1.1, Node) | ✅ Kuruldu | `vitest.config.ts`, `tests/**/*.test.ts` |
| Deterministik dünya (§3) | ✅ 62 testin büyük kısmı; golden fixture 18 oda, `WORLD_VERSION 24` | `tests/world/*`, `tests/fixtures/world-golden.json` |
| Oyun mantığı (`shared/game`) | ✅ | `tests/game/*` |
| Yerel bütünleşik kontrol | ✅ `npm run check` (proje yerel olduğu için CI yerine) | `package.json` |
| Sızıntı taraması | ⏳ Script'leşmedi (MOB-001.10 ve QA'da elle yapıldı) | PUZ-006 ile birlikte |
| API entegrasyonu (Worker + D1) | ✅ QA-003 (2026-12-05) | `tests/worker/**`, `vitest.config.ts` `worker` projesi |
| Web uçtan uca, cihaz, performans | ☐ | M2–M6 |

**§3'teki planla farklar:**
- Golden fixture "50 koordinat × 3 mod" yerine **18 temsilî oda** (2 mod + 1 gerçek yer) içeriyor. Kod tabanında yalnızca `endless` ve `map` modları var. Oyun modu sonsuz dünyayı kullanıyor ve `hiddenIn` ayrıca test ediliyor.
- Her kayıt okunabilir alanlar ve tam hash içeriyor.
- Dünya modunda tur sözleşmesi kısmen tutmuyor (QA-F1, `it.todo`).

Ayrıntılar: `QA-001-002-IMPLEMENTATION-REPORT.md`.

### 0.1 QA-002 gözlemleri

| ID | Gözlem | Durum (PO, 2026-11-29) | Test kuralı |
|---|---|---|---|
| **QA-F1** | Dünya modunda bir tur sonra tohum, konsept, oda türü ve zemin aynı; duvarlar 0/100, eşyalar 26/100 aynı. Neden: duvarlar sarmalanmış koordinatla değil, ham koordinatla hesaplanıyor. | **Ertelendi.** Determinizm hatası değil. `WORLD_VERSION` 24'te kalır. | `it.todo` olarak kalır; silinmez, `it` yapılmaz, beklenen değer gevşetilmez. Golden fixture yeniden üretilmez. Düzeltme ancak ayrı bir PO kararıyla, `WORLD_VERSION` artışı ve golden güncellemesiyle aynı değişiklikte yapılır. |
| QA-I1 | Seed grid dışında komşu konsept tekrarı önleme sınırlı (ölçüm 0/3600) | Bilgi | Eşik ≤ %1 |
| QA-I2 | `Rng(0)` sabit bir yedek tohum kullanıyor | Bilgi | Belgelenmiş davranış olarak test ediliyor |

**Faz 1 kuralı (STR-1):** QA-001/002 regresyon korumasıdır. Faz 1 boyunca her görev `npm run check` ile kapanır. Golden testler kırmızıysa görev bitmiş sayılmaz.

## 1. Katmanlar ve araçlar

| Katman | Araç | Kapsam | CI'da |
|---|---|---|---|
| Birim | Vitest (node ortamı) | `shared/puzzle`, `shared/world`, `shared/game`, `src/core` | Her push |
| İçerik | Vitest | Şema, grafik, çözücü, i18n anahtarları | Her push |
| API entegrasyon | `@cloudflare/vitest-plugin` + yerel D1 | `worker/**` uç noktaları, migration'lar | Her push |
| Sızıntı | Node betiği | `dist/`, `dist-mobile/` içinde canary ve cevap kalıpları | Build sonrası |
| Web uçtan uca | Playwright (390×844 portre) | Bölüm 1'in mutlu yolu | P2, gecelik |
| Cihaz | Elle protokol + profiler'lar | §6 matrisi | Sürüm öncesi |
| Performans | Debug overlay + soak betiği | 07 §1 bütçeleri | Sürüm öncesi |

## 2. Birim testleri (kritik domain işlemleri — Kural 7)

| Modül | Örnek testler |
|---|---|
| `requirements` | Her tür (item, clue, solved, flag, area) için sağlanan ve sağlanmayan durum |
| `effects` | Her efekt idempotent mi (iki kez uygulama = bir kez uygulama) |
| `engine.apply` | Bilinmeyen kimlik → `unknown_id`; gereksinim eksik → `precondition_failed`; doğru cevap → efektler; yanlış cevap → yalnızca `attempts++` |
| `numericLock` | `'2714'` doğru; `'2741'` yanlış; `'27a4'`, `'27145'` ve `' 2714'` geçersiz |
| `symbolCipher` | `completesWith` bağlı kilit çözülünce tamamlanıyor |
| `environmentalReveal` | Eşya yok → `item_missing`; yanlış hedef → `use_no_effect`; doğru → reveal |
| `hints` | Hedef seçimi (§4 tablosu); seviye atlama reddi |
| `graph` | Döngülü içerik reddediliyor; sahipsiz gereksinim (hiçbir efektin üretmediği) reddediliyor |
| `parseCoord` | Sınırlar, `NaN`, `1e300`, ondalıklı değerler |

## 3. Deterministik dünya testleri (QA-002)

- 50 sabit koordinatın her biri, üç mod (`endless`, `map`, oyun başlangıçları) için `generateIsoCell` çıktısının SHA-256 hash'i `__golden__/world-v24.json` dosyasına yazılır.
- Test, `WORLD_VERSION` aynı kaldığı halde hash değişirse **başarısız** olur. Bilinçli bir değişiklikte `WORLD_VERSION` artırılır ve golden dosya yeniden üretilir; bu adım PR'da görünür.
- `hiddenIn(cell, seed)` için 20 sabit tohumun golden çıktısı tutulur (sonsuz moddaki oyun adaleti).
- Aynı süreçte iki kez üretim aynı sonucu vermeli (bugün elle doğrulandı, 01 §1.1).

## 4. Puzzle doğrulama testleri

**Çözücü (PUZ-008):** İçerik ve sırlarla, genişlik öncelikli bir arama yapılır. Durum `ChapterProgressState`, eylemler içerikteki bütün etkileşim, kullanma ve gönderme seçenekleridir.
- Kabul: `completed` durumuna ulaşılıyor; en kısa yol uzunluğu raporlanıyor (Bölüm 1 için 6 puzzle düğümü + gezinme).
- "Dış bilgi yok" kontrolü: `numeric-lock` cevabının her hanesi, en az bir `clue` veya `doc` metninde sayısal karşılığıyla görünmeli. Bu, sembol tablosu ile yazıt sırasının birleşimidir; içerik meta verisi `derivedFrom: [clue-symbol-table, clue-inscription-order]` ile tanımlanır.

**Bölüm kuralları:** Bölüm başına ≥ 1 gizli nesne, ≥ 1 ipucu, ≥ 1 puzzle, ≥ 1 kilit, ≥ 1 kayıt.

## 5. API ve veritabanı testleri

| Test | Beklenen |
|---|---|
| Migration'lar boş D1'e sırayla uygulanıyor | Hatasız; mevcut tablolar etkilenmiyor |
| Bearer token: geçerli, süresi dolmuş, iptal edilmiş, yanlış biçim | 200 / 401 / 401 / 401 |
| Süreler (ADR-012, zaman taklidiyle) | Kayıtlı: 29 gün boşta → 200, 31 gün boşta → 401; her gün kullanılsa bile 181. gün → 401. Misafir: 179 gün boşta → 200, 181 gün → 401. |
| D1'de ham token yok | Giriş yanıtındaki token, `sessions` tablosunun hiçbir sütununda geçmiyor; `token_hash = SHA-256(token)` |
| Çerez ve bearer birlikte | Bearer kazanır; geçersiz bearer + geçerli çerez → 401 (çerez okunmaz) |
| Web çerez akışı | Bearer middleware'inden sonra mevcut web girişi, `/api/me` ve çıkış değişmeden çalışıyor (regresyon) |
| CORS: `capacitor://localhost`, `https://localhost`, `https://evil.example` | izin / izin / red |
| Google ID token: doğru, yanlış imza, yanlış `iss`, yanlış `aud`, izinsiz `azp`, `exp` geçmiş, `email_verified=false`, yanlış `nonce` | 200 / 401 ×7 (JWKS taklit edilerek) |
| Apple identity token: doğru, yanlış imza, yanlış `iss`, yanlış `aud`, `exp` geçmiş, `nonce` eksik, `nonce ≠ SHA-256(rawNonce)` | 200 / 401 ×6 (JWKS taklit edilerek) |
| `actions`: aynı `eventId` iki kez | Tek etki, aynı yanıt |
| `actions`: aynı kullanıcıdan 10 paralel istek | `version` son değeri = başarılı olay sayısı; kayıp güncelleme yok |
| Kilit: 1,5 sn içinde 2 deneme | İkincisi 429 |
| Kilit: 31 deneme / 10 dk | 31.'si 429 |
| Yanıtlarda sır yok | Yanlış kod yanıtında cevap yok; `GET chapter` yanıtında reveal kazanılmadan yazıt yok |
| `content_outdated` | Eski `contentVersion` → 409 |
| `DELETE /api/me` | Kullanıcıya ait satır sayısı 0 (bütün tablolarda) |
| SEC-003 | Paralel `pick`; pause/pick döngüsünün puanı şişirmemesi |

## 6. Mobil cihaz testleri

**Matris**

| Sınıf | Android | iOS |
|---|---|---|
| Düşük | Galaxy A15 (4 GB, Android 14) | iPhone SE 3 (iOS 17+) |
| Orta (referans) | Pixel 7a / Galaxy A55 | iPhone 13 |
| Yüksek | Pixel 9 / Galaxy S24 | iPhone 16/17 |

Her sürümde şunlar kaydedilir: cihaz modeli, OS, WebView/Chrome sürümü (Android `chrome://version` ya da User-Agent), renderer türü (WebGL1/2), çözünürlük kademesi.

**Kontrol listesi (her cihaz)**
1. Soğuk açılış süresi; ilk karede beyaz ekran yok.
2. Portre kilidi; çentik ve Dynamic Island güvenli alanları.
3. Tek parmakla kaydırma, ataletle durma; iki parmakla zoom; çift dokunmayla sayfa zoom'u **olmuyor**; sayfa kaydırması **olmuyor**.
4. Nesneye dokunma isabeti (10 küçük hedef protokolü).
5. Arka plana geçip 5 dk sonra dönmek: sahne geri geliyor, ticker yeniden başlıyor, ikinci bir motor örneği yok.
6. Uçak modu → açma (çevrimdışı senaryoları, §7).
7. Sistem yazı boyutu en büyükte: HTML katmanı taşmıyor.
8. Hareket azaltma açıkken efektler kapalı.
9. VoiceOver / TalkBack: sekme çubuğu ve paneller okunuyor.
10. 30 dk keşif: overlay değerleri kaydedilir (07 §1).

### 6.1 Native doğrulama ve güvenli depo

- **NATIVE-VAL-001** (MOB-001 kabulü): `NATIVE-VALIDATION-TASK.md` içindeki A1–A16 (Android) ve I1–I14 (iOS) kontrol listeleri. Hiçbir madde çalıştırılmadan "geçti" sayılmaz.
- **U-9:** Native doğrulamada üretim API'sinde misafir girişi yapılmaz. Üretim build'inde misafir sekmesinin **olmadığı** kontrol edilir. Misafir akışı yalnızca `ENDLESSIA_DEV_API_BASE` ile derlenmiş bir geliştirme build'inde ve HTTPS bir geliştirme API'sine karşı test edilir.
- **AUTH-006 (U-1), her iki platformda gerçek cihazda:**

| # | Senaryo | Beklenen |
|---|---|---|
| SS1 | Yaz → oku → sil | Okunan değer yazılanla aynı; silindikten sonra okuma boş |
| SS2 | Uygulamayı kapat → aç | Değer korunuyor |
| SS3 | Uygulamayı sil → yeniden kur | Eski token kullanılmıyor (iOS: Keychain temizliği; Android: değer yok) |
| SS4 | Android yedekten geri yükleme (`adb backup`/cihaz taşıma) | Çözülemeyen değer temizleniyor, uygulama çökmüyor, giriş ekranına dönülüyor |
| SS5 | Başka depolarda token | `localStorage`, IndexedDB ve Preferences'ta token yok (Web Inspector / DevTools) |

## 7. Çevrimdışı senkronizasyon testleri

| # | Senaryo | Beklenen |
|---|---|---|
| O1 | Çevrimdışıyken günlüğü almak, sonra bağlanmak | Kuyruk gönderilir; sunucu ipucunu verir; yerel durum aynı kalır |
| O2 | Çevrimdışıyken kod girmeye çalışmak | Onayla devre dışı; "Bağlantı gerekli" |
| O3 | Çevrimdışıyken mercekle yazıtı açmaya çalışmak | "Bağlantı gerekli"; durum değişmez |
| O4 | Kuyrukta 3 olay varken uygulamayı öldürmek, sonra açmak | Kuyruk IndexedDB'den yüklenip gönderilir |
| O5 | İki cihaz: A merceği alır, B (çevrimdışı) günlüğü alır, B bağlanır | Sunucu durumu ikisini de içerir; iki cihaz da tutarlı |
| O6 | Kuyruktaki olayın sunucuda reddedilmesi (ör. içerik değişmiş) | Yerel durum sunucu anlık görüntüsüne döner; kullanıcıya kısa not |
| O7 | Aynı olayın ağ hatası nedeniyle iki kez gönderilmesi | Tek etki |
| O8 | Token'ın süresi çevrimdışıyken dolmuş | Bağlanınca 401 → giriş ekranı; kuyruk korunur ve girişten sonra gönderilir |

## 8. Performans testleri

- **PERF-006 soak:** Debug yapısında `?soak=30` parametresiyle kamera sonsuz modda önceden tanımlı bir rotayı izler. Her 10 sn'de overlay metrikleri konsola JSON olarak yazılır; bitince özet çıkar (ortalama FPS, p95, heap ve doku baytının başlangıç ve bitiş değerleri).
- **Bölüm modu:** 5 oda için aynı ölçüm; hedef 07 §1.
- **Worker:** `wrangler tail` ile 100 `actions` isteğinde CPU süresi dağılımı.

## 9. Regresyon testleri

| Alan | Nasıl korunur |
|---|---|
| Web modları (`/world`, `/map`, `/game`) | QA-002 golden testleri + her motor değişikliğinde 3 mod için elle duman testi |
| Oyun modu puanı ve gizli nesne | `shared/game` birim testleri (`pick`, `hint`, `score`) |
| Worker statik dosyaları | `npm run build` sonrası `dist/index.html` ve `wrangler.toml` `[assets]` değişmedi kontrolü |
| Sızıntı | Canary taraması her build'de |

## 10. Sessiz Gözlemevi — tam test senaryoları

| ID | Senaryo | Adımlar | Beklenen |
|---|---|---|---|
| CH001-T01 | Mutlu yol | Merceği bul → günlüğü al → mercekle yazıtı aç → 2714 gir → kaydı al | Bölüm tamamlandı; `record-meridian-001` kayıtlarda |
| CH001-T02 | Ters sıra | Önce günlük, sonra mercek | Aynı sonuç |
| CH001-T03 | Merceksiz yazıt | Soluk izlere dokun | Yalnızca inceleme metni |
| CH001-T04 | Yanlış hedefe kullanmak | Merceği yıldız haritasına uygula | `use_no_effect`; durum değişmez |
| CH001-T05 | Yanlış tüp | `b-tube-1`'e dokun | İnceleme metni; envanter boş |
| CH001-T06 | Erken kod denemesi | Hiçbir ipucu yokken 1234 gir | Yanlış; `attempts=1` |
| CH001-T07 | Yanlış kod 3 kez | — | İpucu düğmesi vurgulanıyor |
| CH001-T08 | Kaba kuvvet | 31 deneme / 10 dk | 429 |
| CH001-T09 | Kilitli arşive girmek | Kamerayı A'nın NE kapısına sürmek | Kamera geçmiyor |
| CH001-T10 | İpucu hedefleri | Her aşamada seviye 1 ipucu iste | 05 §6 tablosuyla aynı hedef |
| CH001-T11 | İpucu seviye atlaması | Doğrudan seviye 3 iste | Reddediliyor |
| CH001-T12 | Kalıcılık | Merceği aldıktan sonra uygulamayı öldür ve aç | Envanterde mercek var, aynı alan |
| CH001-T13 | Idempotent kod | Doğru kodu 2 kez gönder | `already_solved`; arşiv açık |
| CH001-T14 | Sızıntı | `dist-mobile` taraması | Canary, `2714` ve yazıt dizisi yok |
| CH001-T15 | Çözücü | Otomatik oynanış | Tamamlanıyor, döngü yok |
| CH001-T16 | Tamamlanmış bölüme dönmek | Bitirdikten sonra bölümü aç | Bütün kapılar açık, kayıt alınmış |
| CH001-T17 | Koleksiyon nesnesi | Kartpostalı bul | Koleksiyona eklendi; puzzle zincirini etkilemiyor |
| CH001-T18 | Çevrimdışı karma | O1 + O2 + O3 | §7'deki gibi |
