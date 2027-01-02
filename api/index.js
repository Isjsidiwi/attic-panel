'use strict';

// Sumatra HWID panel — Vercel serverless entry.
//
// The V2 loader (sumatra_1_orig.exe) talks to two endpoints:
//   POST /api/v2/pb   form `id=<hwid>` -> OK | HWID NOT FOUND | HWID DISABLED |
//                                          EXPIRED | INVALID HWID
//   GET  /version.php -> { version, force_update, title, message, url }
// Everything else here is the admin panel and the trial claim flow.

const express = require('express');
const cookieParser = require('cookie-parser');
const fs = require('fs');
const path = require('path');

const { ensureSchema, all, get, run } = require('../lib/db');
const auth = require('../lib/auth');
const hwid = require('../lib/hwid');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', true);
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(cookieParser());
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});

const now = () => Math.floor(Date.now() / 1000);
const WIB = 7 * 3600;
const dayStartWib = (t) => Math.floor((t + WIB) / 86400) * 86400 - WIB;

// ------------------------------------------------------------------ IP blocklist
// IP di daftar ini tidak menerima apa pun dari server: setiap request yang
// datang dari IP tersebut diblok di middleware paling atas, sebelum route
// mana pun jalan. Env BANNED_IPS (dipisah koma) menambah tanpa deploy.
const BANNED_IPS = new Set(
  ['103.57.38.105']
    .concat(String(process.env.BANNED_IPS || '').split(','))
    .map((s) => s.trim())
    .filter(Boolean)
);

app.use((req, res, next) => {
  const ip = clientIp(req);
  if (ip && BANNED_IPS.has(ip)) {
    // 403 polos tanpa body, tanpa cache — biaya nol dan tidak membocorkan apa pun
    res.set('Cache-Control', 'no-store');
    return res.status(403).end();
  }
  return next();
});

function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) return String(forwarded).split(',')[0].trim();
  return req.ip || (req.socket && req.socket.remoteAddress) || '';
}

function page(name) {
  return fs.readFileSync(path.join(__dirname, '..', 'public', name), 'utf8');
}

// Every handler is async; a throw becomes a 500 instead of a hanging lambda.
const route = (handler) => (req, res) => {
  Promise.resolve(handler(req, res)).catch((err) => {
    console.error('[attic-panel]', err);
    if (!res.headersSent) res.status(500).json({ error: 'server error' });
  });
};

function hwidJson(row, t) {
  let state = 'active';
  let left = null;
  if (row.expires_at != null) {
    if (row.expires_at > t) left = row.expires_at - t;
    else {
      state = 'expired';
      left = 0;
    }
  }
  if (!row.active) state = 'disabled';
  return {
    hwid: row.hwid,
    note: row.note,
    price: row.price,
    created_at: row.created_at,
    expires_at: row.expires_at,
    last_seen_at: row.last_seen_at,
    check_count: row.check_count,
    active: row.active,
    state,
    left_seconds: left
  };
}

async function logCheck(hwidValue, ip, t, result) {
  try {
    await run('INSERT INTO check_log (hwid, ip, ts, result) VALUES (?,?,?,?)', [hwidValue, ip, t, result]);
  } catch (err) {
    console.error('[attic-panel] check_log', err);
  }
}

// ------------------------------------------------------------------ launcher (Sumatracit V2.0.1)

// The launcher exe (Sumatracit V2.0.1.exe) in the wild was pointed at
// api.sumatra.biz.id + the self-order IP; the patched build talks to this
// panel instead (same string lengths: "api.sumatra.biz.id" -> "qyz.vercel.app/api",
// "147.93.154.157" -> "qyz.vercel.app"). These three routes are what it needs.

const PAYLOAD_DIR = path.join(__dirname, '..', 'public', 'payloads');

app.get(
  '/api/update.json',
  route(async (req, res) => {
    res.json({
      version: process.env.CLIENT_VERSION || '2.0.1',
      title: 'Sumatracit V2.0.1',
      release_date: '31 Desember 2026',
      file_size: '-',
      mandatory: false,
      download_url: '',
      changelog: []
    });
  })
);

// Status per versi (V1..V5). The launcher scrapes every
//   <span class="...badge...">PB Zepetto Versi <n> - <status></span>
// and maps bg-success/safe/online -> aman (0), bg-warning/warn/update -> 1,
// bg-danger/bg-secondary/maint/offline -> 2 (maintenance).
app.get('/self-order', (req, res) => {
  const rows = [1, 2, 3, 4, 5]
    .map((n) => `<span class="badge bg-success">PB Zepetto Versi ${n} - Aman</span>`)
    .join('\n');
  res
    .type('html')
    .send(
      '<!doctype html><html><head><meta charset="utf-8">' +
        '<title>VIP Sumatra - Self-Order</title></head><body>\n' +
        rows +
        '\n</body></html>'
    );
});

