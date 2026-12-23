# VS-007.1: Motor regresyon testleri

**Tarih:** 2026-12-05 · **Kapsam:** yalnızca kod. Emülatör, elle oynanış ve ekran görüntüsü yok. · **Durum:** PO onayı bekleniyor.

> Bu rapor oyunun oynanabilir ya da görsel olarak kabul edilmiş olduğunu **söylemez**. Yeni testler motorun ne yaptığını Pixi sahne ağacından okuyarak doğrular; nesnelerin nasıl göründüğünü sınamaz.

## 1. Özet

| Alan | Sonuç |
|---|---|
| `npm test` (1. çalıştırma) | ✅ 22 dosya, **315 test + 1 todo** geçti |
| `npm test` (2. çalıştırma, determinizm) | ✅ aynı sonuç: 315 + 1 todo, başarısız yok |
| `npm run typecheck` | ✅ geçti |
| `npm run check` (typecheck, test, web build, mobil build) | ✅ geçti (çıkış kodu 0) |
| Yeni testler | **27** (`tests/iso/chapterEngine.test.ts` 21, `tests/iso/worldEngine.test.ts` 6) |
| Bulunan kusurlar | **2**, ikisi de düzeltildi (D-5, D-6) |
| Testlerin gerçekten koruduğu (mutasyon denemesi) | 13 bozulmanın 13'ü yakalandı (§4) |
| Görsel davranış, gerçek oynanış, native cihaz | ❌ **TEST EDİLMEDİ** |

## 2. Nasıl test edildi

`IsoEngine` ve `RoomView` Node'da **gerçek kodlarıyla** çalışıyor. `tests/helpers/browser.ts` yalnızca tarayıcının motorun dokunduğu yüzeylerini sağlıyor; karar veren hiçbir parça taklit edilmiyor:

- **Tuval (canvas):** Renk tutmuyor, yalnızca saydamlığı (alfa) tutuyor. Dikdörtgen çizimi, görüntü kopyalama (aynalama ve ölçek dahil) ve `ImageData` gidiş-dönüşü birebir. Motorun piksel isabet testi (`hitSprite`), sprite'ın çizili kutusu (`opaqueBox`) ve odaların kendi çizim kodu bu yüzden gerçek veriyle çalışıyor. Kaynak taraması, `src/iso` ve `src/assets` içinde yalnızca bu çağrıların kullanıldığını gösterdi; yol (path) ya da yay (arc) çizimi yok.
- **Pixi `Application`:** Yerinde bir sahne (stage), sabit bir ekran ve testin sürdüğü bir ticker var, çünkü WebGL Node'da başlamıyor. Sahnenin içindeki her şey gerçek Pixi.
- **Girdi:** Dokunuşlar canvas'a gerçek `pointerdown`, `pointermove` ve `pointerup` olayları olarak gönderiliyor. Yani motorun kendi dokunma, sürükleme ve tolerans kodu çalışıyor.
- **İlerleme:** Gerçek `LocalAuthority` (bellekte bir `ProgressStore` ile) ve gerçek `ChapterSource` kullanılıyor. Bunlar `ChapterScreen`'deki gibi bağlanıyor: seçenekler aynı; `onCell` alan adını ve kaydedilecek odayı belirliyor; ilerleme değişince değişen odalar `invalidate` ediliyor; yeniden başlatınca kamera salona dönüyor.
- **Gözlem:** Odaların konteynerleri ve katmanları (sis `zIndex 1e9`, hava `9e8…1e9`) Pixi sahnesinden okunuyor; kamera, dünyanın çizildiği yerden geri hesaplanıyor; seçilen nesneler `onPick` ile alınıyor.

## 3. Eklenen testler ve korunan davranış

