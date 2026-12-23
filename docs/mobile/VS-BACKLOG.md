# Dikey Dilim: Açık Belirsizlikler (Backlog)

> Oluşturulma: 2026-12-05 · Kaynak: PO'nun VS-007.1 incelemesi
> Kaynak raporlar: `VS-007-CODE-VALIDATION-REPORT.md` (R-1…R-11), `VS-007-1-ENGINE-REGRESSION-REPORT.md` (U-1…U-9)

## Durum

- VS-007 ve VS-007.1 **kod doğrulaması düzeyinde onaylandı**. Buna 27 regresyon testi, iki kez çalıştırılan test paketi, 13 mutasyon kontrolü ve D-5/D-6 düzeltmeleri dahil.
- Dilim **görsel olarak kabul edilmedi**. **Oynanış olarak kabul edilmedi.** **Native davranış doğrulanmadı.** Ürün oynanabilir ya da yayına hazır **değil**.
- **Ürün temeli:** PO kararıyla şu anki dilim, yani çalışma ağacındaki VS-001…006 kodu ve VS-007/007.1 düzeltmeleri. PO notu buna "iki odalı dilim" diyor; kodda ise `shared/content/chapters/chapter-001/map.ts` beş oda tanımlıyor: giriş salonu, atölye, kütüphane, gözlem odası ve kilitli arşiv. Kapsam daraltılmadı; bu fark PO'ya soruldu.

Bu listedeki maddeler yalnızca kaydediliyor; hiçbiri yapılmaya başlanmadı. Bir maddenin yapılması için PO görevi gerekiyor.

"Doğrulama yolu" sütunu maddenin nasıl kapanabileceğini gösteriyor:
- **Kod:** emülatör olmadan, odaklı bir ürün iyileştirmesi olarak yapılabilir.
- **Görüntü:** ekran görüntüsü ya da gerçek ekran gerekiyor.
- **Cihaz:** native çalıştırma gerekiyor.
- **Oyuncu:** gerçek oyuncularla oyun testi gerekiyor.

## Görsel

| # | Belirsizlik | Kaynak | Doğrulama yolu |
|---|---|---|---|
| BL-V1 | 11 yeni prop ve 8 duvar varlığı hiç görülmedi. Okunabilirlik, ölçek, outline ve renk bilinmiyor. CH001-002'nin "varsayılan zoom'da okunur" ölçütü karşılanmadı. | R-1, U-1 | Görüntü |
| BL-V2 | Masa üstü eşyaların sıralaması (`p.lift`) ve duvar sanatının kapı ya da rafla çakışıp çakışmadığı | R-1 | Görüntü |
| BL-V3 | Kamera kapalı bir komşunun kenarında ya da boşlukta durabiliyor; o anda ekranın bir kısmı sis ya da boşluk. D-5 ve VS-008'den sonra başlık ve kayıt etkilenmiyor. Motor kuralı web'de de aynı. **Açık** (P-3, kamera yerleşimi). | U-7, VS-007.2 P-3 | Görüntü (rahatsız edici olup olmadığı) |
| BL-V4 | Animasyonlar, sisin kalkması, kameranın kayması | U-1 | Görüntü |

## UX

| # | Belirsizlik | Kaynak | Doğrulama yolu |
|---|---|---|---|
| BL-U1 | Etkileşimi olmayan süs nesnelerine (pencere, bitki) dokununca "Burada bir şey yok" çıkıyor; bu nesneler dokunuşu yutabiliyor. Bölüm 1'de küçük hedeflerin yakınında artık böyle bir nesne yok, ama yeni içerikte çıkabilir. | U-6 | Kod (içerik ya da ürün kararıyla) |
| BL-U2 | Bozuk kayıt sessizce sıfırlanıyor: oyuncuya söylenmiyor, yedek tutulmuyor. | R-6 | Kod |
| BL-U3 | Yeniden açılışta kamera son odaya dönüyor, ama zoom ve oda içindeki tam konum dönmüyor. | R-11 | Kod |
| BL-U4 | Pinch zoom, fare tekerleği, klavye ve basılı tutarak inceleme bölüm akışında test edilmedi. | U-3 | Kod (kısmen), Cihaz |
| BL-U5 | `createPortal` ile açılan panellerde odak ve ekran okuyucu davranışı | R-4 | Cihaz |
| BL-U7 | MuMu: başlık sık sık "Chapter 1"e düşüyor (P-1) ya da yanlış odayı gösteriyor (P-2) | VS-007.2 | ✅ VS-008 ile kapandı (`VS-008-ROOM-TITLE-FIX-REPORT.md`) |
| BL-U8 | Oyun ekranında "Diagnostics" düğmesi görünüyor; kodda koşulsuz (`ChapterScreen.tsx:258`), yayın derlemesinde de çıkar. Gizlenip gizlenmeyeceği PO kararı. **Açık** (P-4). | VS-007.2 P-4 | Kod (PO kararıyla) |
| BL-U6 | MOB-002.3 tolerans protokolü ve web oyun modunun tarayıcıda denenmesi hâlâ açık. | R-10 | Görüntü |