// Payloads the launcher installs into %LOCALAPPDATA%\NetCache\mN. Files kept in
// public/payloads are served from the repo (the V2 loader there is the patched
// one: HWID + version checks hit this panel); anything else is proxied to the
// original CDN so the other slots keep working.
app.get(
  '/api/download/:folder/:file',
  route(async (req, res) => {
    const folder = String(req.params.folder || '').replace(/[^a-z0-9]/gi, '');
    const file = String(req.params.file || '').replace(/[^a-z0-9._-]/gi, '');
    if (!folder || !file) return res.status(400).json({ error: 'bad path' });
    const local = path.join(PAYLOAD_DIR, folder, file);
    if (local.startsWith(PAYLOAD_DIR) && fs.existsSync(local)) {
      res.setHeader('Content-Type', 'application/octet-stream');
      res.setHeader('Cache-Control', 'no-store, private');
      return res.send(fs.readFileSync(local));
    }
    const upstream = await fetch(`https://api.sumatra.biz.id/download/${folder}/${file}`);
    if (!upstream.ok) return res.status(upstream.status).end();
    const buf = Buffer.from(await upstream.arrayBuffer());
    res.setHeader('Content-Type', 'application/octet-stream');
    return res.send(buf);
  })
);

// The .tse the V2 loaders pull after a version check (see /version.php `url`).
app.get('/cdn/sumatra_1.tse', (req, res) => {
  const file = path.join(PAYLOAD_DIR, 'sumatra_1.tse');
  if (!fs.existsSync(file)) return res.status(404).end();
  res.setHeader('Content-Type', 'application/octet-stream');
  return res.send(fs.readFileSync(file));
});

app.get('/auth/member/login', (req, res) => res.redirect('/'));

// ------------------------------------------------------------------ V1 (Simple/Hard) + V3 payloads

// The V1 loaders (Simple -> /v1s, Hard -> /v1h) and the V3 chain (Loaderv3 ->
// /v3x/...exe.php -> /v3p/...dll.php) fetch these from the panel now. The
// original host answers without Last-Modified (the V1 loader aborts on error
// 12150), so the header is set here.
const STATIC_PAYLOADS = {
  '/v1s/form/font/x/smt/a1s.php': 'v1/a1s.php.bin',
  '/v1h/form/font/x/smt/a1.php': 'v1/a1.php.bin',
  '/v1h/form/font/x/utf/a1.php': 'v1/utf_a1.php.bin',
  '/v3x/PointB/Sumatra/exe.php': 'v3/exe.php.bin',
  '/v3p/PointB/Sumatra/dll.php': 'v3/dll.php.bin'
};

for (const [routePath, rel] of Object.entries(STATIC_PAYLOADS)) {
  app.get(routePath, (req, res) => {
    const file = path.join(PAYLOAD_DIR, rel);
    if (!fs.existsSync(file)) return res.status(404).end();
    res.set('Last-Modified', new Date().toUTCString());
    res.set('Cache-Control', 'no-store, private');
    res.set('Content-Type', 'application/octet-stream');
    return res.send(fs.readFileSync(file));
  });
}

// ------------------------------------------------------------------ Tools Pendukung
// The MiyakoCIT launcher's Tools Pendukung cards point here (URLs are the
// same UTF-16 length as the old sumatra.my.id ones):
//   https://qyz.vercel.app/tool/msvc%2B.exe   -> MSVC+ runtime AIO (VC++ 2005-2022)
//   https://qyz.vercel.app/tool/dControl.exe  -> Defender Control (Sordum dControl)
const TOOL_DIR = path.join(__dirname, '..', 'public', 'tools');
const TOOL_ROUTES = {
  '/tool/msvc%2B.exe': 'msvc+.exe',
  '/tool/msvc+.exe': 'msvc+.exe',
  '/tool/dControl.exe': 'dControl.exe'
};
for (const [routePath, name] of Object.entries(TOOL_ROUTES)) {
  app.get(routePath, (req, res) => {
    const file = path.join(TOOL_DIR, name);
    if (!fs.existsSync(file)) return res.status(404).end();
    res.setHeader('Content-Type', 'application/octet-stream');
    return res.send(fs.readFileSync(file));
  });
}

// V1 status probes: the original server answers 200 with an empty body.
for (const statusPath of ['/check/status2.php', '/check/status.php']) {
  app.get(statusPath, (req, res) => {
    res.set('Last-Modified', new Date().toUTCString());
    res.type('text/plain').send('');
  });
}

// ------------------------------------------------------------------ V3 HWID check

// V3 response encoding: the loader decodes with a 62-char base64-style
// alphabet (strchr into a 62-char table, 6 bits per char, 4 chars -> 3 bytes).
// The table order matches the literal at 0x40b6e0 in the V3 payload.
const V3_ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

function v3Encode(text) {
  const b = Buffer.from(text, 'utf8');
  let out = '';
  for (let i = 0; i < b.length; i += 3) {
    const x = (b[i] << 16) | ((b[i + 1] || 0) << 8) | (b[i + 2] || 0);
    for (const shift of [18, 12, 6, 0]) out += V3_ALPHABET[(x >> shift) & 63];
  }
  return out;
}

// GET /api/v3/pb?x1=<hwid> — the 64 KB V3 loader base64-decodes the body and
// requires the first ';'-separated field to be "ZPT" (else "response error").
app.get(
  '/api/v3/pb',
  route(async (req, res) => {
    await ensureSchema();
    const t = now();
    const ip = clientIp(req);
    const raw = String(req.query.x1 || req.query.hwid || '').trim().toLowerCase();
    const id = hwid.normalize(raw) || (raw ? raw.slice(0, 64) : null);
    if (!id) return res.type('text/plain').send('INVALID HWID');
    const row = await get('SELECT * FROM hwids WHERE hwid = ?', [id]);
    const state = hwid.verdict(row, t);
    await logCheck(id, ip, t, 'v3 ' + state);
    if (state !== 'ok') return res.type('text/plain').send('NOT REGISTERED');
    await run('UPDATE hwids SET last_seen_at = ?, check_count = check_count + 1 WHERE hwid = ?', [t, id]);
    const decoded = 'ZPT;OK;OK';
    return res.type('text/plain').send(v3Encode(decoded));
  })
);

