# QA-003 — Worker + D1 Entegrasyon Testi Düzeneği

> Tarih: 2026-12-05 · Dal: `v26.11.24` · HEAD: `fd00b0b` · **Commit edilmedi.**
> PO kararı (2026-12-05): dikey dilim yerine mevcut plan, yani (b) MOB-002 → M3 → M4.

## 1. Özet

| Kabul ölçütü (08) | Sonuç |
|---|---|
| Mevcut `/api/world/explore` için bir entegrasyon testi geçiyor | ✅ 11 test, gerçek Worker (`worker/index.ts`) workerd içinde, yerel D1 |

`npm run check`: **PASS** (typecheck ×3, 73 test + 1 todo, web build, mobil build). `npm run test:coverage`: PASS.

**Sıra notu:** Yol haritasına göre MOB-002, native doğrulamanın Go kararından sonra başlıyor. Ancak fiziksel Android cihaz ve iOS donanım bekliyor. QA-003 yalnızca test altyapısı olduğu için öne alındı: `worker/`, `server/`, `src/`, `wrangler.toml` ve üretim davranışı **değişmedi**.

## 2. Araç seçimi

- Planda `@cloudflare/vitest-pool-workers` vardı. Bu paket **kullanımdan kalktı** (son sürüm 0.23.0, yalnızca Vitest 4) ve yerini **`@cloudflare/vitest-plugin`** aldı (Vitest `^4.1.0 || ^5.0.0`).
- Kurulan: `@cloudflare/vitest-plugin` **1.9.0** (exact). 2026-11-20'de yayınlanmış; en yeni sürüm 1.10.3 iki günlük olduğu için seçilmedi.
- **Vitest 5.1.1 korunuyor.** Ara adımda Vitest 4.1.12'ye düşürme denendi (62 test geçti), ancak yeni paket bulununca geri alındı. `package.json` ve `package-lock.json` yalnızca yeni paketi içeriyor.

## 3. Yapı

| Dosya | Görev |
|---|---|
| `vitest.config.ts` | İki proje: `unit` (Node, `tests/**` hariç `tests/worker/**`) ve `worker` (`cloudflareTest`, `wrangler.toml`, `remoteBindings:false`) |
| `tests/worker/apply-migrations.ts` | Her test dosyasından önce `migrations/*.sql` yerel D1'e uygulanıyor |
| `tests/worker/env.d.ts` | `Cloudflare.Env` = Worker `Env` + `TEST_MIGRATIONS`; `exports.default` tipi |
| `tests/worker/tsconfig.json` | Workers tipleriyle ayrı typecheck (`npm run typecheck` üçüncü adım) |
| `tests/worker/world-explore.test.ts` | İlk entegrasyon testi |
| `tsconfig.json` | `exclude: ["tests/worker"]` (kök typecheck DOM/Node tipleriyle çalışıyor) |

- Bağlamalar `wrangler.toml`'dan geliyor, uzak hiçbir şeye bağlanılmıyor. `SESSION_SECRET` yalnızca testte `qa-003-test-secret`.
- D1 depolaması test dosyası başına izole.
- `dist/` yokken de çalışıyor (temiz checkout senaryosu denendi).

## 4. `/api/world/explore` testleri

1. Oturum yoksa 401
2. İmzası bozulmuş çerez 401
3. Yeni misafirde yalnızca başlangıç hücresi keşfedilmiş
4. Komşu hücre keşfi 200 ve D1'e yazılıyor
5. Aynı hücre iki kez: tek satır (idempotent)
6. Bitişik olmayan hücre 403 `not_adjacent`, D1 değişmiyor
7. Adım adım ilerleme
8–10. Eksik, sayı olmayan ve sonsuz koordinat 400 `bad_params`
11. Bir kullanıcının keşfi diğerinin haritasını değiştirmiyor

## 5. Bilinen durumlar

- Her çalıştırmada bir uyarı görünüyor: `"node:inspector" … is not available at this Worker's compatibility date`. Vitest'in kendi iç modülünden geliyor, testleri etkilemiyor. Susturmak için testte `nodejs_compat` açmak gerekir; bu da test ortamını üretimden ayırır, o yüzden açılmadı.
- Coverage yalnızca `shared/` için. Worker kodunun coverage'ı (workerd'de V8 coverage) bu görevin kapsamında değil.
- Testler, plugin'in kendi `miniflare 5.20261119.0-beta` / `workerd 1.20261119.1` sürümüyle koşuyor; wrangler `workerd 1.20261123.1` kullanıyor. Bu küçük fark kabul edildi. `workerd` postinstall'ı engelli olsa da ikili dosya mevcut ve testler çalışıyor.

## 6. Sıradaki

**API-005** CORS allowlist (`https://localhost`, `capacitor://localhost`), preflight tablosu bu düzenekte entegrasyon testi olarak. Ardından AUTH-001.