## Oynanış

| # | Belirsizlik | Kaynak | Doğrulama yolu |
|---|---|---|---|
| BL-G1 | Gizli nesne fazla zor ya da fazla kolay olabilir: tüp 8×3 adım, tezgâh üstünde iki boruyla yan yana; parıltı 2 kare, 1 fps. | R-2 | Oyuncu |
| BL-G2 | 15–20 dakikalık hedef süre ve "5 kişiden 4'ü seviye 3 ipucu olmadan bitirir" hedefi ölçülmedi (05 §11.4). | R-3 | Oyuncu |
| BL-G3 | Aynı nesneyi hedefleyen iki puzzle'ı doğrulayıcı reddetmiyor; ilk eşleşen kazanıyor. Bölüm 1'de böyle bir durum yok. | R-8 | Kod |
| BL-G4 | Günlük sayfası sembolleri yalnızca adlarıyla veriyordu ("Hilal ikidir…"); resimle sayıyı eşleştiren bir tablo yoktu, defterdeki not ise "tablo" diyordu. Kullanıcı MuMu'da takıldı. | Kullanıcı, 2026-12-05 | ✅ Kapandı: belgeye `table` alanı eklendi, günlük sayfasının altında resimli "sembol → sayı" tablosu var. Test: tablo yazıt sırasıyla okununca kilit kodunu veriyor. MuMu'da Türkçe görüldü (emülatör). |

## Native ve teknik

| # | Belirsizlik | Kaynak | Doğrulama yolu |
|---|---|---|---|
| BL-N1 | Uygulama kapatılıp öldürüldükten sonra Preferences kaydının kalıcılığı; haptik; geri tuşu | R-4, U-8 | Cihaz |
| BL-N2 | WebGL başlatma, yeniden boyutlandırma, `devicePixelRatio`, GPU bağlamının kaybı ve geri gelmesi, `setPaused` | U-2 | Cihaz |
| BL-N3 | React katmanı (`useChapter`, `ChapterScreen` bileşeninin kendisi) otomatik test edilmiyor. Testler ekranın bağlantı adımlarını aynalıyor. | U-4, U-5 | Kod (yeni test bağımlılığı gerekir; PO kararı) |
| BL-N4 | Mobil paket 583 KB gzip; landmark kodu hâlâ içeride | R-7, U-9 | Kod (PERF-004) |
| BL-N5 | Bölümün sırları (`2714` dahil) mobil pakette. Sunucu otoritesine kadar kabul edilmiş bir prototip ödünü; auth ile birlikte ertelendi. | R-5 | Ertelendi (auth) |

## Emülatörsüz yapılabilecek odaklı iyileştirme adayları

Bunlar PO seçimi için birer öneri; hiçbiri başlatılmadı. Her biri IsoEngine'e ya da puzzle motorunun yapısına dokunmadan yapılabilir.

1. **BL-G3:** İçerik doğrulayıcısı aynı nesneyi hedefleyen iki puzzle'ı reddetsin. Küçük bir değişiklik; negatif test ile korunur.
2. **BL-U2:** Bozuk kayıtta bir yedek anahtar tutulsun ve oyuncuya bir kez bildirim gösterilsin. `store.ts` ve `migrate` testleri ile korunur.
3. **BL-U1:** Etkileşimi olmayan süs nesnelerinin bölüm modunda seçilmemesi ya da nötr bir metin göstermesi. Bu bir ürün kararı.
4. **BL-U3:** Zoom'un da kaydedilmesi. `SAVE_VERSION` gerektirebilir; `migrate` testi ile korunur.
