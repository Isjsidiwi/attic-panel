// ============================================
// Hermes
// powered me
// ============================================
// Sumatra HWID panel — Vercel + Turso.
// Loader V2 talks to POST /api/v2/pb and GET /version.php; admin lives at /admin.
'use strict';

const express = require('express');
const cookieParser = require('cookie-parser');
const fs = require('fs');
const path = require('path');
const { ensureSchema, all, get, run } = require('./lib/db');
const auth = require('./lib/auth');

const app = express();
app.disable('x-powered-by');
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

function normHwid(raw) {
  const h = String(raw || '').replace(/\s+/g, '').toLowerCase();
  return /^[0-9a-f]{8,64}$/.test(h) ? h : null;
}

function clientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (fwd) return String(fwd).split(',')[0].trim();
  return req.ip || (req.socket && req.socket.remoteAddress) || '';
}

function page(file) {
  return fs.readFileSync(path.join(__dirname, 'public', file), 'utf8');
}

async function logCheck(hwid, ip, t, result) {
  try {
    await run('INSERT INTO check_log (hwid, ip, ts, result) VALUES (?,?,?,?)', [hwid, ip, t, result]);
  } catch (e) {
    console.error('log check failed', e);
  }
}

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
    state,
    left_seconds: left,
    active: row.active,
    last_seen_at: row.last_seen_at,
    check_count: row.check_count
  };
}

// ------------------------------------------------------------------ loader

app.post('/api/v2/pb', async (req, res) => {
  const send = (txt) => res.type('text/html; charset=utf-8').send(txt);
  try {
    await ensureSchema();
    const t = now();
    const ip = clientIp(req);
    const body = req.body || {};
    const hwid = normHwid(body.id || body.hwid);
    if (!hwid) {
      await logCheck('?', ip, t, 'bad');
      return send('INVALID HWID');
    }
    const row = await get('SELECT * FROM hwids WHERE hwid = ?', [hwid]);
    if (!row) {
      await logCheck(hwid, ip, t, 'unknown');
      return send('HWID NOT FOUND');
    }
    if (!row.active) {
      await logCheck(hwid, ip, t, 'disabled');
      return send('HWID DISABLED');
    }
    if (row.expires_at != null && row.expires_at <= t) {
      await logCheck(hwid, ip, t, 'expired');
      return send('EXPIRED');
    }
    await run('UPDATE hwids SET last_seen_at = ?, check_count = check_count + 1 WHERE hwid = ?', [t, hwid]);
    await logCheck(hwid, ip, t, 'ok');
    return send('OK');
  } catch (e) {
    console.error('pb error', e);
    return res.status(500).type('text/plain').send('SERVER ERROR');
  }
});

app.get('/version.php', (req, res) => {
  res.json({
    version: process.env.PANEL_VERSION || '3.1',
    force_update: false,
    title: 'Update SMT VIP',
    message: 'Versi terbaru tersedia.',
    url: 'https://api.mtoken.my.id/cdn/sumatra_1.tse'
  });
});

// ------------------------------------------------------------------ trial

app.get('/api/trial/status', async (req, res) => {
  try {
    await ensureSchema();
    const t = now();
    const fp = String(req.query.fp || '');
    const row = await get(
      'SELECT * FROM trials WHERE fingerprint = ? AND claimed_at >= ? ORDER BY claimed_at DESC LIMIT 1',
      [fp, dayStartWib(t)]
    );
    if (!row) return res.json({ status: 'ready' });
    return res.json({ status: 'used', serial: row.hwid, expires_at: row.expires_at });
  } catch (e) {
    console.error('trial status error', e);
    return res.status(500).json({ status: 'error' });
  }
});

