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

### 3.2 Üst anlatı: Meridian Cemiyeti (çalışma taslağı)
- **Çekirdek fikir (korunur):** Cemiyet bilgiyi yok etmez, saklar. Her kaydı farklı bir yere, o yerin kendi diliyle (gökyüzü, müzik, harita, mekanizma) kilitler.
- **Geliştirme önerisi:** Her kayıt bir **sembol** ve bir **isim** taşır. İlk 4 kayıttaki semboller ileride bir "Meridian anahtarı" oluşturur. Bölümler arası puzzle'lar (zor seviye) bu sembollerin birleştirilmesine dayanır.
- **Ton:** Cemiyet kötü değil, gizemli. Oyuncu bir mirasın izini sürer.
- **Kayıt 001'in sözü:** "Gökyüzüne bakmayı bırakanlar, yeryüzünde saklananları asla bulamayacak." Bu söz serinin ilk ipucudur; sonraki bölüm yeraltında ya da bir arşivde geçebilir. Bu bir öneri, karar değil.

## 4. Zorluk ilerlemesi

| Seviye | Bölümler | İpucu sayısı | Mekân | Bilgi birleştirme | Örnek |
|---|---|---|---|---|---|
| Kolay | 1–2 | 1–2 | Tek oda ya da iki komşu oda | Doğrudan (A → B) | Mercek tüpün içinde |
| Orta | 1 (sonu), 3–5 | 2–3 | Birden fazla alan | İki belgeyi birleştir | Sembol tablosu + yazıt → kod |
| Zor | 6+ | 3+ | Bölgeler arası | Çok aşamalı, sembol sistemleri, önceki kayıtlara referans | Kayıt 001 ve 003'ün sembollerini sıraya koy |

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
| `mechanical` | Parçaları döndürür ya da kaydırır | Son konfigürasyon hedefle eşleşiyor mu | P3 |
| `sequence` | Adımları ipuçlarından çıkan sırayla yapar (Bölüm 3: renkli vanalar) | Dizi eşleşiyor mu | — (Bölüm 3) |
| `multi-stage` | Alt puzzle'ları sırayla çözer | Her aşama kendi tipine göre doğrulanır | P3 |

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

- Bölüm listesi: kilitli ve açık bölümler, tamamlanma rozeti. Bölüm 2 MVP kapsamında değil, "Yakında" olarak görünür.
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
