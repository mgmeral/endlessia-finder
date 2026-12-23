# VS-007.2: Dikey dilimin MuMu'da oynanması

> Tarih: 2026-12-05 · Kullanıcı izni: "mobil teste başlayabilirsin pc müsait"
> Hedef: **MuMu Player 6.8.5 emülatörü, gerçek cihaz değil.** Android 15, 900×1600, dil İngilizce.
> Derleme: `npm run cap:sync` → `gradlew assembleDebug` → `adb install -r`, ardından `pm clear` ile temiz başlangıç.
> Yöntem: adb dokunuşları ve ekran görüntüleri. Görüntüler commit edilmedi; oturumun scratchpad klasöründe.
> Kod değişmedi.

## Sonuç

Bölüm 1 baştan sona yalnızca dokunarak bitti. Çözümü bilen biri için süre 3 dakika; ipucu kullanılmadı.

Bu sonuç **emülatörde ve tek kişiyle** alındı. Oynanış süresi ve zorluk hedefleri (BL-G1, BL-G2) ölçülmüş sayılmaz.

| Adım | Sonuç |
|---|---|
| İlk açılış, giriş ekranı, "Start" | ✅ |
| Odaların çizimi, kapalı arşivin sisi | ✅ |
| Atölye: lacivert tüpe dokunmak pirinç merceği veriyor | ✅ |
| Kütüphane: astronomi günlüğü, "Read" ile belge açılıyor | ✅ |
| Envanterden "Use" → kullanma şeridi → gözlem odasındaki izler → yazıt sırası | ✅ |
| Tuş takımı: yanlış kod ("The lock clicked but did not open."), ardından 2714 | ✅ |
| Arşivin açılması: sis kalkıyor, kapı açılıyor, kamera arşive kayıyor | ✅ |
| Cam kasa → "Take" → bölüm sonu ekranı (süre, ipucu, koleksiyon) | ✅ |
| Uygulamayı kapatıp açmak: arşiv açık, kasa boş, yazıt görünür, başlıkta "Archive" yazıyor | ✅ |
| Kayıtlar ekranı: kayıt ve "Completed" etiketi | ✅ |
| Profil → "Restart chapter" → onay → giriş ekranı ve kapalı arşiv | ✅ |
| İpucu paneli: Direction, ardından "Show: Logic" düğmesi | ✅ |
| Android geri tuşu açık paneli kapatıyor | ✅ |
| Süs nesnesine (pencere) dokunmak → "Nothing interesting here." | ✅ beklenen davranış (BL-U1) |

## Bulgular

| # | Bulgu | Önem | Not |
|---|---|---|---|
| P-1 ✅ VS-008 | **Başlık sık sık "Chapter 1"e düşüyor.** Bir nesneye dokunulduğunda kamera o nesneye odaklanıyor (`focus`). Nesne kapalı arşivin duvarındaysa, ya da oyuncu kamerayı boşluğa kaydırdıysa, kamera merkezi açık bir odanın üstünde kalmıyor; `onCell` de alan adını sıfırlıyor (D-5 düzeltmesinin yan etkisi). Gözlenen durumlar: salondaki tuş takımı (bölümün ana puzzle'ı), atölye masası, gözlem odasının önü. | Orta (UX) | Kodla düzeltilebilir: alan adı yalnızca açık bir odaya geçilince değişsin, kapalı bir oda ya da boşluk son adı korusun. Kayıt davranışı aynı kalır. |
| P-2 ✅ VS-008 | **Başlık yanlış odayı gösteriyor.** Gözlem odasının duvarındaki izlere dokununca kamera duvarın öbür yanına geçiyor ve başlıkta "Workshop" yazıyor. | Düşük–Orta (UX) | Kodla düzeltilebilir: bir seçim sonrası başlık, seçilen nesnenin odasını göstersin (`onPick` oda koordinatını zaten veriyor). |
| P-3 (açık, BL-V3) | Kamera, ekranın yarısı boşluk olacak şekilde durabiliyor (U-7, BL-V3). Görüntüde boşluk yatay çizgili bir desen olarak görünüyor. | Düşük (görsel) | Motor kuralı; değiştirilmedi. |
| P-4 (açık, BL-U8) | Oyun ekranında "Diagnostics" düğmesi görünüyor. | Düşük | Kodda koşulsuz (`ChapterScreen.tsx:258`); yayın derlemesinde de görünür. MOB-001'den kalan teşhis düğmesi. Gizlenip gizlenmeyeceği PO kararı. |

## Ne doğrulanmadı

- Gerçek cihaz, iOS, Türkçe arayüz (cihaz dili İngilizce).
- Haptik (emülatörde hissedilmiyor).
- Pinch zoom (yalnızca `+` ve `−` düğmeleri denendi).
- Ekran okuyucu.
- Başka oyuncularla süre ve zorluk.

**Bu oturum dilimi görsel ya da oynanış olarak kabul etmez; karar PO'nundur.**
