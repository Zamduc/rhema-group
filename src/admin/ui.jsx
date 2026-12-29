import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ImagePlus,
  Info,
  LoaderCircle,
  Trash2,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { cx, safeUrl } from '../lib/helpers.js';
import { useDialog } from '../lib/hooks.jsx';
import { ICON_OPTIONS, ContentIcon } from '../lib/icons.jsx';
import { SERVICE_ACCENTS } from '../../shared/default-content.js';

/* ------------------------------ Notifications ------------------------------ */

const ToastCtx = createContext(() => {});

export function useToast() {
  return useContext(ToastCtx);
}

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const counter = useRef(0);

  const remove = useCallback((id) => {
    setItems((list) => list.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (message, type = 'success') => {
      counter.current += 1;
      const id = counter.current;
      setItems((list) => [...list.slice(-3), { id, message, type }]);
      window.setTimeout(() => remove(id), type === 'error' ? 6000 : 3800);
    },
    [remove]
  );

  const value = useMemo(() => toast, [toast]);

  return (
    <ToastCtx.Provider value={value}>
      {children}
      <div className="toasts" role="region" aria-live="polite" aria-label="Notifications">
        {items.map((t) => {
          const Icon = t.type === 'error' ? XCircle : t.type === 'info' ? Info : CheckCircle2;
          return (
            <div key={t.id} className={cx('toast', `toast--${t.type}`)} role="status">
              <Icon size={19} aria-hidden="true" />
              <span>{t.message}</span>
              <button type="button" onClick={() => remove(t.id)} aria-label="Fermer la notification">
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastCtx.Provider>
  );
}

/* ------------------------------ Fenêtre modale ------------------------------ */

export function Modal({ title, subtitle, onClose, children, footer, size = 'md', labelledBy = 'adm-modal-title' }) {
  const ref = useRef(null);
  useDialog(ref, true, onClose);
  return createPortal(
    <div className="adm-modal" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={cx('adm-modal__panel', `adm-modal__panel--${size}`)} role="dialog" aria-modal="true" aria-labelledby={labelledBy} ref={ref} tabIndex={-1}>
        <header className="adm-modal__head">
          <div>
            <h2 id={labelledBy}>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button type="button" className="adm-icon-btn" onClick={onClose} aria-label="Fermer la fenêtre">
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        <div className="adm-modal__body">{children}</div>
        {footer && <footer className="adm-modal__foot">{footer}</footer>}
      </div>
    </div>,
    document.body
  );
}

/* ------------------------------ Champs ------------------------------ */

export function Field({ label, hint, error, required, children, htmlFor, className = '' }) {
  return (
    <div className={cx('adm-field', error && 'has-error', className)}>
      {label && (
        <label htmlFor={htmlFor}>
          {label}
          {required && <span aria-hidden="true"> *</span>}
        </label>
      )}
      {children}
      {hint && !error && <small className="adm-field__hint">{hint}</small>}
      {error && <small className="adm-field__error">{error}</small>}
    </div>
  );
}

export function Switch({ checked, onChange, label, id }) {
  return (
    <label className="adm-switch" htmlFor={id}>
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="adm-switch__track" aria-hidden="true">
        <span className="adm-switch__thumb" />
      </span>
      <span className="adm-switch__label">{label}</span>
    </label>
  );
}

export function IconPicker({ value, onChange, id }) {
  return (
    <div className="adm-icon-picker">
      <span className="adm-icon-picker__preview" aria-hidden="true">
        <ContentIcon name={value} size={20} />
      </span>
      <select id={id} value={value || 'sparkles'} onChange={(e) => onChange(e.target.value)}>
        {ICON_OPTIONS.map((opt) => (
          <option key={opt.key} value={opt.key}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function AccentPicker({ value, onChange }) {
  const labels = { green: 'Vert', sky: 'Bleu ciel', lime: 'Citron vert', amber: 'Ambre' };
  return (
    <div className="adm-accents" role="radiogroup" aria-label="Couleur d’accent">
      {SERVICE_ACCENTS.map((a) => (
        <button
          key={a}
          type="button"
          role="radio"
          aria-checked={value === a}
          className={cx('adm-accent', `accent--${a}`, value === a && 'is-active')}
          onClick={() => onChange(a)}
        >
          <span className="adm-accent__dot" aria-hidden="true" />
          {labels[a]}
        </button>
      ))}
    </div>
  );
}

/** Liste de libellés éditables sous forme d'étiquettes (outils, engagements, etc.). */
export function ChipsInput({ value = [], onChange, placeholder = 'Ajouter un élément puis Entrée', id }) {
  const [draft, setDraft] = useState('');
  const list = Array.isArray(value) ? value : [];

  const add = () => {
    const v = draft.trim();
    if (!v) return;
    onChange([...list, v]);
    setDraft('');
  };

  return (
    <div className="adm-chips-input">
      {list.length > 0 && (
        <ul className="adm-chips">
          {list.map((item, i) => (
            <li key={`${i}-${item}`}>
              <span>{item}</span>
              <button type="button" onClick={() => onChange(list.filter((_, j) => j !== i))} aria-label={`Retirer : ${item}`}>
                <X size={13} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="adm-chips-input__row">
        <input
          id={id}
          type="text"
          value={draft}
          placeholder={placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              add();
            }
          }}
        />
        <button type="button" className="adm-btn adm-btn--soft adm-btn--sm" onClick={add} disabled={!draft.trim()}>
          Ajouter
        </button>
      </div>
    </div>
  );
}

/* ------------------------------ Téléversement ------------------------------ */

export async function uploadMedia(file, kind) {
  const fd = new FormData();
  fd.append('file', file);
  return api(`/api/admin/upload?type=${kind}`, { method: 'POST', body: fd });
}

export function ImagePicker({
  value,
  onChange,
  label = 'Image',
  hint = 'JPG, PNG, WebP, GIF ou AVIF — 12 Mo maximum.',
  recommended = '',
  allowText = true,
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);
  const toast = useToast();

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const info = await uploadMedia(file, 'image');
      onChange(info.url);
      toast('Image téléversée.');
    } catch (err) {
      setError(err.message);
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="adm-field adm-media-field">
      <label>{label}</label>
      <div className="adm-media-picker">
        <div className="adm-media-picker__preview">
          {value ? <img src={safeUrl(value, '')} alt="" /> : <ImagePlus size={26} aria-hidden="true" />}
        </div>
        <div className="adm-media-picker__side">
          <div className="adm-media-picker__actions">
            <button type="button" className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => inputRef.current?.click()} disabled={busy}>
              {busy ? <LoaderCircle size={16} className="spin" aria-hidden="true" /> : <Upload size={16} aria-hidden="true" />}
              {busy ? 'Téléversement…' : 'Téléverser une image'}
            </button>
            {value && (
              <button type="button" className="adm-btn adm-btn--ghost-danger adm-btn--sm" onClick={() => onChange('')}>
                <Trash2 size={15} aria-hidden="true" /> Retirer
              </button>
            )}
          </div>
          {allowText && (
            <input
              type="text"
              className="adm-input adm-input--mono"
              value={value || ''}
              onChange={(e) => onChange(e.target.value)}
              placeholder="/images/photos/… ou /uploads/images/…"
              aria-label="Adresse de l’image"
            />
          )}
          <small className="adm-field__hint">
            {hint}
            {recommended ? ` ${recommended}` : ''}
          </small>
          {error && <small className="adm-field__error">{error}</small>}
        </div>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" hidden onChange={onFile} />
      </div>
    </div>
  );
}

export function VideoPicker({ value, onChange, label = 'Vidéo (MP4, WebM ou MOV)', hint = '200 Mo maximum. Format vertical 9:16 conseillé (ex. 1080 × 1920).' }) {
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const inputRef = useRef(null);
  const toast = useToast();

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    setProgress('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      // Suivi de progression via XMLHttpRequest (fetch n'expose pas la progression d'envoi).
      const info = await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/admin/upload?type=video');
        xhr.withCredentials = true;
        xhr.responseType = 'json';
        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable) setProgress(`${Math.round((ev.loaded / ev.total) * 100)} %`);
        };
        xhr.onload = () => {
          const data = xhr.response || {};
          if (xhr.status >= 200 && xhr.status < 300) resolve(data);
          else reject(new Error(data.error || `Une erreur est survenue (${xhr.status}).`));
        };
        xhr.onerror = () => reject(new Error('Le téléversement a échoué. Vérifiez votre connexion.'));
        xhr.send(fd);
      });
      onChange(info.url);
      toast('Vidéo téléversée.');
    } catch (err) {
      toast(err.message || 'Échec du téléversement de la vidéo.', 'error');
    } finally {
      setBusy(false);
      setProgress('');
    }
  };

  return (
    <div className="adm-field adm-media-field">
      <label>{label}</label>
      <div className="adm-media-picker">
        <div className="adm-media-picker__preview adm-media-picker__preview--video">
          {value && /\.(mp4|webm|mov)(\?.*)?$/i.test(value) ? <video src={safeUrl(value, '')} muted playsInline preload="metadata" /> : <Upload size={26} aria-hidden="true" />}
        </div>
        <div className="adm-media-picker__side">
          <div className="adm-media-picker__actions">
            <button type="button" className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => inputRef.current?.click()} disabled={busy}>
              {busy ? <LoaderCircle size={16} className="spin" aria-hidden="true" /> : <Upload size={16} aria-hidden="true" />}
              {busy ? `Téléversement… ${progress}` : 'Remplacer la vidéo'}
            </button>
          </div>
          <input
            type="text"
            className="adm-input adm-input--mono"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/videos/… ou /uploads/videos/…"
            aria-label="Adresse de la vidéo"
          />
          <small className="adm-field__hint">{hint}</small>
        </div>
        <input ref={inputRef} type="file" accept="video/mp4,video/webm,video/quicktime" hidden onChange={onFile} />
      </div>
    </div>
  );
}

/* ------------------------------ Divers ------------------------------ */

export function Loading({ label = 'Chargement…' }) {
  return (
    <div className="adm-loading" role="status">
      <LoaderCircle size={26} className="spin" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="adm-errorstate" role="alert">
      <AlertTriangle size={26} aria-hidden="true" />
      <div>
        <strong>Impossible de charger les données</strong>
        <p>{message}</p>
      </div>
      {onRetry && (
        <button type="button" className="adm-btn adm-btn--soft adm-btn--sm" onClick={onRetry}>
          Réessayer
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon, title, text, action }) {
  return (
    <div className="adm-empty">
      <span className="adm-empty__icon">{icon}</span>
      <strong>{title}</strong>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}

export function StatusBadge({ status }) {
  const labels = { nouveau: 'Nouveau', lu: 'Lu', traite: 'Traité' };
  return <span className={`adm-badge adm-badge--${status}`}>{labels[status] || status}</span>;
}
