# 05 — CHAPTER-001: Sessiz Gözlemevi (The Silent Observatory)

| Alan | Değer |
|---|---|
| Chapter ID | `chapter-001` |
| İçerik sürümü | `contentVersion: 1` |
| Süre hedefi | 15–20 dk |
| Zorluk | Kolay → Orta |
| Mekanikler | Keşif, gizli nesne, envanter, belge, sembol şifresi, çevresel ipucu, sayısal kilit, günlük, ipucu, bölüm sonu |
| Dil (MVP) | tr, en (U-6) |

---

## 1. Anlatı

Şehrin üstündeki tepede, 1987'de kapanan bir gözlemevi. Kapıyı açık bulursun. Holdeki ziyaretçi defterinin son satırı: *"Gözlemevi kapanıyor. Kayıtlar arşivde. — E.V."* Arşiv kapısı kilitli. Kapının üstünde ilk kez gördüğün bir işaret var: bir hilalin içinde açık bir göz. Bu, Meridian'ın mührü.

Atölyede kırık bir teleskop var; merceği yok. Kütüphanede bir astronomun günlüğünde, gökyüzünü sayılara çeviren bir tablo var. Gözlem odasının duvarında ise çıplak gözle seçilmeyen izler. Doğru mercekle bakınca duvar bir sıra söyler. Sıra ve tablo birleşince arşivin kodu ortaya çıkar.

Arşivde camlı bir vitrin seni bekliyor: **MERIDIAN — KAYIT 001.**
> "İlk kayıt tamamlandı. Gökyüzüne bakmayı bırakanlar, yeryüzünde saklananları asla bulamayacak."

---

## 2. Harita: tek, bağlantılı izometrik ortam

Bölüm kendi koordinat uzayında 5 elle yazılmış `IsoCell`'den oluşur. Sonsuz dünyadan tamamen ayrıdır ve `ChapterSource` tarafından sunulur. Her oda 128×128 adımdır (`ROOM`). Ön şerit `FRONT = 106` adımdan sonrası; uzun eşyalar buraya konmaz.

```
            (1,0) E Arşiv
               │  ← A'nın NE duvarı: KİLİTLİ arşiv kapısı
  (0,1) ✕ ── (1,1) A Giriş Holü ── (2,1) B Atölye      (A↔B: B'nin NW duvarında kapı)
               │                     │
             (1,2) C Kütüphane ── (2,2) D Gözlem Odası (C↔D: D'nin NW duvarında kapı)
   A↔C: C'nin NE duvarında kapı      B↔D: D'nin NE duvarında kapı
```

**Duvar sahipliği:** Mevcut sözleşmeye göre (`shared/world/iso/plan.ts:18-26`) her hücre yalnızca kendi NE duvarının (y−1 ile sınır) ve NW duvarının (x−1 ile sınır) sahibidir. Kapılar aşağıdaki gibi yerleştirilir:

| Hücre | Alan | `ne` (sınır) | `nw` (sınır) |
|---|---|---|---|
| (1,0) | E `archive` | `wall` (boşluk) | `wall` (boşluk) |
| (1,1) | A `entrance-hall` | `door` @56 → E (**kilitli**: `archiveDoor` duvar nesnesi kapıyı kapatır) | `wall` + dekoratif dış giriş kapısı (kapalı) |
| (2,1) | B `workshop` | `wall` (boşluk) | `door` @40 → A |
| (1,2) | C `library` | `door` @40 → A | `wall` (boşluk) |
| (2,2) | D `observation-room` | `door` @56 → B | `door` @40 → C |

- Gezinme döngüsü A ↔ B ↔ D ↔ C ↔ A. Oyuncu kaybolmaz; her oda ana holden en fazla iki adım uzakta.
- Başlangıç alanları `areas = [A, B, C, D]`. E kilitli: `ChapterSource.canEnter(1,0) = false`. E sisli görünür; kapı açılınca `RoomView.reveal()` ile sis kalkar.
- Bölüm modunda ziyaret katmanı kapalıdır (`visitLayer: false`): rastgele kalabalık, hava ve ambient eşya yok. NPC yok, mekân sessiz. Bu adın da gereği.
- Ortam efekti (yeni ve isteğe bağlı): ışık huzmesinde süzülen toz zerreleri. Hareket azaltma açıksa kapanır.

