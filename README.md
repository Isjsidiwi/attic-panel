# Attic Panel — HWID validation (Vercel + Turso)

Server validasi HWID untuk loader Sumatra V2 (`sumatra_1_orig.exe`).
Express di atas `@libsql/client`, jalan sebagai satu serverless function di Vercel,
database di Turso. Tidak ada template engine, tidak ada build step.

## Kontrak loader (hasil reverse `sumatra_1_orig.exe`)

Loader menghitung HWID sendiri, lalu minta izin ke server:

```
MD5( itoa(wProcessorLevel + wProcessorRevision + 586)
   + itoa(dwVolumeSerial)      <- GetVolumeInformationA("C:\\")
   + itoa(dwDockInfo)          <- GetCurrentHwProfileA
   + "SS-" + 6 byte MAC )      <- GetAdaptersInfo, adapter pertama
```

Hasilnya dikirim sebagai form `id=<hwid>` ke:

| Method | Path | Balasan |
|---|---|---|
| POST | `/api/v2/pb` (form `id=<hwid>`) | `OK` / `HWID NOT FOUND` / `HWID DISABLED` / `EXPIRED` / `INVALID HWID` |
| GET | `/version.php?app=SMT_VIP` | JSON `{version, force_update, title, message, url}` |

Cuma `OK` yang bikin loader lanjut ke injeksi; balasan lain bikin loader berhenti.
`url` di `/version.php` = lokasi payload `.tse` yang diunduh lalu di-decode jadi
`PB_SUMATRA.dll` (lihat `lib/hwid.js` untuk komentar lengkap).

## Endpoint trial

| Method | Path | Keterangan |
|---|---|---|
| POST | `/api/trial` body `{hwid, fingerprint}` | klaim trial (1x/hari per HWID, batas per IP) |
| GET | `/api/trial/status?fp=` | status trial fingerprint |
| GET | `/api/v1/newpbapi` | token 32-hex untuk loader V1 |

## Admin

`https://qyz.vercel.app/admin` — login pakai tabel `users` (bcrypt + cookie JWT `_token`).
Kalau tabel `users` kosong, halaman admin nampilin form setup owner.

Fitur: tambah/perpanjang HWID (hari + jam), harga, catatan, enable/disable, hapus, cari,
daftar trial, log cek loader, total penjualan, ganti password.

## Kontrak launcher `Sumatracit V2.0.1.exe` (versi yang sudah dipatch)

Launcher .NET aslinya bicara ke `api.sumatra.biz.id` dan `147.93.154.157`.
Versi patch mengganti string UTF-16 di heap `#US` dengan panjang sama:

```
api.sumatra.biz.id  (18) -> qyz.vercel.app/api  (18)
147.93.154.157      (14) -> qyz.vercel.app      (14)
```

sehingga launcher meminta semua ini ke panel:

| Method | Path | Isi |
|---|---|---|
| GET | `/api/update.json?t=<unix>` | manifest `{version, title, release_date, file_size, download_url, changelog}` — `version` = `2.0.1` supaya tidak muncul popup update |
| GET | `/self-order` | HTML berisi `<span class="badge bg-success">PB Zepetto Versi N - Aman</span>` untuk N = 1..5 (di-scrape regex oleh launcher) |
| GET | `/api/download/<folder>/<file>` | file payload; kalau ada di `public/payloads/` disajikan dari repo, kalau tidak diproxy ke `api.sumatra.biz.id` |
| GET | `/cdn/sumatra_1.tse` | loader 3.1 (versi patch) — dipakai `url` di `/version.php` |

Di `public/payloads/` ada dua binary **yang sudah dipatch**:

| File | Asal | Perubahan |
|---|---|---|
| `public/payloads/v2/Loaderv2.mentah` | launcher slot V2 (v1.7) | host blob XOR `apisumatra.com` -> `qyz.vercel.app`, literal `mtoken.my.id` -> `qyz.vercel.app` |
| `public/payloads/sumatra_1.tse` | `api.mtoken.my.id/cdn/sumatra_1.tse` (v3.1) | sama |

Kedua binary memakai string ter-obfuscate XOR 1-byte (`buf[i] ^= key`) untuk host
HWID (`apisumatra.com`, 14 byte) dan literal wide `mtoken.my.id` untuk versi
(dipush ke `WinHttpConnect`). Detail patch ada di
`../v201/patch_loaders.py` (loader) dan `../v201/patch_launcher.py` (launcher).

## Env

| Key | Wajib | Keterangan |
|---|---|---|
| `TURSO_DATABASE_URL` | produksi | otomatis dari integrasi Turso di Vercel |
| `TURSO_AUTH_TOKEN` | produksi | otomatis dari integrasi Turso di Vercel |
| `JWT_SECRET` | disarankan | penanda cookie `_token` |
| `TRIAL_MINUTES` | tidak | default 30 |
| `TRIAL_PER_IP_PER_DAY` | tidak | default 2 |
| `PANEL_VERSION` | tidak | default `3.1` |
| `UPDATE_URL` | tidak | default `https://qyz.vercel.app/cdn/sumatra_1.tse` |

Tanpa `TURSO_DATABASE_URL`, app pakai `local.db` di folder project (buat tes lokal).

## Struktur

```
api/index.js     express app — semua route (serverless entry)
lib/db.js        client Turso + schema
lib/auth.js      login / JWT cookie / bcrypt
lib/hwid.js      normalisasi + aturan balasan HWID
public/          admin.html, index.html
dev.js           listener lokal (npm run dev)
```

## Deploy

Push ke branch `main` → Vercel auto-deploy (proyek sudah terhubung ke repo ini).

```bash
npm install
npm run dev        # http://localhost:3000/admin
```
