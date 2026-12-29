import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useSite } from './context.js';
import { Reveal } from '../lib/hooks.jsx';
import { pad2, safeUrl, thumb } from '../lib/helpers.js';
import { ContentIcon } from '../lib/icons.jsx';
import { SectionHead } from './Brand.jsx';
import ServiceModal from './ServiceModal.jsx';

export default function Services({ onRequestQuote }) {
  const { settings, services } = useSite();
  const { titles } = settings;
  const [active, setActive] = useState(null);

  return (
    <section id="services" className="section section--cream services">
      <div className="container">
        <SectionHead
          center
          eyebrow={titles.servicesEyebrow}
          title={titles.servicesTitle}
          intro={titles.servicesIntro}
        />

        {services.length === 0 ? (
          <p className="empty-note">Nos prestations seront bientôt disponibles. Contactez-nous pour toute demande.</p>
        ) : (
          <div className="services__grid">
            {services.map((s, i) => (
              <Reveal key={s.id} delay={(i % 3) * 90} className={`service-card accent--${s.accent || 'green'}`}>
                <article>
                  <button
                    type="button"
                    className="service-card__media"
                    onClick={() => setActive(s)}
                    aria-label={`Découvrir la prestation : ${s.title}`}
                  >
                    <img
                      src={thumb(safeUrl(s.image, '/images/photos/equipe-rhema-1600.webp'), '900')}
                      alt={s.title}
                      loading="lazy"
                      width="900"
                      height="675"
                    />
                    <span className="service-card__num">{pad2(i + 1)}</span>
                    <span className="service-card__icon">
                      <ContentIcon name={s.icon} size={22} />
                    </span>
                  </button>
                  <div className="service-card__body">
                    <p className="service-card__tagline">{s.tagline}</p>
                    <h3 className="service-card__title">{s.title}</h3>
                    <p className="service-card__excerpt">{s.excerpt}</p>
                    <button type="button" className="link-arrow" onClick={() => setActive(s)}>
                      Découvrir la prestation
                      <span className="link-arrow__icon">
                        <ArrowUpRight size={18} aria-hidden="true" />
                      </span>
                    </button>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}

        <Reveal className="services__banner" delay={100}>
          <div className="services__banner-icon">
            <ContentIcon name="heart-handshake" size={26} />
          </div>
          <div className="services__banner-text">
            <strong>Un besoin particulier ou plusieurs services à la fois ?</strong>
            <span>Nous construisons avec vous une prestation sur mesure, ponctuelle ou régulière.</span>
          </div>
          <a href="#contact" className="btn btn--primary">
            Obtenir mon devis
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </Reveal>
      </div>

      {active && <ServiceModal service={active} onClose={() => setActive(null)} onQuote={onRequestQuote} />}
    </section>
  );
}