| # | İstenen | Testler | Neyi koruyor |
|---|---|---|---|
| 1 | Bölüm modunda rastgele insan, hayvan ve hava yok | Hiçbir bölüm odasında yoldan geçen, kalabalık, hayvan ya da hava katmanı yok; 5 ayrı yeniden kurulumda da yok. Dokunuşla ulaşılabilen her nesne o odaya elle konmuş bir nesne. | `visitLayer: false` → `RoomView` `visit=false` |
| 2 | İlerleme doğru odayı yeniden çiziyor | Bölümün 5 adımının her birinde yalnızca resmi değişen oda yeniden kuruluyor, diğerleri aynı nesne olarak kalıyor (tüp → atölye, dergi → hiçbiri, mercek → gözlem odası, kod → salon, kayıt → arşiv). Kapı açıldıktan sonra salonun `a<k>` sıraları kayıyor, ama mühür ve klavyeye dokunmak yine doğru nesneyi veriyor. | `ChapterSource.update` + `IsoEngine.invalidate` |
| 3 | Arşiv açılınca sisi kalkıyor | Arşiv, kod girilene kadar sisli ve kapalı; sonra sissiz ve girilebilir. Sisli arşivin duvar sanatı, tolerans içinde bile seçilmiyor. | sürüm değişimi → `reveal()`, `nearestPickable` açık oda kontrolü |
| 4 | Kamera oda sınırlarına ve beklenen koordinatlara uyuyor | Kayıtlı odanın tam ortasında başlıyor. `glideTo` bir süzülme (anında atlama değil) ve hedef odanın merkezinde bitiyor. Azaltılmış hareket ayarında atlıyor. Bir dokunuş süzülmeyi bitiriyor. Kilitli arşive doğru uzun bir sürüklemede kamera her karede açık bir odanın resmi üzerinde kalıyor. Kod girilince arşive giriliyor. Kapalı bir kayıtlı oda başlangıç olarak kullanılmıyor. | `goTo`, `glideTo`, `focusTo`, `tryMove`, `startRoom`, `openAreaAt` |
| 5 | Duvar sanatında dokunma toleransı | Klavye, Meridyen Mührü ve plaket için üç durum: kutunun içine dokunmak seçiyor; 11 px dışına dokunmak seçiyor; 30 px dışına dokunmak seçmiyor. Tolerans verilmezse (web oyunu) yalnızca içeriye dokunmak seçiyor. | `pickAt` + `nearestPickable` + `drawnBounds` |
| 6 | Kullanma modu doğru durumlarda kapanıyor | İlgisiz nesnede `no_effect` olunca mod açık kalıyor; `solved` olunca kapanıyor; tükenmiş mercekle `invalid` olunca kapanıyor. Yalnızca `solved` ve `invalid` modu kapatıyor. | `leavesUseMode` (ekran ve test aynı fonksiyonu kullanıyor) |
| 7 | Yeniden başlatma ilk durumu geri getiriyor | Bitmiş bölüm sıfırlanınca durum `initialState` ile birebir aynı; arşiv yeniden sisli ve kapalı; kapı resmi salon duvarına dönüyor ve ona dokunmak yine kapıyı veriyor; kamera salonda; ipucu ilk puzzle'dan başlıyor. Kod girildikten hemen sonra sıfırlanınca arşiv yeniden kapanıyor; arşivin kendi resmi değişmediği için bu ayrı bir yol. Uygulama yeniden açılınca da ilk durum yükleniyor ve eski oda kaydı yok. | `LocalAuthority.reset`, `ChapterSave.clear`, `ChapterSource` kapanan oda yolu |
| 8 | Prosedürel dünya ve web etkilenmedi | Varsayılan seçenekler `visitLayer: true` ile aynı çiziyor; ziyaret katmanını yalnızca `false` kaldırıyor (bazı odalarda insan ve hava gerçekten çiziliyor). `game` ve `tapToPick` olmadan dokunuş hiçbir şey seçmiyor. Web oyun modunda tolerans yok. Hiçbir dünya eşyasında `lift` yok. Hiçbir dünya ya da ziyaret eşyası bölüm prop'u olarak çizilmiyor. Bölüm duvar varlıkları hiçbir dünya varlığının yerini almıyor. | Yeni seçeneklerin varsayılanları, `propSprite` zinciri, `bake` `decor` haritası |