// ------------------------------------------------------------------ loader contract

app.post(
  '/api/v2/pb',
  route(async (req, res) => {
    await ensureSchema();
    const t = now();
    const ip = clientIp(req);
    const body = req.body || {};
    const id = hwid.normalize(body.id || body.hwid);
    const answer = (key, result) => {
      res.type('text/plain; charset=utf-8').send(hwid.ANSWER[key]);
      return logCheck(id || '?', ip, t, result);
    };

    if (!id) return answer('invalid', 'bad');
    const row = await get('SELECT * FROM hwids WHERE hwid = ?', [id]);
    const state = hwid.verdict(row, t);
    if (state !== 'ok') return answer(state, state);

    await run('UPDATE hwids SET last_seen_at = ?, check_count = check_count + 1 WHERE hwid = ?', [t, id]);
    return answer('ok', 'ok');
  })
);

app.get('/version.php', (req, res) => {
  res.json({
    version: process.env.PANEL_VERSION || '3.1',
    force_update: true,
    title: 'Update SMT VIP',
    message: 'Versi baru SMT VIP sudah tersedia.',
    url: process.env.UPDATE_URL || 'https://qyz.vercel.app/cdn/sumatra_1.tse'
  });
});

// V1 loader helper (v19): the loader's entry cave sends `e` = the C: volume
// serial (8 hex, what the Check HWID tool prints) + `b` = build id (1 Simple,
// 2 Hard). The answer binds the gate to THIS hwid: `aktif` + 4 raw bytes of
// vbind = mix13(serial ^ V1_SECRET_<b>) — the payload DLL recomputes vbind
// from its own volume serial, so a gate file copied to another machine fails.
app.get(
  '/api/v1/newpbapi',
  route(async (req, res) => {
    await ensureSchema();
    const id = hwid.normalize(String(req.query.e || req.query.hwid || ''));
    await logCheck(id || String(req.query.e || '?').slice(0, 40), clientIp(req), now(), 'v1');
    const bid = String(req.query.b || '');
    if (bid !== '1' && bid !== '2') {
      // Legacy loaders (v15/v16/v18) send no b= — the panel must answer block
      // so old NetCache installs die instead of riding the global switch.
      await logCheck('legacy-' + String(req.query.e || '?').slice(0, 40), clientIp(req), now(), 'v1');
      res.set('Content-Type', 'application/octet-stream');
      res.set('Cache-Control', 'no-store, private');
      return res.send('block');
    }
    const build = bid === '2' ? 2 : 1;
    const secret = Number(process.env[build === 2 ? 'V1_SECRET_2' : 'V1_SECRET_1'] ||
      (build === 2 ? 0x6f3a9e7b : 0x5f3759df));
    const rows = (await all(
      'SELECT hwid FROM hwids WHERE active = 1 AND (expires_at IS NULL OR expires_at > ?) LIMIT 12',
      [now()]
    )) || [];
    res.set('Content-Type', 'application/octet-stream');
    res.set('Cache-Control', 'no-store, private');
    res.set('Access-Control-Allow-Origin', '*');
    if (!rows.length) {
      await logCheck('b' + build + '-none', clientIp(req), now(), 'v1');
      return res.send('block');
    }
    const body = Buffer.alloc(12 + 4 * rows.length);
    body.write('aktif', 0, 'latin1');
    body.writeUInt32LE(rows.length, 8);
    rows.forEach((r, i) => {
      // same transform as the DLL: 13x(rol7, xor secret) over the serial —
      // no initial xor (the DLL starts from the raw serial)
      let v = parseInt(r.hwid, 16);
      for (let j = 0; j < 13; j++) {
        v = ((v << 7) | (v >>> 25)) >>> 0;
        v = (v ^ secret) >>> 0;
      }
      body.writeUInt32LE(v >>> 0, 12 + 4 * i);
    });
    await logCheck('b' + build + '-x' + rows.length, clientIp(req), now(), 'v1');
    return res.send(body);
  })
);

// ------------------------------------------------------------------ NOVA auth (PBWEB userscript)

// The MIYAKO PBWEB userscript (ported from NOVA PREMIUM) authenticates with a
// member key + device hwid against this endpoint. Response contract is the
// NOVA one: {status:true, token, expired_at, remaining_seconds, message,
// custom_title}. The token is an HMAC-like sha256 over key|hwid|exp|SALT; the
// userscript re-computes it to detect localStorage tampering.
const NOVA_SALT = process.env.NOVA_SALT || 'SEC_SALT_MIYAKO_PBWEB_2027_X1';
const crypto = require('crypto');

function novaToken(key, hwid, exp) {
  return crypto.createHash('sha256').update(`${key}|${hwid}|${exp}|${NOVA_SALT}`).digest('hex');
}

function novaKeyNorm(raw) {
  return String(raw == null ? '' : raw).trim().toLowerCase().replace(/\s+/g, '');
}

