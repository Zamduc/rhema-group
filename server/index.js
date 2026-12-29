import express from 'express';
import cookieParser from 'cookie-parser';
import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';

import {
  db,
  ROOT_DIR,
  UPLOADS_DIR,
  getSettingGroup,
  getAllSettings,
  setSettingGroup,
  getServices,
  getServiceById,
  uniqueSlug,
  getGallery,
  getAdminContent,
  getSiteContent,
  sanitizeUser,
} from './db.js';
import {
  signToken,
  setSessionCookie,
  clearSessionCookie,
  requireAuth,
  requireAdmin,
  loginRateLimit,
  contactRateLimit,
} from './auth.js';
import { upload, finalizeUpload, safeUnlink, MAX_VIDEO_SIZE } from './upload.js';

const app = express();
app.disable('x-powered-by');
const PORT = Number(process.env.PORT) || 4000;
const DIST_DIR = path.join(ROOT_DIR, 'dist');

app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

// En-têtes de sécurité de base
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

/* ------------------------------- HELPERS ------------------------------- */

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const str = (v, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

function tx(fn) {
  db.exec('BEGIN');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

/* ------------------------------ PUBLIC API ------------------------------ */

app.get('/api/health', (req, res) => res.json({ ok: true, name: "RHEMA GROUP'", time: new Date().toISOString() }));

app.get('/api/site', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json(getSiteContent());
});

app.post('/api/messages', contactRateLimit, (req, res) => {
  const b = req.body || {};
  // Honeypot anti-spam : champ caché qui doit rester vide.
  if (typeof b.company === 'string' && b.company.trim() !== '') {
    return res.json({ ok: true });
  }
  const name = str(b.name, 80);
  const phone = str(b.phone, 30);
  const email = str(b.email, 120);
  const service = str(b.service, 100);
  const message = str(b.message, 2500);

  if (name.length < 2) throw new HttpError(400, 'Merci d’indiquer votre nom complet.');
  if (phone.replace(/[^0-9+]/g, '').length < 6) throw new HttpError(400, 'Merci d’indiquer un numéro de téléphone valide.');
  if (email && !isEmail(email)) throw new HttpError(400, 'L’adresse e-mail indiquée n’est pas valide.');
  if (message.length < 5) throw new HttpError(400, 'Merci de décrire votre besoin en quelques mots.');

  const result = db
    .prepare('INSERT INTO messages (name, phone, email, service, message) VALUES (?, ?, ?, ?, ?)')
    .run(name, phone, email, service, message);
  res.status(201).json({ ok: true, id: Number(result.lastInsertRowid) });
});

/* -------------------------------- AUTH -------------------------------- */

app.post('/api/auth/login', loginRateLimit, (req, res) => {
  const email = str(req.body?.email, 120).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!email || !password) throw new HttpError(400, 'E-mail et mot de passe requis.');

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    throw new HttpError(401, 'E-mail ou mot de passe incorrect.');
  }
  if (!user.active) throw new HttpError(403, 'Ce compte est désactivé. Contactez un administrateur.');

  db.prepare("UPDATE users SET last_login = datetime('now') WHERE id = ?").run(user.id);
  setSessionCookie(res, signToken(user));
  res.json({ user: sanitizeUser({ ...user, last_login: new Date().toISOString() }) });
});

