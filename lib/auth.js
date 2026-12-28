// ============================================
// Hermes
// powered me
// ============================================
// Admin auth: same scheme as the old panel — users table + bcrypt + JWT cookie
// `_token` signed with JWT_SECRET, so existing sessions stay valid.
'use strict';

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { get, run, all } = require('./db');

const SECRET = () => process.env.JWT_SECRET || 'attic-jwt-fallback-secret';
const COOKIE = '_token';
const OWNER_ROLES = new Set(['owner', 'admin']);

function sign(user) {
  return jwt.sign({ id: user.id, username: user.username, role: user.role }, SECRET(), {
    expiresIn: '24h'
  });
}

function readToken(req) {
  const token = req.cookies ? req.cookies[COOKIE] : null;
  if (!token) return null;
  try {
    return jwt.verify(token, SECRET());
  } catch (e) {
    return null;
  }
}

async function userCount() {
  const row = await get('SELECT COUNT(*) AS n FROM users');
  return row ? Number(row.n) : 0;
}

async function login(username, password) {
  const user = await get('SELECT * FROM users WHERE username = ?', [String(username || '').trim()]);
  if (!user || !user.is_active) return null;
  if (!bcrypt.compareSync(String(password || ''), user.password_hash)) return null;
  const now = Math.floor(Date.now() / 1000);
  if (user.expires_at && user.expires_at < now) return null;
  if (!OWNER_ROLES.has(user.role)) return null;
  return user;
}

async function createOwner(username, password) {
  const name = String(username || '').trim();
  if (name.length < 3) throw new Error('username minimal 3 karakter');
  if (String(password || '').length < 6) throw new Error('password minimal 6 karakter');
  if ((await userCount()) > 0) throw new Error('sudah ada user, setup ditolak');
  const hash = bcrypt.hashSync(String(password), 10);
  const now = Math.floor(Date.now() / 1000);
  await run(
    'INSERT INTO users (username, password_hash, role, credit, is_active, created_at) VALUES (?,?,?,?,?,?)',
    [name, hash, 'owner', 0, 1, now]
  );
  return login(name, password);
}

async function setPassword(username, password) {
  if (String(password || '').length < 6) throw new Error('password minimal 6 karakter');
  const hash = bcrypt.hashSync(String(password), 10);
  const now = Math.floor(Date.now() / 1000);
  await run('UPDATE users SET password_hash = ?, updated_at = ? WHERE username = ?', [
    hash,
    now,
    String(username)
  ]);
}

async function requireAdmin(req, res, next) {
  const payload = readToken(req);
  if (!payload) return res.status(401).json({ error: 'login dulu' });
  try {
    const user = payload.id
      ? await get('SELECT * FROM users WHERE id = ?', [payload.id])
      : await get('SELECT * FROM users WHERE username = ?', [payload.username]);
    if (!user || !user.is_active || !OWNER_ROLES.has(user.role)) {
      res.clearCookie(COOKIE);
      return res.status(401).json({ error: 'sesi tidak valid' });
    }
    req.user = { id: user.id, username: user.username, role: user.role };
    return next();
  } catch (e) {
    console.error('auth error', e);
    return res.status(500).json({ error: 'auth error' });
  }
}

module.exports = { SECRET, COOKIE, sign, readToken, login, createOwner, setPassword, requireAdmin, userCount };
