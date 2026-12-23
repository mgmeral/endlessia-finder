# VS-008: Oda başlığı düzeltmesi (P-1 / P-2)

> Tarih: 2026-12-05 · Kaynak: `VS-007-2-MUMU-PLAYTEST.md`, bulgu P-1 ve P-2
> Kimlik: yol haritasında "VS-008" daha önce "Rapor ve belge güncellemesi" işine verilmişti. PO kararıyla (2026-12-05) VS-008 bu göreve kaldı; eski iş **DOC-002** oldu.
> **PO kararı (2026-12-05): onaylandı.** Kod doğrulaması ve MuMu fonksiyonel doğrulaması tamamlandı. Gerçek cihaz ve iOS kabulü yapılmadı; görsel kabul verilmedi. P-3 ve P-4 backlog'da açık (BL-V3, BL-U8).

## Sonuç

| Bulgu | Durum |
|---|---|
| P-1: başlık "Chapter 1"e düşüyordu | ✅ Kapandı. Otomatik testle ve MuMu'da doğrulandı. |
| P-2: başlık yanlış odayı gösteriyordu ("Workshop") | ✅ Kapandı. Otomatik testle ve MuMu'da doğrulandı. |
| D-5: kilitli oda adlandırılmıyor ve kaydedilmiyor | ✅ Korundu. Mevcut testler geçiyor; MuMu'da da doğrulandı. |
| D-6: dokunma toleransı | ✅ Korundu. Mevcut testler geçiyor. |

## Neden oluyordu

- **P-1:** Başlık, `onCell`'in bildirdiği kamera odasından geliyordu. D-5 düzeltmesi kapalı bir odayı adlandırmamak için alanı `null` yapıyordu, `null` da ekranda "Chapter 1" olarak görünüyordu. Bir nesneye dokununca kamera nesneye odaklanıyor (`focus`). Salondaki tuş takımı arşiv duvarında olduğu için bu kayma kamerayı kilitli arşivin üstüne taşıyordu. Oyuncu kamerayı boşluğa kaydırdığında da aynısı oluyordu.
- **P-2:** Gözlem odasının izleri atölyeyle ortak duvarda. Odaklanma sırasında kamera duvarı geçince `onCell` atölyeyi bildiriyordu, başlık da onu gösteriyordu.

## Çözüm: tek bir başlık bağlamı

`src/mobile/chapter/flow.ts` içine **`RoomTitle`** sınıfı eklendi. Başlık yalnızca buradan okunuyor:

- `camera(x, y)`: kameranın altındaki oda açıksa başlık o odanın adı olur. Kapalı bir oda ya da boşluk başlığı **değiştirmez**; son açık oda kalır (beklenen davranış 3–5).
- `picked(x, y)`: seçilen nesnenin odası açıksa başlık o odanın adı olur ve kamera kayarken öyle kalır (beklenen davranış 1–2).
- `release()`: başlığı yeniden kameranın odası belirler. Şu durumlarda çağrılıyor:
  - oyuncu kamerayı sürüklediğinde (7 px eşiği motorun dokunma eşiğiyle aynı, `TITLE_DRAG`);
  - bir şey seçmeyen bir dokunuşta;
  - oyun kamerayı kendisi taşıdığında: doğru koddan sonra arşive kayış ve bölümün sıfırlanması.

**`ChapterScreen.tsx`:**
- `onCell` başlığı `RoomTitle.camera` ile alıyor. Kayıt kuralına dokunulmadı: yalnızca `openAreaAt` açık bir oda bulursa `rememberRoom` çağrılıyor (D-5).
- `onPick`, geçerli bir bölüm nesnesi seçildiğinde `RoomTitle.picked` çağırıyor.
- `<main>` üzerinde `onPointerDown`, `onPointerMove` ve `onPointerUp` var; yalnızca hedefi canvas olan dokunuşlara bakıyorlar. Paneller ve tuş takımı başlığı etkilemiyor.
- Motorun canvas üzerindeki dinleyicisi önce çalışıyor. Bu yüzden bir şey seçen dokunuşta `onPick`, React'teki `pointerup`'tan önce çağrılmış oluyor.