app.post(
  '/api/nova/auth',
  route(async (req, res) => {
    await ensureSchema();
    const t = now();
    const ip = clientIp(req);
    const body = req.body || {};
    const key = novaKeyNorm(body.member_key || body.key || body.user_key || body.serial);
    const hwid = String(body.hwid || body.device || body.device_id || '').slice(0, 64);
    if (!key || !hwid) {
      return res.json({ status: false, message: 'Member Key / HWID tidak boleh kosong' });
    }
    const row = await get('SELECT * FROM nova_keys WHERE key = ?', [key]);
    let state = 'ok';
    if (!row) state = 'notFound';
    else if (!row.active) state = 'disabled';
    else if (row.expires_at != null && row.expires_at <= t) state = 'expired';
    await logCheck(key, ip, t, 'nova ' + state);
    if (state !== 'ok') {
      const msg = state === 'expired' ? 'Masa aktif key sudah habis.' :
        state === 'disabled' ? 'Key sedang dinonaktifkan admin.' :
        'Member Key tidak valid di Panel Miyako.';
      return res.json({ status: false, message: msg });
    }
    const remain = row.expires_at == null ? 30 * 24 * 3600 : row.expires_at - t;
    const exp = t + remain;
    await run('UPDATE nova_keys SET last_seen_at = ?, check_count = check_count + 1 WHERE key = ?', [t, key]);
    return res.json({
      status: true,
      message: 'Login berhasil',
      token: novaToken(key, hwid, exp),
      expired_at: new Date(exp * 1000).toISOString(),
      expiry: new Date(exp * 1000).toISOString(),
      remaining_seconds: remain,
      custom_title: 'MIYAKO PREMIUM VIP',
      title: 'MIYAKO PREMIUM VIP'
    });
  })
);

// HWID claim — lets the OWNER register a machine's serial without touching
// the database by hand. GET with the secret key + serial:
//   /api/hwid/claim?key=<HWID_CLAIM_KEY>&hwid=<8hex>&note=<optional>
// The key lives in the Vercel env (HWID_CLAIM_KEY); default below must be
// rotated for production. Registers/extends the serial for 30 days, active.
app.get(
  '/api/hwid/claim',
  route(async (req, res) => {
    await ensureSchema();
    const t = now();
    const KEY = String(process.env.HWID_CLAIM_KEY || 'miyako-claim-2027');
    if (String(req.query.key || '') !== KEY) {
      await logCheck('claim-badkey', clientIp(req), t, 'v1');
      return res.status(403).send('key salah');
    }
    const id = hwid.normalize(String(req.query.hwid || ''));
    if (!id) return res.status(400).send('hwid tidak valid (8-64 hex)');
    const days = Math.min(Math.max(Number(req.query.days || 30), 1), 3650);
    const note = String(req.query.note || 'claim').slice(0, 60);
    const expires = t + days * 86400;
    const row = await get('SELECT * FROM hwids WHERE hwid = ?', [id]);
    if (row) {
      // extend from the LATER of now or the existing expiry (permanent stays permanent)
      const base = row.expires_at && row.expires_at > t ? row.expires_at : t;
      await run('UPDATE hwids SET expires_at = ?, active = 1, note = ?, last_seen_at = ? WHERE hwid = ?', [
        base + days * 86400, note, t, id
      ]);
      await logCheck(id, clientIp(req), t, 'claim extend');
      return res.type('text/plain').send(
        `HWID ${id} diperpanjang ${days} hari. Berlaku sampai: ${new Date((base + days * 86400) * 1000).toLocaleString('id-ID')}`
      );
    }
    await run(
      'INSERT INTO hwids (hwid, note, created_at, expires_at, active) VALUES (?,?,?,?,1)',
      [id, note, t, expires]
    );
    await logCheck(id, clientIp(req), t, 'claim new');
    return res.type('text/plain').send(
      `HWID ${id} terdaftar ${days} hari. Berlaku sampai: ${new Date(expires * 1000).toLocaleString('id-ID')}`
    );
  })
);

// HWID revoke-others — with the claim key, delete every hwid EXCEPT the ones
// listed in &keep=<hex1,hex2,...>. Used to purge rows the seller did not add
// (or to reset the customer list). Refuses to run if a keep value is missing.
app.get(
  '/api/hwid/revoke-others',
  route(async (req, res) => {
    await ensureSchema();
    const t = now();
    const KEY = String(process.env.HWID_CLAIM_KEY || 'miyako-claim-2027');
    if (String(req.query.key || '') !== KEY) {
      await logCheck('revoke-badkey', clientIp(req), t, 'v1');
      return res.status(403).send('key salah');
    }
    const keep = (String(req.query.keep || '').split(',').map((s) => hwid.normalize(s)).filter(Boolean));
    if (!keep.length) return res.status(400).send('keep wajib diisi (hex, koma)');
    const rows = (await all('SELECT hwid, note FROM hwids')) || [];
    const victims = rows.filter((r) => !keep.includes(r.hwid));
    for (const v of victims) {
      await run('DELETE FROM hwids WHERE hwid = ?', [v.hwid]);
    }
    await logCheck('revoke-others n=' + victims.length, clientIp(req), t, 'v1');
    return res.type('text/plain').send(
      `dihapus ${victims.length}: ${victims.map((v) => v.hwid).join(', ') || '-'}\n` +
      `tersisa: ${(rows.filter((r) => keep.includes(r.hwid)).map((r) => r.hwid).join(', ') || '-')}`
    );
  })
);

