# DEV-ENV-001 — Android Geliştirme Ortamı: Kurulum Raporu

| | |
|---|---|
| Tarih | 2026-11-29 |
| Makine | Windows 11 Pro, build 26300 (`Get-ComputerInfo` "Windows 10 Pro" gösteriyor; bilinen bir tuhaflık) |
| Kaynak kod değişikliği | **Yok.** Commit, push, PR yok. Git geçmişine dokunulmadı. |
| Test cihazı | **Fiziksel Android cihaz yok.** Doğrulama MuMu Player emülatöründe yapılacak (PO kararı, 2026-11-29). |

## 1. Ön kontrol (kurulumdan önce)

| Öğe | Durum |
|---|---|
| Java / JDK | Yok |
| Android Studio, SDK, adb | Yok; `ANDROID_HOME` ve `ANDROID_SDK_ROOT` tanımsız |
| Node / npm | v24.22.1 / 11.19.1 |
| WinGet | v1.29.380 |
| C: boş alan | 544,2 GB |
| Emülatör | MuMuPlayer 6.8.5.0 (Netease), `C:\Program Files\Netease\MuMuPlayer` |

Var olan hiçbir araç kaldırılmadı ya da üzerine yazılmadı.

## 2. Kurulanlar

| Bileşen | Sürüm | Yol | Not |
|---|---|---|---|
| Android Studio | 2026.2.2.11 (build AI-262.10968.63) | `C:\Program Files\Android\Android Studio` | WinGet |
| Android Studio JBR | **OpenJDK 25.0.4** | `...\Android Studio\jbr` | **Kullanılmıyor.** Projedeki Gradle 8.14.3 en fazla Java 24'te çalışıyor; Java 25 desteği Gradle 9.1'de geldi. |
| JDK 21 | Microsoft OpenJDK 21.0.13.1 LTS | `C:\Program Files\Microsoft\jdk-21.0.13.103-hotspot` | WinGet. JBR 25 uyumsuz olduğu için ikinci bir JDK zorunlu oldu. Kurulum makine düzeyinde `JAVA_HOME` ve PATH ekledi. |
| Command-line Tools | 23.0 (`commandlinetools-win-16111833`) | `%ANDROID_HOME%\cmdline-tools\latest` | Google deposundan indirildi, SHA-1 doğrulandı. `sdkmanager` artık yeni `android` CLI'ye yönlendiriyor. |
| Platform-Tools | 37.0.3 (adb 1.0.41) | `%ANDROID_HOME%\platform-tools` | |
| SDK Platform | Android 36 (rev 2) | `%ANDROID_HOME%\platforms\android-36` | `compileSdk`/`targetSdk` 36 |
| Build-Tools | 35.0.0 | `%ANDROID_HOME%\build-tools\35.0.0` | AGP 8.13 varsayılanı |
| Emülatör imajı | — | — | İndirilmedi (MuMu kullanılacak) |

SDK toplam boyutu ≈ 428 MB. Kurulum sonrası C: boş alanı **538,6 GB**.

## 3. Ortam değişkenleri

