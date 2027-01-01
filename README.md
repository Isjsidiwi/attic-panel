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
Kalau tabel `users` kosong, `/admin` melempar ke `/register` (form Daftar = setup owner pertama).

Halaman login/daftar ada di `/login` dan `/register` (React + Vite, build di `public/admin-app`),
dashboard di `/admin` (`public/admin.html`).

Fitur: tambah/perpanjang HWID (hari + jam), harga, catatan, enable/disable, hapus, cari,
daftar trial, log cek loader, total penjualan, ganti password.

### UI Login / Daftar

- Kartu glass 480x440, sudut kiri-atas + kanan-bawah dipotong diagonal 92px, dua serpihan
  segitiga (kaki 70px, radius 12px) mengambang di tiap potongan.
- Tilt 3D mengikuti mouse (maks 4°, perspective 1200px), garis cahaya berjalan 6 detik
  per putaran di border.
- Transisi Sign Up / Sign In 1,3 detik: form blur-out -> serpihan menyatu jadi kotak 80px ->
  cincin biru memancar -> serpihan kembali ke sudut -> form baru muncul bertahap (stagger 60ms).
- Login: `POST /api/admin/login` `{username, password, remember}` (remember = cookie 30 hari).
- Daftar: `POST /api/admin/setup` `{username, password}` — hanya berhasil kalau tabel `users`
  masih kosong (owner pertama). Setelah owner ada, pendaftaran ditolak oleh server.
- Google / Apple hanya tombol UI (belum ada OAuth).

Build ulang UI: `npm run build:web` (source di `web/`, hasil ke `public/admin-app/`, ikut di-commit
supaya Vercel tidak perlu build step).

### Efek halaman (landing + dashboard)

`public/fx/fx.js` + `public/fx/fx.css`:

- `data-magnetic` — tombol/tautan yang tertarik ke arah kursor.
- `.spot` — kartu dengan spotlight radial yang mengikuti pointer.
- `data-reveal` — fade/slide masuk saat pertama ter-scroll ke viewport.
- `.site-header` — header sticky yang berubah kaca + progress bar setelah scroll.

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
public/          admin.html, index.html, admin-app/ (build UI login), fx/, bg.jpg
web/             source React + Vite + Tailwind + Framer Motion (UI login/daftar)
dev.js           listener lokal (npm run dev)
```

## Deploy

Push ke branch `main` → Vercel auto-deploy (proyek sudah terhubung ke repo ini).

```bash
npm install
npm run dev        # http://localhost:3000/admin
```