---

## 3. Alanlar ve nesneler

Koordinatlar oda içi adımlardır (i,j) ve yaklaşıktır; son yerleşim, CH001-001'de görsel kontrolle kesinleşir. `iid` etkileşim kimliğidir, prop ya da duvar sanatının `p.iid` alanına yazılır.

### A — Giriş Holü `entrance-hall` (1,1)
| iid | Prop / duvar | Konum | Etkileşim | Metin anahtarı |
|---|---|---|---|---|
| `a-archive-door` | duvar: `archiveDoor` (yeni) | NE @56–72 | İncele: "Ağır, demir kaplı bir kapı. Kilidi dört haneli." Arşiv açıldıktan sonra kapı açık çizilir. | `ch001.a.door` |
| `a-keypad` | duvar: `keypad` (yeni) | NE @76, z=30 | **Kilit arayüzünü açar** (`pz-archive-lock`) | `ch001.a.keypad` |
| `a-meridian-seal` | duvar: `meridianSeal` (yeni) | NE @60, z=52 (kapının üstü) | İncele → sembol notu: "Hilal içinde açık bir göz." (Günlük > Semboller) | `ch001.a.seal` |
| `a-plaque` | duvar: `plaque` (yeni) | NE @20 | "Gökyüzünün dilini bilen, kapıyı açar." | `ch001.a.plaque` |
| `a-visitor-book` | prop: `lectern` (yeni) + açık defter | (84,70) 10×8 | Belge `doc-visitor-book` (anlatı) | `ch001.a.book` |
| `a-coat-rack`, `a-bench` | `coatRack` (yeni) / `bench` (var) | NW duvarı boyunca | İncele: atmosfer metni | `ch001.a.*` |
| — | zemin: `checker` mermer | — | — | — |

### B — Atölye `workshop` (2,1)
| iid | Prop | Konum | Etkileşim |
|---|---|---|---|
| `b-telescope` | `telescopeBroken` (yeni), 20×12 | (56,44) | İncele: "Objektif yuvası boş. Tüpün ön parçası sökülmüş." Bu bir ipucu; mercek burada değil. |
| `b-workbench` | `workbench` (var), NE boyunca | (14,4) 40×9 | İncele: "Tozlu bir tezgâh. Üstünde borular ve rulolar." |
| `b-tube-1`, `b-tube-2` | `pipe` (yeni, gri) | tezgâh üstü | İncele: "Paslı bir su borusu." |
| `b-roll` | `paperRoll` (yeni) | tezgâh üstü | İncele: "Boş bir yıldız haritası rulosu." |
| **`b-telescope-tube`** | `telescopeTube` (yeni): lacivert gövde, pirinç halka, aralıklı parıltı | tezgâh üstü (34,6) 8×3 | **Gizli nesne** `pz-find-lens` → `item-brass-lens` |
| `b-pegboard` | duvar `pegboard` (var) | NW @30 | Atmosfer |
| `b-globe`, `b-cabinet` | `globe`, `cabinet` (var) | — | Atmosfer |

### C — Kütüphane `library` (1,2)
| iid | Prop | Konum | Etkileşim |
|---|---|---|---|
| `c-shelves` | `bookshelf` × n (var, `dark: true`) | NE/NW boyunca | İncele: "Astronomi, harita, mitoloji…" |
| `c-reading-table` | `readingTable` (var) | (40,60) 26×12 | — |
| **`c-astronomy-journal`** | `journalBook` (yeni) masa üstünde | (48,62) 6×4 | Belge `pz-read-journal` → `clue-symbol-table` |
| `c-symbol-chart` | duvar `symbolChart` (yeni): 4 sembolün çizimi ve adı, **sayı yok** | NW @50 | İncele → semboller günlüğe eklenir (adlarıyla) |
| `c-founders-book` | `bookshelf` üzerinde vurgulu kitap | NE @80 | Belge `doc-founders` (Meridian anlatısı, isteğe bağlı) |
| `c-ladder`, `c-armchair` | `libraryLadder`, `armchair` (var) | — | Atmosfer |

