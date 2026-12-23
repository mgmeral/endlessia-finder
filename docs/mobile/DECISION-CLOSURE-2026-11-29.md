# Karar Kapanış Raporu — 2026-11-29

| | |
|---|---|
| Tarih | 2026-11-29 |
| Dal / HEAD | `v26.11.24` @ `fd00b0b`. Değişiklikler commit edilmedi. **Proje yerel: commit, push, PR yok.** |
| Kaynak | Ürün sahibinin iki talimatı: "Product Decision Approval & Roadmap Update" ve "Product-First Development Strategy" |
| Bu görevde yapılan | Yalnızca belge güncellemesi + native doğrulama görev tanımı |
| Yapılmayan | Kod değişikliği, eklenti kurulumu, MOB-002, `WORLD_VERSION` değişikliği, commit |
| Önceki kapanış | `DECISION-CLOSURE-AND-MOB-001-REVIEW.md` (2026-11-24) |

---

## 1. Kararlar

Durum: ✅ onaylandı · ✅* onaylandı, koşullu · ⏸ ertelendi · ◐ kısmen çözüldü

| ID | Karar | Durum | Koşul | Uygulama bağımlılıkları | Belgeler |
|---|---|---|---|---|---|
| **STR-1** | Ürün önce: Faz 1 oynanabilir ürün, Faz 2 temiz depo | ✅ PO kararı | Faz 2 yalnızca PO'nun oynanabilir sürümü açıkça kabul etmesiyle başlar. Mevcut depo silinmez, geçmişi yeniden yazılmaz. | Bütün M0–M6 görevleri Faz 1'de; CLN-001…007 Faz 2'de | 08 §Fazlar, 00 |
| ADR-001…004 | Capacitor 8, Pixi 8 WebGL, monorepo yok, ayrı mobil giriş | ✅ PO tabanı (önceden) | — | Uygulandı (MOB-001) | 02 |
| ADR-005 | Puzzle motoru: saf reducer + kayıt defterleri | ✅ | — | PUZ-001…008 (M3), QA-001 | 02 |
| ADR-006 | İçerik modeli: Zod + TS, public/secret ayrımı | ✅ | — | PUZ-002, PUZ-006, PUZ-007, CH001-003 | 02 |
| ADR-007 | Tek Hono Worker, bearer, native giriş | ✅ | ADR-012'nin değiştirdiği noktalarda ADR-012 geçerli | API-005, AUTH-001…007 | 02, 06 |
| ADR-008 | Kalıcılık: D1 anlık görüntü + olay kimliği, IndexedDB kuyruğu | ✅ | — | API-001, API-003, OFF-001/002, AUTH-007 | 02, 06 |
| ADR-009 | Yalnızca gereken native entegrasyonlar | ✅ | U-1 ve U-2 koşulları | MOB-002.2, AUTH-004, AUTH-006, MOB-013 | 02 |
| ADR-010 | Test ve gözlemlenebilirlik | ✅ | Proje yerel kaldıkça CI yerine `npm run check` | QA-001 ☑, QA-002 ☑, QA-003, PUZ-006, PERF-001 | 02, 09 |
| ADR-011 / U-7 | Sonsuz mod mobil MVP'de yok | ✅ (2026-11-24) | — | PERF-009; PERF-002/003 P3 | 02 |
| ADR-012 / U-8 | Native bearer token | ✅ (karar 2026-11-24) | — | API-005, AUTH-001, MOB-001.11 | 02, 06, 07 |
| ADR-012 süreler | Kayıtlı: 30 gün boşta + 180 gün mutlak. Misafir: 180 gün. | ✅ | — | AUTH-001 (süre testleri), SEC-007 | 02, 06, 08, 09 |
| **U-1** | Güvenli depo: `capacitor-secure-storage-plugin` 0.14.2 | ✅* | **Android ve iOS gerçek cihazda** doğrulanmalı (SS1–SS5). Bir platformda geçmezse o platform için reddedilir, PO'ya dönülür. | NATIVE-VAL-001 → AUTH-006 → AUTH-004 | 02, 07 §5.2, 08, 09 §6.1 |
| **U-2** | Giriş: `@capgo/capacitor-social-login` | ✅* | Google ve Apple token'ları **sunucuda** doğrulanmalı (06 §4.1.1). Eklentinin `nonce` desteği AUTH-004'te doğrulanır. | AUTH-002 → AUTH-004; AUTH-005 (Apple) | 02, 06, 08, 09 §5 |
| **U-3** | Secret yenilemesi zorunlu; geçmiş şimdilik yeniden yazılmaz | ✅ | Depo PO'nun makineleri dışına paylaşılmadan önce yeniden değerlendirilir. Kalan risk belgelendi. | **SEC-001 (PO işlemi)**; Faz 2 CLN-007 riski kalıcı olarak kapatır | 07 §5.1 |
| U-4 | macOS + Xcode 26 | ◐ | Mac var, Xcode kurulacak | NATIVE-VAL-001 iOS bölümü | 02 |
| **U-5** | Bölüm modu web'de | ⏸ M4'e kadar | — | MOB-016 (P3) | 02, 08 |
| **U-6** | Bölüm 1 yalnızca tr + en | ✅ | — | CH001-004 | 02, 08 |
| **U-9** | Native testte üretim misafir girişi yok | ✅ | Geliştirme build'leri açıkça yapılandırılmış bir geliştirme API'si kullanır | NATIVE-VAL-001 (A10/I10), AUTH-003; misafir testi için HTTPS geliştirme API'si | 02, 06, 07 §5.3, 09 §6.1 |
| **QA-F1** | Dünya modunda bir tur sonra duvar/eşya farkı | ⏸ Ertelendi | `WORLD_VERSION` 24'te kalır; `it.todo` korunur; sessizce düzeltilmez | Ayrı PO kararı + `WORLD_VERSION` artışı + golden güncellemesi | 09 §0.1, QA raporu §5 |
| Geçiş | Native doğrulama ve MOB-002 | ✅ | MOB-002, native doğrulamanın Go kararından sonra başlar | NATIVE-VAL-001 → MOB-002 | 08, NATIVE-VALIDATION-TASK |

