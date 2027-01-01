'use strict';

// Admin session: users table + bcrypt password + JWT cookie `_token`.
// Same scheme as the panel that came before, so existing sessions and the
// existing users rows (hash format bcrypt) stay valid.

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { get, run } = require('./db');

const COOKIE = '_token';
const OWNER_ROLES = new Set(['owner', 'admin']);

const secret = () => process.env.JWT_SECRET || 'attic-panel-dev-secret';
const now = () => Math.floor(Date.now() / 1000);

function sign(user, remember = false) {
  return jwt.sign({ id: user.id, username: user.username, role: user.role }, secret(), {
    expiresIn: remember ? '30d' : '24h'
  });
}

function readToken(req) {
  const token = req.cookies ? req.cookies[COOKIE] : null;
  if (!token) return null;
  try {
    return jwt.verify(token, secret());
  } catch (err) {
    return null;
  }
}

function cookieOptions(req, remember = false) {
  const opts = {
    httpOnly: true,
    sameSite: 'lax',
    secure: req.secure || req.headers['x-forwarded-proto'] === 'https',
    path: '/'
  };
  // "Remember me" keeps the cookie for 30 days; otherwise it dies with the browser.
  if (remember) opts.maxAge = 30 * 24 * 3600 * 1000;
  return opts;
}

async function userCount() {
  const row = await get('SELECT COUNT(*) AS n FROM users');
  return row ? Number(row.n) : 0;
}

async function login(username, password) {
  const user = await get('SELECT * FROM users WHERE username = ?', [String(username || '').trim()]);
  if (!user || !user.is_active) return null;
  if (!OWNER_ROLES.has(user.role)) return null;
  if (user.expires_at && user.expires_at < now()) return null;
  if (!bcrypt.compareSync(String(password || ''), user.password_hash)) return null;
  return user;
}

async function createOwner(username, password) {
  const name = String(username || '').trim();
  if (name.length < 3) throw new Error('username minimal 3 karakter');
  if (String(password || '').length < 6) throw new Error('password minimal 6 karakter');
  if ((await userCount()) > 0) throw new Error('user sudah ada, setup ditolak');
  await run(
    'INSERT INTO users (username, password_hash, role, credit, is_active, created_at) VALUES (?,?,?,?,?,?)',
    [name, bcrypt.hashSync(String(password), 10), 'owner', 0, 1, now()]
  );
  return login(name, password);
}

async function setPassword(username, password) {
  if (String(password || '').length < 6) throw new Error('password minimal 6 karakter');
  await run('UPDATE users SET password_hash = ?, updated_at = ? WHERE username = ?', [
    bcrypt.hashSync(String(password), 10),
    now(),
    String(username)
  ]);
}

async function requireAdmin(req, res, next) {
  const payload = readToken(req);
  if (!payload) return res.status(401).json({ error: 'login dulu' });
  try {
    const user = await get('SELECT * FROM users WHERE id = ?', [payload.id]);
    if (!user || !user.is_active || !OWNER_ROLES.has(user.role)) {
      res.clearCookie(COOKIE, { path: '/' });
      return res.status(401).json({ error: 'sesi tidak valid' });
    }
    req.user = { id: user.id, username: user.username, role: user.role };
    return next();
  } catch (err) {
    console.error('[attic-panel] auth', err);
    return res.status(500).json({ error: 'auth error' });
  }
}

module.exports = { COOKIE, sign, readToken, cookieOptions, login, createOwner, setPassword, requireAdmin, userCount };