| Değişken | Düzey | Değer |
|---|---|---|
| `JAVA_HOME` | Makine (JDK kurulumu yazdı) | `C:\Program Files\Microsoft\jdk-21.0.13.103-hotspot\` |
| `ANDROID_HOME` | Kullanıcı | `C:\Users\MSI\AppData\Local\Android\Sdk` |
| `ANDROID_SDK_ROOT` | Kullanıcı | aynı |
| `Path` (kullanıcı) | Kullanıcı | Mevcut kayıtlar korundu; sona `%ANDROID_HOME%\platform-tools` ve `%ANDROID_HOME%\cmdline-tools\latest\bin` eklendi |

Yeni değişkenleri görmek için **yeni bir terminal** açılmalı.

## 4. MuMu Player analizi (ayar değiştirilmedi)

| Öğe | Değer |
|---|---|
| Sürüm | MuMuPlayer 6.8.5.0 |
| Örnek | 0, "Android Device"; Hyper-V açık, VT açık; disk 10,7 GB |
| Android | **15 (API 35)** |
| ABI | `x86_64` (abilist: `x86_64, arm64-v8a, x86`; arm64 çeviriyle) |
| Taklit kimlik | Samsung SM-A5560 (`a55x`), fingerprint `Samsung/a55x/...:user/release-keys`. **Gerçek cihaz değil.** Raporlarda emülatör olarak işaretlenir. |
| Hipervizör | `ro.build.hv.platform = vbox` |
| GPU | GLES 3.2, "Qualcomm Adreno 640" olarak raporlanıyor (taklit; gerçekte ana makinenin GPU'su). `ro.opengles.version = 196610` (3.2) |
| Ekran | 900×1600, 240 dpi; MuMu penceresi yatay (1600×900) açılıyor |
| System WebView | `com.android.webview` **110.0.5481.154** (targetSdk 33) |
| Chrome | 115.0.5790.166, ilk açılış ekranında; geçilmedi |
| `ro.debuggable` | 0. Uygulamanın debug build'i yine de WebView hata ayıklamasına izin verir. |

**ADB bağlantısı**
```powershell
# MuMu örneğini başlat (zaten açıksa gerekmez)
& "C:\Program Files\Netease\MuMuPlayer\nx_main\MuMuManager.exe" control -v 0 launch
# Port sorgusu: 127.0.0.1:16384
& "C:\Program Files\Netease\MuMuPlayer\nx_main\MuMuManager.exe" adb -v 0
# SDK adb'si ile bağlan (MuMu'nun kendi adb.exe'sini kullanmayın; iki farklı adb sunucusu 5037 portunda çakışır)
adb connect 127.0.0.1:16384
adb devices -l      # 127.0.0.1:16384  device  model:SM_A5560
```

**Capacitor uyumluluğu**

| Kontrol | Sonuç |
|---|---|
| `minSdk` 24 ≤ API 35 | PASS |
| `targetSdk` 36 > cihaz API 35 | Kurulumu engellemez (normal durum) |
| WebView 110 ≥ Capacitor 8 alt sınırı (`DEFAULT_ANDROID_WEBVIEW_VERSION = 60`) | PASS |
| WebView 110 ≥ Vite 6 build hedefi (chrome87) | PASS |
| ABI | Uygulamada native kütüphane yok (yalnızca WebView), x86_64 sorun değil |
| WebGL2 (WebView içinde) | **NOT TESTED.** GLES 3.2 var, WebGL2 beklenir. Chrome ile test sayfası açıldı ama Chrome ilk açılış ekranında kaldı; kullanıcı ayarına dokunmamak için geçilmedi. NATIVE-VAL-001 A4 (teşhis paneli) ile doğrulanacak. |

**Emülatör sınırları**
- MuMu'da geçen testler **gerçek cihaz testi sayılmaz**. FPS, p95 ve bellek değerleri yalnızca "emülatör ölçümü" olarak raporlanır; 07 §1 bütçelerinin kanıtı değildir.
- WebView 110 eski (2023). Gerçek cihazlardaki güncel WebView'den farklı davranabilir; fark görülürse bu bir emülatör bulgusudur.
- MuMu bir oyun emülatörü; `ro.build.fingerprint` ve GPU adı taklit. "Adreno" gibi görünen sonuçlar Adreno donanımını temsil etmez.
- Pencere yatay. Portre kilidi (A6) MuMu'nun pencereyi döndürmesine bağlı; sonuç "emülatör davranışı" olarak yazılır.
- **Alternatif:** MuMu'da WebView/WebGL sorunu çıkarsa Android Studio Emulator (Pixel 7, API 36, `x86_64` Google APIs imajı, ≈ 1,5 GB) önerilir. Bu imaj henüz indirilmedi.

## 5. Doğrulama sonuçları

| Kontrol | Sonuç | Ayrıntı |
|---|---|---|
| Android Studio kurulumu | PASS | 2026.2.2.11 |
| Android Studio GUI açılışı | NOT TESTED | İlk açılış sihirbazını PO açmalı. SDK zaten kurulu; sihirbaz mevcut SDK yolunu (`%LOCALAPPDATA%\Android\Sdk`) göstermeli. |
| JDK 21 erişilebilir | PASS | `java -version` → 21.0.13.1 LTS (yeni ortamla) |
| SDK Platform 36 | PASS | |
| Build-Tools | PASS | 35.0.0 |
| SDK yolları | PASS | `adb` → `%ANDROID_HOME%\platform-tools\adb.exe` |
| `adb version` | PASS | 1.0.41 / 37.0.3 |
| `adb devices` (MuMu) | PASS | `127.0.0.1:16384 device` (**emülatör**) |
| Fiziksel cihaz | NOT TESTED | Fiziksel cihaz yok |
| `npm run typecheck` | PASS | exit 0 |
| `npm run build:mobile` | PASS | exit 0; mevcut 500 KB parça uyarısı (M-5, PERF-004) |
| `npx cap doctor` | PASS (Android) | "Android looking great". Çıkış kodu 1, çünkü Xcode yok (Windows'ta beklenen). Capacitor 8.6.2 kurulu, 8.6.3 mevcut; güncellenmedi. npm'in engellediği `esbuild`/`workerd` kurulum betikleri not edildi (değişmedi). |
| Gradle derlemesi | NOT TESTED | NATIVE-VAL-001'e ait |
| APK kurulumu | NOT TESTED | NATIVE-VAL-001'e ait; yapılmadı |
| Üretim misafir girişi | Yapılmadı | U-9 |

## 6. Kalan engeller ve notlar

1. **SEC-001** hâlâ PO'da (Google secret'ının yenilenmesi).
2. Fiziksel Android cihaz yok. Faz 1 kabulü için gerçek cihaz testi şart (STR-1 kural 6); emülatör sonuçları bunun yerine geçmez.
3. Android Studio ilk açılışı PO tarafından yapılmalı.
4. Gradle ilk derlemede Gradle 8.14.3 dağıtımını (≈ 200 MB) ve bağımlılıkları indirecek.
5. MuMu örneği bu görevde başlatıldı ve açık bırakıldı. Ayarlarına dokunulmadı.
6. Geçici WebGL test sayfası ve sunucusu yalnızca scratchpad klasöründe; `adb reverse` kaldırıldı, emülatörde Chrome kapatıldı, emülatöre dosya bırakılmadı.
