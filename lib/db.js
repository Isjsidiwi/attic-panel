'use strict';

// Turso (libsql) access.
//
// Production (Vercel) reads TURSO_DATABASE_URL + TURSO_AUTH_TOKEN from the
// project env — the Turso integration sets both. Without them the client
// falls back to a file database next to the repo so `npm run dev` works.

const path = require('path');
const { createClient } = require('@libsql/client');

let client = null;
let schema = null;

function databaseUrl() {
  if (process.env.TURSO_DATABASE_URL) return process.env.TURSO_DATABASE_URL;
  return 'file:' + path.join(__dirname, '..', 'local.db').replace(/\\/g, '/');
}

function db() {
  if (!client) {
    client = createClient({
      url: databaseUrl(),
      authToken: process.env.TURSO_AUTH_TOKEN || undefined
    });
  }
  return client;
}

async function all(sql, args = []) {
  const res = await db().execute({ sql, args });
  return res.rows.map((row) => Object.assign({}, row));
}

async function get(sql, args = []) {
  const rows = await all(sql, args);
  return rows[0] || null;
}

async function run(sql, args = []) {
  return db().execute({ sql, args });
}

// Schema is identical to the panel that ran before this rewrite, so the
// existing Turso database (users, hwids, trials, check_log) keeps working.
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS hwids (
     hwid          TEXT PRIMARY KEY,
     note          TEXT NOT NULL DEFAULT '',
     price         INTEGER NOT NULL DEFAULT 0,
     created_at    INTEGER NOT NULL,
     expires_at    INTEGER,
     last_seen_at  INTEGER,
     check_count   INTEGER NOT NULL DEFAULT 0,
     active        INTEGER NOT NULL DEFAULT 1
   )`,
  `CREATE TABLE IF NOT EXISTS trials (
     hwid        TEXT PRIMARY KEY,
     fingerprint TEXT NOT NULL DEFAULT '',
     ip          TEXT NOT NULL DEFAULT '',
     claimed_at  INTEGER NOT NULL,
     expires_at  INTEGER NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS check_log (
     id      INTEGER PRIMARY KEY AUTOINCREMENT,
     hwid    TEXT NOT NULL,
     ip      TEXT NOT NULL DEFAULT '',
     ts      INTEGER NOT NULL,
     result  TEXT NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS users (
     id            INTEGER PRIMARY KEY AUTOINCREMENT,
     username      TEXT UNIQUE NOT NULL,
     password_hash TEXT NOT NULL,
     role          TEXT NOT NULL DEFAULT 'owner',
     credit        INTEGER NOT NULL DEFAULT 0,
     is_active     INTEGER NOT NULL DEFAULT 1,
     created_at    INTEGER NOT NULL,
     updated_at    INTEGER,
     expires_at    INTEGER,
     allowed_games TEXT DEFAULT '[]'
   )`,
  `CREATE TABLE IF NOT EXISTS config (
     key   TEXT PRIMARY KEY,
     value TEXT NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS nova_keys (
     key        TEXT PRIMARY KEY,
     note       TEXT NOT NULL DEFAULT '',
     price      INTEGER NOT NULL DEFAULT 0,
     created_at INTEGER NOT NULL,
     expires_at INTEGER,
     last_seen_at  INTEGER,
     check_count   INTEGER NOT NULL DEFAULT 0,
     active     INTEGER NOT NULL DEFAULT 1
   )`
];

async function ensureSchema() {
  if (!schema) {
    schema = (async () => {
      const conn = db();
      for (const sql of SCHEMA) await conn.execute(sql);
    })().catch((err) => {
      schema = null;
      throw err;
    });
  }
  return schema;
}

module.exports = { db, all, get, run, ensureSchema };
