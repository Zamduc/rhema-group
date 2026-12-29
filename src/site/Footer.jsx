import { ArrowUpRight, Lock, MapPin, Phone } from 'lucide-react';
import { useSite } from './context.js';
import { isExternal, safeUrl, telHref, waLink } from '../lib/helpers.js';
import Logo from './Brand.jsx';
import WhatsAppIcon from './WhatsAppIcon.jsx';

const QUICK_LINKS = [
  { id: 'accueil', label: 'Accueil' },
  { id: 'apropos', label: 'À propos' },
  { id: 'services', label: 'Nos services' },
  { id: 'pourquoi', label: 'Pourquoi nous choisir' },
  { id: 'realisations', label: 'Réalisations' },
  { id: 'equipements', label: 'Équipements' },
  { id: 'video', label: 'Film de présentation' },
  { id: 'faq', label: 'Questions fréquentes' },
  { id: 'contact', label: 'Contact & devis' },
];

export default function Footer() {
  const { settings, services } = useSite();
  const { general, contact, legal, social } = settings;
  const year = new Date().getFullYear();
  const legalLine = [
    legal.forme,
    legal.capital ? `Capital ${legal.capital}` : '',
    legal.rccm ? `RCCM ${legal.rccm}` : '',
    legal.niu ? `NIU ${legal.niu}` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <footer className="footer">
      <div className="footer__decor" aria-hidden="true" />
      <div className="container footer__grid">
        <div className="footer__brand">
          <Logo variant="white" />
          <p className="footer__baseline">{general.baseline}.</p>
          <p className="footer__tag">{general.tagline}</p>
          {social?.length > 0 && (
            <div className="footer__social">
              {social.map((s, i) => (
                <a key={i} href={safeUrl(s.url, '#')} target="_blank" rel="noopener noreferrer">
                  {s.label}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="footer__col">
          <h3>Nos services</h3>
          <ul>
            {services.map((s) => (
              <li key={s.id}>
                <a href="#services">
                  <span className="footer__bullet" aria-hidden="true" />
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer__col">
          <h3>Navigation</h3>
          <ul>
            {QUICK_LINKS.map((l) => (
              <li key={l.id}>
                <a href={`#${l.id}`}>
                  <span className="footer__bullet" aria-hidden="true" />
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer__col footer__col--contact">
          <h3>Contact</h3>
          <p className="footer__addr">
            <MapPin size={17} aria-hidden="true" />
            <span>{contact.address}</span>
          </p>
          <ul className="footer__phones">
            {(contact.phones || []).map((p) => (
              <li key={p.raw}>
                <a href={telHref(p.raw)}>
                  <Phone size={15} aria-hidden="true" />
                  {p.display}
                </a>
              </li>
            ))}
          </ul>
          {contact.email && (
            <p className="footer__addr">
              <span>{contact.email}</span>
            </p>
          )}
          <a
            href={waLink(contact.whatsapp, "Bonjour RHEMA GROUP', je souhaite des informations.")}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--whatsapp btn--sm footer__wa"
          >
            <WhatsAppIcon size={17} /> WhatsApp
          </a>
          <a href="#contact" className="footer__quote-link">
            Demander un devis
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="container footer__bottom">
        <p>
          © {year} {general.siteName} — Tous droits réservés.
        </p>
        {legalLine && <p className="footer__legal">{legalLine}</p>}
        <a href="/admin" className="footer__admin" rel="nofollow">
          <Lock size={13} aria-hidden="true" /> Espace gestion
        </a>
      </div>
    </footer>
  );
}