// Admin management for nova keys (same verbs as the hwids table).
app.get(
  '/api/admin/nova-keys',
  route(async (req, res) => {
    await ensureSchema();
    const t = now();
    const q = String(req.query.q || '').trim().toLowerCase();
    const rows = q
      ? await all('SELECT * FROM nova_keys WHERE key LIKE ? OR note LIKE ? ORDER BY created_at DESC', ['%' + q + '%', '%' + q + '%'])
      : await all('SELECT * FROM nova_keys ORDER BY created_at DESC');
    res.json({ now: t, keys: rows.map((r) => ({
      key: r.key, note: r.note, price: r.price, created_at: r.created_at,
      expires_at: r.expires_at, last_seen_at: r.last_seen_at,
      check_count: r.check_count, active: r.active,
      state: !r.active ? 'disabled' : (r.expires_at != null && r.expires_at <= t ? 'expired' : 'active')
    })) });
  })
);

app.post(
  '/api/admin/nova-keys',
  route(async (req, res) => {
    await ensureSchema();
    const body = req.body || {};
    const key = novaKeyNorm(body.key);
    if (key.length < 4) return res.status(400).json({ error: 'key minimal 4 karakter' });
    const days = Number(body.days || 0);
    const hours = Number(body.hours || 0);
    const price = Number(body.price || 0);
    const note = String(body.note || '').slice(0, 120);
    const t = now();
    const add = days * 86400 + hours * 3600;
    const row = await get('SELECT * FROM nova_keys WHERE key = ?', [key]);
    if (!row) {
      await run('INSERT INTO nova_keys (key, note, price, created_at, expires_at, active) VALUES (?,?,?,?,?,1)', [
        key, note, price, t, add > 0 ? t + add : null
      ]);
    } else {
      const base = row.expires_at && row.expires_at > t ? row.expires_at : t;
      await run('UPDATE nova_keys SET note = ?, price = ?, expires_at = ?, active = 1 WHERE key = ?', [
        note || row.note, price || row.price, add > 0 ? base + add : row.expires_at, key
      ]);
    }
    res.json({ ok: true });
  })
);

app.post(
  '/api/admin/nova-keys/toggle',
  route(async (req, res) => {
    await ensureSchema();
    const key = novaKeyNorm((req.body || {}).key);
    const row = await get('SELECT active FROM nova_keys WHERE key = ?', [key]);
    if (!row) return res.status(404).json({ error: 'key tidak ada' });
    const next = row.active ? 0 : 1;
    await run('UPDATE nova_keys SET active = ? WHERE key = ?', [next, key]);
    res.json({ ok: true, active: next });
  })
);

app.post(
  '/api/admin/nova-keys/delete',
  route(async (req, res) => {
    await ensureSchema();
    const key = novaKeyNorm((req.body || {}).key);
    await run('DELETE FROM nova_keys WHERE key = ?', [key]);
    res.json({ ok: true });
  })
);

app.post(
  '/api/admin/nova-keys/extend',
  route(async (req, res) => {
    await ensureSchema();
    const body = req.body || {};
    const key = novaKeyNorm(body.key);
    const days = Number(body.days || 0);
    if (!key || !Number.isFinite(days) || days <= 0) return res.status(400).json({ error: 'key/days tidak valid' });
    const row = await get('SELECT * FROM nova_keys WHERE key = ?', [key]);
    if (!row) return res.status(404).json({ error: 'key tidak ada' });
    const base = row.expires_at && row.expires_at > now() ? row.expires_at : now();
    const expires = base + days * 86400;
    await run('UPDATE nova_keys SET expires_at = ? WHERE key = ?', [expires, key]);
    res.json({ ok: true, expires_at: expires });
  })
);

// ------------------------------------------------------------------ trial

// Trial VIP: 30 menit, 1x per hari (reset tengah malam WIB), terkunci ke
// device + jaringan. Semua kunci disimpan di server — menghapus cookie /
// localStorage / ganti IP lewat proxy tidak menghapus catatan yang sudah ada:
//   - HWID        -> identitas device dari loader (MD5 hardware, lihat lib/hwid.js)
//   - fingerprint -> sidik jari browser (canvas+UA+layar, localStorage)
//   - ip          -> exact IP
//   - /24 subnet  -> catch proxy rotasi di subnet yang sama (IPv6: /48)

const TRIAL_MINUTES = () => Number(process.env.TRIAL_MINUTES || 30);
const TRIAL_PER_IP = () => Number(process.env.TRIAL_PER_IP_PER_DAY || 1);
const TRIAL_PER_SUBNET = () => Number(process.env.TRIAL_PER_SUBNET_PER_DAY || 1);

function subnetOf(ip) {
  const s = String(ip || '');
  if (s.includes(':')) {
    // IPv6: bucket /48 (3 hextet pertama) supaya rotasi adress dalam satu
    // tunnel / allocation tetap dihitung jaringan yang sama.
    return s.split(':').slice(0, 3).join(':');
  }
  const m = s.match(/^(\d+)\.(\d+)\.(\d+)\./);
  return m ? m[1] + '.' + m[2] + '.' + m[3] + '.0' : s;
}

