# NATIVE-VAL-001 — Native Doğrulama Görevi (MOB-001 kabulü)

| | |
|---|---|
| Hazırlandığı tarih | 2026-11-29 |
| Durum | **Hazır, başlanmadı.** PO onaylı (2026-11-29). |
| Dal / HEAD | `v26.11.24` @ `fd00b0b`, değişiklikler commit edilmedi |
| Kapsam | MOB-001.6, .7 ve .8: Android ve iOS'ta derleme, gerçek cihazda çalıştırma, ölçüm, go/no-go |
| Kapsam dışı | MOB-002, eklenti kurulumu (U-1, U-2), uygulama kodu değişikliği, Worker değişikliği, commit/push/PR |
| Faz | Faz 1 (STR-1) |

---

## 1. Amaç ve çıkış ölçütü

MOB-001 kabuğunun (mevcut motor + ayrı mobil giriş noktası) Android ve iOS'ta native olarak derlendiğini, gerçek cihazda çalıştığını ve ölçüldüğünü göstermek.

**Çıkış ölçütü**
1. Android'de A1–A16 ve iOS'ta I1–I14 çalıştırıldı ve her maddenin sonucu (geçti / kaldı / uygulanamaz + gerekçe) MOB-001 raporuna yazıldı.
2. En az **bir fiziksel Android** ve **bir fiziksel iPhone** üzerinde ölçüm yapıldı. Emülatör ve simülatör sonuçları ayrı işaretlenir, performans için kanıt sayılmaz. **Ara aşama (2026-11-29):** Fiziksel Android cihaz olmadığı için Android tarafı önce MuMu Player'da yürütülür. Bu aşamanın sonucu en fazla "Go (emülatör, koşullu)" olabilir; performans go/no-go'su fiziksel cihaz gelene kadar açık kalır.
3. Go/no-go kararı (ADR-001 yeniden değerlendirme ölçütleriyle) PO'ya sunuldu.

Çalıştırılmamış bir madde "geçti" sayılmaz.

## 2. Bağlayıcı kısıtlar (PO, 2026-11-29)

| # | Kısıt | Bu görevde anlamı |
|---|---|---|
| K1 | Üretim API'sinde misafir girişi yok (U-9) | Doğrulama **üretim** mobil build'iyle yapılır (`npm run cap:sync`). Bu build'de misafir sekmesi yoktur ve olmadığı kontrol edilir (A10/I10). Misafir akışı yalnızca HTTPS bir geliştirme API'si varsa, `ENDLESSIA_DEV_API_BASE=<dev api> npm run build:mobile:dev` ile ayrıca test edilir. Böyle bir API yoksa A10b/I10b "uygulanamaz" olarak yazılır. |
| K2 | CapacitorHttp kaldırılmaz | Yapılandırma olduğu gibi kalır (`enabled: true`). API kontrolü (A9/I9) CapacitorHttp üzerinden yapılır. |
| K3 | Uygulama kodu ve eklentiler değişmez | Bulunan sorunlar raporlanır, bu görevde düzeltilmez. Düzeltme gerekirse ayrı görev ve onay. |
| K4 | `WORLD_VERSION` değişmez, QA-F1 düzeltilmez | Golden testler `npm run check` içinde yeşil kalmalı. |
| K5 | Yerel proje | Commit, push, PR yok. Mac'e taşıma zip ile. |
| K6 | API kontrolü salt okunur | Teşhis panelindeki API kontrolü yalnızca `GET /api/config`, `/api/geo` ve `/api/world/preview` çağırır; yayındaki D1'e yazmaz. |

## 3. Ön koşullar

