// Crée ou met à jour un compte d'administration.
// Usage : node server/create-admin.js <email> <mot_de_passe> [nom] [admin|editor]
import bcrypt from 'bcryptjs';
import { db } from './db.js';

const [, , emailArg, passwordArg, nameArg, roleArg] = process.argv;

if (!emailArg || !passwordArg) {
  console.log('Usage : node server/create-admin.js <email> <mot_de_passe> [nom] [admin|editor]');
  process.exit(1);
}

const email = emailArg.trim().toLowerCase();
const password = passwordArg;
const name = (nameArg || 'Administrateur RHEMA').trim();
const role = roleArg === 'editor' ? 'editor' : 'admin';

if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
  console.error('Adresse e-mail invalide.');
  process.exit(1);
}
if (password.length < 8) {
  console.error('Le mot de passe doit contenir au moins 8 caractères.');
  process.exit(1);
}

const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
if (existing) {
  db.prepare('UPDATE users SET password_hash = ?, role = ?, active = 1, name = ? WHERE id = ?').run(
    bcrypt.hashSync(password, 10),
    role,
    name,
    existing.id
  );
  console.log(`Compte mis à jour : ${email} (${role})`);
} else {
  db.prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)').run(
    name,
    email,
    bcrypt.hashSync(password, 10),
    role
  );
  console.log(`Compte créé : ${email} (${role})`);
}