`WORLD_VERSION` ve dünya üretimi değişmedi. Bunu zaten `tests/world/golden.test.ts` koruyor ve o test geçti.

## 4. Testler gerçekten koruyor mu (mutasyon denemesi)

Her satırda kodu geçici olarak bozdum, yeni testleri çalıştırdım ve kodu geri yükledim (yedekten). Hiçbir değişiklik kodda bırakılmadı.

| Bozulan davranış | Yakalayan test(ler) |
|---|---|
| `visitLayer` yok sayılıyor | 1 başarısız |
| Ziyaret katmanı varsayılan olarak kapalı | 1 başarısız (dünya) |
| `invalidate` hiçbir şey yapmıyor | 3 başarısız |
| Kapanan odalar raporlanmıyor | 2 başarısız (ilk denemede kaçtı, test güçlendirildi) |
| Sis hiç kalkmıyor | 1 başarısız |
| Azaltılmış hareket yok sayılıyor | 1 başarısız |
| Dokunuş süzülmeyi durdurmuyor | 1 başarısız (ilk denemede kaçtı, test güçlendirildi) |
| Tolerans yok sayılıyor | 4 başarısız |
| Tolerans sisli odaya da uzanıyor | 2 başarısız |
| Tolerans varsayılan olarak açık | 1 başarısız (dünya) |
| Dokunuş her modda seçiyor | 1 başarısız (dünya) |
| D-6 düzeltmesi geri alınıyor | 1 başarısız |
| D-5 düzeltmesi geri alınıyor (`openAreaAt`, `startRoom`) | 3 başarısız |

## 5. Bulunan kusurlar

| # | Kusur | Etki | Düzeltme |
|---|---|---|---|
| D-5 | Kamera kilitli arşivin üstüne çıkabiliyordu. Motor kuralına göre kamera merkezi açık bir odanın resminin kapladığı alanda durabiliyor, ve salonun resmi arşivin köşesine taşıyor. `onCell` bu durumda arşivi bildiriyordu; ekran da bunu doğrudan kullanıyordu. | Kilitliyken başlıkta "Arşiv" yazıyordu. Arşiv "dönülecek oda" olarak kaydediliyordu, bu yüzden bir sonraki açılışta kamera **sisli, kilitli arşivin ortasında** başlıyordu. | `flow.ts`'e iki fonksiyon eklendi: `openAreaAt` yalnızca açık alanı adlandırıyor ve kaydediyor; `startRoom` kapalı bir kayıtlı odayı yok sayıp salonu kullanıyor. Bu ikisi `ChapterScreen` içinde kullanılıyor. Motor kuralına dokunulmadı; web aynı. |
| D-6 | Dokunma toleransı sprite'lara olan uzaklığı tüm doku kutusundan ölçüyordu; bu kutu üstteki saydam boşluğu da içeriyor. | Salondaki bitkinin saydam kutusu klavyeyi tamamen örtüyordu. Klavyenin yanına yapılan dokunuş uzaklığı 0 olan bitkiye gidiyordu, ekranda da "Burada bir şey yok" çıkıyordu. VS-007'deki D-2 düzeltmesi tam bu klavye için yapılmıştı ve bu hata onu etkisiz kılıyordu. | `nearestPickable` artık sprite'ın yalnızca çizili kısmını ölçüyor (`drawnBounds`, var olan `opaqueBox` ile). Bu yol yalnızca `tapTolerance > 0` iken çalışıyor, yani mobil bölüm ve mobil dünya önizlemesinde; web oyunu değişmedi. |

## 6. Kalan ve test edilmeyen davranış