**Değişmeyenler:** `IsoEngine`, puzzle motoru, kayıt biçimi (`SAVE_VERSION`), `startRoom` ve `openAreaAt`.

## Değişen dosyalar

- `src/mobile/chapter/flow.ts`: `RoomTitle` eklendi.
- `src/mobile/chapter/ChapterScreen.tsx`: `TITLE_DRAG`, başlık bağlamı ve dokunuş işleme.
- `tests/mobile/flow.test.ts`: 2 yeni test.
- `tests/iso/chapterEngine.test.ts`:
  - Test düzeneği ekranın başlık akışını aynalıyor: `header()`, `touch()`, `release()`.
  - İsteğe bağlı `focus` modu, bir dokunuşta ekranın yaptığı gibi kamerayı nesneye kaydırıyor.
  - Bölüm 8'de 5 yeni test var.
- Belgeler: bu rapor, `VS-007-2-MUMU-PLAYTEST.md`, `VS-BACKLOG.md`, `08-IMPLEMENTATION-ROADMAP.md`, `DEVAM-NOTU.md`.

## Testler

| Komut | Sonuç |
|---|---|
| `npm run typecheck` | ✅ |
| `npm test` (1. çalıştırma) | ✅ 22 dosya, 322 geçti + 1 todo |
| `npm test` (2. çalıştırma) | ✅ aynı |
| `npm run check` | ✅ çıkış kodu 0 (testler ve build'ler dahil) |

Yeni testler. Motor testleri gerçek `IsoEngine` üzerinde, telefon boyutunda (600×1000) bir ekranla çalışıyor:

1. **P-1:** Tuş takımına dokunulunca kamera arşivin köşesine kayıyor (önkoşul olarak doğrulanıyor), ama başlık `entrance-hall` kalıyor. Arşiv adlandırılmıyor ve kaydedilmiyor.
2. **P-2:** Gözlem odasındaki izlere dokunulunca kamera atölyeye geçiyor (önkoşul olarak doğrulanıyor), ama başlık `observation-room` kalıyor. Ardından atölyeye bir sürükleme başlığı `workshop` yapıyor.
3. Kilitli arşive ve haritanın dışına beş yöne yapılan sürüklemelerde başlık hiç boş kalmıyor ve hiç `archive` olmuyor. Kaydedilen oda da hiç arşiv olmuyor.
4. Bir şey seçmeyen dokunuş başlığı kameraya geri veriyor. Doğru koddan sonraki kayışta başlık `archive` oluyor ve arşiv kaydediliyor.
5. Sıfırlamada başlık yeniden `entrance-hall` oluyor.
6. `RoomTitle` birim testleri: kapalı oda, harita dışı, seçimin tutulması ve bırakılması, kapalı odadaki seçim, açılmış arşiv.

**Mutasyon kontrolü.** `flow.ts` yedeklenip üç kez kasıtlı olarak bozuldu, ardından geri yüklendi:

| Bozma | Sonuç |
|---|---|
| Kapalı oda başlığı `null` yapıyor (eski davranış) | 3 test başarısız |
| Seçim başlığı tutmuyor | 3 test başarısız |
| `release` başlığı yeniden hesaplamıyor | 3 test başarısız |

## MuMu doğrulaması

- **Ortam:** MuMu Player 6.8.5, Android 15, 900×1600. **Emülatör, gerçek cihaz değil.**
- **Hazırlık:** `cap:sync`, `assembleDebug` ve `adb install -r`, ardından `pm clear` ile temiz başlangıç.
- **Ekran görüntüleri:**
  - yeni: `C:\msys64\tmp\claude\C--Projects-coolmet-Endlessia\0bcd31d3-2101-4311-974a-13b80999ed0f\scratchpad\shots-vs008\`
  - önceki rapor: `C:\msys64\tmp\claude\C--Projects-coolmet-Endlessia\0bcd31d3-2101-4311-974a-13b80999ed0f\scratchpad\shots\`
  - Görüntüler commit edilmedi.

| Durum | Önce (VS-007.2) | Sonra (VS-008) |
|---|---|---|
| Salondaki tuş takımına dokunmak; kamera arşivin üstünde | `shots/16.png`: **Chapter 1** | `shots-vs008/02-keypad.png`, `12-keypad2.png`: **Entrance Hall** |
| Gözlem odasındaki izler (kullanma modunda) | `shots/15.png`: **Workshop** | `shots-vs008/11-inscription.png`: **Observation Room** |
| İzler (inceleme) | `shots/03.png`: Workshop | `shots-vs008/04-marks.png`: **Observation Room** |
| Kullanma modunda gözlem odasına kaydırmak | `shots/14.png`: **Chapter 1** | `shots-vs008/10-usemode.png`: **Observation Room** |
| Atölyede tüpe dokunmak; kamera arşivin üstünde | `shots/07.png`: **Chapter 1** | `shots-vs008/07-lens.png`: **Workshop** |
| Kilitli arşive doğru sürüklemek | `shots/08.png`: **Chapter 1** | `shots-vs008/05-archive-drag.png`: Workshop (son açık oda); `17-locked-drag.png`: Entrance Hall |
| Boşluğa sürüklemek | `shots/09.png`: **Chapter 1** | `shots-vs008/06-void-drag.png`: **Workshop** (son açık oda) |
| Kod 2714 → arşiv açılıyor, kamera kayıyor | Archive | `shots-vs008/13-archive.png`: **Archive** |
| Bölüm sonu | ✅ (3 dk) | `shots-vs008/14-complete.png` ✅ (2 dk) |
| Uygulamayı kapatıp açmak (tamamlanmış) | Archive, kasa boş | `shots-vs008/15-reopen.png` ✅ aynı |
| Profil → bölümü sıfırla → Start | Entrance Hall | `shots-vs008/16-reset.png` ✅ Entrance Hall |
| D-5: kilitliyken arşive kaydırıp uygulamayı kapatıp açmak | — | `shots-vs008/18-reopen-locked.png`: giriş ekranı. Arkada salon görünüyor, arşiv değil. ✅ |

## Kalan riskler

- **Kısa titreme olasılığı:** Bir şey seçmeyen dokunuşta başlık kameranın odasına döner. Kamera iki oda arasında dururken boş bir yere dokunmak başlığı değiştirebilir. Bu bilerek seçildi: başlık hep ya oyuncunun dokunduğu yeri ya da kameranın yerini gösteriyor.
- **Klavye ve tekerlek:** Masaüstünde ok tuşlarıyla ya da tekerlekle kaydırmak `release` çağırmaz. Seçimden sonra başlık, bir sonraki dokunuşa kadar seçilen odada kalır. Mobil hedefi etkilemez; web oyununda bu ekran kullanılmıyor.
- **Pinch:** İki parmakla yakınlaştırma sürükleme gibi sayılıyor ve başlığı bırakıyor. Pinch MuMu'da denenmedi.
- **Ekran düzeyi testi yok:** React bileşeni (`ChapterScreen`) otomatik test edilmiyor (U-5). Dokunuş akışı test düzeneğinde aynalanıyor; bileşen bu akıştan saparsa testler bunu görmez. MuMu denemesi bunu bir kez doğruladı.
- **Kapsam dışı:** P-3 (boş ekran alanı) ve P-4 (Diagnostics düğmesi) açık.
- **Emülatör sonucu:** Gerçek cihazda, iOS'ta ve Türkçe arayüzde denenmedi. Bu rapor görsel ya da oynanış kabulü değildir.
