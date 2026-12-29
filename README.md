# RHEMA GROUP' — Site internet officiel + espace de gestion

## Hébergement gratuit sur Render

Le fichier [`render.yaml`](./render.yaml) permet de déployer directement le site sur Render avec le plan gratuit.

1. Publiez le projet sur GitHub (voir la section « Publication sur GitHub » ci-dessous).
2. Créez un compte Render et choisissez **New > Blueprint**.
3. Sélectionnez le dépôt GitHub contenant `render.yaml`.
4. Pendant la configuration, renseignez les adresses e-mail administrateur et gestionnaire demandées par Render.
5. Copiez les mots de passe générés par Render, puis changez-les immédiatement depuis `/admin`.

Le plan gratuit peut mettre le service en veille après une période d'inactivité. Il redémarre automatiquement à la prochaine visite. Avec SQLite local, les données peuvent aussi être réinitialisées lors d'une suppression ou d'une mise à jour de l'instance Render. Pour conserver durablement les messages, uploads et modifications, il faut ensuite ajouter un disque persistant ou migrer vers une base PostgreSQL.

### Publication sur GitHub

Depuis le dossier du projet, créez le dépôt et envoyez les fichiers :

```powershell
cd "C:\Users\Mounz\OneDrive\Documents\Projet par défaut\hhh\rhema-site"
& "C:\Program Files\Git\cmd\git.exe" init
& "C:\Program Files\Git\cmd\git.exe" add .
& "C:\Program Files\Git\cmd\git.exe" commit -m "Initial RHEMA GROUP website"
```

Puis créez le dépôt sur GitHub depuis votre navigateur, copiez son URL HTTPS et exécutez :

```powershell
& "C:\Program Files\Git\cmd\git.exe" branch -M main
& "C:\Program Files\Git\cmd\git.exe" remote add origin https://github.com/VOTRE-NOM/RHEMA-SITE.git
& "C:\Program Files\Git\cmd\git.exe" push -u origin main
```

Remplacez `VOTRE-NOM/RHEMA-SITE.git` par l'adresse du dépôt réellement créé.


Site vitrine bilingue visuel (français) pour **RHEMA GROUP'** (Congo-Brazzaville) : nettoyage, assainissement, entretien des espaces verts, travaux spéciaux, gestion des déchets et mise à disposition de personnel.

Le projet contient :

- le **site public** (page unique, animée, responsive, optimisée pour le référencement) ;
- l'**espace de gestion sécurisé** accessible sur `/admin`, réservé aux personnes disposant d'un compte ;
- un **serveur Node.js** qui sert l'API, les fichiers envoyés et le site compilé.

---

## 0. Utiliser le projet dans Visual Studio Code

1. Décompressez l'archive `rhema-site-vscode.zip` (par exemple dans `Documents`).
2. Ouvrez le dossier dans VS Code de l'une de ces façons :
   - double-cliquez sur le fichier **`rhema-site.code-workspace`** à la racine du dossier décompressé ;
   - ou dans VS Code : **Fichier > Ouvrir le dossier…** puis choisissez le dossier `rhema-site`.
3. Ouvrez le terminal intégré (**Ctrl + ù** ou menu **Terminal > Nouveau terminal**) et saisissez :

   ```powershell
   npm install
   npm run build
   npm start
   ```

   Le site est prêt sur **http://localhost:4000** et l'espace de gestion sur **http://localhost:4000/admin**. `npm install` n'est nécessaire qu'une seule fois.

**Raccourcis VS Code prévus** (dossier `.vscode/`) :

| Action | Comment |
| --- | --- |
| Installer les dépendances | **Ctrl + Maj + P** → « Tâches : Exécuter la tâche » → `1. Installer les dépendances` |
| Compiler le site | **Ctrl + Maj + B** (tâche de compilation par défaut) |
| Démarrer le site | **F5** (lance `server/index.js`) ou tâche `3. Démarrer le site (production)` |
| Mode développement (rechargement à chaud) | Tâche `Mode développement (API + rechargement à chaud)` puis ouvrir `http://localhost:5173` |

