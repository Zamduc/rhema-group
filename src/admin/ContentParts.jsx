import { Plus, Trash2 } from 'lucide-react';

/** Liste d'éléments répétables (statistiques, raisons, étapes, questions…). */
export function Repeatable({ items, onChange, blank, addLabel, itemTitle, children, max = 40, min = 0, hint }) {
  const list = Array.isArray(items) ? items : [];
  const update = (index, patch) => onChange(list.map((it, i) => (i === index ? { ...it, ...patch } : it)));
  const remove = (index) => onChange(list.filter((_, i) => i !== index));
  const add = () => onChange([...list, typeof blank === 'function' ? blank() : { ...blank }]);

  return (
    <div className="adm-repeat">
      {hint && <p className="adm-repeat__hint">{hint}</p>}
      {list.length === 0 && <p className="adm-repeat__empty">Aucun élément pour le moment.</p>}
      {list.map((item, i) => (
        <div className="adm-repeat__item" key={i}>
          <div className="adm-repeat__head">
            <span className="adm-repeat__num">{String(i + 1).padStart(2, '0')}</span>
            <strong>{itemTitle}</strong>
            <button
              type="button"
              className="adm-icon-btn adm-icon-btn--sm adm-icon-btn--danger"
              onClick={() => remove(i)}
              disabled={list.length <= min}
              aria-label={`Supprimer ${itemTitle} ${i + 1}`}
              title="Supprimer"
            >
              <Trash2 size={15} aria-hidden="true" />
            </button>
          </div>
          <div className="adm-repeat__content">{children(item, (patch) => update(i, patch), i)}</div>
        </div>
      ))}
      {list.length < max && (
        <button type="button" className="adm-btn adm-btn--soft adm-btn--sm adm-repeat__add" onClick={add}>
          <Plus size={16} aria-hidden="true" /> {addLabel}
        </button>
      )}
    </div>
  );
}

/** Édition de plusieurs paragraphes (un champ par paragraphe). */
export function ParagraphsField({ label, value, onChange, hint }) {
  const list = Array.isArray(value) ? value : [];
  const update = (index, text) => onChange(list.map((p, i) => (i === index ? text : p)));
  return (
    <div className="adm-field">
      <label>{label}</label>
      {hint && <small className="adm-field__hint adm-field__hint--above">{hint}</small>}
      <div className="adm-repeat">
        {list.map((p, i) => (
          <div className="adm-repeat__item" key={i}>
            <div className="adm-repeat__head">
              <span className="adm-repeat__num">{String(i + 1).padStart(2, '0')}</span>
              <strong>Paragraphe {i + 1}</strong>
              <button
                type="button"
                className="adm-icon-btn adm-icon-btn--sm adm-icon-btn--danger"
                onClick={() => onChange(list.filter((_, j) => j !== i))}
                disabled={list.length <= 1}
                aria-label={`Supprimer le paragraphe ${i + 1}`}
                title="Supprimer"
              >
                <Trash2 size={15} aria-hidden="true" />
              </button>
            </div>
            <textarea rows={4} value={p} onChange={(e) => update(i, e.target.value)} maxLength={1200} />
          </div>
        ))}
      </div>
      {list.length < 8 && (
        <button type="button" className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => onChange([...list, ''])}>
          <Plus size={16} aria-hidden="true" /> Ajouter un paragraphe
        </button>
      )}
    </div>
  );
}
