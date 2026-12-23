# Asset'ler (çizim dosyaları)

Evrendeki her şey (insan, masa, ekran, poster, raf…) ayrı bir **asset**tir ve bir ID'si vardır.

- Kodla çizilen başlangıç halleri: `src/assets/procedural/`
  - `people.ts`: karakterler (`person`)
  - `furniture.ts`: mobilyalar ve animasyonlu parçalar (`desk`, `screen`, `rack`, `leds`, `sofa`, `cat`, `portal` …)
  - `decor.ts`: duvar dekorları (`window`, `poster`, `whiteboard`, `bigscreen` …)
  - `architecture.ts`: duvar, zemin, kat döşemeleri, kapılar, merdivenler. Bunlar hücreler arası uyumu sağlar, PNG ile değiştirilmez.
- AI (OpenAI vb.) ile üretilen PNG'ler: **bu klasör** (`public/assets/`).

## PNG ile bir asset'i değiştirmek

1. PNG'yi bu klasöre koy, örneğin `desk.png`.
2. `manifest.json` dosyasına ekle:

```json
{
  "assets": {
    "desk": { "file": "desk.png", "frames": 1, "padL": 14, "origin": "bottom" },
    "screen": { "file": "screen-code.png", "frames": 8, "fps": 4, "origin": "top" }
  }
}
```

3. Sayfayı yenile. Aynı ID'li PNG, kodla çizilenin yerine geçer.

## Kurallar

| Kural | Değer |
| --- | --- |
| Ölçek | 1 piksel = dünyada 1 mantıksal piksel. Hücre 250×150 piksel, ekranda ×4 büyütülür. |
| İnsan boyu | Yaklaşık 26 px |
| Masa | 32 px genişlik, 13 px yükseklik (sandalyeyle birlikte tuval 60×28) |
| Arka plan | Şeffaf PNG, kenar yumuşatma (anti-aliasing) yok |
| Animasyon | Kareler yan yana tek bir şeritte, `frames` = kare sayısı |
| `origin: "bottom"` | Nesnenin tabanı tuvalin alt kenarında. `padL` = nesnenin sol kenarından önce tuvalde kalan boşluk. |
| `origin: "top"` | Sol üst köşe bağlantı noktasıdır (duvar dekorları, ekran içerikleri). |
| Karakterler | Sağa bakacak şekilde çizilir, motor gerektiğinde aynalar. |

Not: Şimdilik bir PNG, o asset'in bütün renk varyasyonlarının yerine geçer. Varyasyon başına PNG (`"variants"`) bir sonraki adımda eklenecek.