Pour arrêter le serveur : cliquez dans le terminal et appuyez sur **Ctrl + C** (ou icône corbeille du terminal).

---

## 1. Démarrage rapide

Prérequis : **Node.js 22.5 ou supérieur** (testé avec Node 26) et npm.

```powershell
cd rhema-site
npm install
npm run build
npm start
```

Puis ouvrir :

| Adresse | Description |
| --- | --- |
| `http://localhost:4000/` | Site public |
| `http://localhost:4000/admin` | Espace de gestion |

> **Windows / PowerShell** : si la commande `npm` est bloquée par la stratégie d'exécution, utilisez `cmd /c "npm.cmd run build"` puis `cmd /c "npm.cmd run start"`.

Au premier démarrage, la base de données est créée automatiquement et deux comptes sont enregistrés (voir section 3). Le dossier `dist/` étant déjà compilé, `npm start` suffit pour lancer le site.

### Scripts disponibles

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Mode développement : API sur le port 4000 + Vite sur `http://localhost:5173` (rechargement à chaud) |
| `npm run dev:server` | API seule (surveillance de `server/`) |
| `npm run dev:client` | Interface Vite seule |
| `npm run build` | Compile le site et l'espace de gestion dans `dist/` |
| `npm start` | Démarre le serveur de production sur le port 4000 |
| `npm run create-admin -- <email> <mot_de_passe> [nom] [admin\|editor]` | Crée ou met à jour un compte d'administration en ligne de commande |

---

## 2. Ce que permet le site public