**Açık karar kalmadı.** Ertelenenler: U-5 (M4) ve QA-F1 (ayrı karar). Koşullu onaylar: U-1 ve U-2.

## 2. Uygulama kısıtları (PO, 2026-11-29)

| # | Kısıt | Nerede uygulanır | Nasıl doğrulanır |
|---|---|---|---|
| 1 | `WORLD_VERSION` değişmez | Her görev | Golden testler `npm run check` içinde |
| 2 | QA-F1 sessizce çözülmez | `tests/world/determinism.test.ts` | `it.todo` korunur (09 §0.1) |
| 3 | Üretimde misafir girişi native testlere açılmaz | Mobil build, AUTH-003, NATIVE-VAL-001 | Üretim build'inde misafir kodu yok (MOB-001.10 testi); A10/I10 |
| 4 | D1'de ham bearer token yok, yalnızca SHA-256 hash | AUTH-001 | 09 §5 "D1'de ham token yok" testi |
| 5 | Güvenli depo Android ve iOS'ta doğrulanır | AUTH-006 | 09 §6.1 SS1–SS5, iki platformda |
| 6 | Google ve Apple token'ları sunucuda doğrulanır | AUTH-002, AUTH-005 | 09 §5 negatif testler |
| 7 | CapacitorHttp, CORS ve bearer iki platformda çalışmadan kaldırılmaz | MOB-001.11 | `enabled:false` ile Android ve iOS'ta DevTools Network kanıtı |
| 8 | Web çerez oturumu korunur | AUTH-001 | 09 §5 web çerez regresyon testi |
| 9 | Commit edilmemiş iş korunur | Her görev | `git status` görev öncesi ve sonrası aynı dosya kümesini gösterir |
| 10 | Commit, push, PR yok | Her görev | Açık PO onayı olmadan yapılmaz |

## 3. Güncellenen belgeler

| Belge | Değişiklik |
|---|---|
| `02-ARCHITECTURE-DECISIONS.md` | Karar durumu tablosu; ADR-005…010 durum notları; ADR-009 eklenti satırları; ADR-012 süre onayı ve kısıtlar; "Açık kararlar" yerine "Kararlar" tablosu (STR-1 dahil) |
| `06-DATABASE-AND-API-DESIGN.md` | Bağlayıcı auth kısıtları; §4.1.1 eklentiden bağımsız doğrulama ve `nonce` notu; misafir uç noktasında U-9 |
| `07-MOBILE-PERFORMANCE-AND-SECURITY.md` | §5.1 U-3 kalan risk tablosu ve tetikleyici; §5.2 U-1 koşulu ve senaryolar; §5.3 CapacitorHttp kaldırma şartı, U-9 |
| `08-IMPLEMENTATION-ROADMAP.md` | 2026-11-29 karar etkileri; Faz 1 / Faz 2 (CLN-001…007); güncel sıra; QA-002, MOB-001.8, AUTH-001…006, SEC-007, CH001-004 ölçütleri; Faz 1 çıkış ölçütü |
| `09-TEST-STRATEGY.md` | §0.1 QA-002 gözlemleri (QA-F1); §5 süre, ham token, web çerezi, Google/Apple negatif testleri; §6.1 native doğrulama ve güvenli depo senaryoları |
| `QA-001-002-IMPLEMENTATION-REPORT.md` | QA-F1 durumu: ertelendi |
| `00-STATUS-SUMMARY.md` | Kararlar, fazlar, görev sırası |
| `NATIVE-VALIDATION-TASK.md` | **Yeni:** NATIVE-VAL-001 görev tanımı |
| Bu belge | **Yeni** |

Kaynak kod, native projeler, yapılandırma ve `package.json` değişmedi.

## 4. Sonraki adımlar

| Sıra | Görev | Kim | Engel |
|---|---|---|---|
| 1 | **SEC-001** Google client secret'ını yenile | PO | — |
| 2 | **NATIVE-VAL-001 / Android**: Android Studio + JDK 21 + SDK 36 kurulumu, fiziksel cihaz | PO kurar, birlikte yürütülür | **Bu makinede Android araçları yok** (2026-11-29 kontrolü) |
| 3 | **NATIVE-VAL-001 / iOS**: Xcode 26, zip ile taşıma (önce SEC-001) | PO + ben | Xcode kurulumu, imzalama |
| 4 | Go/no-go kararı | PO | 2 ve 3 |
| 5 | PERF-009 tasarımı | Ben | Cihaz ölçümleri |
| 6 | **MOB-002**: QA-003 → API-005 → AUTH-001 → AUTH-003 → AUTH-006 → AUTH-002/004 → MOB-001.11 → MOB-002.1–.3 | Ben (+ cihaz testleri PO) | Go kararı |
| 7 | M3 puzzle motoru → M4 Sessiz Gözlemevi → M5 → M6 | Ben | 6 |
| 8 | Faz 1 kabulü | PO | Gerçek Android ve iOS cihazında baştan sona oyun |
| 9 | Faz 2 (CLN-001…007) | Ben | 8 |
