# 04 — Oyun Tasarımı

## 1. Ürün vizyonu

**Endlessia: Kayıp Kayıtlar.** Portre yönünde oynanan bir mobil gizem macerası. Oyuncu el yapımı izometrik mekânları keşfeder, saklı nesneleri bulur, belgeleri okur ve ipuçlarını birleştirerek kilitleri açar. Her bölüm kendi içinde kapanan bir gizem anlatır. Bölümlerin her biri, yüzyıllardır bilgi ve nesne saklayan **Meridian Cemiyeti** hakkında bir kayıt (Record) bırakır.

Duygu hedefi: **merak ve keşif**, korku değil. Yumuşak ışık, toz zerreleri, yarım kalmış işler, terk edilmiş ama sevilmiş mekânlar.

Endlessia'nın mevcut sonsuz dünyası **serbest keşif modu** olarak kalır. Bölümler el yapımıdır; sonsuz dünya prosedüreldir. İkisi aynı motoru ve aynı görsel dili paylaşır.

## 2. Temel oyun döngüsü

```mermaid
flowchart LR
  E[Keşfet<br/>kaydır · yakınlaş] --> I[İncele<br/>dokun → alt panel]
  I --> C[Topla<br/>eşya · belge · ipucu]
  C --> J[Düşün<br/>Günlük · Envanter]
  J --> U[Uygula<br/>eşya kullan · kod gir]
  U --> R[Ödül<br/>kapı açılır · kayıt · hikâye]
  R --> E
```
- Mikro döngü (30 sn–2 dk): bir nesneye dokun, oku, al.
- Orta döngü (3–8 dk): iki bilgiyi birleştir, bir kilidi aç.
- Makro döngü (bölüm, 15–20 dk): ana gizem çözülür, bir Meridian Kaydı kazanılır.
- Meta döngü (bölümler arası): kayıtlardaki semboller ve isimler birbirine bağlanır (bkz. §3.2).

## 3. Anlatı modeli

### 3.1 Bölüm düzeyi
Her bölümde şunlar zorunludur, ve bu kurallar içerik doğrulamasında (PUZ-002) birer kontrol olarak uygulanır:
- Bağımsız bir hikâye ve tek bir ana gizem
- En az 1 gizli nesne, en az 1 anlamlı ipucu, en az 1 puzzle
- En az 1 kilitli nesne, kapı ya da mekanizma
- Bir anlatı ödülü (StoryRecord)

### 3.2 Üst anlatı: Meridian Cemiyeti
- **Çekirdek fikir:** Cemiyet bilgiyi yok etmez, saklar. Her kaydı farklı bir yere, o yerin kendi diliyle (gökyüzü, saat, sahne, ışık, harita) kilitler.
- **Ton:** Cemiyet kötü değil, gizemli. Oyuncu bir mirasın izini sürer.
- **Oyun 50 bölüm olacak.** Meridian elli oda kurdu, her odaya bir kayıt koydu. Bölüm 1–10 ilk hikâyedir; Bölüm 10 oyunun sonu değildir.
- **E.V. bir insan değil, bir unvandır:** Emanet Vekili (en: the Eternal Vigil). Kayıtları bekleyen kişi bu iki harfle imza atar ve nöbeti sıradakine bırakır. Şimdiye kadar dört bekçi oldu; Bölüm 10'un sonunda beşinci bekçi oyuncu olur.

| Geldiği yıl | Bekçi | Göründüğü yer |
|---|---|---|
| 1911 | Gökbilimci | Bölüm 1 |
| 1934 | Kuklacı | Bölüm 5 |
| 1958 | Botanikçi | Bölüm 4, 7 |
| 1987 | Haritacı | Bölüm 9; ilk on kaydı bulunsunlar diye saklayan kişi |

- **E.V. kim sorusu Bölüm 10'a kadar açık kalır.** Metinler bekçinin cinsiyetini söylemez.
- **Bölüm 11 için kapı:** Merkezdeki elli lambadan onu yanar, on birincisi göz kırpar. Son mektup "sıradaki oda seni çağırıyor" der. Öbür kırk odayı bekçiler de bulamadı.

