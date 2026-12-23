# 07 — Mobil Performans ve Güvenlik

## 1. Bütçeler (ölçülebilir hedefler)

| Metrik | Orta segment (ör. Pixel 7a, Galaxy A55, iPhone 13) | Düşük segment (ör. Galaxy A15, 4 GB) | Nasıl ölçülür |
|---|---|---|---|
| Kare süresi | p95 ≤ 16,7 ms (60 FPS) | p95 ≤ 33 ms (30 FPS), "low" kalite kademesi | PERF-001 overlay (`ticker.deltaMS` halka tamponu), Chrome uzaktan hata ayıklama ve Safari zaman çizelgesi |
| Dokunuş → görsel yanıt | ≤ 100 ms | ≤ 150 ms | Overlay olay zaman damgası |
| JS heap (bölüm modu, sabit durum) | ≤ 120 MB | ≤ 90 MB | `performance.memory` (Android WebView), Safari Web Inspector Memory |
| Tahmini doku belleği | ≤ 96 MB | ≤ 64 MB | `TextureCache` bayt sayacı (`w × h × 4 × res²`) |
| Bölüm soak testi: 10 kez bölüme giriş/çıkış + 15 dk gezinme sonrası doku sayısı ve heap | Başlangıç değerine göre ≤ %5 (doku), GC sonrası ≤ %10 (heap) | aynı | PERF-009 (ADR-011: sonsuz mod mobil MVP'de yok; 30 dk sonsuz keşif soak'ı P3'e ertelendi) |
| Soğuk açılış → etkileşim | ≤ 3 sn | ≤ 5 sn | `performance.now()` + native log |
| Mobil başlangıç JS'i (gzip) | ≤ 350 KB | aynı | Vite build raporu |
| Worker CPU (actions) | p95 ≤ 5 ms | — | Workers Logs / `wrangler tail` |

Referans cihazlar ve WebView sürümleri test raporuna yazılır. Ölçülmeyen bir değer "doğrulandı" sayılmaz.

## 2. Cache stratejisi

**Mevcut sorun** (01 bulgu 4): `propSprite`, `personCanvas` ve `landmarkSprite` cache'leri sınırsız. Doku `WeakMap`'i canvas'a bağlı olduğu için dokular da hiç serbest kalmıyor. Masaüstünde ölçüldü: 70 sn sonsuz keşifte 4.920 → 15.182 doku (MOB-001 raporu §10.2).

**Öncelik (ADR-011, 2026-11-24):** Mobil MVP yalnızca bölüm tabanlı olduğu için tam `TextureCache` (aşağıdaki tasarım, PERF-002) **P3'e** ertelendi; sonsuz mod mobile gelirse zorunlu olur. MVP için yeterli olan önlem **PERF-009 (P2):**
- `ChapterSource` dışında hücre kaynağı yok. Ziyaret katmanı kapalı (ENG-002) olduğundan benzersiz prop anahtarı sayısı bölüm içeriğiyle sınırlı.
- Bölümden çıkışta (bölüm listesine dönüş) modül düzeyindeki prop/person cache'leri `clearSpriteCaches()` ile boşaltılır ve dokuları `destroy(true)` edilir.
- Bölüm soak testi (§1). Sorun bu, eksikliği bu kadar; **düzeltilmiş sayılmaz**.

Aşağıdaki tasarım P3 için korunuyor:

**Tasarım:** `src/iso/textureCache.ts`
```ts
class TextureCache<V extends { textures: Texture[]; bytes: number }> {
  constructor(private maxBytes: number) {}
  acquire(key: string, build: () => V): V   // refCount++, LRU'dan çıkar
  release(key: string): void                // refCount--, 0 ise LRU'ya girer
  // bütçe aşılırsa: LRU'nun en eskisinden (refCount=0) başlayarak texture.destroy(true) + canvas bırakılır
}
```
- `RoomView` kurulurken kullandığı anahtarları `acquire`, yok edilirken `release` eder. Ekranda kullanılan bir doku asla silinmez.
- Bütçe kalite kademesinden gelir (high 96 MB, low 64 MB).
- Hücre verisi: `CellSource` uygulamaları, kameraya 3 chunk'tan uzak hücreleri bırakır (PERF-003). Bölüm modunda 5 hücre olduğu için bu sorun yok.
- `shadeCache` (`raster.ts:34`) küçük ve sınırlı bir renk kümesi tutuyor; değişmez.

## 3. Doku ve sprite yaşam döngüsü

| Olay | Eylem |
|---|---|
| Oda görünür oldu | `RoomView` kurulur, bake dokusu üretilir (oda başına tek doku), prop dokuları `acquire` edilir |
| Oda ekrandan çıktı | `container.destroy({children:true})`, `bake.destroy(true)`, prop dokuları `release` edilir |
| Durum değişti (bölüm) | `invalidate(x,y)`: yalnızca o oda yeniden kurulur |
| Arka plana geçiş | `ticker.stop()`. Doku silinmez; geri gelişte anında devam edilir. |
| Bellek uyarısı (iOS) | Gelecekte native köprü (P3). Şimdilik bütçe sınırı yeterli. |
| `webglcontextlost` | `preventDefault()`, ticker durur, sayaçlar sıfırlanır |
| `webglcontextrestored` | Doku cache'i boşaltılır, görünen odalar `invalidate` edilir (canvas kaynakları yeniden yüklenir) |

**Nesne havuzu:** Sprite havuzu yalnızca ölçüm gerekli gösterirse eklenir. Kurulum zaten karede bir odayla sınırlı (`IsoEngine.frame`). Kör optimizasyon yapılmaz.

## 4. Render hedefleri ve kalite kademeleri

| Kademe | `resolution` | Ziyaret katmanı / ambient | Toz efekti | Ne zaman |
|---|---|---|---|---|
| high | `min(dpr, 2)` | açık (sonsuz mod) | açık | Varsayılan |
| medium | `min(dpr, 1.5)` | yarı yoğunluk | açık | p95 > 20 ms, 5 sn boyunca |
| low | 1 | kapalı | kapalı | p95 > 28 ms ya da kullanıcı seçimi |

Kademe düşürme otomatiktir, yükseltme yapılmaz (titreşimi önlemek için). Kullanıcı ayarlardan sabitleyebilir.

## 5. Güvenlik

### 5.1 Hemen yapılacaklar (mobilden bağımsız, P0)
1. **SEC-001:** Google Cloud Console'da OAuth istemcisinin secret'ı yenilenir (eski secret `09d5a23` commit'inde geçmişte duruyor). Yeni değer `wrangler secret put GOOGLE_CLIENT_SECRET` ile girilir. Geçmişteki `SESSION_SECRET`'in yayındaki Worker'da kullanılmadığı doğrulanır; kullanılıyorsa o da değiştirilir. Bu bütün oturumları düşürür, ve bu kabul edilebilir.
2. **History temizliği (U-3, PO kararı 2026-11-29):** Secret'ın yenilenmesi **zorunlu** (SEC-001). Proje yerel kaldığı için git geçmişi şimdilik **yeniden yazılmaz**. Faz 1 boyunca mevcut deponun geçmişi değiştirilmez (STR-1).

   **Kalan risk (yenilemeden sonra da geçerli):**

   | Risk | Ne zaman ortaya çıkar | Etki | Önlem |
   |---|---|---|---|
   | Eski Google client secret (`09d5a23`) geçmişte okunabilir | Depo paylaşılırsa, uzak bir sunucuya gönderilirse, zip/yedek olarak dağıtılırsa (iOS için Mac'e taşınan arşiv dahil: arşiv `.git` klasörünü içerir) | SEC-001 tamamlandıysa eski değer işe yaramaz. **Yenilenmediyse** OAuth istemcisi adına token değiş tokuşu yapılabilir. | SEC-001'i dağıtımdan önce tamamlamak. Mac'e taşınan arşiv yalnızca PO'nun kendi makineleri arasında kalır. |
   | Geçmişte başka bir secret ya da kişisel veri olabilir | Aynı | Bilinmiyor; yalnızca bilinen secret tarandı | Depo herhangi bir yere paylaşılmadan önce tam geçmiş taraması (`gitleaks` ya da eşdeğeri) |
   | Faz 2'deki temiz depo | Faz 2 | Yeni depo temiz geçmişle başlar ve bu riski kalıcı olarak kapatır | Yeni depoya yalnızca onaylanmış kod taşınır, geçmiş taşınmaz |

   **Yeniden değerlendirme tetikleyicisi:** Mevcut depo, PO'nun kendi makineleri dışında herhangi bir yere (GitHub, bir iş ortağı, bir CI servisi) paylaşılmadan önce. O noktada `git filter-repo` ile temizlik ya da Faz 2'deki temiz depoya geçiş zorunlu hale gelir. İkisi de ayrı PO onayı ister.

### 5.2 Kimlik doğrulama
- **Bearer token (ADR-012, PO onaylı).** Web çerezle devam eder.
- Mobil token güvenli depoda tutulur: iOS Keychain (en az `afterFirstUnlock`, iCloud senkronizasyonu kapalı) ve Android Keystore anahtarıyla şifrelenmiş değer. `localStorage`, IndexedDB ve `@capacitor/preferences` içinde token **tutulmaz**. **U-1 (PO onaylı, 2026-11-29):** `capacitor-secure-storage-plugin` 0.14.2, şu şartla: Android **ve** iOS'ta gerçek cihazda doğrulanmalı. Doğrulama senaryoları (AUTH-006; 09 §6.1):
  - yaz, oku, sil
  - uygulamayı kapatıp açınca değer korunuyor
  - uygulama silinip yeniden kurulunca eski token kullanılmıyor (iOS Keychain temizliği, aşağıda)
  - Android yedekten geri yükleme sonrası çözülemeyen değer temizleniyor
  - token `localStorage`, IndexedDB ve Preferences'ta yok

  Senaryolardan biri bir platformda geçmezse eklenti o platform için reddedilir ve PO'ya alternatif sunulur.
- **Uygulama silinip yeniden kurulduğunda** (MOB-002'de ele alınacak):
  - iOS Keychain kayıtları uygulama silinince **silinmez**. Önlem: `@capacitor/preferences`'a (UserDefaults, silmeyle temizlenir) bir "ilk açılış" işareti yazılır. İşaret yoksa açılışta Keychain'deki token silinir; ardından sunucudaki oturum süresi dolunca kendiliğinden temizlenir.
  - Android `android:allowBackup="true"` (`AndroidManifest.xml:5`, Capacitor şablonu). Auto Backup şifreli değeri geri yükleyebilir; Keystore anahtarı yedeklenmediği için değer çözülemez. Önlem: güvenli depo dosyasını `dataExtractionRules` / `fullBackupContent` ile yedek dışında bırakmak ya da `allowBackup="false"` yapmak.
- Sağlayıcı token doğrulaması: 06 §4.1.1 (JWKS, `iss`, `aud` = web client ID, `azp`, `exp`/`iat` ±60 sn, `email_verified`, `nonce`).
- Opak token 32 bayt `crypto.getRandomValues`; D1'de yalnızca SHA-256 hash'i saklanır. **Süreler (ADR-012):** kayıtlı hesap 30 gün boşta kalma + 180 gün mutlak; misafir 180 gün boşta kalma. `last_seen_at` en fazla 24 saatte bir güncellenir.
- OAuth `state` ve Apple `nonce` karşılaştırmaları `crypto.subtle.timingSafeEqual` ile yapılır. Not: mevcut web akışı `state` değerini `!==` ile karşılaştırıyor (`worker/index.ts:115`). Risk düşük, ama SEC-010 ile düzeltilmesi önerilir.
- Hesap kurtarma: Google ya da Apple hesabının kendisi. Misafir hesabı kurtarılamaz; bu arayüzde açıkça söylenir ("Misafir ilerlemen yalnızca bu cihazda. Kaybetmemek için giriş yap.").

### 5.3 API
- CORS allowlist (ADR-012): yalnızca `https://localhost` (Android) ve `capacitor://localhost` (iOS); `GET/POST/DELETE`; `Authorization, Content-Type`; credentials yok; joker yok. Yayındaki Worker bugün preflight'a 404 dönüyor (2026-11-24). MOB-001'deki CapacitorHttp bu açığı geçici olarak kapatıyor. **Kaldırma şartı (PO, 2026-11-29):** CORS (API-005) ve bearer auth (AUTH-001) Android **ve** iOS'ta `CapacitorHttp: { enabled: false }` ile çalıştığı gösterilmeden kaldırılmaz (MOB-001.11).
- **Misafir ve üretim API'si (U-9, PO kararı 2026-11-29):** Native testlerde üretim API'sinde misafir girişi kullanılmaz. Üretim mobil build'inde misafir kodu derleme anında çıkarılmış durumda (MOB-001.10). Geliştirme build'i yalnızca açıkça verilen bir geliştirme API'siyle (`ENDLESSIA_DEV_API_BASE`, HTTPS) derlenir; `endlessia.fun` verilirse build reddedilir. Web çerezi `SameSite=Lax` + `HttpOnly` + `Secure` olarak kalır.
- Durum değiştiren uç noktalar POST/DELETE. Bearer isteklerinde CSRF riski yok; çerezli isteklerde `SameSite=Lax` ve JSON gövdesi gerekliliği ile korunuyor.
- Bütün girdiler Zod ile doğrulanır. Gövde boyutu en fazla 16 KB.
- Rate limit (06 §5) ve domain sınırları.
- **Güvenlik başlıkları (SEC-005):** Worker yanıtlarına ve mevcut `public/_headers` dosyasına (bugün yalnızca cache başlıkları var) şunlar eklenir: `Content-Security-Policy` (default-src 'self'; img-src 'self' data: https://upload.wikimedia.org; connect-src 'self' https://*.wikipedia.org; font-src fonts.gstatic.com; style-src 'self' fonts.googleapis.com 'unsafe-inline'), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `frame-ancestors 'none'`. CSP önce `Report-Only` olarak açılır.

### 5.4 İstemci manipülasyonu ve yeniden oynatma
| Tehdit | Önlem |
|---|---|
| Bundle'dan cevap okuma | Cevaplar `worker/content/*.secret.ts` içinde; Vite eklentisi ve sızıntı testiyle korunuyor (PUZ-006) |
| Yerel kaydı (IndexedDB) değiştirme | Sunucu otoriter. Yerel durum yalnızca gösterim için; açılışta sunucu anlık görüntüsü esas alınır. |
| "Çözüldü" göndermek | API böyle bir alan kabul etmiyor; yalnızca niyet gönderiliyor |
| Eski bir başarılı isteği tekrar göndermek | `event_id` idempotency. Aynı sonuç döner, yeni bir etki oluşmaz. |
| Kaba kuvvetle kod deneme | 1,5 sn ve 30/10 dk sınırı |
| Deep link ile yetkisiz eylem | MVP'de deep link yok. Eklenirse yalnızca navigasyon yapabilir, durum değiştiremez. |
| Sertifika ve ağ | Yalnızca HTTPS. Android `usesCleartextTraffic=false`, iOS ATS varsayılanı. Certificate pinning **yapılmaz**; Cloudflare sertifika rotasyonu uygulamayı kırabilir. |

## 6. Çevrimdışı riskler
| Risk | Etki | Önlem |
|---|---|---|
| iOS'un WebView depolamasını silmesi | Gönderilmemiş kuyruk kaybolur | Kuyruk küçük ve sık gönderiliyor; arka plana geçişte gönderilir; sunucu otoriter |
| Saat kayması | İstemci zaman damgaları güvenilmez | Sunucu kendi saatini kullanır |
| Uzun çevrimdışı süre + içerik güncellemesi | `content_outdated` | İçerik yeniden çekilir; bilinmeyen olaylar atılır, kullanıcıya not gösterilir |

## 7. Gizlilik

- Toplanan veri: Google'dan ad + e-posta, misafir için hiçbir şey. Oyun ilerlemesi. IP'den kaba ülke ve konum **saklanmaz** (mevcut davranış).
- `users.age` sütunu artık doldurulmuyor (TD-8). Yeni girişlerde NULL kalıyor; eski değerler SEC-006 kapsamında temizlenebilir (kullanıcı onayıyla, veri silen bir migration olduğu için).
- Gizlilik politikası sayfası ve Play Data Safety / App Store Privacy formları SEC-008'de hazırlanır.
- Sentry: `sendDefaultPii: false`, kullanıcı kimliği yerine rastgele kurulum kimliği.

## 8. Hesap silme
- Uygulama içinde: Profil > Hesabı sil → onay → `DELETE /api/me` → yerel veri temizlenir → açılış ekranı.
- Web'de: `https://endlessia.fun/account/delete` (giriş yapılmış ise aynı işlem). Google Play, uygulama dışında erişilebilen bir silme bağlantısı istiyor.
- Silme anında ve kalıcıdır; yumuşak silme yok. Liderlik tablosundaki satırlar da silinir.

## 9. Mağaza uyumu

| Gereksinim | Kaynak | Plan |
|---|---|---|
| Uygulama içi hesap silme | [Apple 5.1.1(v)](https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion), [Google Play](https://support.google.com/googleplay/android-developer/answer/13327111) | SEC-006 |
| Web'de silme bağlantısı + Data safety formu | Google Play | SEC-006, SEC-008 |
| Üçüncü taraf giriş varsa eşdeğer gizlilik dostu giriş | App Store Guideline 4.8 | AUTH-005 Sign in with Apple |
| Xcode 26 ile derleme | [Apple / Capawesome](https://capawesome.io/blog/xcode-26-requirement-for-capacitor-apps/) | MOB-001 |
| Hedef API (Android) | Capacitor 8: compileSdk/targetSdk 36, minSdk 24 | MOB-001 |
| Android 16 geniş ekran yön kuralı | API 36 hedefleyen uygulamalarda sw ≥ 600dp ekranlarda `screenOrientation` yok sayılır; `android:appCategory="game"` olan uygulamalar muaf ([Android](https://developer.android.com/develop/adaptive-apps/guides/app-orientation-aspect-ratio-resizability)) | MOB-001.10 (`appCategory="game"`) |
| Yaş derecelendirmesi formu | Her iki mağaza | MOB-012. İçerik şiddet içermiyor; öngörülen 4+ / PEGI 3. |
| Gizlilik politikası URL'si | Her iki mağaza | SEC-008 |
