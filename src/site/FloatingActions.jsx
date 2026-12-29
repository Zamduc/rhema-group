import { ArrowUp } from 'lucide-react';
import { useSite } from './context.js';
import { waLink } from '../lib/helpers.js';
import { useScrolled } from '../lib/hooks.jsx';
import WhatsAppIcon from './WhatsAppIcon.jsx';

export default function FloatingActions() {
  const { settings } = useSite();
  const showTop = useScrolled(700);
  const wa = waLink(
    settings.contact.whatsapp,
    "Bonjour RHEMA GROUP', je souhaite des informations sur vos prestations."
  );

  return (
    <div className="floats">
      {showTop && (
        <button
          type="button"
          className="float-btn float-btn--top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Revenir en haut de la page"
          title="Haut de page"
        >
          <ArrowUp size={21} aria-hidden="true" />
        </button>
      )}
      <a
        href={wa}
        target="_blank"
        rel="noopener noreferrer"
        className="float-btn float-btn--wa"
        aria-label="Nous écrire sur WhatsApp"
        title="Écrire sur WhatsApp"
      >
        <WhatsAppIcon size={28} />
      </a>
    </div>
  );
}