// Satu query untuk semua kunci harian — jumlah baris per hari kecil.
async function trialState({ hwid, fingerprint, ip }, t) {
  const day0 = dayStartWib(t);
  const rows = await all('SELECT * FROM trials WHERE claimed_at >= ?', [day0]);
  const next = day0 + 86400;
  const sub = subnetOf(ip);

  const usedHwid = hwid ? rows.find((r) => r.hwid === hwid) : null;
  if (usedHwid) {
    return { can: false, reason: 'hwid_used', message: 'Device ini sudah pakai trial hari ini.', row: usedHwid, next };
  }
  const usedFp = fingerprint ? rows.find((r) => r.fingerprint === fingerprint) : null;
  if (usedFp) {
    return { can: false, reason: 'device_used', message: 'Browser/device ini sudah pakai trial hari ini.', row: usedFp, next };
  }
  const sameIp = ip ? rows.filter((r) => r.ip === ip).length : 0;
  if (sameIp >= TRIAL_PER_IP()) {
    return { can: false, reason: 'ip_used', message: 'IP ini sudah pakai trial hari ini.', next };
  }
  const sameSub = ip ? rows.filter((r) => subnetOf(r.ip) === sub).length : 0;
  if (sameSub >= TRIAL_PER_SUBNET()) {
    return { can: false, reason: 'subnet_used', message: 'Jaringan ini sudah pakai trial hari ini. Matikan proxy/VPN.', next };
  }
  return { can: true, next };
}

function trialJson(row, t) {
  return {
    hwid: row.hwid,
    expires_at: row.expires_at,
    remaining_seconds: row.expires_at > t ? row.expires_at - t : 0,
    next_available_at: dayStartWib(t) + 86400
  };
}

app.get(
  '/api/trial/status',
  route(async (req, res) => {
    await ensureSchema();
    const t = now();
    const fingerprint = String(req.query.fp || '').slice(0, 64);
    const id = hwid.normalize(req.query.hwid || '');
    const ip = clientIp(req);
    const state = await trialState({ hwid: id, fingerprint, ip }, t);

    // Trial masih jalan (dari HWID / fingerprint / IP) -> tampilkan countdown.
    const live = [state.row].filter(Boolean).find((r) => r.expires_at > t);
    if (live) {
      return res.json(Object.assign({ status: 'used', now: t }, trialJson(live, t), { reason: state.reason, message: state.message }));
    }
    return res.json({ status: state.can ? 'ready' : 'used', now: t, reason: state.reason || null, message: state.message || null, next_available_at: state.next });
  })
);

app.post(
  '/api/trial',
  route(async (req, res) => {
    await ensureSchema();
    const body = req.body || {};
    const id = hwid.normalize(body.hwid);
    const fingerprint = String(body.fingerprint || '').replace(/[^0-9a-f]/gi, '').toLowerCase().slice(0, 64);
    const t = now();
    const ip = clientIp(req);
    if (!id) return res.status(400).json({ status: 'bad', message: 'HWID tidak valid.' });
    if (fingerprint.length < 16) {
      return res.status(400).json({ status: 'bad', message: 'Fingerprint device tidak terbaca. Coba browser lain.' });
    }

    const state = await trialState({ hwid: id, fingerprint, ip }, t);
    if (!state.can) {
      const code = state.reason === 'ip_used' || state.reason === 'subnet_used' ? 429 : 409;
      return res.status(code).json({
        status: state.reason,
        message: state.message,
        serial: state.row ? state.row.hwid : undefined,
        expires_at: state.row ? state.row.expires_at : undefined,
        next_available_at: state.next
      });
    }

    const expires = t + TRIAL_MINUTES() * 60;
    await run(
      'INSERT OR REPLACE INTO trials (hwid, fingerprint, ip, claimed_at, expires_at) VALUES (?,?,?,?,?)',
      [id, fingerprint, ip, t, expires]
    );
    const existing = await get('SELECT * FROM hwids WHERE hwid = ?', [id]);
    if (!existing) {
      await run('INSERT INTO hwids (hwid, note, price, created_at, expires_at, active) VALUES (?,?,?,?,?,1)', [
        id,
        'trial',
        0,
        t,
        expires
      ]);
    } else if (existing.expires_at == null || existing.expires_at < expires) {
      await run('UPDATE hwids SET expires_at = ?, active = 1 WHERE hwid = ?', [expires, id]);
    }
    return res.json({
      status: 'ok',
      message: 'Trial VIP aktif! Silakan jalankan Point Blank.',
      serial: id,
      now: t,
      expires_at: expires,
      next_available_at: state.next
    });
  })
);

// ------------------------------------------------------------------ admin auth

app.post(
  '/api/admin/login',
  route(async (req, res) => {
    await ensureSchema();
    const body = req.body || {};
    const user = await auth.login(body.username, body.password);
    if (!user) return res.status(401).json({ error: 'username atau password salah' });
    const remember = body.remember === true || body.remember === 'true' || body.remember === 1;
    res.cookie(auth.COOKIE, auth.sign(user, remember), auth.cookieOptions(req, remember));
    return res.json({ ok: true, username: user.username, role: user.role });
  })
);

app.post('/api/admin/logout', (req, res) => {
  res.clearCookie(auth.COOKIE, { path: '/' });
  res.json({ ok: true });
});

app.get(
  '/api/admin/me',
  route(async (req, res) => {
    await ensureSchema();
    const payload = auth.readToken(req);
    if (payload) {
      const user = await get('SELECT id, username, role FROM users WHERE id = ?', [payload.id]);
      if (user && user.role !== 'reseller') {
        return res.json({ user: { username: user.username, role: user.role }, setup: false });
      }
    }
    return res.json({ user: null, setup: (await auth.userCount()) === 0 });
  })
);