- **Accueil** : grand titre, textes de présentation, boutons d'action, téléphone animé avec la vidéo de présentation, bandeau défilant des services.
- **À propos** : présentation de l'entreprise, mission, photos d'équipe, chiffres clés.
- **Services** : 6 fiches prestations (Nettoyage professionnel, Vitrerie & façades, Espaces verts, Travaux spéciaux, Gestion des déchets, Mise à disposition de personnel). Chaque fiche s'ouvre dans une fenêtre détaillée (description, points clés, note, bouton de demande de devis).
- **Pourquoi nous choisir** : 7 raisons illustrées + carte de contact, puis les 5 engagements.
- **Méthode** : 4 étapes (prise de contact, visite & devis, intervention planifiée, suivi & qualité).
- **Équipements** : EPI et matériel professionnel.
- **Réalisations** : galerie filtrable par catégorie avec visionneuse plein écran (navigation clavier, précédent/suivant).
- **Vidéo** : film de présentation de 41 secondes (compressé pour le web, avec son).
- **Questions fréquentes** : 7 questions/réponses.
- **Contact & devis** : formulaire de demande de devis (enregistré dans l'espace de gestion), numéros de téléphone documentés, WhatsApp, adresse du siège.
- **Boutons flottants** : WhatsApp, appel, retour en haut.
- **Mentions légales** dans le pied de page (dénomination, forme, capital, siège, RCCM, NIU, SCIEN, SCIET).

Accessibilité et confort : navigation au clavier, textes alternatifs, contrastes soignés, respect de `prefers-reduced-motion`, animations discrètes.

---

## 3. Espace de gestion (`/admin`)

### Comptes initiaux

Créés automatiquement au premier lancement (si la base est vide) :

| Rôle | Adresse e-mail | Mot de passe |
| --- | --- | --- |
| Administrateur | `admin@rhemagroup.cg` | `RhemaAdmin2026!` |
| Gestionnaire | `gestion@rhemagroup.cg` | `RhemaGestion2026!` |

> **Important : changez ces mots de passe dès la mise en ligne** depuis **Mon compte** (ou créez vos propres comptes puis supprimez ceux-ci). Ces identifiants sont écrits dans ce fichier et donc publics.

Les deux rôles peuvent gérer le contenu, les services, la galerie et les messages. Seul le rôle **Administrateur** peut gérer les **utilisateurs**.

### Fonctionnalités

- **Vue d'ensemble** : nombre de demandes de devis, services en ligne, photos, comptes actifs, dernières demandes, raccourcis.
- **Messages** : liste des demandes de devis reçues via le formulaire du site, recherche, filtres par statut (Nouveau / Lu / Traité), réponse directe par WhatsApp, appel téléphonique ou e-mail, suppression. Une demande ouverte passe automatiquement au statut « Lu ».
- **Services** : créer, modifier, publier/masquer, réordonner (flèches) et supprimer les prestations ; photo (upload ou URL), icône, couleur d'accent, points clés, note.
- **Galerie** : ajouter, modifier, réordonner et supprimer les photos de la section « Réalisations » (catégorie, description, upload d'image).
- **Contenu du site** : 11 onglets pour modifier tous les textes et médias :
  Identité, Accueil, À propos (et chiffres clés), Section Services, Pourquoi nous (raisons + engagements), Méthode, Équipements, Réalisations & FAQ, Vidéo (fichier vidéo + image d'affiche), Contact (téléphones, WhatsApp, e-mail, adresse), Légal & réseaux sociaux.
  Les modifications sont conservées en brouillon (barre « Enregistrer et publier ») puis publiées immédiatement sur le site.
- **Utilisateurs** (administrateurs uniquement) : créer un compte, modifier le nom, le rôle, le mot de passe, activer/désactiver ou supprimer un compte. Un utilisateur ne peut pas se désactiver, se rétrograder ni se supprimer lui-même, et le dernier administrateur actif est protégé.
- **Mon compte** : modifier son nom et son mot de passe.

### Envoi de médias

- Images : JPG, PNG, WebP, GIF, AVIF — **12 Mo maximum**.
- Vidéos : MP4, WebM, MOV — **200 Mo maximum**.
- Les fichiers sont stockés dans `data/uploads/images/` et `data/uploads/videos/` et servis sous `/uploads/...`.
- Pour la vidéo de présentation, privilégiez un MP4 **vertical 9:16** (720 × 1280) avec le faststart ; pensez à mettre à jour l'image d'affiche après remplacement.

### Comptes en ligne de commande

```powershell
# Créer un nouvel administrateur
npm run create-admin -- contact@rhemagroup.cg "MotDePasseSolide2026!" "Nom Prénom" admin

# Réinitialiser le mot de passe d'un compte existant (même e-mail)
npm run create-admin -- admin@rhemagroup.cg "NouveauMotDePasse2026!"
```

Le script met à jour le compte s'il existe déjà (mot de passe, rôle, nom) et le réactive.

---

## 4. Variables d'environnement

Toutes sont facultatives ; les valeurs par défaut conviennent à un lancement local.

| Variable | Défaut | Description |
| --- | --- | --- |
| `PORT` | `4000` | Port d'écoute du serveur Node |
| `JWT_SECRET` | généré et enregistré dans `data/.jwt-secret` | Clé de signature des sessions (16 caractères minimum). À définir en production |
| `COOKIE_SECURE` | `false` | Mettre à `true` derrière HTTPS pour que le cookie de session ne circule que sur les connexions chiffrées |
| `DATA_DIR` | `./data` | Dossier des données (base SQLite, uploads, secret) |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | `admin@rhemagroup.cg` / `RhemaAdmin2026!` | Identifiants du compte administrateur créé au premier lancement |
| `SEED_EDITOR_EMAIL` / `SEED_EDITOR_PASSWORD` | `gestion@rhemagroup.cg` / `RhemaGestion2026!` | Identifiants du compte gestionnaire créé au premier lancement |

Les variables `SEED_*` ne s'appliquent que lors de la création initiale de la base (ou si aucun compte n'existe).

Sous PowerShell : `$env:PORT = "8080"; npm start` — ou créez un fichier `.env` (non lu automatiquement ; chargez-le avec votre gestionnaire de processus ou un outil comme `dotenv`).

---

## 5. Données, sauvegardes et sécurité

### Fichiers de données

| Chemin | Contenu |
| --- | --- |
| `data/rhema.db` (+ `-wal`, `-shm`) | Base SQLite : contenu du site, services, galerie, messages, utilisateurs |
| `data/uploads/` | Images et vidéos envoyées depuis l'espace de gestion |
| `data/.jwt-secret` | Clé secrète générée au premier lancement |

**Sauvegarde** : copiez le dossier `data/` en entier (base + uploads + secret), serveur arrêté de préférence. **Restauration** : replacez le dossier `data/` et redémarrez.

### Sécurité

- Mots de passe hachés avec **bcrypt** (jamais stockés ni renvoyés en clair).
- Session par **cookie `httpOnly`** signé (JWT, 7 jours), `sameSite=lax`, `secure` activable.
- Limitation des tentatives de connexion : 12 essais / 15 minutes / adresse IP.
- Limitation des envois de formulaire : 10 messages / 10 minutes / adresse IP.
- Formulaire protégé par un champ anti-robot invisible (honeypot).
- Téléversements filtrés par type MIME et taille.
- En-têtes de sécurité de base (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).
- Rôles vérifiés côté serveur (`requireAuth`, `requireAdmin`).

### Mise en production

1. Définir `NODE_ENV=production`, un `JWT_SECRET` long et aléatoire, `COOKIE_SECURE=true`.
2. Servir le site derrière un reverse proxy HTTPS (Nginx, Caddy, IIS ARR…) qui transmet `X-Forwarded-For` et exécute `npm start` (ou un gestionnaire de processus comme PM2 / NSSM / systemd).
3. Sauvegarder régulièrement `data/`.
4. Modifier les mots de passe initiaux et créer un compte par gestionnaire.

> **Site statique seul** : le dossier `dist/` peut être hébergé tel quel sur un hébergeur statique — le site public s'affiche avec le contenu par défaut — mais le **formulaire de contact** et **l'espace `/admin`** nécessitent le serveur Node (API).

---

## 6. Contenu et éléments sources

Le contenu rédactionnel provient du fascicule officiel (PDF de 22 pages) ; les photographies proviennent des visuels fournis (dossier WhatsApp et kakémonos de présentation), la vidéo de `DEMO.mp4`.

- **Photos** : 10 photos retouchées et déclinées en WebP (1600 px, 900 px, 480 px) dans `public/images/photos/`.
- **Logotype** : déclinaisons claire, blanche, foncée dans `public/images/brand/`, favicon et icône Apple.
- **Vidéo** : `public/videos/rhema-presentation.mp4` (720 × 1280, 9:16, 41 s, audio, environ 4 Mo, faststart) + image d'affiche.
- **Image de partage** : `public/images/og-image.jpg` (1200 × 630) pour les réseaux sociaux et WhatsApp.
- **Référencement** : titre, description, Open Graph, Twitter Card, données structurées `ProfessionalService` (JSON-LD), `robots.txt`, `site.webmanifest`.

Choix de prudence éditoriale :

- **Aucune information inventée** : pas d'e-mail, pas de réseaux sociaux (champs vides, modifiables dans l'admin), pas de prix, pas d'horaires, pas de témoignages fictifs.
- Seuls les numéros de téléphone du fascicule sont affichés (+242 06 644 03 67, +242 05 087 29 50, +33 6 85 18 95 72) ainsi que le WhatsApp Business (+242 06 644 03 67).
- Les visuels filigranés d'une banque d'images présents dans le PDF n'ont **pas** été repris.
- Le contenu par défaut est également stocké dans `shared/default-content.js` (utilisé pour l'initialisation de la base et comme secours d'affichage).

---

## 7. Structure du projet

```
rhema-site/
├── rhema-site.code-workspace  Fichier d'espace de travail à ouvrir dans VS Code
├── .vscode/                   Tâches (tasks.json), lancement F5 (launch.json), réglages
├── index.html                 Page HTML (métadonnées, JSON-LD, écran de chargement)
├── package.json               Scripts et dépendances
├── vite.config.js             Configuration Vite (proxy /api et /uploads en développement)
├── public/                    Fichiers statiques (images, vidéo, favicon, robots.txt…)
├── shared/
│   └── default-content.js     Contenu par défaut et constantes (icônes, accents)
├── server/
│   ├── index.js               API Express + service du site compilé
│   ├── db.js                  Base SQLite (node:sqlite), schéma, initialisation
│   ├── auth.js                Sessions JWT, cookies, rôles, limitations de débit
│   ├── upload.js              Téléversement des images et vidéos (multer)
│   └── create-admin.js        Création / mise à jour d'un compte en ligne de commande
├── src/
│   ├── main.jsx, App.jsx      Point d'entrée et routage (/admin vs site public)
│   ├── lib/                   Client API, helpers, icônes, hooks
│   ├── site/                  Composants du site public
│   ├── admin/                 Composants de l'espace de gestion
│   └── styles/                base.css, site.css, admin.css
├── data/                      Données locales (créées au démarrage, non versionnées)
└── dist/                      Site compilé (généré par npm run build)
```

---

## 8. API (pour information)

| Méthode | Adresse | Accès |
| --- | --- | --- |
| `GET` | `/api/health` | Public |
| `GET` | `/api/site` | Public (contenu publié) |
| `POST` | `/api/messages` | Public (formulaire de devis) |
| `POST` | `/api/auth/login` | Public |
| `POST` | `/api/auth/logout` | Session |
| `GET` | `/api/auth/me` | Session |
| `PUT` | `/api/auth/account` | Session (nom, mot de passe) |
| `GET` | `/api/admin/overview` | Session |
| `GET` | `/api/admin/content` | Session |
| `PUT` | `/api/admin/settings/:groupe` | Session |
| `GET`, `POST` | `/api/admin/services` | Session |
| `PUT`, `DELETE` | `/api/admin/services/:id` | Session |
| `POST` | `/api/admin/services/reorder` | Session |
| `GET`, `POST` | `/api/admin/gallery` | Session |
| `PUT`, `DELETE` | `/api/admin/gallery/:id` | Session |
| `POST` | `/api/admin/gallery/reorder` | Session |
| `GET` | `/api/admin/messages` | Session |
| `PATCH`, `DELETE` | `/api/admin/messages/:id` | Session |
| `POST` | `/api/admin/upload?type=image\|video` | Session |
| `GET`, `POST` | `/api/admin/users` | Administrateur |
| `PUT`, `DELETE` | `/api/admin/users/:id` | Administrateur |

---

## 9. Dépannage

- **Le port 4000 est déjà utilisé** : `$env:PORT = "4100"; npm start` (adaptez l'adresse dans le navigateur).
- **Mot de passe administrateur oublié** : `npm run create-admin -- admin@rhemagroup.cg "NouveauMotDePasse2026!"`.
- **Repartir de zéro** : arrêtez le serveur, supprimez `data/rhema.db*`, `data/.jwt-secret` et le contenu de `data/uploads/`, puis relancez `npm start` (le contenu par défaut et les comptes initiaux sont recréés).
- **Le site public s'affiche sans le contenu enregistré** : vérifiez que le serveur Node est bien démarré (le site bascule sur le contenu par défaut si l'API est injoignable).
- **Erreur `node:sqlite` au démarrage** : Node.js est trop ancien ; installez Node.js 22.5 ou plus récent.
