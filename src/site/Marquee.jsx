import { Sparkles } from 'lucide-react';
import { useSite } from './context.js';

export default function Marquee() {
  const { services } = useSite();
  const items = services.length
    ? services.map((s) => s.title)
    : ['Nettoyage professionnel', 'Vitrerie & façades', 'Espaces verts', 'Travaux spéciaux', 'Gestion des déchets', 'Mise à disposition de personnel'];
  const row = [...items, 'Devis personnalisé', ...items, 'Partout au Congo'];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {[0, 1].map((copy) => (
          <div className="marquee__group" key={copy}>
            {row.map((label, i) => (
              <span className="marquee__item" key={`${copy}-${i}`}>
                <Sparkles size={16} />
                {label}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