app.post('/api/auth/logout', (req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

app.put('/api/auth/account', requireAuth, (req, res) => {
  const name = str(req.body?.name, 80);
  const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
  const user = req.user;

  if (name && name.length < 2) throw new HttpError(400, 'Le nom doit contenir au moins 2 caractères.');
  if (newPassword) {
    if (!currentPassword) throw new HttpError(400, 'Le mot de passe actuel est requis pour le modifier.');
    if (!bcrypt.compareSync(currentPassword, user.password_hash)) {
      throw new HttpError(400, 'Le mot de passe actuel est incorrect.');
    }
    if (newPassword.length < 8) throw new HttpError(400, 'Le nouveau mot de passe doit contenir au moins 8 caractères.');
    db.prepare('UPDATE users SET name = ?, password_hash = ? WHERE id = ?').run(
      name || user.name,
      bcrypt.hashSync(newPassword, 10),
      user.id
    );
  } else if (name) {
    db.prepare('UPDATE users SET name = ? WHERE id = ?').run(name, user.id);
  }
  const fresh = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
  res.json({ user: sanitizeUser(fresh) });
});

/* ------------------------------ ADMIN API ------------------------------ */

const admin = express.Router();
admin.use(requireAuth);

admin.get('/overview', (req, res) => {
  const count = (sql, ...params) => db.prepare(sql).get(...params).n;
  res.json({
    stats: {
      messages: count('SELECT COUNT(*) AS n FROM messages'),
      newMessages: count("SELECT COUNT(*) AS n FROM messages WHERE status = 'nouveau'"),
      services: count('SELECT COUNT(*) AS n FROM services'),
      publishedServices: count('SELECT COUNT(*) AS n FROM services WHERE published = 1'),
      gallery: count('SELECT COUNT(*) AS n FROM gallery'),
      users: count('SELECT COUNT(*) AS n FROM users WHERE active = 1'),
    },
    recentMessages: db.prepare('SELECT * FROM messages ORDER BY id DESC LIMIT 5').all(),
  });
});

/* --- Contenu du site (réglages) --- */

const ARRAY_GROUPS = ['stats', 'reasons', 'engagements', 'process', 'faq', 'social'];
const OBJECT_GROUPS = ['general', 'titles', 'hero', 'about', 'equipment', 'video', 'contact', 'legal'];
const ALL_GROUPS = [...ARRAY_GROUPS, ...OBJECT_GROUPS];

admin.get('/content', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json(getAdminContent());
});

admin.put('/settings/:group', (req, res) => {
  const { group } = req.params;
  if (!ALL_GROUPS.includes(group)) throw new HttpError(404, 'Section de contenu inconnue.');
  const value = req.body?.value;
  if (ARRAY_GROUPS.includes(group)) {
    if (!Array.isArray(value)) throw new HttpError(400, 'Le contenu doit être une liste.');
    if (value.length > 80) throw new HttpError(400, 'Trop d’éléments (80 maximum).');
  } else {
    if (!isPlainObject(value)) throw new HttpError(400, 'Le contenu doit être un objet.');
    if (group === 'contact' && value.phones !== undefined && !Array.isArray(value.phones)) {
      throw new HttpError(400, 'Les téléphones doivent être une liste.');
    }
  }
  const serialized = JSON.stringify(value);
  if (serialized.length > 200_000) throw new HttpError(413, 'Contenu trop volumineux.');
  setSettingGroup(group, value);
  res.json({ ok: true, group, value: getSettingGroup(group) });
});

/* --- Services --- */

admin.get('/services', (req, res) => res.json({ services: getServices() }));

function readServiceFields(body, existing = null) {
  const get = (key, fallback) => (body[key] !== undefined ? body[key] : fallback);
  const bulletsRaw = get('bullets', existing?.bullets ?? []);
  const bullets = (Array.isArray(bulletsRaw) ? bulletsRaw : String(bulletsRaw || '').split('\n'))
    .map((b) => str(b, 400))
    .filter(Boolean)
    .slice(0, 30);
  return {
    number: Math.max(1, Math.min(99, Math.trunc(Number(get('number', existing?.number ?? 1)) || 1))),
    title: str(get('title', existing?.title), 120),
    tagline: str(get('tagline', existing?.tagline), 180),
    excerpt: str(get('excerpt', existing?.excerpt), 400),
    description: str(get('description', existing?.description), 6000),
    bullets,
    note: str(get('note', existing?.note), 600),
    image: str(get('image', existing?.image), 500),
    icon: str(get('icon', existing?.icon ?? 'sparkles'), 40) || 'sparkles',
    accent: ['green', 'sky', 'lime', 'amber'].includes(get('accent', existing?.accent))
      ? get('accent', existing?.accent)
      : 'green',
    published: Number(get('published', existing?.published ?? 1)) ? 1 : 0,
  };
}

admin.post('/services', (req, res) => {
  const f = readServiceFields(req.body || {});
  if (f.title.length < 2) throw new HttpError(400, 'Le titre du service est requis.');
  if (!f.image) throw new HttpError(400, 'Une image est requise pour le service.');
  const slug = uniqueSlug(f.title);
  const maxSort = db.prepare('SELECT COALESCE(MAX(sort), 0) AS m FROM services').get().m;
  const result = db
    .prepare(
      `INSERT INTO services (slug, number, title, tagline, excerpt, description, bullets, note, image, icon, accent, published, sort)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(slug, f.number, f.title, f.tagline, f.excerpt, f.description, JSON.stringify(f.bullets), f.note, f.image, f.icon, f.accent, f.published, maxSort + 1);
  res.status(201).json({ service: getServiceById(Number(result.lastInsertRowid)) });
});

admin.put('/services/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = getServiceById(id);
  if (!existing) throw new HttpError(404, 'Service introuvable.');
  const f = readServiceFields(req.body || {}, existing);
  if (f.title.length < 2) throw new HttpError(400, 'Le titre du service est requis.');
  if (!f.image) throw new HttpError(400, 'Une image est requise pour le service.');
  db.prepare(
    `UPDATE services SET number = ?, title = ?, tagline = ?, excerpt = ?, description = ?, bullets = ?, note = ?, image = ?, icon = ?, accent = ?, published = ? WHERE id = ?`
  ).run(f.number, f.title, f.tagline, f.excerpt, f.description, JSON.stringify(f.bullets), f.note, f.image, f.icon, f.accent, f.published, id);
  res.json({ service: getServiceById(id) });
});

admin.delete('/services/:id', (req, res) => {
  const id = Number(req.params.id);
  const result = db.prepare('DELETE FROM services WHERE id = ?').run(id);
  if (!result.changes) throw new HttpError(404, 'Service introuvable.');
  res.json({ ok: true });
});

admin.post('/services/reorder', (req, res) => {
  const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(Number).filter(Number.isFinite) : [];
  if (!ids.length) throw new HttpError(400, 'Liste d’identifiants requise.');
  tx(() => {
    const stmt = db.prepare('UPDATE services SET sort = ? WHERE id = ?');
    ids.forEach((id, i) => stmt.run(i + 1, id));
  });
  res.json({ services: getServices() });
});

/* --- Galerie --- */

admin.get('/gallery', (req, res) => res.json({ gallery: getGallery() }));

function readGalleryFields(body, existing = null) {
  const get = (key, fallback) => (body[key] !== undefined ? body[key] : fallback);
  return {
    title: str(get('title', existing?.title), 140),
    category: str(get('category', existing?.category ?? 'Équipes'), 60) || 'Équipes',
    description: str(get('description', existing?.description), 400),
    image: str(get('image', existing?.image), 500),
  };
}

admin.post('/gallery', (req, res) => {
  const f = readGalleryFields(req.body || {});
  if (!f.image) throw new HttpError(400, 'Une image est requise.');
  if (!f.title) f.title = 'Réalisation RHEMA GROUP’';
  const maxSort = db.prepare('SELECT COALESCE(MAX(sort), 0) AS m FROM gallery').get().m;
  const result = db
    .prepare('INSERT INTO gallery (title, category, description, image, sort) VALUES (?, ?, ?, ?, ?)')
    .run(f.title, f.category, f.description, f.image, maxSort + 1);
  res.status(201).json({ item: db.prepare('SELECT * FROM gallery WHERE id = ?').get(Number(result.lastInsertRowid)) });
});

admin.put('/gallery/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM gallery WHERE id = ?').get(id);
  if (!existing) throw new HttpError(404, 'Élément de galerie introuvable.');
  const f = readGalleryFields(req.body || {}, existing);
  if (!f.image) throw new HttpError(400, 'Une image est requise.');
  if (!f.title) f.title = existing.title;
  db.prepare('UPDATE gallery SET title = ?, category = ?, description = ?, image = ? WHERE id = ?').run(f.title, f.category, f.description, f.image, id);
  res.json({ item: db.prepare('SELECT * FROM gallery WHERE id = ?').get(id) });
});

admin.delete('/gallery/:id', (req, res) => {
  const result = db.prepare('DELETE FROM gallery WHERE id = ?').run(Number(req.params.id));
  if (!result.changes) throw new HttpError(404, 'Élément de galerie introuvable.');
  res.json({ ok: true });
});

admin.post('/gallery/reorder', (req, res) => {
  const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(Number).filter(Number.isFinite) : [];
  if (!ids.length) throw new HttpError(400, 'Liste d’identifiants requise.');
  tx(() => {
    const stmt = db.prepare('UPDATE gallery SET sort = ? WHERE id = ?');
    ids.forEach((id, i) => stmt.run(i + 1, id));
  });
  res.json({ gallery: getGallery() });
});

/* --- Messages --- */

admin.get('/messages', (req, res) => {
  res.json({ messages: db.prepare('SELECT * FROM messages ORDER BY id DESC').all() });
});

admin.patch('/messages/:id', (req, res) => {
  const id = Number(req.params.id);
  const status = str(req.body?.status, 20);
  if (!['nouveau', 'lu', 'traite'].includes(status)) throw new HttpError(400, 'Statut invalide.');
  const result = db.prepare('UPDATE messages SET status = ? WHERE id = ?').run(status, id);
  if (!result.changes) throw new HttpError(404, 'Message introuvable.');
  res.json({ message: db.prepare('SELECT * FROM messages WHERE id = ?').get(id) });
});

admin.delete('/messages/:id', (req, res) => {
  const result = db.prepare('DELETE FROM messages WHERE id = ?').run(Number(req.params.id));
  if (!result.changes) throw new HttpError(404, 'Message introuvable.');
  res.json({ ok: true });
});

/* --- Utilisateurs (administrateur uniquement) --- */

admin.get('/users', requireAdmin, (req, res) => {
  res.json({ users: db.prepare('SELECT * FROM users ORDER BY id ASC').all().map(sanitizeUser) });
});

admin.post('/users', requireAdmin, (req, res) => {
  const name = str(req.body?.name, 80);
  const email = str(req.body?.email, 120).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const role = req.body?.role === 'admin' ? 'admin' : 'editor';
  if (name.length < 2) throw new HttpError(400, 'Le nom est requis.');
  if (!isEmail(email)) throw new HttpError(400, 'Adresse e-mail invalide.');
  if (password.length < 8) throw new HttpError(400, 'Le mot de passe doit contenir au moins 8 caractères.');
  const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (exists) throw new HttpError(409, 'Un compte existe déjà avec cette adresse e-mail.');
  const result = db
    .prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
    .run(name, email, bcrypt.hashSync(password, 10), role);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(Number(result.lastInsertRowid));
  res.status(201).json({ user: sanitizeUser(user) });
});

admin.put('/users/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  if (!user) throw new HttpError(404, 'Utilisateur introuvable.');

  const name = req.body?.name !== undefined ? str(req.body.name, 80) : user.name;
  const role = req.body?.role !== undefined ? (req.body.role === 'admin' ? 'admin' : 'editor') : user.role;
  const active = req.body?.active !== undefined ? (Number(req.body.active) ? 1 : 0) : user.active;
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (name.length < 2) throw new HttpError(400, 'Le nom est requis.');
  if (password && password.length < 8) throw new HttpError(400, 'Le mot de passe doit contenir au moins 8 caractères.');

  const activeAdmins = db.prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'admin' AND active = 1").get().n;
  if (user.role === 'admin' && user.active && (role !== 'admin' || !active) && activeAdmins <= 1) {
    throw new HttpError(400, 'Impossible de désactiver ou rétrograder le dernier administrateur actif.');
  }
  if (user.id === req.user.id && !active) throw new HttpError(400, 'Vous ne pouvez pas désactiver votre propre compte.');

  if (password) {
    db.prepare('UPDATE users SET name = ?, role = ?, active = ?, password_hash = ? WHERE id = ?').run(
      name,
      role,
      active,
      bcrypt.hashSync(password, 10),
      id
    );
  } else {
    db.prepare('UPDATE users SET name = ?, role = ?, active = ? WHERE id = ?').run(name, role, active, id);
  }
  res.json({ user: sanitizeUser(db.prepare('SELECT * FROM users WHERE id = ?').get(id)) });
});

admin.delete('/users/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  if (!user) throw new HttpError(404, 'Utilisateur introuvable.');
  if (user.id === req.user.id) throw new HttpError(400, 'Vous ne pouvez pas supprimer votre propre compte.');
  if (user.role === 'admin') {
    const activeAdmins = db.prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'admin' AND active = 1").get().n;
    if (user.active && activeAdmins <= 1) throw new HttpError(400, 'Impossible de supprimer le dernier administrateur actif.');
  }
  db.prepare('DELETE FROM users WHERE id = ?').run(id);
  res.json({ ok: true });
});

/* --- Téléversement de médias --- */

admin.post('/upload', (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(413).json({ error: 'Fichier trop volumineux (200 Mo maximum pour une vidéo, 12 Mo pour une image).' });
        }
        return res.status(400).json({ error: 'Erreur lors du téléversement : ' + err.message });
      }
      return res.status(err.status || 400).json({ error: err.message || 'Erreur lors du téléversement.' });
    }
    if (!req.file) return res.status(400).json({ error: 'Aucun fichier reçu.' });
    try {
      const kind = ['image', 'video'].includes(String(req.query.type)) ? String(req.query.type) : 'auto';
      const info = finalizeUpload(req.file, kind);
      res.status(201).json(info);
    } catch (e) {
      next(e);
    }
  });
});

app.use('/api/admin', admin);

// 404 API
app.use('/api', (req, res) => res.status(404).json({ error: 'Ressource introuvable.' }));

/* ----------------------------- FICHIERS STATIQUES ----------------------------- */

app.use(
  '/uploads',
  express.static(UPLOADS_DIR, {
    index: false,
    maxAge: '30d',
    setHeaders(res) {
      res.setHeader('X-Content-Type-Options', 'nosniff');
    },
  })
);

if (fs.existsSync(DIST_DIR)) {
  app.use(
    express.static(DIST_DIR, {
      index: false,
      setHeaders(res, filePath) {
        if (/\.(js|css|woff2?|webp|jpg|png|svg|mp4|ico)$/.test(filePath)) {
          res.setHeader('Cache-Control', 'public, max-age=604800');
        }
      },
    })
  );
  // Repli SPA (toutes les routes non-API servent index.html)
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res
      .status(200)
      .type('text/plain; charset=utf-8')
      .send("API RHEMA GROUP' active. Lancez `npm run build` puis redémarrez, ou `npm run dev` pour le mode développement (Vite sur le port 5173).");
  });
}

/* ------------------------------ ERREURS ------------------------------ */

app.use((err, req, res, next) => {
  if (req.file?.path) safeUnlink(req.file.path);
  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error('[ERREUR]', err);
  if (res.headersSent) return next(err);
  res.status(status).json({ error: status >= 500 ? 'Une erreur interne est survenue. Merci de réessayer.' : err.message });
});

app.listen(PORT, () => {
  console.log(`\n  RHEMA GROUP' — serveur prêt : http://localhost:${PORT}`);
  console.log(`  API : http://localhost:${PORT}/api/health`);
  console.log(`  Admin : http://localhost:${PORT}/admin\n`);
});