| # | Ön koşul | Kim | Durum (2026-11-29) |
|---|---|---|---|
| P1 | SEC-001: Google client secret'ının yenilenmesi | PO | ☐ Bekliyor. Doğrulamayı engellemez, ama **zip ile Mac'e taşımadan önce** yapılması önerilir: arşiv `.git` klasörünü, dolayısıyla eski secret'ı içerir (07 §5.1). |
| P2 | Windows'ta Android Studio + JDK 21 + SDK 36 | Ben (DEV-ENV-001) | ☑ 2026-11-29: Android Studio 2026.2.2, Microsoft OpenJDK 21.0.13 (Android Studio'daki JBR 25, Gradle 8.14.3 ile uyumsuz), SDK 36, Build-Tools 35.0.0, adb 37.0.3. `DEV-ENV-001-REPORT.md` |
| P3 | Android test hedefi | PO | ◐ **Fiziksel cihaz yok.** Android doğrulaması önce **MuMu Player** emülatöründe yapılacak (Android 15, x86_64, WebView 110, `adb connect 127.0.0.1:16384`). MuMu sonuçları gerçek cihaz testi sayılmaz; FPS/p95/bellek "emülatör ölçümü" diye işaretlenir. Faz 1 kabulü için fiziksel Android cihaz testi yine şart. |
| P4 | Mac'te Xcode 26 + iOS simülatörü | PO | ☐ (U-4: Mac var, Xcode kurulacak) |
| P5 | Fiziksel iPhone + Apple Developer ekibiyle imzalama | PO | ☐ |
| P6 | (İsteğe bağlı) HTTPS geliştirme API'si, misafir testi için | PO + ben | ☐ Yok. Yoksa A10b/I10b uygulanamaz. |

## 4. Adımlar

### 4.1 Hazırlık (Windows, bir kez)
Komutlar: `DECISION-CLOSURE-AND-MOB-001-REVIEW.md` §5.2.
```powershell
winget install --id Google.AndroidStudio -e
# Android Studio > SDK Manager: Android 16 (API 36), Build-Tools 36.x, Platform-Tools, Emulator, Command-line Tools
[Environment]::SetEnvironmentVariable('JAVA_HOME', 'C:\Program Files\Android\Android Studio\jbr', 'User')
[Environment]::SetEnvironmentVariable('ANDROID_HOME', "$env:LOCALAPPDATA\Android\Sdk", 'User')
# Path'e platform-tools ve emulator eklenir; yeni terminal: java -version (21), adb version
```

### 4.2 Android derleme ve çalıştırma
```powershell
cd C:\Projects\coolmet\Endlessia
npm ci
npm run check              # typecheck + 62 test + web build + mobil build, yeşil olmalı
npm run cap:sync           # üretim mobil build'i (API: https://endlessia.fun, misafir yok)
npx cap doctor
cd android; .\gradlew.bat assembleDebug; cd ..
npx cap run android --list
npx cap run android --target <ID>
```

**MuMu Player ile (fiziksel cihaz yerine, ara aşama):**
```powershell
& "C:\Program Files\Netease\MuMuPlayer\nx_main\MuMuManager.exe" control -v 0 launch
adb connect 127.0.0.1:16384          # SDK adb'si; MuMu'nun kendi adb.exe'si değil
adb devices -l                       # 127.0.0.1:16384  device
npx cap run android --target 127.0.0.1:16384
```
MuMu notları: Android 15 / x86_64 / WebView 110 / GLES 3.2 (GPU adı taklit). A14 ve A16 sonuçları "emülatör ölçümü" olarak yazılır. A6 (portre) MuMu pencere davranışına bağlıdır. WebView hata ayıklaması debug APK ile `chrome://inspect` üzerinden yapılır.
Ayrıca birleştirilmiş manifest kontrol edilir: `android\app\build\intermediates\merged_manifests\debug\...\AndroidManifest.xml` içinde `android:appCategory="game"` ve `screenOrientation="portrait"` var mı.

### 4.3 Android kontrol listesi

`DECISION-CLOSURE-AND-MOB-001-REVIEW.md` §5.4'teki liste geçerli. 2026-11-29 itibarıyla şu maddeler değişti:

