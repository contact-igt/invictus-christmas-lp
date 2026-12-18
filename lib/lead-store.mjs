import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { createHash, createHmac, randomUUID } from 'node:crypto';

const day = 86400000;
const sha = value => createHash('sha256').update(value).digest('hex');
const identity = value => value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
let connection;

export function database() {
  if (connection) return connection;
  if (process.env.CAMPAIGN_LIVE === '1' && !process.env.CAMPAIGN_DB_PATH) throw new Error('Persistent database path is required.');
  const defaultPath = process.env.VERCEL
    ? join(tmpdir(), 'igt-campaign', 'campaign.sqlite')
    : '.data/campaign.sqlite';
  const filename = resolve(/* turbopackIgnore: true */ process.env.CAMPAIGN_DB_PATH || defaultPath);
  mkdirSync(dirname(filename), {recursive:true, mode:0o700});
  const db = new DatabaseSync(filename, {timeout:5000});
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = FULL;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS leads (
      id TEXT PRIMARY KEY, request_key TEXT UNIQUE NOT NULL, payload_hash TEXT NOT NULL,
      fingerprint TEXT NOT NULL, created INTEGER NOT NULL, waiting INTEGER NOT NULL, payload TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending', assessment TEXT, bonus_confirmed INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS leads_fingerprint ON leads(fingerprint, created);
    CREATE TABLE IF NOT EXISTS requests (
      key TEXT PRIMARY KEY, digest TEXT NOT NULL, lead TEXT NOT NULL, matched INTEGER NOT NULL, created INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS rate_limits (id TEXT PRIMARY KEY, hits INTEGER NOT NULL, until INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS jobs (
      lead TEXT NOT NULL, kind TEXT NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, due INTEGER NOT NULL,
      finished INTEGER, PRIMARY KEY (lead, kind)
    );
  `);
  connection = db;
  return db;
}

export function transaction(db, run) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = run();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export function allowRequest(value) {
  const now = Date.now();
  const secret = process.env.CAMPAIGN_RATE_SECRET || 'local-preview-only';
  const key = createHmac('sha256', secret).update(value).digest('hex');
  const db = database();
  db.prepare('DELETE FROM rate_limits WHERE until <= ?').run(now);
  const row = db.prepare(`INSERT INTO rate_limits VALUES (?,1,?)
    ON CONFLICT(id) DO UPDATE SET hits=hits+1 RETURNING hits`).get(key, now + 15 * 60 * 1000);
  return row.hits <= 18;
}

export function persist(lead, requestKey, waiting) {
  const db = database();
  const payload = JSON.stringify(lead);
  const hash = sha(payload);
  const fingerprint = sha([lead.phone, identity(lead.hospital), identity(lead.city)].join('|'));
  const now = Date.now();
  return transaction(db, () => {
    const existing = db.prepare(`SELECT requests.*, leads.waiting FROM requests JOIN leads ON leads.id=requests.lead WHERE key=?`).get(requestKey);
    if (existing) {
      if (existing.digest !== hash) return { conflict: true };
      return { receipt: existing.matched ? null : existing.lead, duplicate: true, waiting: !!existing.waiting };
    }

    const sameBusiness = db.prepare('SELECT id, waiting FROM leads WHERE fingerprint=? AND created>=? AND waiting=? ORDER BY created DESC LIMIT 1')
      .get(fingerprint, now - 14 * day, Number(waiting));
    const id = sameBusiness?.id ?? randomUUID();
    if (!sameBusiness) {
      db.prepare('INSERT INTO leads (id, request_key, payload_hash, fingerprint, created, waiting, payload) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run(id, requestKey, hash, fingerprint, now, Number(waiting), payload);
      db.prepare('INSERT INTO jobs (lead, kind, due) VALUES (?, ?, ?)').run(id, 'assessment', now);
    }
    db.prepare('INSERT INTO requests VALUES (?, ?, ?, ?, ?)').run(requestKey, hash, id, Number(!!sameBusiness), now);
    return { receipt: sameBusiness ? null : id, duplicate: !!sameBusiness, waiting: sameBusiness ? !!sameBusiness.waiting : waiting };
  });
}

export function receipt(id) {
  const lead = database().prepare('SELECT status, bonus_confirmed FROM leads WHERE id=?').get(id);
  return lead ? { status: lead.status, bonusConfirmed: !!lead.bonus_confirmed } : null;
}