app.post('/api/trial', async (req, res) => {
  try {
    await ensureSchema();
    const body = req.body || {};
    const hwid = normHwid(body.hwid);
    const fp = String(body.fingerprint || '');
    const t = now();
    const ip = clientIp(req);
    if (!hwid) return res.status(400).json({ status: 'bad', message: 'HWID tidak valid.' });

    const minutes = Number(process.env.TRIAL_MINUTES || 30);
    const perIp = Number(process.env.TRIAL_PER_IP_PER_DAY || 2);
    const day0 = dayStartWib(t);

    const used = await get('SELECT * FROM trials WHERE hwid = ? AND claimed_at >= ?', [hwid, day0]);
    if (used) {
      return res.status(409).json({
        status: 'used',
        message: 'Anda sudah mengambil trial hari ini. Trial reset setiap tengah malam WIB.'
      });
    }
    const cnt = await get('SELECT COUNT(*) AS n FROM trials WHERE ip = ? AND claimed_at >= ?', [ip, day0]);
    if (Number(cnt ? cnt.n : 0) >= perIp) {
      return res.status(429).json({
        status: 'ip_limit',
        message: 'Batas trial harian untuk jaringan ini sudah tercapai.'
      });
    }

    const expires = t + minutes * 60;
    await run('INSERT OR REPLACE INTO trials (hwid, fingerprint, ip, claimed_at, expires_at) VALUES (?,?,?,?,?)', [
      hwid,
      fp,
      ip,
      t,
      expires
    ]);
    const existing = await get('SELECT * FROM hwids WHERE hwid = ?', [hwid]);
    if (!existing) {
      await run(
        'INSERT INTO hwids (hwid, note, price, created_at, expires_at, active) VALUES (?,?,?,?,?,1)',
        [hwid, 'trial', 0, t, expires]
      );
    } else if (existing.expires_at == null || existing.expires_at < expires) {
      await run('UPDATE hwids SET expires_at = ?, active = 1 WHERE hwid = ?', [expires, hwid]);
    }
    return res.json({
      status: 'ok',
      message: 'Trial VIP aktif! Silakan jalankan Point Blank.',
      serial: hwid,
      expires_at: expires,
      next_available_at: day0 + 86400
    });
  } catch (e) {
    console.error('trial error', e);
    return res.status(500).json({ status: 'error', message: 'server error' });
  }
});

// ------------------------------------------------------------------ admin auth

app.post('/api/admin/login', async (req, res) => {
  try {
    await ensureSchema();
    const body = req.body || {};
    const user = await auth.login(body.username, body.password);
    if (!user) return res.status(401).json({ error: 'username atau password salah' });
    const token = auth.sign(user);
    res.cookie(auth.COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: req.secure || req.headers['x-forwarded-proto'] === 'https',
      maxAge: 24 * 3600 * 1000,
      path: '/'
    });
    return res.json({ ok: true, username: user.username, role: user.role });
  } catch (e) {
    console.error('login error', e);
    return res.status(500).json({ error: 'server error' });
  }
});

app.post('/api/admin/logout', (req, res) => {
  res.clearCookie(auth.COOKIE, { path: '/' });
  res.json({ ok: true });
});

app.get('/api/admin/me', async (req, res) => {
  try {
    await ensureSchema();
    const payload = auth.readToken(req);
    if (payload) {
      const user = await get('SELECT id, username, role FROM users WHERE id = ?', [payload.id]);
      if (user && user.role !== 'reseller') return res.json({ user: { username: user.username, role: user.role } });
    }
    const n = await auth.userCount();
    return res.json({ user: null, setup: n === 0 });
  } catch (e) {
    console.error('me error', e);
    return res.status(500).json({ error: 'server error' });
  }
});

app.post('/api/admin/setup', async (req, res) => {
  try {
    await ensureSchema();
    const body = req.body || {};
    const user = await auth.createOwner(body.username, body.password);
    if (!user) return res.status(400).json({ error: 'gagal membuat owner' });
    res.cookie(auth.COOKIE, auth.sign(user), {
      httpOnly: true,
      sameSite: 'lax',
      secure: req.secure || req.headers['x-forwarded-proto'] === 'https',
      maxAge: 24 * 3600 * 1000,
      path: '/'
    });
    return res.json({ ok: true, username: user.username });
  } catch (e) {
    return res.status(400).json({ error: e.message || 'setup gagal' });
  }
});

