import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Images, Pencil, Plus, Save, Trash2 } from 'lucide-react';
import { api } from '../lib/api.js';
import { cx, safeUrl, thumb } from '../lib/helpers.js';
import { CATEGORY_SUGGESTIONS } from './constants.js';
import {
  ErrorState,
  Field,
  ImagePicker,
  Loading,
  Modal,
  useToast,
} from './ui.jsx';

const EMPTY = { title: '', category: 'Équipes', description: '', image: '' };

export default function GalleryAdmin({ onChanged }) {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [reordering, setReordering] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    api('/api/admin/gallery')
      .then((d) => setItems(d.gallery || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openNew = () => {
    setForm(EMPTY);
    setErrors({});
    setEditing('new');
  };

  const openEdit = (item) => {
    setForm({
      title: item.title || '',
      category: item.category || 'Équipes',
      description: item.description || '',
      image: item.image || '',
    });
    setErrors({});
    setEditing(item);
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
    if (!form.image.trim()) errs.image = 'Ajoutez une photo pour la galerie.';
    if (!form.title.trim()) errs.title = 'Donnez un titre à cette réalisation.';
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast('Merci de corriger les champs signalés.', 'error');
      return;
    }
    setSaving(true);
    const payload = {
      ...form,
      category: form.category.trim() || 'Équipes',
    };
    try {
      if (editing === 'new') {
        const data = await api('/api/admin/gallery', { method: 'POST', body: payload });
        setItems((list) => [...list, data.item]);
        toast('Photo ajoutée à la galerie.');
      } else {
        const data = await api(`/api/admin/gallery/${editing.id}`, { method: 'PUT', body: payload });
        setItems((list) => list.map((it) => (it.id === editing.id ? data.item : it)));
        toast('Photo mise à jour.');
      }
      onChanged?.();
      setEditing(null);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item) => {
    const ok = window.confirm(`Retirer « ${item.title} » de la galerie ? La photo ne sera plus visible sur le site.`);
    if (!ok) return;
    try {
      await api(`/api/admin/gallery/${item.id}`, { method: 'DELETE' });
      setItems((list) => list.filter((it) => it.id !== item.id));
      onChanged?.();
      toast('Photo retirée de la galerie.');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const move = async (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= items.length || reordering) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next);
    setReordering(true);
    try {
      const data = await api('/api/admin/gallery/reorder', { method: 'POST', body: { ids: next.map((it) => it.id) } });
      setItems(data.gallery || next);
    } catch (err) {
      toast(err.message, 'error');
      load();
    } finally {
      setReordering(false);
    }
  };

  if (loading && !items.length) return <Loading label="Chargement de la galerie…" />;
  if (error && !items.length) return <ErrorState message={error} onRetry={load} />;

  const categories = [...new Set(items.map((i) => i.category).filter(Boolean))];

  return (
    <div className="adm-listpage">
      <div className="adm-pagehead">
        <div>
          <h2>Galerie « Réalisations »</h2>
          <p>
            {items.length} photo{items.length > 1 ? 's' : ''} · {categories.length} catégorie{categories.length > 1 ? 's' : ''}. Les
            visiteurs peuvent filtrer par catégorie et agrandir chaque photo.
          </p>
        </div>
        <button type="button" className="adm-btn adm-btn--primary" onClick={openNew}>
          <Plus size={18} aria-hidden="true" /> Ajouter une photo
        </button>
      </div>

      {items.length === 0 ? (
        <div className="adm-card">
          <div className="adm-empty">
            <span className="adm-empty__icon">
              <Images size={28} aria-hidden="true" />
            </span>
            <strong>Aucune photo dans la galerie</strong>
            <p>Ajoutez vos plus belles réalisations pour les montrer sur le site.</p>
            <button type="button" className="adm-btn adm-btn--primary" onClick={openNew}>
              <Plus size={17} aria-hidden="true" /> Ajouter une photo
            </button>
          </div>
        </div>
      ) : (
        <ul className="gal-grid">
          {items.map((item, i) => (
            <li key={item.id} className="adm-card gal-card">
              <div className="gal-card__media">
                <img src={thumb(safeUrl(item.image, ''), '480')} alt={item.title} loading="lazy" />
                <span className="gal-card__cat">{item.category}</span>
                <span className="gal-card__pos">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <div className="gal-card__body">
                <h3>{item.title}</h3>
                <p>{item.description || 'Sans description'}</p>
              </div>
              <div className="gal-card__foot">
                <div className="gal-card__move">
                  <button
                    type="button"
                    className="adm-icon-btn adm-icon-btn--sm"
                    onClick={() => move(i, -1)}
                    disabled={i === 0 || reordering}
                    aria-label={`Déplacer vers la gauche : ${item.title}`}
                    title="Vers la gauche"
                  >
                    <ArrowUp size={15} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="adm-icon-btn adm-icon-btn--sm"
                    onClick={() => move(i, 1)}
                    disabled={i === items.length - 1 || reordering}
                    aria-label={`Déplacer vers la droite : ${item.title}`}
                    title="Vers la droite"
                  >
                    <ArrowDown size={15} aria-hidden="true" />
                  </button>
                </div>
                <button type="button" className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => openEdit(item)}>
                  <Pencil size={14} aria-hidden="true" /> Modifier
                </button>
                <button
                  type="button"
                  className="adm-icon-btn adm-icon-btn--sm adm-icon-btn--danger"
                  onClick={() => remove(item)}
                  aria-label={`Supprimer : ${item.title}`}
                  title="Supprimer"
                >
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <Modal
          title={editing === 'new' ? 'Ajouter une photo' : 'Modifier la photo'}
          subtitle={editing === 'new' ? 'La photo apparaîtra dans la section « Réalisations » du site.' : `« ${editing.title} »`}
          onClose={close}
          size="md"
          footer={
            <>
              <button type="button" className="adm-btn adm-btn--soft" onClick={close} disabled={saving}>
                Annuler
              </button>
              <button type="submit" form="gallery-form" className="adm-btn adm-btn--primary" disabled={saving}>
                <Save size={17} aria-hidden="true" /> {saving ? 'Enregistrement…' : editing === 'new' ? 'Ajouter la photo' : 'Enregistrer'}
              </button>
            </>
          }
        >
          <form id="gallery-form" className="adm-form" onSubmit={save} noValidate>
            <ImagePicker
              value={form.image}
              onChange={set('image')}
              label="Photo *"
              recommended="Format paysage conseillé (au moins 1200 px de large)."
            />
            {errors.image && <small className="adm-field__error adm-field__error--standalone">{errors.image}</small>}

            <div className="adm-form__grid adm-form__grid--2">
              <Field label="Titre" htmlFor="gal-title" required error={errors.title}>
                <input id="gal-title" type="text" value={form.title} onChange={setInput('title')} placeholder="Ex. Nettoyage des façades vitrées" maxLength={140} />
              </Field>
              <Field label="Catégorie" htmlFor="gal-category" hint="Les photos sont regroupées par catégorie dans les filtres.">
                <input id="gal-category" type="text" list="gal-categories" value={form.category} onChange={setInput('category')} placeholder="Ex. Équipes" maxLength={60} />
                <datalist id="gal-categories">
                  {[...new Set([...CATEGORY_SUGGESTIONS, ...categories])].map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </Field>
            </div>

            <Field label="Description (facultative)" htmlFor="gal-desc" hint="Courte phrase affichée sous le titre dans la visionneuse.">
              <textarea id="gal-desc" rows={3} value={form.description} onChange={setInput('description')} maxLength={400} />
            </Field>
          </form>
        </Modal>
      )}
    </div>
  );
}