app.post(
  '/api/admin/setup',
  route(async (req, res) => {
    await ensureSchema();
    const body = req.body || {};
    try {
      const user = await auth.createOwner(body.username, body.password);
      if (!user) return res.status(400).json({ error: 'gagal membuat owner' });
      res.cookie(auth.COOKIE, auth.sign(user), auth.cookieOptions(req));
      return res.json({ ok: true, username: user.username });
    } catch (err) {
      return res.status(400).json({ error: err.message || 'setup gagal' });
    }
  })
);

// ------------------------------------------------------------------ admin api

app.use('/api/admin', auth.requireAdmin);

app.get(
  '/api/admin/hwids',
  route(async (req, res) => {
    await ensureSchema();
    const t = now();
    const q = String(req.query.q || '').trim().toLowerCase();
    const rows = q
      ? await all('SELECT * FROM hwids WHERE hwid LIKE ? OR note LIKE ? ORDER BY created_at DESC', [
          '%' + q + '%',
          '%' + q + '%'
        ])
      : await all('SELECT * FROM hwids ORDER BY created_at DESC');
    res.json({ now: t, hwids: rows.map((row) => hwidJson(row, t)) });
  })
);

app.post(
  '/api/admin/hwids',
  route(async (req, res) => {
    await ensureSchema();
    const body = req.body || {};
    const id = hwid.normalize(body.hwid);
    if (!id) return res.status(400).json({ error: 'hwid tidak valid (hex 8-64)' });
    const days = Number(body.days || 0);
    const hours = Number(body.hours || 0);
    const price = Number(body.price || 0);
    if (![days, hours, price].every((n) => Number.isFinite(n) && n >= 0)) {
      return res.status(400).json({ error: 'days/hours/price harus angka >= 0' });
    }
    const note = String(body.note || '').slice(0, 120);
    const t = now();
    const add = days * 86400 + hours * 3600;
    const row = await get('SELECT * FROM hwids WHERE hwid = ?', [id]);
    if (!row) {
      await run('INSERT INTO hwids (hwid, note, price, created_at, expires_at, active) VALUES (?,?,?,?,?,1)', [
        id,
        note,
        price,
        t,
        add > 0 ? t + add : null
      ]);
    } else {
      const base = row.expires_at && row.expires_at > t ? row.expires_at : t;
      await run('UPDATE hwids SET note = ?, price = ?, expires_at = ?, active = 1 WHERE hwid = ?', [
        note || row.note,
        price || row.price,
        add > 0 ? base + add : row.expires_at,
        id
      ]);
    }
    res.json({ ok: true });
  })
);

app.post(
  '/api/admin/hwids/extend',
  route(async (req, res) => {
    await ensureSchema();
    const body = req.body || {};
    const id = hwid.normalize(body.hwid);
    const days = Number(body.days || 0);
    if (!id) return res.status(400).json({ error: 'hwid tidak valid' });
    if (!Number.isFinite(days) || days <= 0) return res.status(400).json({ error: 'days harus > 0' });
    const t = now();
    const row = await get('SELECT * FROM hwids WHERE hwid = ?', [id]);
    if (!row) return res.status(404).json({ error: 'hwid tidak ada' });
    const base = row.expires_at && row.expires_at > t ? row.expires_at : t;
    const expires = base + days * 86400;
    await run('UPDATE hwids SET expires_at = ? WHERE hwid = ?', [expires, id]);
    res.json({ ok: true, expires_at: expires });
  })
);

app.post(
  '/api/admin/hwids/permanent',
  route(async (req, res) => {
    await ensureSchema();
    const body = req.body || {};
    const id = hwid.normalize(body.hwid);
    if (!id) return res.status(400).json({ error: 'hwid tidak valid' });
    const row = await get('SELECT * FROM hwids WHERE hwid = ?', [id]);
    if (!row) return res.status(404).json({ error: 'hwid tidak ada' });
    const permanent = body.permanent === undefined ? true : !!body.permanent;
    if (permanent) {
      await run('UPDATE hwids SET expires_at = NULL, active = 1 WHERE hwid = ?', [id]);
    } else {
      const days = Number(body.days || 30);
      if (!Number.isFinite(days) || days <= 0) return res.status(400).json({ error: 'days harus > 0' });
      await run('UPDATE hwids SET expires_at = ? WHERE hwid = ?', [now() + days * 86400, id]);
    }
    res.json({ ok: true, permanent });
  })
);

app.post(
  '/api/admin/hwids/toggle',
  route(async (req, res) => {
    await ensureSchema();
    const id = hwid.normalize((req.body || {}).hwid);
    if (!id) return res.status(400).json({ error: 'hwid tidak valid' });
    const row = await get('SELECT active FROM hwids WHERE hwid = ?', [id]);
    if (!row) return res.status(404).json({ error: 'hwid tidak ada' });
    const next = row.active ? 0 : 1;
    await run('UPDATE hwids SET active = ? WHERE hwid = ?', [next, id]);
    res.json({ ok: true, active: next });
  })
);

app.post(
  '/api/admin/hwids/note',
  route(async (req, res) => {
    await ensureSchema();
    const body = req.body || {};
    const id = hwid.normalize(body.hwid);
    if (!id) return res.status(400).json({ error: 'hwid tidak valid' });
    await run('UPDATE hwids SET note = ? WHERE hwid = ?', [String(body.note || '').slice(0, 120), id]);
    if (body.price != null && body.price !== '') {
      const price = Number(body.price);
      if (Number.isFinite(price) && price >= 0) {
        await run('UPDATE hwids SET price = ? WHERE hwid = ?', [price, id]);
      }
    }
    res.json({ ok: true });
  })
);

