# HWID Panel — Vercel + Turso

Panel manajemen HWID untuk loader Sumatra. Express + `@libsql/client`, tanpa
template engine, tanpa file statis berat.

## Env

| Key | Wajib | Keterangan |
|---|---|---|
| `TURSO_DATABASE_URL` | ya (produksi) | otomatis dari integrasi Turso di Vercel |
| `TURSO_AUTH_TOKEN` | ya (produksi) | otomatis dari integrasi Turso di Vercel |
| `JWT_SECRET` | disarankan | penanda cookie `_token` (sama dengan panel lama) |
| `TRIAL_MINUTES` | tidak | durasi trial, default 30 |
| `TRIAL_PER_IP_PER_DAY` | tidak | batas klaim trial per IP per hari, default 2 |
| `PANEL_VERSION` | tidak | nilai `version` di `/version.php`, default `3.1` |

Tanpa `TURSO_DATABASE_URL`, app pakai `local.db` di folder project (buat tes lokal).

## Endpoint loader

| Method | Path | Balasan |
|---|---|---|
| POST | `/api/v2/pb` (form `id=<hwid>`) | `OK`, `HWID NOT FOUND`, `EXPIRED`, `HWID DISABLED`, `INVALID HWID` |
| GET | `/version.php?app=SMT_VIP` | JSON `{version, force_update, title, message, url}` |
| POST | `/api/trial` `{hwid, fingerprint}` | klaim trial (1x/hari per HWID, batas per IP) |
| GET | `/api/trial/status?fp=` | status trial fingerprint |

## Admin

- `https://qyz.vercel.app/admin`
- Login pakai tabel `users` yang sama dengan panel lama (username + bcrypt, cookie `_token` JWT).
- Kalau tabel `users` kosong, halaman admin menampilkan form setup owner.
- Kelola HWID: tambah/perpanjang (hari + jam), harga, catatan pembeli, enable/disable,
  hapus, cari, lihat sisa waktu, log cek loader, daftar trial, total penjualan.

## Deploy

Push ke branch `main` → Vercel auto-deploy (proyek sudah terhubung ke repo ini).

```bash
npm install
node app.js        # tes lokal (pakai local.db)
```
