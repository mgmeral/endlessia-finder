# PO Kararı — Kimlik Doğrulama Ertelendi (2026-12-05)

| | |
|---|---|
| Tarih | 2026-12-05 |
| Dal / HEAD | `v26.11.24` @ `fd00b0b`. **Commit, push, PR yok.** |
| Kaynak | Ürün sahibinin "Product Owner Decision — Authentication Deferred" talimatı |
| Önceki karar | Aynı gün: "(b) mevcut plan: MOB-002 → M3 → M4". **Bu karar onun yerini alıyor.** |

## 1. Karar

Google ve Apple girişi **ilk oynanabilir sürümden sonraya** ertelendi. Bir sonraki büyük hedef **oynanabilir dikey dilim**: puzzle motoru + Bölüm 001 Sessiz Gözlemevi + yerel ilerleme kaydı, MuMu Player'da baştan sona doğrulanmış.

**Yeni öncelik sırası:**
1. Oynanabilir mobil oyun
2. Puzzle motoru (M3'ün istemci/yerel kısmı)
3. Bölüm 001 — Sessiz Gözlemevi
4. Yerel ilerleme kaydı (giriş olmadan)
5. Bütün oynanışın MuMu Player'da doğrulanması
6. Google/Apple girişi ve ilgili native eklentiler: **ertelendi**
7. MOB-002 auth entegrasyonu: **ertelendi**, oynanış gerektirmedikçe

**PO'nun birincil kabul ölçütü:** gerçekten oynanabilir bir mobil gizem oyunu. Kimlik doğrulama sisteminin tamamlanması değil.

## 2. Kurallar

| Kural | Uygulama |
|---|---|
| Google OAuth client yapılandırmasına zaman harcanmaz | `GOOGLE_NATIVE_CLIENT_IDS` (§5 madde 1b) artık bekleyen bir PO işi değil; ertelendi |
| AUTH-004 ve AUTH-006 şimdi yapılmaz | İkisi de ⏸ |
| AUTH-002 backend kodu, testleri ve belgeleri korunur | `worker/google.ts`, `tests/worker/google.test.ts`, rapor aynen duruyor; `npm run check` onları çalıştırmaya devam ediyor |
| Üretimde misafir oturumu yok | Bölüm modu ağa hiç çıkmıyor; misafir oturumu açmıyor. Geliştirme build'indeki misafir dünyası (MOB-001.10, M-2) değişmedi. |
| Yerel prototip ilerlemesi giriş olmadan çalışır | `@capacitor/preferences` ile cihazda; hesap yok |
| Gelecekteki auth entegrasyon noktası temiz kalır | Oynanış yalnızca `ChapterAuthority` arayüzüyle konuşur. Bugün `LocalAuthority`; ileride `RemoteAuthority` (API-003 + bearer) aynı arayüzü uygular. İlerleme deposu `ProgressStore` arayüzünün arkasında. |
| Yol haritası ve durum belgeleri güncellenir | 08, 00, `DEVAM-NOTU.md` |

## 3. Bu kararın uygulamadaki sonuçları (mühendislik kararları)

| ID | Karar | Neden | Geri dönüş |
|---|---|---|---|
| VS-1 | Puzzle değerlendirmesi prototipte **cihazda** yapılır (`LocalAuthority`). Motor `shared/puzzle/` altında saf TypeScript; ileride Worker aynı motoru çalıştırır (03'teki tasarım). | Giriş yokken sunucuya bağlı ilerleme olamaz | `RemoteAuthority` eklenir, oynanış kodu değişmez |
| VS-2 | Bölüm sırları (kod, hedefler, yazıt sırası, ipucu metinleri) prototipte **istemci paketinde**. 05 §11 madde 3 (sızıntı testi) ve PUZ-006 sunucu otoritesine kadar **ertelendi**. | Yerel otorite cevapları bilmek zorunda | Sırlar `shared/content/chapters/chapter-001/secret.ts` adlı tek dosyada; RemoteAuthority ile Worker'a taşınır |
| VS-3 | API-001…004 (D1 tabloları, bölüm API'si) ertelendi | Sunucuya ilerleme yazılmıyor | Auth döndüğünde |
| VS-4 | Hız sınırı (05 §5, API-004) yerelde uygulanmaz; yalnızca 3 yanlış denemeden sonra ipucu vurgusu var | Sunucu yok; kaba kuvvete karşı korunacak bir sır da yok (VS-2) | API-004 |
| VS-5 | Önizleme ve misafir dünyası (MOB-001 ekranı) silinmedi; Profil'den açılan "Sonsuz dünya önizlemesi" olarak duruyor. Keşif sekmesi artık bölümü gösteriyor. | Çalışan kod silinmez | — |
| VS-6 | Çevrimdışı kısıtları (05 §5 "Bağlantı gerekli", 05 §7) prototipte geçerli değil: her şey cihazda çalıştığı için bölüm tamamen çevrimdışı oynanır | Sunucu yok | RemoteAuthority ile 05 §7 geri gelir |

## 4. Ertelenenler

AUTH-004, AUTH-005, AUTH-006, AUTH-007, MOB-001.11, API-001…004, PUZ-006, OFF-001…003 (yerel kayıt zaten çevrimdışı), SEC-008'in giriş kısmı. Biten auth işleri (API-005, AUTH-001/002/003, SEC-006/007) yerelde duruyor, yayına alınmadı.

**Faz 1 çıkış ölçütü** (08) değişmedi; yalnızca sırası değişti. Giriş ve iki platformda gerçek cihaz testi Faz 1 kabulü için hâlâ gerekli. Dikey dilimin kabulü MuMu'dadır ve **gerçek cihaz testi yerine geçmez**.
