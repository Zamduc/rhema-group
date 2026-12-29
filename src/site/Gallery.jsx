import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { useSite } from './context.js';
import { Reveal, useDialog } from '../lib/hooks.jsx';
import { cx, safeUrl, thumb } from '../lib/helpers.js';
import { SectionHead } from './Brand.jsx';

function Lightbox({ items, index, onClose, onIndex }) {
  const ref = useRef(null);
  useDialog(ref, true, onClose);
  const item = items[index];
  const total = items.length;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') onIndex((index + 1) % total);
      if (e.key === 'ArrowLeft') onIndex((index - 1 + total) % total);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, total, onIndex]);

  if (!item) return null;

  return createPortal(
    <div
      className="lightbox"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="lightbox__panel" ref={ref} role="dialog" aria-modal="true" aria-label={`Photo : ${item.title}`} tabIndex={-1}>
        <button type="button" className="lightbox__close" onClick={onClose} aria-label="Fermer la visionneuse" data-autofocus>
          <X size={24} aria-hidden="true" />
        </button>

        <div className="lightbox__stage">
          {total > 1 && (
            <button
              type="button"
              className="lightbox__nav lightbox__nav--prev"
              onClick={() => onIndex((index - 1 + total) % total)}
              aria-label="Photo précédente"
            >
              <ChevronLeft size={28} aria-hidden="true" />
            </button>
          )}
          <img key={item.id || item.image} src={safeUrl(item.image)} alt={item.title} className="lightbox__img" />
          {total > 1 && (
            <button
              type="button"
              className="lightbox__nav lightbox__nav--next"
              onClick={() => onIndex((index + 1) % total)}
              aria-label="Photo suivante"
            >
              <ChevronRight size={28} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="lightbox__caption">
          <div>
            <span className="lightbox__cat">{item.category}</span>
            <h3>{item.title}</h3>
            {item.description && <p>{item.description}</p>}
          </div>
          <span className="lightbox__count">
            {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default function Gallery() {
  const { settings, gallery } = useSite();
  const { titles } = settings;
  const [filter, setFilter] = useState('Tout');
  const [lightbox, setLightbox] = useState(null);

  const categories = useMemo(() => {
    const seen = [];
    gallery.forEach((g) => {
      if (g.category && !seen.includes(g.category)) seen.push(g.category);
    });
    return seen;
  }, [gallery]);

  const filtered = useMemo(() => {
    const items = filter === 'Tout' ? gallery : gallery.filter((g) => g.category === filter);
    return items.map((item, i) => ({ ...item, _idx: i }));
  }, [gallery, filter]);

  if (!gallery?.length) return null;

  return (
    <section id="realisations" className="section gallery">
      <div className="container">
        <SectionHead center eyebrow={titles.galleryEyebrow} title={titles.galleryTitle} intro={titles.galleryIntro} />

        {categories.length > 1 && (
          <Reveal className="gallery__filters" delay={80}>
            {['Tout', ...categories].map((cat) => (
              <button
                key={cat}
                type="button"
                className={cx('filter-chip', filter === cat && 'is-active')}
                onClick={() => setFilter(cat)}
                aria-pressed={filter === cat}
              >
                {cat}
                <span>
                  {cat === 'Tout' ? gallery.length : gallery.filter((g) => g.category === cat).length}
                </span>
              </button>
            ))}
          </Reveal>
        )}

        <div className={cx('gallery__grid', filtered.length < 4 && 'gallery__grid--few')} key={filter}>
          {filtered.map((item, i) => (
            <Reveal
              key={item.id || item.image}
              delay={(i % 4) * 60}
              className={cx(
                'g-item',
                i % 7 === 0 && 'g-item--big',
                i % 7 === 3 && 'g-item--wide'
              )}
            >
              <button type="button" className="g-item__btn" onClick={() => setLightbox(i)} aria-label={`Agrandir la photo : ${item.title}`}>
                <img
                  src={thumb(safeUrl(item.image), '480')}
                  alt={item.title}
                  loading="lazy"
                  width="480"
                  height="360"
                />
                <span className="g-item__shade" aria-hidden="true" />
                <span className="g-item__cat">{item.category}</span>
                <span className="g-item__zoom" aria-hidden="true">
                  <Expand size={18} />
                </span>
                <span className="g-item__caption">
                  <strong>{item.title}</strong>
                  {item.description && <em>{item.description}</em>}
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      {lightbox !== null && filtered[lightbox] && (
        <Lightbox
          items={filtered}
          index={lightbox}
          onClose={() => setLightbox(null)}
          onIndex={(i) => setLightbox(i)}
        />
      )}
    </section>
  );
}
