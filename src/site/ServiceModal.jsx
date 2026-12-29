import { useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, CheckCircle2, X } from 'lucide-react';
import { useSite } from './context.js';
import { useDialog } from '../lib/hooks.jsx';
import { pad2, safeUrl, waLink } from '../lib/helpers.js';
import { ContentIcon } from '../lib/icons.jsx';
import WhatsAppIcon from './WhatsAppIcon.jsx';

export default function ServiceModal({ service, onClose, onQuote }) {
  const { settings } = useSite();
  const ref = useRef(null);
  useDialog(ref, true, onClose);
  const number = service.number || 1;
  const waHref = useMemo(
    () =>
      waLink(
        settings.contact.whatsapp,
        `Bonjour RHEMA GROUP', je souhaite un devis pour la prestation « ${service.title} ».`
      ),
    [settings.contact.whatsapp, service.title]
  );

  return createPortal(
    <div className="modal" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className={`modal__panel service-modal accent--${service.accent || 'green'}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="service-modal-title"
        ref={ref}
        tabIndex={-1}
      >
        <button type="button" className="modal__close" onClick={onClose} aria-label="Fermer la fenêtre" data-autofocus>
          <X size={22} aria-hidden="true" />
        </button>

        <div className="service-modal__media">
          <img
            src={safeUrl(service.image, '/images/photos/equipe-rhema-1600.webp')}
            alt={service.title}
            loading="lazy"
          />
          <span className="service-modal__num">{pad2(number)}</span>
          <span className="service-modal__icon">
            <ContentIcon name={service.icon} size={24} />
          </span>
        </div>

        <div className="service-modal__body">
          <p className="service-modal__tagline">{service.tagline}</p>
          <h2 id="service-modal-title" className="service-modal__title">
            {service.title}
          </h2>
          {service.description && <p className="service-modal__desc">{service.description}</p>}

          {service.bullets?.length > 0 && (
            <>
              <h3 className="service-modal__subtitle">Ce que comprend la prestation</h3>
              <ul className="check-list">
                {service.bullets.map((b, i) => (
                  <li key={i}>
                    <CheckCircle2 size={19} aria-hidden="true" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </>
          )}

          {service.note && <p className="service-modal__note">{service.note}</p>}

          <div className="service-modal__actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                onClose();
                onQuote(service);
              }}
            >
              Demander un devis pour ce service
              <ArrowRight size={18} aria-hidden="true" />
            </button>
            <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn btn--whatsapp">
              <WhatsAppIcon size={18} />
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