**Astronomi günlüğü** (`doc-astronomy-journal`, metnin tamamı public'tir):
> *"14 Ekim 1987. Cemiyet gökyüzünü sayıyla yazar. Hilal ikidir; Göz yedi; Anahtar bir; Yıldız dört. Ama sayılar tek başına bir şey söylemez. Semboller, gökyüzünün gösterdiği sırayla okunmalı. Sırayı ancak doğru mercekle bakan görür. — E.V."*

| Sembol | Sayı |
|---|---|
| Hilal (Crescent) | 2 |
| Göz (Eye) | 7 |
| Anahtar (Key) | 1 |
| Yıldız (Star) | 4 |

### D — Gözlem Odası `observation-room` (2,2)
| iid | Prop / duvar | Konum | Etkileşim |
|---|---|---|---|
| `d-main-telescope` | `telescopeLarge` (yeni) | (50,40) 24×16 | İncele: "Sağlam teleskop bulutlu gökyüzüne bakıyor. Bu gece yıldız yok." Tematik yönlendirme: cevap gökte değil. |
| `d-star-chart-1..3` | duvar `starChart` (yeni) | NE @16, @40; NW @20 | İncele: "Takımyıldız çizimleri." Dikkat dağıtır, ama yanlış yönlendirmez. |
| `d-astro-drawing` | duvar `painting` (var) | NW @70 | Atmosfer |
| **`d-faint-marks`** | duvar `faintMarks` (yeni): soluk çizikler | NE @84, 30 px | Merceksiz: "Sıvada belli belirsiz izler var; çıplak gözle seçilemiyor." **Mercekle** → `pz-reveal-inscription` |
| `d-inscription` | duvar `inscription` (yeni). Reveal sonrası `d-faint-marks` yerine çizilir. | aynı yer | İncele → sıra günlüğe eklenir |

**Yazıt (reveal payload, yalnızca sunucuda):** `Hilal → Göz → Anahtar → Yıldız` (sembol kimlikleri: `crescent, eye, key, star`).

### E — Arşiv `archive` (1,0)
| iid | Prop | Etkileşim |
|---|---|---|
| `e-shelves`, `e-boxes` | `cabinet`, `crate` (var) | Atmosfer |
| **`e-record-case`** | `recordCase` (yeni): camlı vitrin, içinde mühürlü dosya | Al → `record-meridian-001` + bölüm tamamlanır |
| `e-desk-note` | `desk` (var) + not | Belge `doc-archive-note`: "Sonraki kayıt aşağıda. — E.V." (Bölüm 2'ye kanca) |

---

## 4. Etkileşimler, ipuçları, puzzle'lar (içerik tanımı)

### 4.1 Varlıklar
| Tür | Kimlik | Kaynak |
|---|---|---|
| InventoryItem | `item-brass-lens` "Pirinç Mercek": "Teleskobun objektif merceği. Camında ince bir kazıma var." | `pz-find-lens` |
| Clue | `clue-archive-needs-code` "Arşiv dört haneli kod istiyor." | `a-keypad` / `a-archive-door` incelendiğinde |
| Clue | `clue-seal` "Hilal içinde göz: Meridian mührü" | `a-meridian-seal` |
| Clue | `clue-symbol-table` (günlükteki tablo) | `pz-read-journal` |
| Clue | `clue-symbol-names` (adlar, sayı yok) | `c-symbol-chart` |
| Clue | `clue-inscription-order` (sıra) | `pz-reveal-inscription` |
| StoryRecord | `record-meridian-001` | `pz-collect-record` |
| Collectible (isteğe bağlı) | `col-postcard-observatory` | `a-bench` altında, bağımsız |

### 4.2 Puzzle düğümleri
| Kimlik | Tip | Alan | Gereksinim | Etki (onSolve) |
|---|---|---|---|---|
| `pz-find-lens` | `hidden-object` (hedef: `b-telescope-tube`) | B | `area:workshop` | `grantItem: item-brass-lens`, `setFlag: tube-opened` |
| `pz-read-journal` | `document` (`doc-astronomy-journal`) | C | `area:library` | `grantClue: clue-symbol-table` |
| `pz-reveal-inscription` | `environmental-reveal` (hedef: `d-faint-marks`, eşya: `item-brass-lens`) | D | `item:item-brass-lens`, `area:observation-room` | `grantClue: clue-inscription-order`, `setFlag: inscription-revealed`, `reveal: rv-inscription` |
| `pz-decode-symbols` | `symbol-cipher` (çıkarım düğümü, gönderim yok; `completesWith: pz-archive-lock`) | — | `clue:clue-symbol-table`, `clue:clue-inscription-order` | — |
| `pz-archive-lock` | `numeric-lock` (`digits: 4`) | A | **Yok.** Kod istenildiği an denenebilir, yalnızca bilgi olmadan çözülemez. | `unlockArea: archive`, `setFlag: archive-open` |
| `pz-collect-record` | `document` (StoryRecord) | E | `area:archive` | `grantRecord: record-meridian-001`, `completeChapter` |

Gizli kısım (`worker/content/chapter-001.secret.ts`, **asla istemciye gitmez**):
```ts
export const secrets = {
  canary: 'MERIDIAN-SECRET-CANARY-CH001',
  puzzles: {
    'pz-archive-lock': { answer: '2714' },
    'pz-find-lens': { target: 'b-telescope-tube' },
    'pz-reveal-inscription': { target: 'd-faint-marks', item: 'item-brass-lens' },
  },
  reveals: { 'rv-inscription': { symbols: ['crescent', 'eye', 'key', 'star'] } },
  hints: { /* §6 metin anahtarları → sunucu tarafı i18n */ },
} satisfies ChapterSecrets;
```
> Not: `pz-find-lens`'in hedefi de sır olarak tutulur. İstemci hangi tüpün doğru olduğunu bilmez; yalnızca parıltı efekti gösterir. Parıltının hangi nesnede olduğu public harita verisinde görünür. Bu kabul edilmiş bir kolaylıktır, çünkü kolay seviyede amaç adil bir görsel ipucudur.

### 4.3 Bağımlılık grafiği (döngüsüz)

```mermaid
flowchart TD
  S((Başla<br/>A,B,C,D açık)) --> L[pz-find-lens<br/>B · gizli nesne]
  S --> J[pz-read-journal<br/>C · belge]
  L -->|item-brass-lens| R[pz-reveal-inscription<br/>D · çevresel]
  J -->|clue-symbol-table| X[pz-decode-symbols<br/>çıkarım]
  R -->|clue-inscription-order| X
  X -.oyuncunun zihninde: 2714.-> K[pz-archive-lock<br/>A · sayısal kilit]
  K -->|unlockArea: archive| C[pz-collect-record<br/>E]
  C --> END((Bölüm tamamlandı<br/>record-meridian-001))
```
- **Topolojik sıra:** find-lens ∥ read-journal → reveal-inscription → decode → archive-lock → collect-record.
- **Döngü kontrolü:** Kenarlar yalnızca Requirement → Effect yönündedir. `graph.ts` bunu Kahn algoritmasıyla doğrular (PUZ-008 testi).
- **Dış bilgi gerektirmez:** Sayılar günlükte, sıra duvarda. İkisi de oyun içinde.

---

## 5. Kilit mantığı

- Arayüz: 4 haneli tuş takımı (0–9, Sil, Onayla). Haneler ayrı kutularda görünür.
- `submit { puzzleId: 'pz-archive-lock', answer }` gönderilir. Sunucu önce `^\d{4}$` kontrolü yapar, sonra sabit zamanlı karşılaştırır.
- **Doğru:** Kapı açılma animasyonu, orta haptik, `invalidate(1,1)` ve `(1,0)`, arşivin sisi kalkar, kamera kapıya kayar.
- **Yanlış:** Haneler sallanır, hafif haptik, "Kilit tık etti ama açılmadı." Durum değişmez, `attempts++`.
- 3 yanlış denemeden sonra ipucu düğmesi parlar.
- Hız sınırı: aynı puzzle için 1 deneme / 1,5 sn ve 30 deneme / 10 dk. Aşılırsa `429` ve "Kilit ısındı, biraz bekle." Bu 10⁴'lük kaba kuvvet aramasını pratikte engeller.
- Çevrimdışı: tuş takımı açılır ama Onayla devre dışıdır, altında "Bağlantı gerekli" yazar.
- Doğru cevap ikinci kez gönderilirse (idempotent) puzzle zaten çözülmüş olduğu için `already_solved` döner ve UI bozulmaz.

---

## 6. İpucu aşamaları

Hedef seçimi 04 §6'daki kurala göre yapılır. Metinler sunucudadır (seviye 3 çözümü içerdiği için).

| Hedef | Seviye 1 (yön) | Seviye 2 (mantık) | Seviye 3 (güçlü) |
|---|---|---|---|
| `pz-find-lens` | "Atölyedeki kırık teleskobun bir parçası eksik." | "Teleskobun gövdesiyle aynı renkte, pirinç halkalı bir parça tezgâhta duruyor olabilir." | "Tezgâhtaki lacivert, pirinç halkalı tüpe dokun. Mercek içinde." |
| `pz-read-journal` | "Gökyüzünü sayılara çeviren biri kütüphanede not tutmuş." | "Okuma masasındaki deri kaplı kitaba bak." | "Kütüphanedeki okuma masasından astronomi günlüğünü al ve Günlük'ten oku." |
| `pz-reveal-inscription` | "Gözlem odasının duvarında çıplak gözle görülmeyen bir şey var." | "Bazı yazılar ancak doğru mercekle okunur." | "Envanterden Pirinç Mercek'i seç ve gözlem odasındaki soluk izlere kullan." |
| `pz-decode-symbols` / `pz-archive-lock` | "Duvardaki semboller ve günlükteki tablo aynı dili konuşuyor." | "Duvardaki sırayı koru; her sembolün yerine günlükteki sayıyı koy." | "Hilal=2, Göz=7, Anahtar=1, Yıldız=4. Holdeki tuş takımına 2714 gir." |
| `pz-collect-record` | "Arşiv açıldı." | "Arşivdeki camlı vitrine bak." | "Vitrindeki MERIDIAN — KAYIT 001'i al." |

Özel durum: Oyuncu yazıtı görmüş ama günlüğü okumamışsa hedef `pz-read-journal` olur; tersi durumda hedef `pz-reveal-inscription` olur.

---

## 7. Hata ve kenar durumları

| Durum | Davranış |
|---|---|
| Mercek yokken soluk izlere dokunmak | İnceleme metni gösterilir, ilerleme değişmez |
| Merceği yanlış hedefe kullanmak (ör. yıldız haritası) | "Mercekten bakıyorsun ama yeni bir şey görünmüyor." (`use_no_effect`) |
| Merceği teleskoba kullanmak | Anlatı metni: "Tüp kırık, mercek buraya oturmuyor." Hiçbir şey değişmez. |
| Yanlış tüpe dokunmak | O tüpün inceleme metni gösterilir; ceza yok |
| Günlük olmadan kodu denemek | İzin verilir; yanlış çıkar |
| Kilitli arşive kamerayla girmeye çalışmak | `tryMove` engeller; kapı incelenebilir |
| Aynı eylemin iki kez gönderilmesi (ağ tekrarı) | `progress_events` aynı sonucu döndürür |
| İki cihazdan eşzamanlı oynamak | İyimser sürüm çakışmasında sunucu yeniden okuyup apply'ı tekrar dener. Etkiler idempotent olduğu için sonuç birleşir. |
| İçerik sürümü değişmiş | `409 content_outdated` → içerik yeniden çekilir, eylem tekrar gönderilir |
| Uygulama yerleşimin ortasında kapanıyor | Kuyruk IndexedDB'de; açılışta gönderilir |
| Çevrimdışıyken mercekle yazıtı açmaya çalışmak | "Bağlantı gerekli." Reveal payload sunucudan geldiği için. |

---

## 8. Tamamlanma koşulları

Bölüm, `record-meridian-001` sunucuda verilip `completeChapter` efekti uygulandığında tamamlanır. Sonuç olarak `chapter_progress.status = 'completed'` ve `completed_at` yazılır.

Bitiş ekranı: kayıt kartı animasyonu, sözün metni, istatistikler (süre, kullanılan ipucu sayısı, bulunan koleksiyon nesnesi), "Kayıtlara git" ve "Bölümlere dön" düğmeleri.

Tamamlanmış bölüm yeniden ziyaret edilebilir. Bütün kapılar açık durur, ilerleme sıfırlanmaz. Bölümü yeniden oynamak (sıfırlama) P3.

---

## 9. Mobil etkileşimler

| Eylem | Hareket | Geri bildirim |
|---|---|---|
| Kaydırma ve zoom | 1 parmak / 2 parmak (mevcut motor) | — |
| Nesneyi incelemek | Dokun | Halka efekti, hafif haptik, kamera yaklaşır, alt panel açılır |
| Eşya almak | Alt panelde **Al** | Eşya ikonu envanter sekmesine uçar, rozet çıkar |
| Eşya kullanmak | Envanter > Pirinç Mercek > **Kullan** → sahnede hedefe dokun | İmleç mercek ikonuna dönüşür. Reveal olunca duvar parlar ve yazıt belirir. |
| Belge okumak | Alt panelde **Oku** → tam ekran sayfa | Günlüğe eklendi bildirimi |
| Kod girmek | Tuş takımına dokun → modal | Doğruysa orta haptik, yanlışsa sallanma ve hafif haptik |
| İpucu | Üst çubukta ⓘ → alt panel: Seviye 1/2/3 | Seviye 3 onay ister |

Erişilebilirlik: Bütün paneller HTML katmanındadır ve ekran okuyucu etiketleri taşır. Sahnedeki etkileşimli nesneler isteğe bağlı bir "Etkileşimler listesi" ile de sunulur (Keşif sekmesinde, erişilebilirlik ayarında açılır).

---

## 10. Varlık (asset) gereksinimleri

Hepsi mevcut stilde kodla çizilecek prosedürel prop'lar (`src/iso/puzzleProps.ts`, yeni). Ölçüler mevcut prop'larla uyumlu olacak.

| Asset | Tür | Durum | Not |
|---|---|---|---|
| `telescopeBroken` | prop | Yeni | Lacivert gövde, eksik ön parça |
| `telescopeLarge` | prop | Yeni | Sağlam, tripodlu |
| `telescopeTube` | prop | Yeni | Pirinç halka, 2 karelik parıltı animasyonu |
| `pipe`, `paperRoll` | prop | Yeni | Tezgâh üstü dikkat dağıtıcılar |
| `journalBook` | prop | Yeni | Deri kapak |
| `lectern`, `coatRack` | prop | Yeni | |
| `recordCase` | prop | Yeni | Cam vitrin; dolu ve boş hali |
| `archiveDoor` | duvar | Yeni | Kapalı ve açık hali |
| `keypad`, `plaque`, `meridianSeal` | duvar | Yeni | |
| `symbolChart`, `starChart` | duvar | Yeni | |
| `faintMarks`, `inscription` | duvar | Yeni | Merceksiz ve mercekli hali |
| `dustMotes` | efekt | Yeni, isteğe bağlı | |
| Envanter ikonu: `brass-lens` | UI 64×64 | Yeni | Aynı çizim fonksiyonundan |
| Kayıt kartı | UI | Yeni | HTML/CSS |
| Mevcut ve yeniden kullanılan | | Var | `bookshelf`, `readingTable`, `libraryLadder`, `armchair`, `globe`, `cabinet`, `workbench`, `pegboard`, `painting`, `bench`, `desk`, `crate`, `window`, `clock` |

Metin: yaklaşık 60 anahtar (`ch001.*`) tr + en. Sunucu tarafı ipucu metinleri 15 anahtar × 2 dil.

---

## 11. Kabul ölçütleri (bölüm)

1. Çözücü testi (PUZ-008), içerik ve sırlarla bölümü baştan sona otomatik olarak tamamlar. En kısa yol 6 puzzle düğümüdür.
2. `graph.ts` döngü bulmaz. Bütün Requirement kimlikleri bir Effect tarafından üretilir.
3. Sızıntı testi: `dist-mobile/` içinde `MERIDIAN-SECRET-CANARY-CH001`, `2714` dizisi ya da yazıt sembol dizisi bulunmaz.
4. 5 kişilik oyun testinde (CH001-010) medyan süre 15–20 dk, en az 4 kişi seviye 3 ipucu kullanmadan bitirir, kimse dış bilgiye ihtiyaç duymaz.
5. Bölüm, orta segment Android'de 60 FPS hedefini ve 07'deki bellek bütçesini karşılar.
6. Uygulama kapatılıp açılınca oyuncu aynı alanda, aynı envanter ve günlükle devam eder.