// ------------------------------------------------------------------ admin api

app.use('/api/admin', auth.requireAdmin);

app.get('/api/admin/hwids', async (req, res) => {
  try {
    await ensureSchema();
    const t = now();
    const q = String(req.query.q || '').trim().toLowerCase();
    const rows = q
      ? await all('SELECT * FROM hwids WHERE hwid LIKE ? OR note LIKE ? ORDER BY created_at DESC', [
          '%' + q + '%',
          '%' + q + '%'
        ])
      : await all('SELECT * FROM hwids ORDER BY created_at DESC');
    res.json({ now: t, hwids: rows.map((r) => hwidJson(r, t)) });
  } catch (e) {
    console.error('list error', e);
    res.status(500).json({ error: 'server error' });
  }
});

app.post('/api/admin/hwids', async (req, res) => {
  try {
    await ensureSchema();
    const b = req.body || {};
    const hwid = normHwid(b.hwid);
    if (!hwid) return res.status(400).json({ error: 'hwid tidak valid (hex 8-64)' });
    const days = Number(b.days || 0);
    const hours = Number(b.hours || 0);
    const price = Number(b.price || 0);
    if (![days, hours, price].every((n) => Number.isFinite(n) && n >= 0)) {
      return res.status(400).json({ error: 'days/hours/price harus angka >= 0' });
    }
    const note = String(b.note || '').slice(0, 120);
    const t = now();
    const add = days * 86400 + hours * 3600;
    const row = await get('SELECT * FROM hwids WHERE hwid = ?', [hwid]);
    if (!row) {
      const expires = add > 0 ? t + add : null;
      await run('INSERT INTO hwids (hwid, note, price, created_at, expires_at, active) VALUES (?,?,?,?,?,1)', [
        hwid,
        note,
        price,
        t,
        expires
      ]);
    } else {
      const base = row.expires_at && row.expires_at > t ? row.expires_at : t;
      const expires = add > 0 ? base + add : row.expires_at;
      await run('UPDATE hwids SET note = ?, price = ?, expires_at = ?, active = 1 WHERE hwid = ?', [
        note || row.note,
        price || row.price,
        expires,
        hwid
      ]);
    }
    res.json({ ok: true });
  } catch (e) {
    console.error('add error', e);
    res.status(500).json({ error: 'server error' });
  }
});

app.post('/api/admin/hwids/extend', async (req, res) => {
  try {
    await ensureSchema();
    const b = req.body || {};
    const hwid = normHwid(b.hwid);
    const days = Number(b.days || 0);
    if (!hwid) return res.status(400).json({ error: 'hwid tidak valid' });
    if (!Number.isFinite(days) || days <= 0) return res.status(400).json({ error: 'days harus > 0' });
    const t = now();
    const row = await get('SELECT * FROM hwids WHERE hwid = ?', [hwid]);
    if (!row) return res.status(404).json({ error: 'hwid tidak ada' });
    const base = row.expires_at && row.expires_at > t ? row.expires_at : t;
    const expires = base + days * 86400;
    await run('UPDATE hwids SET expires_at = ? WHERE hwid = ?', [expires, hwid]);
    res.json({ ok: true, expires_at: expires });
  } catch (e) {
    console.error('extend error', e);
    res.status(500).json({ error: 'server error' });
  }
});

app.post('/api/admin/hwids/delete', async (req, res) => {
  try {
    await ensureSchema();
    const hwid = normHwid((req.body || {}).hwid);
    if (!hwid) return res.status(400).json({ error: 'hwid tidak valid' });
    await run('DELETE FROM hwids WHERE hwid = ?', [hwid]);
    res.json({ ok: true });
  } catch (e) {
    console.error('delete error', e);
    res.status(500).json({ error: 'server error' });
  }
});

