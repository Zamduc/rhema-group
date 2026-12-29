import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { MapPin, Phone, Menu, X, ArrowUpRight } from 'lucide-react';
import { useSite } from './context.js';
import { cx, telHref, waLink } from '../lib/helpers.js';
import { useActiveSection, useDialog, useScrolled } from '../lib/hooks.jsx';
import Logo from './Brand.jsx';
import WhatsAppIcon from './WhatsAppIcon.jsx';

const NAV = [
  { id: 'accueil', label: 'Accueil' },
  { id: 'apropos', label: 'À propos' },
  { id: 'services', label: 'Services' },
  { id: 'realisations', label: 'Réalisations' },
  { id: 'equipements', label: 'Équipements' },
  { id: 'video', label: 'Vidéo' },
  { id: 'contact', label: 'Contact' },
];

const MOBILE_LINKS = [
  { id: 'accueil', label: 'Accueil' },
  { id: 'apropos', label: 'À propos' },
  { id: 'services', label: 'Services' },
  { id: 'pourquoi', label: 'Pourquoi nous choisir' },
  { id: 'realisations', label: 'Réalisations' },
  { id: 'equipements', label: 'Équipements' },
  { id: 'video', label: 'Vidéo' },
  { id: 'faq', label: 'Questions fréquentes' },
  { id: 'contact', label: 'Contact' },
];

const SECTION_IDS = ['accueil', 'apropos', 'services', 'pourquoi', 'realisations', 'equipements', 'video', 'faq', 'contact'];

export default function Header() {
  const { settings } = useSite();
  const contact = settings.contact;
  const scrolled = useScrolled(18);
  const active = useActiveSection(SECTION_IDS);
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);
  useDialog(panelRef, open, () => setOpen(false));

  const waHref = useMemo(
    () => waLink(contact.whatsapp, "Bonjour RHEMA GROUP', je souhaite des informations sur vos services."),
    [contact.whatsapp]
  );

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <div className="topbar">
        <div className="container topbar__inner">
          <div className="topbar__left">
            <MapPin size={14} aria-hidden="true" />
            <span>{contact.address}</span>
            <span className="topbar__sep" aria-hidden="true" />
            <span>Interventions partout au Congo</span>
          </div>
          <div className="topbar__right">
            {(contact.phones || []).map((p) => (
              <a key={p.raw} href={telHref(p.raw)} className="topbar__phone">
                <Phone size={13} aria-hidden="true" />
                {p.display}
              </a>
            ))}
          </div>
        </div>
      </div>

      <header className={cx('header', scrolled && 'is-scrolled')}>
        <div className="container header__inner">
          <Logo className="header__logo" />

          <nav className="header__nav" aria-label="Navigation principale">
            {NAV.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={cx('header__link', active === item.id && 'is-active')}
                aria-current={active === item.id ? 'true' : undefined}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="header__actions">
            <a href="#contact" className="btn btn--primary btn--sm header__cta">
              Demander un devis
              <ArrowUpRight size={17} aria-hidden="true" />
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="icon-btn icon-btn--wa"
              aria-label="Nous écrire sur WhatsApp"
              title="WhatsApp"
            >
              <WhatsAppIcon size={20} />
            </a>
            <button
              type="button"
              className="icon-btn header__burger"
              aria-label="Ouvrir le menu"
              aria-expanded={open}
              aria-controls="menu-mobile"
              onClick={() => setOpen(true)}
            >
              <Menu size={24} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {open &&
        createPortal(
          <div className="mmenu" id="menu-mobile" ref={panelRef} role="dialog" aria-modal="true" aria-label="Menu de navigation" tabIndex={-1}>
            <div className="mmenu__top">
              <Logo compact onClick={close} />
              <button type="button" className="icon-btn" aria-label="Fermer le menu" onClick={close} data-autofocus>
                <X size={24} aria-hidden="true" />
              </button>
            </div>
            <nav className="mmenu__nav" aria-label="Navigation mobile">
              {MOBILE_LINKS.map((item, i) => (
                <a key={item.id} href={`#${item.id}`} className="mmenu__link" onClick={close}>
                  <span className="mmenu__num">{String(i + 1).padStart(2, '0')}</span>
                  {item.label}
                  <ArrowUpRight size={20} aria-hidden="true" />
                </a>
              ))}
            </nav>
            <div className="mmenu__foot">
              <a href="#contact" className="btn btn--primary btn--lg mmenu__cta" onClick={close}>
                Demander un devis
              </a>
              <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn btn--whatsapp btn--lg">
                <WhatsAppIcon size={19} /> Écrire sur WhatsApp
              </a>
              <div className="mmenu__phones">
                {(contact.phones || []).map((p) => (
                  <a key={p.raw} href={telHref(p.raw)}>
                    <Phone size={14} aria-hidden="true" /> {p.display}
                  </a>
                ))}
              </div>
              <p className="mmenu__addr">
                <MapPin size={14} aria-hidden="true" /> {contact.address}
              </p>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
