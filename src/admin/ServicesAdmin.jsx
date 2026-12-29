import { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Layers,
  Pencil,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { cx, pad2, safeUrl, thumb } from '../lib/helpers.js';
import { ACCENT_LABELS } from './constants.js';
import {
  AccentPicker,
  ChipsInput,
  ErrorState,
  Field,
  IconPicker,
  ImagePicker,
  Loading,
  Modal,
  Switch,
  useToast,
} from './ui.jsx';

const EMPTY = {
  number: 1,
  title: '',
  tagline: '',
  excerpt: '',
  description: '',
  bullets: [],
  note: '',
  image: '',
  icon: 'sparkles',
  accent: 'green',
  published: 1,
};

export default function ServicesAdmin({ onChanged }) {
  const toast = useToast();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | service
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [reordering, setReordering] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    api('/api/admin/services')
      .then((d) => setServices(d.services || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openNew = () => {
    const nextNumber = services.reduce((m, s) => Math.max(m, Number(s.number) || 0), 0) + 1;
    setForm({ ...EMPTY, number: nextNumber });
    setErrors({});
    setEditing('new');
  };

  const openEdit = (s) => {
    setForm({
      number: s.number,
      title: s.title || '',
      tagline: s.tagline || '',
      excerpt: s.excerpt || '',
      description: s.description || '',
      bullets: Array.isArray(s.bullets) ? s.bullets : [],
      note: s.note || '',
      image: s.image || '',
      icon: s.icon || 'sparkles',
      accent: s.accent || 'green',
      published: s.published ? 1 : 0,
    });
    setErrors({});
    setEditing(s);
  };

  const close = () => {
    if (saving) return;
    setEditing(null);
  };

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  const setInput = (key) => (e) => set(key)(e.target.value);

  const save = async (e) => {
    e?.preventDefault();
    if (saving) return;
    const errs = {};
    if (form.title.trim().length < 2) errs.title = 'Le titre est obligatoire (2 caractères minimum).';
    if (!form.image.trim()) errs.image = 'Ajoutez une image pour ce service.';
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast('Merci de corriger les champs signalés.', 'error');
      return;
    }
    setSaving(true);
    const payload = {
      ...form,
      number: Number(form.number) || 1,
      bullets: (form.bullets || []).map((b) => b.trim()).filter(Boolean),
      published: form.published ? 1 : 0,
    };
    try {
      if (editing === 'new') {
        const data = await api('/api/admin/services', { method: 'POST', body: payload });
        setServices((list) => [...list, data.service]);
        toast('Service créé et publié.');
      } else {
        const data = await api(`/api/admin/services/${editing.id}`, { method: 'PUT', body: payload });
        setServices((list) => list.map((s) => (s.id === editing.id ? data.service : s)));
        toast('Service mis à jour.');
      }
      onChanged?.();
      setEditing(null);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (s) => {
    const ok = window.confirm(
      `Supprimer définitivement le service « ${s.title} » ? Il disparaîtra du site public. Les éléments de la galerie ne sont pas concernés.`
    );
    if (!ok) return;
    try {
      await api(`/api/admin/services/${s.id}`, { method: 'DELETE' });
      setServices((list) => list.filter((x) => x.id !== s.id));
      onChanged?.();
      toast('Service supprimé.');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const togglePublished = async (s) => {
    try {
      const data = await api(`/api/admin/services/${s.id}`, {
        method: 'PUT',
        body: { ...s, published: s.published ? 0 : 1 },
      });
      setServices((list) => list.map((x) => (x.id === s.id ? data.service : x)));
      onChanged?.();
      toast(data.service.published ? `« ${s.title} » est de nouveau publié.` : `« ${s.title} » est masqué du site.`);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const move = async (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= services.length || reordering) return;
    const next = [...services];
    [next[index], next[target]] = [next[target], next[index]];
    setServices(next);
    setReordering(true);
    try {
      const data = await api('/api/admin/services/reorder', { method: 'POST', body: { ids: next.map((s) => s.id) } });
      setServices(data.services || next);
    } catch (err) {
      toast(err.message, 'error');
      load();
    } finally {
      setReordering(false);
    }
  };

  if (loading && !services.length) return <Loading label="Chargement des services…" />;
  if (error && !services.length) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="adm-listpage">
      <div className="adm-pagehead">
        <div>
          <h2>Vos prestations</h2>
          <p>
            {services.length} service{services.length > 1 ? 's' : ''} · {services.filter((s) => s.published).length} publié
            {services.filter((s) => s.published).length > 1 ? 's' : ''} sur le site. Réorganisez l’ordre d’affichage avec les flèches.
          </p>
        </div>
        <button type="button" className="adm-btn adm-btn--primary" onClick={openNew}>
          <Plus size={18} aria-hidden="true" /> Nouveau service
        </button>
      </div>

      {services.length === 0 ? (
        <div className="adm-card">
          <div className="adm-empty">
            <span className="adm-empty__icon">
              <Layers size={28} aria-hidden="true" />
            </span>
            <strong>Aucun service enregistré</strong>
            <p>Créez votre premier service pour l’afficher sur le site public.</p>
            <button type="button" className="adm-btn adm-btn--primary" onClick={openNew}>
              <Plus size={17} aria-hidden="true" /> Créer un service
            </button>
          </div>
        </div>
      ) : (
        <ul className="svc-list">
          {services.map((s, i) => (
            <li key={s.id} className={cx('adm-card svc-row', !s.published && 'is-hidden')}>
              <div className="svc-row__order">
                <button
                  type="button"
                  className="adm-icon-btn adm-icon-btn--sm"
                  onClick={() => move(i, -1)}
                  disabled={i === 0 || reordering}
                  aria-label={`Monter : ${s.title}`}
                  title="Monter"
                >
                  <ArrowUp size={16} aria-hidden="true" />
                </button>
                <span className="svc-row__pos">{pad2(i + 1)}</span>
                <button
                  type="button"
                  className="adm-icon-btn adm-icon-btn--sm"
                  onClick={() => move(i, 1)}
                  disabled={i === services.length - 1 || reordering}
                  aria-label={`Descendre : ${s.title}`}
                  title="Descendre"
                >
                  <ArrowDown size={16} aria-hidden="true" />
                </button>
              </div>

              <div className={cx('svc-row__thumb', `accent--${s.accent || 'green'}`)}>
                <img src={thumb(safeUrl(s.image, ''), '480')} alt="" loading="lazy" />
              </div>

              <div className="svc-row__main">
                <div className="svc-row__titleline">
                  <h3>{s.title}</h3>
                  {s.published ? (
                    <span className="adm-badge adm-badge--publie">Publié</span>
                  ) : (
                    <span className="adm-badge adm-badge--masque">Masqué</span>
                  )}
                  <span className={cx('adm-badge', `adm-badge--accent-${s.accent || 'green'}`)}>
                    {ACCENT_LABELS[s.accent] || s.accent}
                  </span>
                </div>
                <p className="svc-row__tagline">{s.tagline || '—'}</p>
                <p className="svc-row__excerpt">{s.excerpt}</p>
              </div>

              <div className="svc-row__actions">
                <button type="button" className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => togglePublished(s)}>
                  {s.published ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
                  {s.published ? 'Masquer' : 'Publier'}
                </button>
                <button type="button" className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => openEdit(s)}>
                  <Pencil size={15} aria-hidden="true" /> Modifier
                </button>
                <button type="button" className="adm-icon-btn adm-icon-btn--sm adm-icon-btn--danger" onClick={() => remove(s)} aria-label={`Supprimer : ${s.title}`} title="Supprimer">
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <Modal
          title={editing === 'new' ? 'Nouveau service' : 'Modifier le service'}
          subtitle={editing === 'new' ? 'Ajoutez une prestation à votre offre.' : `« ${editing.title} » — les modifications seront visibles immédiatement.`}
          onClose={close}
          size="lg"
          footer={
            <>
              <button type="button" className="adm-btn adm-btn--soft" onClick={close} disabled={saving}>
                Annuler
              </button>
              <button type="submit" form="service-form" className="adm-btn adm-btn--primary" disabled={saving}>
                <Save size={17} aria-hidden="true" /> {saving ? 'Enregistrement…' : editing === 'new' ? 'Créer le service' : 'Enregistrer les modifications'}
              </button>
            </>
          }
        >
          <form id="service-form" className="adm-form" onSubmit={save} noValidate>
            <div className="adm-form__grid adm-form__grid--2">
              <Field label="Titre du service" htmlFor="svc-title" required error={errors.title}>
                <input id="svc-title" type="text" value={form.title} onChange={setInput('title')} placeholder="Ex. Nettoyage professionnel" maxLength={120} autoFocus />
              </Field>
              <Field label="Numéro d’affichage" htmlFor="svc-number" hint="Utilisé pour la pastille numérotée (01, 02…).">
                <input id="svc-number" type="number" min="1" max="99" value={form.number} onChange={setInput('number')} />
              </Field>
            </div>

            <Field label="Accroche courte" htmlFor="svc-tagline" hint="Affichée en petites capitales au-dessus du titre (une courte phrase).">
              <input id="svc-tagline" type="text" value={form.tagline} onChange={setInput('tagline')} placeholder="Ex. Bureaux, immeubles, industrie & biomédical" maxLength={180} />
            </Field>

            <Field label="Résumé (carte du service)" htmlFor="svc-excerpt" hint="2 à 3 lignes affichées sur la carte dans la liste des services.">
              <textarea id="svc-excerpt" rows={3} value={form.excerpt} onChange={setInput('excerpt')} maxLength={400} />
            </Field>

            <Field label="Description complète" htmlFor="svc-desc" hint="Texte affiché dans la fiche détaillée du service.">
              <textarea id="svc-desc" rows={6} value={form.description} onChange={setInput('description')} maxLength={6000} />
            </Field>

            <Field label="Ce que comprend la prestation" hint="Ajoutez chaque point avec la touche Entrée. Ils s’affichent sous forme de liste à cocher.">
              <ChipsInput value={form.bullets} onChange={set('bullets')} placeholder="Ex. Nettoyage quotidien des bureaux…" />
            </Field>

            <Field label="Note complémentaire (facultative)" htmlFor="svc-note" hint="Encadré coloré en bas de la fiche service.">
              <textarea id="svc-note" rows={3} value={form.note} onChange={setInput('note')} maxLength={600} />
            </Field>

            <ImagePicker
              value={form.image}
              onChange={set('image')}
              label="Image de la prestation *"
              recommended="Format paysage conseillé (1600 × 1000 px minimum)."
            />
            {errors.image && <small className="adm-field__error adm-field__error--standalone">{errors.image}</small>}

            <div className="adm-form__grid adm-form__grid--2">
              <div className="adm-field">
                <label htmlFor="svc-icon">Icône</label>
                <IconPicker id="svc-icon" value={form.icon} onChange={set('icon')} />
              </div>
              <div className="adm-field">
                <label>Couleur d’accent</label>
                <AccentPicker value={form.accent} onChange={set('accent')} />
              </div>
            </div>

            <div className="adm-form__switchrow">
              <Switch
                id="svc-published"
                checked={Boolean(form.published)}
                onChange={(v) => set('published')(v ? 1 : 0)}
                label="Publier ce service sur le site public"
              />
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