| # | Değişiklik |
|---|---|
| A6 | M-1 düzeltildi (`appCategory="game"`). Telefonda **ve** tablet/katlanabilir cihazda (sw ≥ 600dp) ekran **dönmemeli**. Tablet yoksa "uygulanamaz" yazılır. |
| A10 | **U-9:** Üretim build'inde "Misafir dünyası" sekmesi **görünmemeli**. Misafir oturumu açılmaz. |
| A10b | (Yalnızca P6 varsa) Geliştirme build'i + geliştirme API'si: misafir dünyası açılıyor, oda koordinatı görünüyor, Önizleme'ye dönünce misafir siliniyor. |
| A17 (yeni) | Birleştirilmiş manifestte `appCategory="game"`, `screenOrientation="portrait"` var; `usesCleartextTraffic` `true` değil (kaynak manifestte tanımlı değil, targetSdk 36'da varsayılan `false`). |
| A18 (yeni) | `allowBackup` değeri not edilir (M-4; düzeltilmesi AUTH-006'da). |

### 4.4 iOS (Mac)
Taşıma, derleme ve kontrol listesi: `DECISION-CLOSURE-AND-MOB-001-REVIEW.md` §6. Değişiklikler:

| # | Değişiklik |
|---|---|
| I10 | **U-9:** Üretim build'inde misafir sekmesi görünmemeli. |
| I10b | (Yalnızca P6 varsa) A10b ile aynı. |
| I15 (yeni) | `ios/App/CapApp-SPM/Package.swift` içinde `.iOS(.v15)` (ADR-001 riski). |

### 4.5 Sonuçların kaydı
`MOB-001-IMPLEMENTATION-REPORT.md` dosyasına yeni bir "Native doğrulama" bölümü eklenir:

| Alan | Android | iOS |
|---|---|---|
| Cihaz modeli, OS sürümü | | |
| WebView / Safari sürümü | | |
| Renderer (WebGL 1/2) | | |
| Fiziksel cihaz mı? | | |
| A1–A18 / I1–I15 sonuçları | | |
| FPS ortalaması, p95 kare süresi (60 sn) | | |
| Heap (Android) / Xcode bellek (iOS) | | |
| Doku sayısı (2 dk önizleme) | | |
| Context kaybından dönüş | | |
| Bulunan sorunlar (ID, seviye) | | |

## 5. Go/no-go ölçütleri

| Sonuç | Koşul | Sonraki adım |
|---|---|---|
| **Go** | A1–A13 ve I1–I12 geçti; orta segment Android'de önizleme p95 ≤ 25 ms; context kaybından dönülüyor | MOB-002 (QA-003 → API-005 → …) |
| **Go, bulgularla** | Engellemeyen bulgular var (ör. uyarılar, küçük safe-area kaymaları) | Bulgular 08'e görev olarak eklenir, MOB-002 başlar |
| **No-go** | Derleme başarısız, sahne açılmıyor, p95 > 25 ms (orta segment), context kaybından dönülemiyor | ADR-001'in yeniden değerlendirmesi; PO kararı |

## 6. Efor ve iş bölümü

| İş | Kim | Efor |
|---|---|---|
| Android Studio kurulumu, cihaz bağlama | PO | 0,5 g |
| Android derleme, kontrol listesi, ölçüm analizi | PO (cihazda) + ben (komutlar, analiz, rapor) | 1 g |
| Xcode kurulumu, taşıma | PO | 0,5 g |
| iOS derleme, kontrol listesi, ölçüm analizi | PO + ben | 1 g |

## 7. Bu görevden sonra

MOB-002, native doğrulamanın Go kararıyla başlar. İç sıra: QA-003 → API-005 CORS → AUTH-001 bearer + `sessions` → AUTH-003 misafir → AUTH-006 güvenli depo (U-1, iki platformda cihaz testi) → AUTH-002/004 Google (U-2, sunucu doğrulaması) → MOB-001.11 CapacitorHttp kapatma (iki platformda doğrulandıktan sonra) → MOB-002.1–.3 kabuk. Ardından M3 puzzle motoru ve M4 Sessiz Gözlemevi.