| # | Konu | Neden test edilmedi / not |
|---|---|---|
| U-1 | **Görünüm:** renkler, okunabilirlik, ölçek, çakışma, animasyon | Tuval yalnızca saydamlık tutuyor. Gerçek görüntü gerekiyor; PO kuralı gereği emülatör yok. |
| U-2 | WebGL başlatma, yeniden boyutlandırma, `devicePixelRatio`, GPU bağlamının kaybı ve geri gelmesi, `setPaused` | WebGL Node'da başlamıyor; `Application` yerine sahte bir sahne var. |
| U-3 | Pinch zoom, tekerlek, klavye, 2 sn basılı tutup inceleme | Bölüm akışının dışında olduğu için kapsam dışı bırakıldı. |
| U-4 | `useChapter` (React): sıraya alınan `act`, `reset`'in kullanma modunu kapatması, `justCompleted` | Projede React test ortamı (jsdom ya da test renderer) yok. Eklemek yeni bağımlılık demek; statik olarak incelendi. |
| U-5 | `ChapterScreen` bileşeninin kendisi | Testler onun bağlantı adımlarını aynalıyor. Bileşen bu adımlardan saparsa testler bunu görmez; kurallar (`leavesUseMode`, `openAreaAt`, `startRoom`, `actionForPick`, `inspectView`) ise ortak kodla test ediliyor. |
| U-6 | Elle konmuş ama etkileşimi olmayan süs nesneleri (pencereler, bitki) seçilebiliyor | Böyle bir nesneye ya da toleransla ona dokununca "Burada bir şey yok" çıkıyor. Bölümdeki küçük hedeflerin yakınında artık bunu yapan bir nesne yok (§3 madde 5 testleri), ama yeni içerikte yine olabilir. Motor `iid` bilmiyor; çözüm içerik ya da ürün kararı. |
| U-7 | Kamera kapalı bir komşunun kenarı üzerinde durabiliyor | Motor kuralı (oda resminin kapladığı alan) ve web'de de aynı. D-5'ten sonra bölümün ne başlığı ne de kaydı etkileniyor; yalnızca ekranda sis görünüyor. |
| U-8 | Gerçek oynanış süresi, zorluk, native davranış (kayıt kalıcılığı, haptik, geri tuşu, ekran okuyucu) | VS-007 raporundaki R-2, R-3 ve R-4 açık. |
| U-9 | Mobil paket boyutu | 583 KB gzip, değişmedi (R-7). |

VS-007 raporundaki R-9 ("`IsoEngine` değişiklikleri için birim testi yok") bu çalışmayla büyük ölçüde kapandı; açık kalan kısımlar U-1…U-3.

## 7. Değişen ve eklenen dosyalar

- **Yeni:**
  - `tests/helpers/browser.ts`
  - `tests/iso/chapterEngine.test.ts`
  - `tests/iso/worldEngine.test.ts`
  - bu rapor
- **Değişen:**
  - `src/iso/IsoEngine.ts`: D-6 (`drawnBounds`; yalnızca tolerans yolu).
  - `src/mobile/chapter/flow.ts`: `leavesUseMode`, `openAreaAt`, `startRoom`.
  - `src/mobile/chapter/ChapterScreen.tsx`: bu üç fonksiyonu kullanıyor (D-5). Kullanma modu kuralı satır içinden `flow.ts`'e taşındı; davranışı aynı.
  - `tests/mobile/flow.test.ts`: kuralın kopyası yerine `leavesUseMode` kullanılıyor.
- **Dokunulmayanlar:** mimari, `WORLD_VERSION`, auth, depo düzeni. Commit, push ya da PR yapılmadı.

## 8. Karar

- Otomatik testler: **geçti**, iki çalıştırmada aynı sonuç verdi. 27 yeni test eklendi; 2 kusur bulunup düzeltildi.
- Görsel davranış, gerçek oynanış ve native cihaz davranışı: **TEST EDİLMEDİ**.
- **Oyun oynanabilir ya da görsel olarak kabul edilmiş olarak işaretlenmedi.**
- Sıradaki adım PO onayına bağlı.