app.post(
  '/api/admin/hwids/delete',
  route(async (req, res) => {
    await ensureSchema();
    const id = hwid.normalize((req.body || {}).hwid);
    if (!id) return res.status(400).json({ error: 'hwid tidak valid' });
    await run('DELETE FROM hwids WHERE hwid = ?', [id]);
    res.json({ ok: true });
  })
);

app.post(
  '/api/admin/password',
  route(async (req, res) => {
    await ensureSchema();
    const body = req.body || {};
    const user = await auth.login(req.user.username, body.current);
    if (!user) return res.status(401).json({ error: 'password sekarang salah' });
    try {
      await auth.setPassword(req.user.username, body.next);
    } catch (err) {
      return res.status(400).json({ error: err.message || 'gagal ganti password' });
    }
    res.json({ ok: true });
  })
);

app.get(
  '/api/admin/stats',
  route(async (req, res) => {
    await ensureSchema();
    const t = now();
    const [total, active, expired, revenue, checks, trials] = await Promise.all([
      get('SELECT COUNT(*) AS n FROM hwids'),
      get('SELECT COUNT(*) AS n FROM hwids WHERE active = 1 AND (expires_at IS NULL OR expires_at > ?)', [t]),
      get('SELECT COUNT(*) AS n FROM hwids WHERE expires_at IS NOT NULL AND expires_at <= ?', [t]),
      get('SELECT COALESCE(SUM(price), 0) AS s FROM hwids'),
      get('SELECT COUNT(*) AS n FROM check_log'),
      get('SELECT COUNT(*) AS n FROM trials')
    ]);
    res.json({
      total: Number(total.n),
      active: Number(active.n),
      expired: Number(expired.n),
      revenue: Number(revenue.s),
      checks: Number(checks.n),
      trials: Number(trials.n)
    });
  })
);

app.get(
  '/api/admin/trials',
  route(async (req, res) => {
    await ensureSchema();
    res.json({ trials: await all('SELECT * FROM trials ORDER BY claimed_at DESC LIMIT 200') });
  })
);

app.get(
  '/api/admin/log',
  route(async (req, res) => {
    await ensureSchema();
    let limit = Number(req.query.limit || 100);
    if (!Number.isFinite(limit) || limit < 1) limit = 100;
    limit = Math.min(Math.floor(limit), 500);
    res.json({ log: await all('SELECT * FROM check_log ORDER BY id DESC LIMIT ?', [limit]) });
  })
);

// ------------------------------------------------------------------ pages

// V5 (AppXor -> embedded SumatraCheat.dll) calls GET /?hw=<hwid>. Any other
// request to / gets the static page.
app.get(
  '/',
  route(async (req, res) => {
    const hw = req.query.hw || req.query.hwid;
    if (!hw) return res.type('html').send(page('index.html'));
    await ensureSchema();
    const t = now();
    const ip = clientIp(req);
    const raw = String(Array.isArray(hw) ? hw[0] : hw).trim().toLowerCase();
    const id = hwid.normalize(raw) || raw.slice(0, 64);
    if (!id) return res.type('text/plain').send('UNREGISTERED');
    const row = await get('SELECT * FROM hwids WHERE hwid = ?', [id]);
    const state = hwid.verdict(row, t);
    await logCheck(id, ip, t, 'v5 ' + state);
    if (state !== 'ok') return res.type('text/plain').send('TIDAK TERDAFTAR');
    await run('UPDATE hwids SET last_seen_at = ?, check_count = check_count + 1 WHERE hwid = ?', [t, id]);
    // The DLL compares the body byte-for-byte with "Aktif" (strcmp) before it
    // keeps running; anything else pops "TIDAK TERDAFTAR" and ExitProcess(0).
    return res.type('text/plain').send('Aktif');
  })
);
app.get('/admin', (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.type('html').send(page('admin.html'));
});

// Login / daftar: React + Vite build (web/ -> public/admin-app). Served for
// both /login and /register; the SPA switches between the two cards itself.
const ADMIN_APP = path.join(__dirname, '..', 'public', 'admin-app');
app.use('/admin-app', express.static(ADMIN_APP, { index: false, maxAge: '1h' }));
app.use('/fx', express.static(path.join(__dirname, '..', 'public', 'fx'), { maxAge: '1h' }));
app.get('/bg.jpg', (req, res) => {
  const file = path.join(__dirname, '..', 'public', 'bg.jpg');
  if (!fs.existsSync(file)) return res.status(404).end();
  res.set('Cache-Control', 'public, max-age=86400');
  return res.sendFile(file);
});
for (const p of ['/login', '/register']) {
  app.get(p, (req, res) => {
    res.set('Cache-Control', 'no-store');
    res.type('html').send(page('admin-app/index.html'));
  });
}

// The MIYAKO userscript + its download link on the landing page.
app.get('/miyako.user.js', (req, res) => {
  const f = path.join(__dirname, '..', 'public', 'miyako.user.js');
  if (!fs.existsSync(f)) return res.status(404).end();
  res.type('application/javascript');
  res.set('Content-Disposition', 'attachment; filename="miyako.user.js"');
  return res.send(fs.readFileSync(f));
});

app.use((req, res) => res.status(404).json({ error: 'not found' }));

module.exports = app;
