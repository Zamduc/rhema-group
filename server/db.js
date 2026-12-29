import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { DEFAULT_CONTENT } from '../shared/default-content.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const ROOT_DIR = path.resolve(__dirname, '..');
export const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT_DIR, 'data');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
export const DB_PATH = path.join(DATA_DIR, 'rhema.db');

fs.mkdirSync(path.join(UPLOADS_DIR, 'images'), { recursive: true });
fs.mkdirSync(path.join(UPLOADS_DIR, 'videos'), { recursive: true });

export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    number INTEGER NOT NULL DEFAULT 1,
    title TEXT NOT NULL,
    tagline TEXT NOT NULL DEFAULT '',
    excerpt TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    bullets TEXT NOT NULL DEFAULT '[]',
    note TEXT NOT NULL DEFAULT '',
    image TEXT NOT NULL DEFAULT '',
    icon TEXT NOT NULL DEFAULT 'sparkles',
    accent TEXT NOT NULL DEFAULT 'green',
    published INTEGER NOT NULL DEFAULT 1,
    sort INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS gallery (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Équipes',
    description TEXT NOT NULL DEFAULT '',
    image TEXT NOT NULL,
    sort INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'editor',
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    last_login TEXT
  );
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL DEFAULT '',
    service TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'nouveau',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

/* ------------------------------ SETTINGS ------------------------------ */

const DEFAULT_GROUPS = Object.keys(DEFAULT_CONTENT.settings);

export function getSettingGroup(group) {
  const fallback = DEFAULT_CONTENT.settings[group];
  if (fallback === undefined) return undefined;
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(group);
  if (!row) return structuredClone(fallback);
  try {
    const parsed = JSON.parse(row.value);
    if (Array.isArray(fallback)) return Array.isArray(parsed) ? parsed : structuredClone(fallback);
    if (fallback && typeof fallback === 'object') {
      return { ...structuredClone(fallback), ...(parsed && typeof parsed === 'object' ? parsed : {}) };
    }
    return parsed;
  } catch {
    return structuredClone(fallback);
  }
}

export function getAllSettings() {
  const out = {};
  for (const group of DEFAULT_GROUPS) out[group] = getSettingGroup(group);
  return out;
}

export function setSettingGroup(group, value) {
  db.prepare(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
  ).run(group, JSON.stringify(value));
}

/* ------------------------------ SERVICES ------------------------------ */

function rowToService(row) {
  if (!row) return null;
  let bullets = [];
  try {
    bullets = JSON.parse(row.bullets || '[]');
  } catch {
    bullets = [];
  }
  return { ...row, bullets: Array.isArray(bullets) ? bullets : [] };
}

export function getServices({ publishedOnly = false } = {}) {
  const sql = publishedOnly
    ? 'SELECT * FROM services WHERE published = 1 ORDER BY sort ASC, number ASC, id ASC'
    : 'SELECT * FROM services ORDER BY sort ASC, number ASC, id ASC';
  return db.prepare(sql).all().map(rowToService);
}

export function getServiceById(id) {
  return rowToService(db.prepare('SELECT * FROM services WHERE id = ?').get(id));
}

export function slugify(input) {
  return String(input || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function uniqueSlug(base, excludeId = null) {
  const root = slugify(base) || 'service';
  let slug = root;
  let i = 2;
  while (true) {
    const row = excludeId
      ? db.prepare('SELECT id FROM services WHERE slug = ? AND id <> ?').get(slug, excludeId)
      : db.prepare('SELECT id FROM services WHERE slug = ?').get(slug);
    if (!row) return slug;
    slug = `${root}-${i++}`;
  }
}

/* ------------------------------ GALLERY ------------------------------ */

export function getGallery() {
  return db.prepare('SELECT * FROM gallery ORDER BY sort ASC, id ASC').all();
}

/* ------------------------------ MESSAGES ------------------------------ */

export function getMessages() {
  return db.prepare('SELECT * FROM messages ORDER BY id DESC').all();
}

/* ------------------------------ USERS ------------------------------ */

export function sanitizeUser(row) {
  if (!row) return null;
  const { password_hash, ...rest } = row;
  return { ...rest, active: row.active ? 1 : 0 };
}

/* ------------------------------ SEED ------------------------------ */

function seedSettings() {
  for (const group of DEFAULT_GROUPS) {
    const exists = db.prepare('SELECT key FROM settings WHERE key = ?').get(group);
    if (!exists) setSettingGroup(group, DEFAULT_CONTENT.settings[group]);
  }
}

function seedServices() {
  const count = db.prepare('SELECT COUNT(*) AS n FROM services').get().n;
  if (count > 0) return;
  const insert = db.prepare(`
    INSERT INTO services (slug, number, title, tagline, excerpt, description, bullets, note, image, icon, accent, published, sort)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  DEFAULT_CONTENT.services.forEach((s, i) => {
    insert.run(
      s.slug,
      s.number ?? i + 1,
      s.title,
      s.tagline || '',
      s.excerpt || '',
      s.description || '',
      JSON.stringify(s.bullets || []),
      s.note || '',
      s.image || '',
      s.icon || 'sparkles',
      s.accent || 'green',
      s.published ? 1 : 0,
      i + 1
    );
  });
}

function seedGallery() {
  const count = db.prepare('SELECT COUNT(*) AS n FROM gallery').get().n;
  if (count > 0) return;
  const insert = db.prepare('INSERT INTO gallery (title, category, description, image, sort) VALUES (?, ?, ?, ?, ?)');
  DEFAULT_CONTENT.gallery.forEach((g, i) => {
    insert.run(g.title, g.category || 'Équipes', g.description || '', g.image, i + 1);
  });
}

function seedUsers() {
  const count = db.prepare('SELECT COUNT(*) AS n FROM users').get().n;
  if (count > 0) return;
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@rhemagroup.cg';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'RhemaAdmin2026!';
  const editorEmail = process.env.SEED_EDITOR_EMAIL || 'gestion@rhemagroup.cg';
  const editorPassword = process.env.SEED_EDITOR_PASSWORD || 'RhemaGestion2026!';
  const insert = db.prepare(
    'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)'
  );
  insert.run('Administrateur RHEMA', adminEmail.toLowerCase(), bcrypt.hashSync(adminPassword, 10), 'admin');
  insert.run('Gestionnaire du site', editorEmail.toLowerCase(), bcrypt.hashSync(editorPassword, 10), 'editor');
  console.log('\n[INIT] Comptes administrateurs créés :');
  console.log(`  • Administrateur : ${adminEmail} / ${adminPassword}`);
  console.log(`  • Gestionnaire   : ${editorEmail} / ${editorPassword}`);
  console.log('  → Changez ces mots de passe depuis l\'espace admin (Mon compte).\n');
}

let seeded = false;
export function initDb() {
  if (seeded) return;
  seedSettings();
  seedServices();
  seedGallery();
  seedUsers();
  seeded = true;
}

initDb();

/* ------------------------------ SITE CONTENT ------------------------------ */

export function getSiteContent() {
  return {
    settings: getAllSettings(),
    services: getServices({ publishedOnly: true }),
    gallery: getGallery(),
    updatedAt: new Date().toISOString(),
  };
}

export function getAdminContent() {
  return {
    settings: getAllSettings(),
    services: getServices(),
    gallery: getGallery(),
  };
}
