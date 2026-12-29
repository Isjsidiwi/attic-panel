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

## Env

| Key | Wajib | Keterangan |
|---|---|---|
| `TURSO_DATABASE_URL` | produksi | otomatis dari integrasi Turso di Vercel |
| `TURSO_AUTH_TOKEN` | produksi | otomatis dari integrasi Turso di Vercel |
| `JWT_SECRET` | disarankan | penanda cookie `_token` |
| `TRIAL_MINUTES` | tidak | default 30 |
| `TRIAL_PER_IP_PER_DAY` | tidak | default 2 |
| `PANEL_VERSION` | tidak | default `3.1` |
| `UPDATE_URL` | tidak | default `https://api.mtoken.my.id/cdn/sumatra_1.tse` |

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