**İkinci hikâye (Bölüm 11'den başlar): Meridian'ı kim kurdu?**
- **Mimar:** Elli odanın hepsini tek bir kişi çizdi. Defterde adı yok. Her bölümün sonunda mimarın bir mektubu durur; imza yerinde küçük, aralık bir kapı çizimi vardır.
- **Mektup kuralı:** Her mektup mimarın hayatından bir parça anlatır ve sonraki kaydın yerini söyler. Metinler mimarın cinsiyetini söylemez.
- **Yüz Bölüm 20'de, ad Bölüm 50'de çıkar.** Bölüm 20'nin resminde mimarı görürüz: kısa kır saçlar, yuvarlak gözlük, kulağının arkasında kurşun kalem. Adı ellinci odada duruyor; Bölüm 21–49'un metinleri adı söylemez.
- **Neden kırk oda bulunmadı:** Bu odalar aranarak bulunmaz; sırası gelince oyuncuyu kendileri çağırır.

| Bölüm | Mektubun anlattığı |
|---|---|
| 11 | Annesi santralde gece memuruydu. Odaları birbirine telefon hatları gibi bağladı. Plan 1909 tarihli. |
| 12 | On dokuz yaşında çizdiği merdivene ustası kendi adını yazdı. O günden sonra hiçbir işe adını koymadı, arkasına bir kapı çizdi. |
| 13 | Portresini çektirmedi (Ekim 1910). En eski arkadaşı olan fotoğrafçı onu bir kez, arkadan çekti. |
| 14 | Bir gazeteci onu buldu, ama haberi basmadı (Ocak 1911). Mektup yazmayı ondan öğrendi. |
| 15 | Yeraltı treninin yirmi durağını çizdi (1932). Birini 1938'de kendi eliyle haritadan sildi. |
| 16 | Yirmi yıl kapı çizmedi, pencere çizdi. Camcı onun yüzünü cama koyunca pencereyi kırdı (1913). |
| 17 | 1916 kışını değirmende çuval taşıyarak geçirdi. Değirmencinin çocuğuna tahtadan bir ördek yaptı. |
| 18 | 1924'te oyuncakçıda kapısız bebek evleri yaptı. On iki yıl sonra ilk kapıyı bir ayakkabı kutusuna kesti. |
| 19 | 1926'da ördeğin kaybolan mektubunu aradı. Posta müdürünün sözüyle küçük, açık kapıyı işareti yaptı. |
| 20 | Maketi 1952'de bitirdi ve herkesi yemeğe çağırdı. İkinci resmi o akşam çekildi: "Meridian'ı o kapılardan girenler kurdu." |

- **Bölüm 21 için kapı:** Maketin yirmi odası aydınlık. Örtünün altında bir ışık daha yanıp sönüyor; yirmi birinci kayıt orada. Öbür otuz oda hâlâ örtünün altında.

**Üçüncü hikâye (Bölüm 21'den başlar): Işığı kim yakıyor?**
- **Işık bekçisi:** Oyuncudan hep bir oda önde yürüyen, tanımadığımız biri var. Lambaları o yakar, vitrinin tozunu o alır, sonra ayak sesini duyup çıkar. Her bölümün sonunda bir mektup bırakır; mürekkep hep ıslaktır. İmza yerinde küçük bir alev vardır.
- **Mektup kuralı:** Her mektup ışık bekçisi hakkında bir iz verir ve sonraki kaydın yerini söyler. Adını sormamamızı ister. Metinler cinsiyetini söylemez.
- **Oda kuralı:** Kilitli odada ışık bekçisinin az önce orada olduğu görülür (basamaklı tabure, küçük eldivenler, solda duran kaşık). Bu izler birbirini tutmalıdır.
- **Kim olduğu Bölüm 30'da çıkar:** 1952'deki yemekte (Bölüm 20) sofrada uyuyakalan çocuk, Bölüm 17'deki değirmencinin torunu. O gece 7, bugün 81 yaşında. Ufak tefek, solak; çorapları ince, dizleri ağrılı. Mimarın paltosunu, kurşun kalemini ve tahta ördeği hâlâ saklıyor. Adını söylemez: ustanın taktığı **Fitil** (en: Wick) adını kullanır.
- **Neden yakıyor:** Çocukken karanlıktan korkardı. Doktor reçeteye "her gece bir lamba, kendi eliyle" yazdı (1952). Mayıs 1953'te balondan elli karanlık pencere gördü, kumbarasını kırıp elli mum aldı. O yaz lambacı elli lamba yaptı; bu lambalarda bir mum tam bir yıl yanar.
- **Ad kuralı:** Elli lamba birden yandığı gece iki ad yan yana yazılacak, önce mimarınki, sonra ışık bekçisininki. Bölüm 50'ye kadar ikisi de söylenmez.

| Bölüm | Mektubun anlattığı |
|---|---|
| 21 | Yirmi odadır lambaları o yakıyor, oyuncudan bir oda önde. Yüzünü saklamayı, kulağının arkasında kalem olan eski bir dosttan öğrendi. |
| 22 | Çocukken ustanın yanına oturdu, altına iki kalın kitap kondu. Düğümü sola atar. Her kayıtta halıya bir kare dokur; elli kare olunca halı biter. |
| 23 | Işık niye yanıyor: oyuncu çıkınca oda kararmasın, hiç kimse gelmemiş gibi olmasın diye. Küçükken su sesiyle uyurdu. |
| 24 | Bu yıl yalnızca yirmi beş mum aldı. Ortadaki evde bekleyeceğine söz verdi. |
| 25 | Sözünü tuttu ama ayak sesini duyunca pencereden çıktı. Elli lambanın yirmi beşini yaktı; gerisini oyuncu yakacak. |
| 26 | Bu kez bir oda arkadaydı ve ışığı oyuncunun yakışını izledi. Boyu kısa, gölgesi uzun. Karanlıktan korktuğu bir geceden söz eder. |
| 27 | Gölgesi sır tutamadı: Tahta ördek onun. Ördeği daha önce başka bir çocuk büyütmüş; sol kanattaki diş izleri o çocuğun. |
| 28 | Yarım kalan reçete ona yazılmıştı. Doktorun son satırı "her gece bir lamba"ydı; lamba yakmayı o yüzden bırakmadı. |
| 29 | Sekiz yaşında, gece, balonla uçtu. "Işıkları yanmıyorsa ne işe yararlar?" diye sordu ve ertesi hafta elli mum aldı. |
| 30 | Kim olduğunu söyler, kaçmaz, çay birlikte içilir. Artık atölyede, elli lambanın karşısında oturacak. |

- **Bölüm 26 için kapı ve dönüş:** Arka kapıda 26 yazar; o kapıyı kimse açmadı. Oyuncuya yanmamış bir lamba kalır. **Bundan sonra oyuncu önde yürür, ışık bekçisi bir oda arkadan gelir.** Bölüm 26'dan sonra odalar karanlık bulunur, ışığı oyuncu yakar.

Üçüncü hikâyede mimarın yılları da tamamlanır: 1921 maden aynaları (26), 1928 yarım halı (22), 1930 gölge müzesi (27), 1936 kanal havuzları (23), 1944 ilk petek (24), 1948 labirentin evi (25), kış 1952 yemek ve eczane (20, 28), Mayıs 1953 balon (29), yaz 1953 lambalar (30).

- **Bölüm 31 için kapı:** Ustanın hesabında elli oda için **elli bir** lamba yazıyor. Fazla olanı 1953 yazında biri aldı; ne ad bıraktı ne para, yalnızca isli bir parmak izi. Işık bekçisi her gece kasabanın ışıklarını sayar, sonuç hep bir fazla çıkar. Fazla ışık, hiç ev olmayan bir yerde. "Elli birinci lamba kimde? Ben yakmayı bilirim. Bulmayı sen bilirsin."

### 3.3 Bölümler

| No | Başlık | Mekân | Asıl kilit | Koleksiyon |
|---|---|---|---|---|
| 1 | Sessiz Gözlemevi | Gözlemevi | Dört sembolden 4 haneli kod | Kartpostal |
| 2 | Yeraltı Arşivi | Şehrin altındaki arşiv | Ayna yazısından kasa kodu | Okuyucu kartı |
| 3 | Batık Sarnıç | Su altındaki sarnıç | Beş vananın sırası | Düdük |
| 4 | Duran Saat | Terk edilmiş tren garı | Saati trenin gerçekten kalktığı ana kurmak | Bagaj etiketi |
| 5 | İplerin Sahnesi | Kukla tiyatrosu | Beş kuklayı kancalarına asmak | Cam kukla gözü |
| 6 | Işığın Dili | Deniz feneri | Bir geminin çağrısını ışıkla göndermek | Deniz camı |
| 7 | Cam Bahçe | Botanik serası | Beş bitkiyi ışığa ve suya göre yerleştirmek | Kehribarda tohum |
| 8 | Karşı Ağırlık | Dağdaki teleferik istasyonu | Karşı ağırlığı demir disklerle kurmak | Kar küresi |
| 9 | Kâğıttan Dünya | Harita evi | Yolu ölçekle ve yönle izleyip iğneyi batırmak | Kâğıt gemi |
| 10 | Meridian | Şehrin altındaki yuvarlak salon | Dört aşama: portreler, saat, ayna, kod | Meridian rozeti |
| 11 | Çalan Hat | Telefon santrali | Beş hattı doğru yuvalara takmak | Telefon jetonu |
| 12 | Susan Çanlar | Çan kulesi | Unutulan bir çağrıyı iplerle, doğru sırayla çalmak | Karga tüyü |
| 13 | Karanlık Oda | Fotoğraf stüdyosu | Üç cam negatifi ışıklı masada üst üste koymak | Unutulmuş vesikalık |
| 14 | Basılmayan Sayı | Eski matbaa | Manşetteki eksik adı kurşun harflerle dizmek | Matbaacı şapkası |
| 15 | Silinen Durak | Hayalet metro durağı | Makasları ayarlayıp boş treni doğru perona getirmek | Delinmemiş bilet |
| 16 | Kırık Pencere | Cam atölyesi | Vitrayın parçalarını yerine oturtmak | Cam bilye |
| 17 | Duran Taş | Su değirmeni | Dişli çarkları millere takıp taşı doğru yöne döndürmek | Buğday başağı |
| 18 | Unutkan Ördek | Oyuncakçı dükkânı | Kurmalı ördeğe adımlarını öğretip onu kapıya yürütmek | Çizgili topaç |
| 19 | Bekleyen Mektup | Pul ve posta müzesi | Damgalara bakıp mektubun gezdiği şehirleri sıralamak | Mavi kuşlu pul |
| 20 | Açık Kapı | Mimarın evi | Maketin odalarını döndürüp ışığı hepsine ulaştırmak | Kısa kurşun kalem |
| 21 | Kesik Film | Eski sinema | Kesilmiş film parçalarını sıraya dizmek | Kedinin baktığı kare |
| 22 | Yarım Halı | Dokuma atölyesi | Delikli kartları dizip eksik deseni dokutmak | Mavi nazar boncuğu |
| 23 | Yokuş Yukarı Giden Kanal | Kanal havuzları | Kapakları doğru sırayla açıp havuzları eşitlemek | Şişedeki mesaj |
| 24 | Arı Ne Dedi? | Arıcının evi | Dört arının dansından çiçekleri bulmak | Arı karnesi |
| 25 | Çitlerin Ortası | Labirent bahçe | Dönen çit kapılarını ayarlayıp ortadaki eve yol açmak | Salyangozun oda anahtarı |
| 26 | En Dipteki Oda | Eski maden | Aynaları çevirip gün ışığını en dibe ulaştırmak | 26 numaralı künye |
| 27 | Aranan Gölge | Gölge müzesi | Üç eşyayı döndürüp duvarda tek bir gölge kurmak | Gölgesi uğur böceği olan düğme |
| 28 | Yarım Kalmış Reçete | Eski eczane | Çizgisiz üç kapla şurubu ölçmek | Cesaret damlası |
| 29 | Uyuyan Balon | Balon hangarı | Her yükseklikte başka esen rüzgârla üç yerin üstünden uçmak | Kavanozda küçük bir bulut |
| 30 | Huysuz Lambalar | Lambacının atölyesi | Birbirini de değiştiren dokuz lambayı beş dokunuşla yakmak | Kutunun son kibriti |

Bölüm 10'daki dokuz eşya önceki dokuz bölümden gelir. Oyuncunun eski bölümleri hatırlaması gerekmez; gereken her bilgi salonda ve günlükte durur.

## 4. Zorluk ilerlemesi

| Seviye | Bölümler | İpucu sayısı | Mekân | Bilgi birleştirme | Örnek |
|---|---|---|---|---|---|
| Kolay | 1–2 | 1–2 | Tek oda ya da iki komşu oda | Doğrudan (A → B) | Mercek tüpün içinde |
| Orta | 1 (sonu), 3–5 | 2–3 | Birden fazla alan | İki belgeyi birleştir | Sembol tablosu + yazıt → kod |
| Zor | 6–9 | 3+ | Dört oda | Üç belgeyi birleştir, küçük bir hesap ya da eleme yap | Fatura + levha + kural → disklerin ağırlığı |
| Final | 10 | 4+ | Beş oda | Birbirini açan dört kilit, önceki kayıtlardan izler | Portreler → saat → ayna → kod |
| Zor | 11–30 | 3+ | Dört oda + kilitli oda | Belgelerden eleme; eksik ya da değişmiş bir bilgiyi bulma | İki hat planı + makasçının defteri → tek açık yol |

**Adalet kuralları** (çözücü testi ve içerik incelemesiyle doğrulanır):
1. Her cevap oyun içi bilgiden türetilebilir. Dış bilgi gerekmez.
2. Rastgele deneme gerekmez. Kilitlerde hata cezası yok, ama hız sınırı var.
3. Bir ipucunun var olduğu en az iki şekilde sezdirilir (görsel ve metin).
4. Kritik nesneler çok küçük olamaz. Asgari dokunma alanı varsayılan zoom'da 44×44 pt; daha küçük görünen nesneler için dokunma toleransı ve "yaklaş" ipucu var.
5. Kırmızı ringa yok (Bölüm 1–2). Dikkat dağıtan nesneler hikâye taşır ama yanlış yönlendirmez.

## 5. Puzzle taksonomisi

| Tip (`type`) | Oyuncu ne yapar | Sunucu neyi doğrular | Bölüm 1'de |
|---|---|---|---|
| `hidden-object` | Doğru nesneye dokunur | Nesne kimliği hedefle aynı mı, gereksinimler karşılanmış mı | ✔ mercek |
| `document` | Belgeyi alır ve okur | Gereksinimler (ör. belgeye erişilebilir mi) | ✔ astronomi günlüğü |
| `environmental-reveal` | Bir eşyayı ortamdaki bir hedefe uygular | Eşya envanterde mi, hedef doğru mu. Reveal payload'u döner. | ✔ mercekle yazıt |
| `symbol-cipher` | Sembolleri sayılara ya da harflere çevirir (çıkarım düğümü). İsteğe bağlı olarak sembol dizisi gönderir. | Bağlı kilit çözüldüğünde tamamlanır; gönderim varsa dizi karşılaştırılır | ✔ (çıkarım) |
| `numeric-lock` | N haneli kod girer | Cevap sırla eşleşiyor mu (sabit zamanlı) | ✔ arşiv kilidi |
| `mechanical` | Birkaç parçayı doğru konuma getirir (saat, kuklalar, bitkiler, harita, portreler, kordonlar, camlar, makaslar, vitray, dişliler, çit kapıları, gölge eşyaları, şurup) | Son konfigürasyon hedefle eşleşiyor mu | — (Bölüm 4, 5, 7, 9, 10, 11, 13, 15, 16, 17, 25, 27, 28) |
| `signal` | Bir çağrıyı kısa ve uzun ışıkla gönderir | Işık dizisi eşleşiyor mu | — (Bölüm 6) |
| `balance` | Diskleri asıp istenen ağırlığı kurar | Seçilen diskler hedefi veriyor mu | — (Bölüm 8) |
| `sequence` | Adımları ipuçlarından çıkan sırayla yapar (Bölüm 3: renkli vanalar) | Dizi eşleşiyor mu | — (Bölüm 3) |
| `row` | Bir diziyi kurar; aynı adım birden fazla kez gelebilir (çan vuruşları, harfler, adımlar, şehirler, odaların kapıları, film parçaları, kartlar, kapaklar, çiçekler, aynalar, uçulan yerler, dokunulan lambalar) | Dizi eşleşiyor mu | — (Bölüm 12, 14, 18–24, 26, 29, 30) |
| `multi-stage` | Alt puzzle'ları sırayla çözer | Her aşama kendi tipine göre doğrulanır | Kullanılmıyor: Bölüm 10 bunu birbirini açan ayrı puzzle'larla yapar |

Kilidin paneli `verb` ile seçilir (`shared/puzzle/model.ts`), paneller `src/mobile/chapter/locks/` altındadır:

| `verb` | Panel | Bölüm |
|---|---|---|
| `keypad` | Tuş takımı | 1, 2, 10 |
| `valves` | Renkli vanalar | 3 |
| `clock` | Akrep ve yelkovan | 4, 10 |
| `places` | Yerlere eşya koyma; bir eşya iki yere konmaz | 5, 7, 10 |
| `lamp` | Kısa ve uzun ışık | 6 |
| `weights` | Terazi ve diskler | 8 |
| `map` | Haritada kare seçme | 9 |
| `cords` | Santral tahtası: kordonları yuvalara takma | 11 |
| `bells` | Çan ipleri: sırayla çekme | 12 |
| `plates` | Işıklı masa: camları koyma ve döndürme | 13 |
| `type` | Dizgi: harfleri satıra dizme | 14 |
| `points` | Makas tablosu: düz ya da çapraz | 15 |
| `glass` | Vitray: cam parçalarını boşluklara yerleştirme | 16 |
| `gears` | Çark duvarı: dişlileri millere takma | 17 |
| `steps` | Kurmalı ördek: tambura adım pimleri takma | 18 |
| `stamps` | Zarf ve damgalar: şehirleri sıraya koyma | 19 |
| `rooms` | Maket: odaları çeyrek tur döndürme | 20 |
| `film` | Kurgu masası: film parçalarını sıraya koyup oynatma | 21 |
| `cards` | Halı tezgâhı: delikli kartları dizip dokutma | 22 |
| `pools` | Kapak masası: su kapaklarını sırayla açma | 23 |
| `dance` | Bahçe masası: arının dansını okuyup çiçeğe bayrak dikme | 24 |
| `maze` | Labirent masası: çit kapılarını çeyrek tur döndürme | 25 |
| `mirrors` | Maden kesiti: aynaları çevirip ışığı aşağı indirme | 26 |
| `shadow` | Gölge masası: eşyaları döndürüp duvardaki gölgeyi kurma | 27 |
| `pour` | Eczane tezgâhı: üç kap arasında sıvı aktarma | 28 |
| `fly` | Rüzgâr haritası: balonu yükseltip alçaltarak uçurma | 29 |
| `moods` | Lamba dolabı: birbirini de değiştiren lambalara dokunma | 30 |

Bir belgenin üstünde resim de durabilir (`documents[].picture`, çizimi `src/mobile/chapter/photo.tsx` içinde; Bölüm 20'nin portresi).

**Her oyun değişir** (`chapter-NNN/variant.ts`): başlangıç odası, gizli eşyanın yeri ve cevap. Varyant 0 tasarlanan oyundur. `tests/puzzle/variants.test.ts` her bölümü 300 varyantta dener: çözülebiliyor mu, üçüncü ipucu cevabı veriyor mu, 20'den fazla farklı cevap çıkıyor mu.

## 6. İpucu sistemi

- **Hedef seçimi:** Sunucu, bağımlılık grafiğinde gereksinimleri karşılanmış ama henüz tamamlanmamış ilk düğümü topolojik sıraya göre seçer. Bir kilit için gereken bilgilerden biri eksikse eksik olan önce hedeflenir.
- **Seviyeler**
  1. **Yön:** nereye bakmalı ("Atölyede bir şey eksik görünüyor.")
  2. **Mantık:** hangi bağlantıyı kurmalı ("Teleskobun gövdesiyle aynı renkte bir parça arayın.")
  3. **Güçlü yardım:** neredeyse çözüm. Açılmadan önce "Bu ipucu çözümü verir" onayı istenir.
- Seviye n+1, yalnızca seviye n o hedef için görüldükten sonra açılır. Bekleme süresi yok, çünkü erişilebilirlik öncelikli.
- 3 yanlış kod girişinden sonra arayüz nazikçe ipucu düğmesini vurgular.
- İpucu kullanımı ilerlemede kaydedilir. "İpucusuz çözüldü" rozeti P3.

## 7. Envanter

- Bölüm kapsamlıdır; bölüm bitince eşyalar "Koleksiyon"a geçer.
- Bir eşyanın adı, kısa açıklaması, büyük bir görseli ve "Kullan" eylemi vardır.
- **Kullanma modu:** Envanterde "Kullan" seçilince sahneye dönülür, imleç eşya ikonuna dönüşür, dokunulan hedefe uygulanır. İptal düğmesi her zaman görünür.
- **Doğrudan kullanma:** Oyuncu eşyayı bekleyen nesneye eşya envanterdeyken dokunursa, inceleme panelinde "Kullan: Pirinç Anahtar" gibi bir düğme çıkar. Doğru nesneyi bulan oyuncu envantere gitmek zorunda kalmaz.
- Önemli eşyalarda ince bir altın çerçeve olur. Kullanılmış ya da işi bitmiş eşya grileşir.

## 8. Günlük (merkezi mekanik)

| Sekme | İçerik | Kural |
|---|---|---|
| Belgeler | Okunan sayfaların tam metni | Belge alındığında eklenir |
| Notlar | Oyuncunun keşifleri ("Arşiv kapısı 4 haneli kod istiyor.") | Otomatik eklenir; gözlemdir, çıkarım değildir |
| Semboller | Görülen semboller, görüldükleri yer | Kod ya da sıra **önerilmez** |
| Kayıtlar | Meridian kayıtları | Bölüm sonunda eklenir |

**Kural:** Günlük bulmacayı çözmez. Bilgiyi yan yana koyar ama bağlantıyı oyuncu kurar. Örneğin sembol tablosu ve yazıt aynı ekranda gösterilmez; oyuncu sekmeler arasında geçiş yapar.

## 9. Bölüm ilerlemesi ve koleksiyon

- Bölüm listesi: kilitli ve açık bölümler, tamamlanma rozeti. Biten bölümler ve eski kayıtlar katlanır; liste 50 bölümde de kısa kalır.
- Yeni bölüm eklemek: `shared/content/chapters/chapter-NNN/` (içerik, sır, varyant, metin, harita), `src/iso/chapters/` (eşyalar), `src/assets/procedural/chapters/` (duvar resimleri), `tests/puzzle/chapterNNN.test.ts`. Kod, liste ve ortak testler bölüm sayısına bağlı değildir.
- Koleksiyon: StoryRecord'lar ve Collectible'lar (bölüm başına isteğe bağlı 1–3 adet, ör. gözlemevi kartpostalı). Collectible'lar puzzle zincirine bağlı değildir.

## 10. Arayüz ve deneyim ilkeleri (portre)

```
┌────────────────────────┐  ← güvenli alan (safe-area) üst
│ ◀ Bölümler  Gözlemevi ⓘ│  ince üst çubuk: bölüm adı, ipucu
│                        │
│     İZOMETRİK SAHNE     │  ekranın ≥ %75'i
│   (kaydır · iki parmak) │
│                        │
│ ┌────────────────────┐ │  alt panel (incele): başlık, metin,
│ │ Kırık teleskop     │ │  [Al] [Kullan…] [Kapat]
│ └────────────────────┘ │
│ 🧭Keşif 🎒Envanter 📖Günlük 🏛Kayıtlar ⚙ │  sekme çubuğu
└────────────────────────┘  ← güvenli alan alt
```
- Tek parmak: kaydır. İki parmak: zoom. Dokun: incele. Uzun basma bölüm modunda kullanılmaz; tek ve açık bir hareket dili hedefleniyor.
- Her dokunuş görünür bir yanıt alır: halka efekti ve hafif haptik. Etkileşimsiz bir nesneye dokunulunca kısa bir "Burada ilginç bir şey yok" notu çıkar.
- Bir nesneye dokunulunca kamera ona yumuşakça yaklaşır ve alt panel açılır.
- Metin ölçeği sistem ayarına uyar (yalnızca HTML katmanı; sahne ölçeklenmez).
- Hareket azaltma açıksa toz zerreleri, kamera ataleti ve parıltılar kapanır.

## 11. MVP sınırları

**Kapsamda:** Bölüm 1 (Sessiz Gözlemevi), envanter, günlük, 3 seviyeli ipucu, kayıtlar ekranı, bölüm listesi (1 bölüm), Google + misafir girişi (iOS'ta ayrıca Apple), ilerleme senkronizasyonu, kısmi çevrimdışı oynanış, tr + en metinler, hesap silme.

**Kapsam dışı (P3):** Bölüm 2+, mechanical/multi-stage tipleri, push bildirimleri, liderlik tablosu, bölüm modunun web'de sunulması, kalan 8 dil, rozetler, sesli anlatım.
