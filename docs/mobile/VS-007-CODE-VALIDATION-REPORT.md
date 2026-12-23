# VS-007 — Dikey Dilim: Kod Düzeyinde Doğrulama Raporu

| | |
|---|---|
| Tarih | 2026-12-05 |
| Dal / HEAD | `v26.11.24` @ `fd00b0b`. **Commit, push, PR yok.** Bütün değişiklikler çalışma ağacında. |
| Kaynak | PO düzeltmesi "VS-007": doğrulama yalnızca kaynak kod, otomatik test ve statik inceleme ile |
| Kapsam | VS-001…VS-006 (`DECISION-2026-12-05-AUTH-DEFERRED.md`, 08 §VS) |
| **Sonuç** | **Kod düzeyinde doğrulandı. Dikey dilim oynanabilir ya da kabul edilmiş DEĞİLDİR.** PO onayı bekleniyor. |

## 1. Doğrulama durumu (tek bakışta)

| Alan | Durum | Kanıt |
|---|---|---|
| Otomatik testler | ✅ **Geçti** | `npm test`: 20 dosya, **288 test + 1 todo** (önceki 209'dan +79) |
| Tip kontrolü | ✅ **Geçti** | `npm run typecheck` (istemci, Worker, Worker testleri) |
| Tam kontrol | ✅ **Geçti** | `npm run check`, çıkış kodu 0 (typecheck + test + web build + mobil build) |
| Mobil build | ✅ **Geçti** | `npm run build:mobile`; `mobile-*.js` 1.651 KB, gzip 583 KB |
| Statik kod incelemesi | ✅ **Yapıldı**; 4 gerçek kusur düzeltildi (§4) | Bu rapor |
| Görsel davranış | ❌ **TEST EDİLMEDİ** | Prop'lar, duvar sanatı, yerleşim, sis ve animasyonlar hiç görülmedi |
| Gerçek oynanış | ❌ **TEST EDİLMEDİ** | Kimse dokunarak oynamadı; süre ve zorluk bilinmiyor |
| Native cihaz davranışı | ❌ **TEST EDİLMEDİ** | Android/iOS, WebView, haptik, Preferences'ın cihazda kalıcılığı, geri tuşu |
| Emülatör | ❌ Kullanılmadı (PO kararı) | APK kurulmadı, ekran görüntüsü alınmadı |

> **Not (dürüstlük):** Bu düzeltmeden önceki oturumda MuMu Player `MuMuManager control -v 0 launch` ile başlatılmıştı. Hiçbir şey kurulmadı ya da çalıştırılmadı. Emülatör açık kaldıysa elle kapatılabilir; bu turda ona dokunulmadı.

## 2. Otomatik testler

| Dosya | Test | Ne doğruluyor |
|---|---|---|
| `tests/puzzle/engine.test.ts` | 34 | Requirement ve Effect kayıt defterleri (her tür, idempotent); motorda tip başına `switch` yok; `apply` saf (girdi state değişmiyor); 5 puzzle tipi; kilit: yanlış, biçimsiz, doğru, tekrar; kapalı alan; bölüm sonunun bir kez bildirilmesi; **17 negatif içerik testi** (PUZ-002 ≥ 10); döngü reddi; ipucu hedefi ve seviye sırası; çözücü (başarılı ve takılan) |
| `tests/puzzle/chapter001.test.ts` | 13 | Bölüm 1 geçerli; topolojik sıra 05 §4.3 ile aynı; **çözücü bölümü 5 eylemde bitiriyor** (6 düğüm); 05 §6 özel ipucu durumu; 05 §7 kenar durumları; metin değişimleri; iki dilde eksik anahtar yok; haritada her etkileşim nesnesi var; kapılar 05 §2 tablosuyla aynı; yazıt yalnızca reveal verisinden çiziliyor; eşyalar ön şeridin dışında |
| `tests/mobile/progress.test.ts` | 18 | **Kaydet ve devam et:** envanter, günlük, bayraklar, denemeler, ipuçları ve oda yeniden açılışta korunuyor; bölüm birden çok yeniden açılışla bitiyor ve bitmiş kalıyor; baştan başlatma; değişiklik yoksa yazılmıyor; 8 bozuk ya da yabancı kayıt türü temiz başlangıca düşüyor; `migrate` kancası; depolama hata verirse oyun sürüyor; `ChapterSource`: kilitli arşive giriş yok, açılınca giriş var, yalnızca değişen odalar yeniden çiziliyor |
| `tests/mobile/flow.test.ts` | 4 | **Bütün oynanış, ekranın kullandığı yoldan:** harita pick kimliği → `actionForPick` → `LocalAuthority` → `inspectView`; kullanma modu (yanlış hedef, doğru hedef, moddan çıkış); 3 yanlış koddan sonra ipucu vurgusu; aradaki üç yeniden açılış; bölüm sonu; bitmiş bölümde bütün kapılar açık; Profil'den sıfırlama arşivi yeniden kapatıyor; ipuçları ilerlemeyle değişiyor ve yeniden açılışta okunabiliyor |
| `tests/mobile/language.test.ts` | 10 | tr ve en: boş ya da kenarı boşluklu metin yok; İngilizcede Türkçe harf yok; hiçbir Türkçe metin İngilizcenin kopyası değil; **adalet testi:** iki dilde de kilit kodu yalnızca günlükteki sayı kelimeleri ve duvardaki sırayla elde ediliyor ve sırla aynı; sembol adları çizelgeyle tutarlı; kodu yalnızca seviye 3 ipucu söylüyor; uygulama metinlerinde iki dilde aynı anahtarlar ve aynı `{x}` yer tutucuları; diğer diller İngilizceye düşüyor |

Önceden var olan testlerin hepsi geçmeye devam ediyor: dünya determinizmi ve golden fixture, Worker/D1, auth, CORS, hesap silme, temizlik. `IsoEngine`, `bake.ts` ve `props.ts` değişiklikleri dünya üretimini değiştirmedi; golden testleri geçiyor.

**Testlerin kapsamadığı:** React bileşenlerinin render'ı (projede jsdom ya da Testing Library yok), Pixi çizimi, dokunma hareketleri, `IsoEngine`'in yeni kodu (`visitLayer`, `invalidate`, `glideTo`, duvar sanatı toleransı). Bunlar yalnızca statik olarak incelendi.

## 3. Statik inceleme

### 3.1 Puzzle motoru (`shared/puzzle/`)
- ✅ Saf ve DOM'suz; `worker/tsconfig.json` ile de tip kontrolünden geçiyor, yani Worker'da çalışmaya hazır.
- ✅ Tip başına dal yok: `requirementChecks`, `effectAppliers` ve `handlers` kayıt defterleri. Testle de korunuyor.
- ✅ Kilit cevabı sabit zamanlı karşılaştırılıyor; uzunluk ve biçim önce kontrol ediliyor.
- ⚠️ İlk eşleşen puzzle eylemi sahiplenir. Bir nesne iki puzzle'ın hedefi olursa içerikteki sıra belirler. Bölüm 1'de böyle bir durum yok; doğrulayıcı da bunu yakalamıyor (R-8).

### 3.2 Bölüm içeriği
- ✅ 6 puzzle düğümü, 31 etkileşim, 5 alan, 4 belge, 6 ipucu, 1 kayıt, 1 koleksiyon. Hepsi doğrulayıcıdan ve çözücüden geçiyor.
- ✅ 05'ten bilinçli sapmalar:
  - Mercek kullanıldıktan sonra tüketiliyor; envanterde gri görünüyor (04 §7 "işi bitmiş eşya grileşir").
  - Ek not: `clue-telescope-empty`.
  - Tezgâh 40×9 yerine mevcut `workbench` prop'unun 26×12 ölçüsünde; eşyalar onun üstünde.

### 3.3 Etkileşim akışı (`ChapterScreen`, `flow.ts`, `panels.tsx`)
- ✅ Dokunuşun kararı ekranda değil yetkilide veriliyor. Hangi nesnenin gizli hedef olduğunu istemci arayüzü bilmiyor; yerel prototipte sır yine de pakette (VS-2).
- ✅ Eylemler sıraya alınıyor: hızlı çift dokunuş aynı eski state'e iki eylem uygulamıyor.
- ✅ Kullanma modu: başarıda ya da eşya artık kullanılamıyorsa kapanıyor; yanlış hedefte açık kalıyor ve 05 §7 metnini gösteriyor.
- ✅ İpucu seviye 3 için onay isteniyor; seviye atlanamıyor (testli).

### 3.4 Yerel kayıt (`store.ts`, `authority.ts`)
- ✅ Bölüm başına tek JSON (`endlessia.progress.chapter-001`), format sürümü `SAVE_VERSION` ve `migrate` kancası.
- ✅ Yazmalar sırayla yapılıyor; hata oyunu durdurmuyor. Okunamayan kayıt temiz başlangıç demek.
- ⚠️ Bozuk kayıt sessizce sıfırlanıyor; oyuncuya söylenmiyor ve yedek tutulmuyor (R-6).
- ✅ Auth entegrasyon noktası: ekranlar yalnızca `ChapterAuthority` ile konuşuyor. Ağ ya da hesap kodu bölüm yolunda yok.

### 3.5 Mobil yerleşim ve dokunma (statik)
- ✅ Dokunma hedefleri: `.m-btn` en az 44×44 px; tuş takımı tuşları 58 px yüksekliğinde; ipucu ve kullanma modu düğmeleri 44 px.
- ✅ `touch-action: manipulation`: düğmelerde çift dokunma zoom'u yok. Sahnede `touch-action: none`.
- ✅ Güvenli alan: üst çubuk, sekme çubuğu, overlay'ler ve alt panel `env(safe-area-inset-*)` kullanıyor.
- ✅ Hareket azaltma: overlay, sallanma, nabız ve kart animasyonları `prefers-reduced-motion` ile kapanıyor; kamera kaydırması (`glideTo`, `focus`) atlıyor.
- ✅ Android geri tuşu: alt panel, overlay'ler ve tuş takımı `back` yığınına kayıtlı. `/world` sırasıyla Profil → Keşif → çıkış.
- ⚠️ Toast ve "Kullan" bandı uzun Türkçe metinde iki satıra iniyor (`max-width` var); görsel olarak denenmedi.

## 4. Bulunan ve düzeltilen kusurlar

| # | Kusur | Etki | Düzeltme |
|---|---|---|---|
| D-1 | Alt panel ve tam ekran katmanlar `.m-screen` (z 10) ve `.m-world` (z 15) içinde kendi yığın bağlamlarında kalıyordu; sekme çubuğu (z 20) onların **üstüne** çiziliyordu | Günlük'te açılan belgenin "Kapat" düğmesi, Profil'deki "Baştan başlat" ve önceden var olan "Hesabı sil" panelleri sekme çubuğunun altında kalırdı | `BottomSheet` ve `Overlay` artık `createPortal` ile `<body>`'ye çiziliyor |
| D-2 | Dokunma toleransı (`nearestPickable`) yalnızca zemin eşyalarına bakıyordu, duvar sanatına bakmıyordu | Bölümün en küçük ve en önemli hedefleri (tuş takımı 8×12 px, mühür, soluk izler) 22 px tolerans almıyordu (04 §4 kural 4) | Duvar sanatının ekrandaki kutusu da aranıyor. Yalnızca `tapTolerance > 0` iken, yani yalnızca mobil kabukta; web oyun modu değişmedi. |
| D-3 | Yazıt ikinci kez incelendiğinde sembol sırası gösterilmiyordu (yalnızca reveal anında) | Oyuncu kodu çözerken sırayı yeniden göremezdi; yalnızca Günlük'te kalırdı | `inspectView` reveal verisini her incelemede veriyor (testli) |
| D-4 | `useChapter.act` içinde eskimiş closure ile kullanma modu kapatılıyordu; ayrıca eşya artık geçersizse mod açık kalıyordu | Etkisiz ya da yanlış durumda kalan kullanma bandı | Satır kaldırıldı; karar `ChapterScreen` içinde: başarıda ya da `invalid` sonucunda mod kapanıyor |

Ayrıca ekran mantığı test edilebilir olsun diye `src/mobile/chapter/flow.ts`'e taşındı (`actionForPick`, `gainedLines`, `inspectView`, `lockNudge`). Davranış değişikliği yok; mimari aynı.

## 5. Kalan riskler (PO onayı için)

| # | Risk | Seviye | Not |
|---|---|---|---|
| R-1 | **Görsel sonuç bilinmiyor:** 11 yeni prop ve 8 duvar varlığı hiç görülmedi. Okunabilirlik, ölçek, outline, masa üstü eşyaların sıralaması (`p.lift`) ve duvar sanatının kapı ya da rafla çakışması belirsiz. | Yüksek | CH001-002'nin kabul ölçütü ("varsayılan zoom'da okunur") karşılanmadı |
| R-2 | **Gizli nesne fazla zor ya da fazla kolay olabilir:** tüp 8×3 adım, tezgâh üstünde iki boruyla yan yana. Parıltı 2 kare, 1 fps. | Yüksek | Oyun testi olmadan bilinemez |
| R-3 | **Gerçek oynanış ve süre:** 15–20 dk hedefi (05 §11.4) ve "4/5 kişi seviye 3'süz bitirir" ölçülmedi | Yüksek | CH001-010 |
| R-4 | **Native davranış:** Preferences'ın uygulama kapatma ve öldürme sonrası kalıcılığı, haptik, geri tuşu, `createPortal` ile odak ve ekran okuyucu yalnızca kodda doğru | Orta | Gerçek cihaz testi (Faz 1 kuralı 6) |
| R-5 | **Sırlar mobil pakette** (`2714` dahil, doğrulandı); web paketinde yok | Bilinen (VS-2) | Sunucu otoritesine kadar kabul edilmiş prototip ödünü |
| R-6 | Bozuk kayıt sessizce sıfırlanıyor | Düşük–Orta | İleride bir yedek anahtar ve bildirim eklenebilir |
| R-7 | Mobil paket 583 KB gzip (önce yaklaşık 550): bölüm kodu ve sanatı eklendi; landmark kodu hâlâ içeride | Orta | PERF-004 |
| R-8 | Aynı nesneyi hedefleyen iki puzzle'ı doğrulayıcı reddetmiyor | Düşük | Bölüm 1'de yok |
| R-9 | `IsoEngine` değişiklikleri (`visitLayer`, `invalidate`, `glideTo`, duvar toleransı) için birim testi yok (Pixi gerekir) | Orta | Statik inceleme. Web regresyonu: değişiklikler yalnızca yeni seçeneklerle devreye giriyor (`visitLayer !== false`, `tapTolerance > 0`); `p.lift` dünyada hiç kullanılmıyor. |
| R-10 | Önceden açık: MOB-002.3 tolerans protokolü, web oyun modu regresyonunun tarayıcıda denenmesi | Orta | DEVAM-NOTU §2.2 |
| R-11 | Yeniden açılışta kamera son odaya dönüyor, ama zoom ve oda içindeki tam konum dönmüyor | Düşük | 05 §11.6 "aynı alanda" karşılanıyor |

## 6. Değişen ve eklenen dosyalar (bu tur)

- **Yeni:** `src/mobile/chapter/flow.ts`, `tests/mobile/flow.test.ts`, `tests/mobile/language.test.ts`, bu rapor.
- **Değişen:**
  - `src/mobile/chapter/ChapterScreen.tsx`: `flow.ts` kullanıyor; D-3, D-4.
  - `src/mobile/chapter/useChapter.tsx`: D-4.
  - `src/mobile/chapter/panels.tsx` ve `src/mobile/components/BottomSheet.tsx`: D-1.
  - `src/iso/IsoEngine.ts`: D-2.
  - `src/mobile/strings.ts`: `mobileStringsFor`, test için.
  - `tests/mobile/language.test.ts`.

## 7. Karar

- Otomatik testler: **geçti**. Statik inceleme: **geçti**, 4 kusur düzeltildi.
- Görsel davranış, gerçek oynanış ve native cihaz davranışı: **TEST EDİLMEDİ**.
- **Dikey dilim oynanabilir ya da kabul edilmiş olarak işaretlenmedi.** VS-007'nin oynanış kısmı ve CH001-002/CH001-010 açık.
- Sıradaki adım PO onayına bağlı.