app.post('/api/admin/hwids/toggle', async (req, res) => {
  try {
    await ensureSchema();
    const hwid = normHwid((req.body || {}).hwid);
    if (!hwid) return res.status(400).json({ error: 'hwid tidak valid' });
    const row = await get('SELECT active FROM hwids WHERE hwid = ?', [hwid]);
    if (!row) return res.status(404).json({ error: 'hwid tidak ada' });
    const next = row.active ? 0 : 1;
    await run('UPDATE hwids SET active = ? WHERE hwid = ?', [next, hwid]);
    res.json({ ok: true, active: next });
  } catch (e) {
    console.error('toggle error', e);
    res.status(500).json({ error: 'server error' });
  }
});

app.post('/api/admin/hwids/note', async (req, res) => {
  try {
    await ensureSchema();
    const b = req.body || {};
    const hwid = normHwid(b.hwid);
    if (!hwid) return res.status(400).json({ error: 'hwid tidak valid' });
    const note = String(b.note || '').slice(0, 120);
    await run('UPDATE hwids SET note = ? WHERE hwid = ?', [note, hwid]);
    if (b.price != null && b.price !== '') {
      const price = Number(b.price);
      if (Number.isFinite(price) && price >= 0) await run('UPDATE hwids SET price = ? WHERE hwid = ?', [price, hwid]);
    }
    res.json({ ok: true });
  } catch (e) {
    console.error('note error', e);
    res.status(500).json({ error: 'server error' });
  }
});

app.post('/api/admin/password', async (req, res) => {
  try {
    await ensureSchema();
    const b = req.body || {};
    const user = await auth.login(req.user.username, b.current);
    if (!user) return res.status(401).json({ error: 'password sekarang salah' });
    await auth.setPassword(req.user.username, b.next);
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message || 'gagal ganti password' });
  }
});

app.get('/api/admin/stats', async (req, res) => {
  try {
    await ensureSchema();
    const t = now();
    const total = await get('SELECT COUNT(*) AS n FROM hwids');
    const active = await get(
      'SELECT COUNT(*) AS n FROM hwids WHERE active = 1 AND (expires_at IS NULL OR expires_at > ?)',
      [t]
    );
    const expired = await get('SELECT COUNT(*) AS n FROM hwids WHERE expires_at IS NOT NULL AND expires_at <= ?', [
      t
    ]);
    const revenue = await get('SELECT COALESCE(SUM(price),0) AS s FROM hwids');
    const checks = await get('SELECT COUNT(*) AS n FROM check_log');
    const trials = await get('SELECT COUNT(*) AS n FROM trials');
    res.json({
      total: Number(total.n),
      active: Number(active.n),
      expired: Number(expired.n),
      revenue: Number(revenue.s),
      checks: Number(checks.n),
      trials: Number(trials.n)
    });
  } catch (e) {
    console.error('stats error', e);
    res.status(500).json({ error: 'server error' });
  }
});

app.get('/api/admin/trials', async (req, res) => {
  try {
    await ensureSchema();
    const rows = await all('SELECT * FROM trials ORDER BY claimed_at DESC LIMIT 200');
    res.json({ trials: rows });
  } catch (e) {
    console.error('trials error', e);
    res.status(500).json({ error: 'server error' });
  }
});

app.get('/api/admin/log', async (req, res) => {
  try {
    await ensureSchema();
    let limit = Number(req.query.limit || 100);
    if (!Number.isFinite(limit) || limit < 1) limit = 100;
    limit = Math.min(Math.floor(limit), 500);
    const rows = await all('SELECT * FROM check_log ORDER BY id DESC LIMIT ?', [limit]);
    res.json({ log: rows });
  } catch (e) {
    console.error('log error', e);
    res.status(500).json({ error: 'server error' });
  }
});

// ------------------------------------------------------------------ pages

app.get('/', (req, res) => res.type('html').send(page('index.html')));
app.get('/admin', (req, res) => res.type('html').send(page('admin.html')));
app.get('/login', (req, res) => res.redirect('/admin'));

app.use((req, res) => res.status(404).json({ error: 'not found' }));

module.exports = app;

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`panel jalan di http://localhost:${port}/admin`));
}
