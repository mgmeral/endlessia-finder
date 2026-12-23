# Endlessia – yayına alma ve hesap ayarları

Bu dosya, Endlessia'yı yayına almak için kod dışında yapılan ayarları **yapılış sırasıyla** toplar: Google girişi, Cloudflare Worker, D1, alan adı ve deploy. Kodun nasıl çalıştığı ve yerel geliştirme için bkz. [README.md](README.md).

Gerçek değerler (Client Secret, `SESSION_SECRET` vb.) **asla** bu dosyaya ya da repoya yazılmaz.

## Genel bakış

| Ortam | Adres | Çalışan | Ayarlar |
|---|---|---|---|
| `development` | http://localhost:5173 | Express + Vite (`npm run dev`) | `.env.development` |
| `workers` (yerel) | http://localhost:8787 | Worker (`npm run dev:worker`) | `.dev.vars` |
| `workers` (yayın) | **https://endlessia.fun**, alternatif: https://endlessia.metehanmeral.workers.dev | Cloudflare Worker `endlessia` + D1 `endlessia` | `wrangler.toml` + Cloudflare secret'ları |
| `production` | yedek | Express (`npm run start:prod`) | `.env.production` |

Yayındaki Worker'ın ayarları iki yerden gelir:

| Ad | Nerede | Değer |
|---|---|---|
| `APP_ENV` | `wrangler.toml` `[vars]` | `workers` |
| `APP_URL` | `wrangler.toml` `[vars]` | `https://endlessia.fun` (ana adres) |
| `ALT_URLS` | `wrangler.toml` `[vars]` | `https://endlessia.metehanmeral.workers.dev` (alternatif adresler, virgülle ayrılır) |
| `GOOGLE_CLIENT_ID` | Cloudflare secret | Google OAuth istemcisinin Client ID'si |
| `GOOGLE_CLIENT_SECRET` | Cloudflare secret | Google OAuth istemcisinin Client Secret'ı |
| `SESSION_SECRET` | Cloudflare secret | Uzun, rastgele bir değer; diğer ortamlardakinden farklı |

- `APP_ENV`, `APP_URL` ve `ALT_URLS` her deploy'da `wrangler.toml`'dan yeniden yazılır. Dashboard'dan eklenmez, değiştirilmez.
- Google girişi, başladığı adrese geri döner. Bu yalnızca `APP_URL` ya da `ALT_URLS`'teki adresler için geçerlidir; başka bir adresten gelen istek `APP_URL`'e döner.
- Her adresin Google istemcisinde kendi origin ve redirect URI'si olmalıdır (bkz. [1. Google](#1-google-oauth-istemcisi)). Alternatif adres eklemek için: adresi `ALT_URLS`'e yazın, Google istemcisine ekleyin, deploy edin.

Kurulum sırası: **1. Google** → **2. Cloudflare girişi** → **3. D1** → **4. Secret'lar** → **5. Alan adı** → **6. Build ayarları** → **7. Deploy ve kontrol**.

---

## 1. Google OAuth istemcisi

Tüm ortamlar tek bir OAuth istemcisini (Client ID / Client Secret) paylaşabilir; her ortamın adresi aynı istemciye eklenir.

### İstemciyi oluşturma (bir kez)

1. https://console.cloud.google.com/ adresinde bir proje açın ya da mevcut projeyi seçin.
2. **APIs & Services > OAuth consent screen**:
   - Uygulama adını (`Endlessia`) ve destek e-postasını girin.
   - Kapsam olarak yalnızca `openid`, `email`, `profile` ekleyin.
   - Uygulama **Testing** durumundaysa giriş yapacak hesapları **Test users** listesine ekleyin. Herkesin girebilmesi için **Publish app** deyin.
3. **APIs & Services > Credentials > Create credentials > OAuth client ID**:
   - Application type: **Web application**
   - Name: ör. `Endlessia`
   - **Authorized JavaScript origins** ve **Authorized redirect URIs** alanlarına aşağıdaki tablodaki adresleri ekleyin.
4. **Create** deyin. Çıkan **Client ID** ve **Client secret** şuraya yazılır:

| Ortam | Nereye |
|---|---|
| development | `.env.development` içinde `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` |
| workers (yerel) | `.dev.vars` içinde aynı adlar |
| workers (yayın) | Cloudflare secret'ları, bkz. [4. Secret'lar](#4-secretlar) |
| production | `.env.production` |

Client secret'ı sonradan görmek, yenisini almak ya da adres eklemek için **Credentials** listesinde istemcinin adına tıklayın. Değişikliğin geçerli olması birkaç dakika ile birkaç saat sürebilir.

### Ortam başına adresler

| Ortam | Authorized JavaScript origin | Authorized redirect URI |
|---|---|---|
| development | `http://localhost:5173` | `http://localhost:5173/auth/google/callback` |
| workers (yerel) | `http://localhost:8787` | `http://localhost:8787/auth/google/callback` |
| workers (yayın) | `https://endlessia.fun` | `https://endlessia.fun/auth/google/callback` |
| workers (alternatif) | `https://endlessia.metehanmeral.workers.dev` | `https://endlessia.metehanmeral.workers.dev/auth/google/callback` |

- Adresler birebir yazılmalı: sonda `/` olmamalı. Localhost dışında `https` zorunludur. Uyuşmazsa Google `redirect_uri_mismatch` hatası verir.
- Adresler, **Worker'a secret olarak girilen `GOOGLE_CLIENT_ID`'nin istemcisine** eklenmelidir. Birden fazla istemciniz varsa yanlış istemciye eklemek `redirect_uri_mismatch` verir. Google'ın hata sayfasındaki **error details / Request details** bağlantısı hangi `client_id` ve `redirect_uri`'nin gönderildiğini gösterir.

---

## 2. Cloudflare'e giriş (terminal, bir kez)

Terminal komutları kendi bilgisayarınızda, proje klasöründe çalıştırılır:

```bash
cd /Users/metehanmeral/PROJE/mm/ClaudeProjects/Endlessia
```

```bash
npx wrangler login
```

Tarayıcı açılır; Cloudflare hesabınızla izin verin. Kontrol için:

```bash
npx wrangler whoami
```

Yalnızca dashboard kullanacaksanız bu adım gerekmez.

---

## 3. D1 veritabanı

Kullanıcılar ve keşfedilen hücreler `endlessia` adlı D1 veritabanında tutulur. **Veritabanı oluşturuldu**; id'si `wrangler.toml` içinde `[[d1_databases]]` altındaki `database_id` alanında yazılı. Yeniden kurmak gerekirse:

- **Dashboard:** **Storage & Databases > D1 > Create** ile `endlessia` adında veritabanı açın, **Database ID**'yi `wrangler.toml`'a yazın.
- **Terminal:**
  ```bash
  npx wrangler d1 create endlessia
  ```

Tablolar `migrations/` klasöründen kurulur. Deploy komutu bunu her seferinde yapar; elle çalıştırmak için aşağıdaki komutu kullanın. Kurulu tablolar için hiçbir şey yapmaz.

```bash
npx wrangler d1 migrations apply DB --remote
```

Kontrol:

```bash
npx wrangler d1 execute DB --remote --command "SELECT COUNT(*) AS users FROM users"
```

---

## 4. Secret'lar

Üç secret girilir: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET`. `SESSION_SECRET` tanımlı değilse Worker her isteğe 500 döner. İki yoldan biri yeterlidir, sonuç aynıdır.

### Yol A: Dashboard

1. https://dash.cloudflare.com > **Workers & Pages > endlessia**.
2. **Settings > Variables and secrets > Add**.
3. Türü **Secret** seçin, adı yazın, değeri yapıştırın.
4. Üçü için tekrarlayıp **Deploy** / **Save** deyin.

### Yol B: Terminal

Her komut `Enter a secret value:` diye sorar. Değeri yapıştırıp Enter'a basın; yazarken görünmemesi normaldir.

```bash
npx wrangler secret put GOOGLE_CLIENT_ID
```

```bash
npx wrangler secret put GOOGLE_CLIENT_SECRET
```

```bash
npx wrangler secret put SESSION_SECRET
```

`SESSION_SECRET` için rastgele bir değer üretip onu yapıştırın:

```bash
openssl rand -hex 32
```

Girilen secret'ların adları (değerler görünmez):

```bash
npx wrangler secret list
```

Secret'lar `wrangler.toml`'daki `name = "endlessia"` sayesinde dashboard'daki `endlessia` Worker'ına eklenir. Daha önce `--env workers` ile girilmiş secret'lar da aynı Worker'dadır, yeniden girmek gerekmez.

---

## 5. Alan adı: endlessia.fun

Alan adı Hostinger'a kayıtlı kalır; yalnızca DNS'i Cloudflare yönetir.

1. **Cloudflare'e ekleme:** **Add a domain** ile `endlessia.fun`, **Free** plan. Cloudflare iki nameserver verir: `adaline.ns.cloudflare.com` ve `buck.ns.cloudflare.com`.
2. **Hostinger'da nameserver:** **Domainler > endlessia.fun > DNS / Ad Sunucuları > Ad Sunucularını değiştirin** ile bu iki adresi girin. **DNSSEC** kapalı olmalı.
3. **Bekleme:** Cloudflare'deki **Domains** listesinde durum **Active** olana kadar bekleyin. Bu birkaç dakika ile 24 saat arası sürer; o sırada "Invalid nameservers" görünmesi normaldir. Terminalden kontrol için aşağıdaki komutu kullanın; çıktıda `cloudflare.com` adresleri görünmeli.
   ```bash
   dig NS endlessia.fun @1.1.1.1 +short
   ```
4. **Eski kayıtları silme:** Cloudflare alan adını eklerken Hostinger'ın kayıtlarını (ör. `A 2.57.91.91`, `CNAME www`) içe aktarır. **DNS > Records** altında bunları silin; dururken Custom Domain eklenemez.
5. **Worker'a bağlama:** Durum **Active** olunca **Workers & Pages > endlessia > Domains > Add Domain > `endlessia.fun`**. Cloudflare DNS kaydını ve SSL sertifikasını kendisi oluşturur. Panel "Onboard domain" sorarsa basmayın; sayfayı yenileyip tekrar deneyin.
6. **Bilgisayarın DNS önbelleği:** Değişiklikten sonra tarayıcı hâlâ Hostinger sayfasını gösteriyorsa:
   ```bash
   sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder
   ```

### workers.dev ve erişim

- **workers.dev (alternatif adres):** **endlessia > Domains > Worker URL** bölümündeki **Production** anahtarı açıkken `https://endlessia.metehanmeral.workers.dev` de çalışır. Kapalıyken 404 döner. Preview anahtarı kapalı kalabilir.
- **Cloudflare Access olmamalı:** Worker'da Access açıksa her adres `…cloudflareaccess.com` giriş sayfasına yönlenir ve site ziyaretçilere kapanır. **endlessia > Access** kapalı olmalı ve **Zero Trust > Access > Applications** altında `endlessia` için uygulama bulunmamalıdır. Worker'daki düğmeyi kapatmak uygulamayı her zaman silmez.

---

## 6. Build ayarları (Worker Git'e bağlı)

**Workers & Pages > endlessia > Settings > Build**:

| Alan | Değer |
|---|---|
| Build command | `npm run build` |
| Deploy command | `npx wrangler d1 migrations apply DB --remote && npx wrangler deploy` |
| Production branch | `main` |

- `main`'e gelen her push otomatik deploy edilir. `git push` akışı her seferinde `main`'i de güncellediği için her push yayına çıkar.
- `wrangler.toml`'da ortam bölümü yoktur; bu yüzden `--env workers` **yazılmaz**. Yazılırsa "No environment found" uyarısı verir.
- Build komutu boş bırakılmamalı; `dist` klasörü olmadan deploy başarısız olur.
- Build ortamı migration adımında D1 yetkisi hatası verirse, tabloları bir kez terminalden kurun (bkz. [3. D1](#3-d1-veritabanı)) ve deploy komutunu yalnızca `npx wrangler deploy` olarak bırakın.

---

## 7. Deploy ve kontrol

**Otomatik deploy:** `main`'e push. İlerlemeyi **endlessia > Deployments** sekmesinden izleyin. Sorun olursa aynı sekmeden önceki sürüme **Rollback** yapılabilir.

**Elle deploy (terminal):** Bu komut sırasıyla `vite build` çalıştırır, uzak D1'e migration'ları uygular ve `wrangler deploy` ile yayınlar.

```bash
npm run deploy:workers
```

**Kontrol:**

Çıktı `{"google":true,"devLogin":false}` olmalı; `google:false` ise Client ID ya da Secret eksik demektir.

```bash
curl -s https://endlessia.fun/api/config
```

Son deploy'ların listesi:

```bash
npx wrangler deployments list
```

Canlı loglar, ör. giriş hatalarını görmek için (Ctrl+C ile çıkılır):

```bash
npx wrangler tail
```

---

## Yerelde Worker denemesi

Yayındaki Worker'ın aynısını yerel D1 kopyasıyla çalıştırır.

```bash
cp .dev.vars.example .dev.vars
```

`.dev.vars` içinde `APP_URL=http://localhost:8787` kalsın, `SESSION_SECRET`'a bir değer yazın. Google girişi denenecekse Client ID ve Secret'ı da yazın; Google istemcisinde `localhost:8787` adresleri olmalı. Dosya git'e girmez.

```bash
npm run dev:worker
```

Site http://localhost:8787 adresinde açılır.

---

## Express ortamları (development, production)

Ayarlar ortamın dosyasında durur (`.env.development`, `.env.production`); şablonlar `.env.*.example` olarak repodadır.

- Gerekli değerler: `APP_URL`, `SESSION_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, isteğe bağlı `PORT`.
- `DEV_LOGIN=true` yalnızca `development` ortamında çalışır.
- endlessia.fun artık Worker'a bağlı olduğu için `production` (Express) yalnızca yedek olarak durur.
