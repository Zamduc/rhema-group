import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { DATA_DIR, UPLOADS_DIR } from './db.js';

const TMP_DIR = path.join(DATA_DIR, 'tmp');
fs.mkdirSync(TMP_DIR, { recursive: true });

const IMAGE_MIMES = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
};
const VIDEO_MIMES = {
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/quicktime': '.mov',
};

export const MAX_IMAGE_SIZE = 12 * 1024 * 1024; // 12 Mo
export const MAX_VIDEO_SIZE = 200 * 1024 * 1024; // 200 Mo

export const upload = multer({
  storage: multer.diskStorage({
    destination(req, file, cb) {
      cb(null, TMP_DIR);
    },
    filename(req, file, cb) {
      cb(null, `${Date.now()}-${crypto.randomBytes(12).toString('hex')}`);
    },
  }),
  limits: { fileSize: MAX_VIDEO_SIZE, files: 1 },
  fileFilter(req, file, cb) {
    const ok = Boolean(IMAGE_MIMES[file.mimetype] || VIDEO_MIMES[file.mimetype]);
    if (!ok) {
      const err = new Error('Format de fichier non autorisé. Images : JPG, PNG, WEBP, GIF, AVIF. Vidéos : MP4, WEBM, MOV.');
      err.status = 400;
      return cb(err);
    }
    cb(null, true);
  },
});

/**
 * Déplace le fichier temporaire vers son dossier définitif et renvoie son URL publique.
 * @param {Express.Multer.File} file
 * @param {'image'|'video'|'auto'} requestedKind
 */
export function finalizeUpload(file, requestedKind = 'auto') {
  const isImage = Boolean(IMAGE_MIMES[file.mimetype]);
  const isVideo = Boolean(VIDEO_MIMES[file.mimetype]);
  const kind = requestedKind === 'auto' ? (isImage ? 'image' : 'video') : requestedKind;
  if (kind === 'image' && !isImage) {
    safeUnlink(file.path);
    const err = new Error('Ce fichier n’est pas une image autorisée.');
    err.status = 400;
    throw err;
  }
  if (kind === 'video' && !isVideo) {
    safeUnlink(file.path);
    const err = new Error('Ce fichier n’est pas une vidéo autorisée.');
    err.status = 400;
    throw err;
  }
  if (kind === 'image' && file.size > MAX_IMAGE_SIZE) {
    safeUnlink(file.path);
    const err = new Error('Image trop volumineuse (12 Mo maximum).');
    err.status = 400;
    throw err;
  }
  const ext = IMAGE_MIMES[file.mimetype] || VIDEO_MIMES[file.mimetype];
  const dir = kind === 'image' ? 'images' : 'videos';
  const finalDir = path.join(UPLOADS_DIR, dir);
  fs.mkdirSync(finalDir, { recursive: true });
  const name = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`;
  fs.renameSync(file.path, path.join(finalDir, name));
  return { url: `/uploads/${dir}/${name}`, kind, size: file.size, name };
}

export function safeUnlink(p) {
  try {
    if (p && fs.existsSync(p)) fs.unlinkSync(p);
  } catch {
    /* ignore */
  }
}
