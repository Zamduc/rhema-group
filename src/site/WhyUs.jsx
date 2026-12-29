import { ArrowUpRight, Check, Quote } from 'lucide-react';
import { useSite } from './context.js';
import { Reveal } from '../lib/hooks.jsx';
import { ContentIcon } from '../lib/icons.jsx';
import { SectionHead } from './Brand.jsx';

export default function WhyUs() {
  const { settings } = useSite();
  const { titles, reasons, engagements, general } = settings;

  return (
    <section id="pourquoi" className="section why">
      <div className="why__decor" aria-hidden="true">
        <span className="why__glow why__glow--a" />
        <span className="why__glow why__glow--b" />
        <svg className="why__lines" viewBox="0 0 1440 600" preserveAspectRatio="none">
          <path d="M-20 480 C 280 360, 520 560, 820 420 S 1320 260, 1480 380" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M-20 520 C 280 400, 520 600, 820 460 S 1320 300, 1480 420" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </div>

      <div className="container why__inner">
        <div className="why__head">
          <SectionHead light eyebrow={titles.whyEyebrow} title={titles.whyTitle} />
          <Reveal className="why__aside" delay={130}>
            <Quote size={30} aria-hidden="true" />
            <p>{titles.whyIntro}</p>
            <span className="why__sign">{general.siteName}</span>
          </Reveal>
        </div>

        <div className="why__grid">
          {(reasons || []).map((r, i) => (
            <Reveal as="article" key={i} className="why-card" delay={(i % 4) * 70}>
              <div className="why-card__top">
                <span className="why-card__icon">
                  <ContentIcon name={r.icon} size={23} />
                </span>
                <span className="why-card__num">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </Reveal>
          ))}

          <Reveal as="a" href="#contact" className="why-card why-card--cta" delay={((reasons?.length || 0) % 4) * 70}>
            <span className="why-card__cta-title">Un projet, un chantier, une question ?</span>
            <span className="why-card__cta-btn">
              Parlons-en
              <ArrowUpRight size={20} aria-hidden="true" />
            </span>
          </Reveal>
        </div>

        {engagements?.length > 0 && (
          <Reveal className="engagements" delay={80}>
            <div className="engagements__head">
              <span className="eyebrow eyebrow--lime">
                <span className="eyebrow__dot" aria-hidden="true" />
                Nos engagements
              </span>
              <h3>Notre engagement : un service de qualité, pour un environnement durablement propre.</h3>
              <p>
                Parce qu'un environnement propre et bien entretenu contribue au bien-être, à la santé et à l'image de
                chacun, nous mettons à votre disposition une équipe sérieuse, professionnelle et à l'écoute.
              </p>
            </div>
            <ul className="engagements__list">
              {engagements.map((e, i) => (
                <li key={i}>
                  <span className="engagements__check">
                    <Check size={15} strokeWidth={3} aria-hidden="true" />
                  </span>
                  {e}
                </li>
              ))}
            </ul>
          </Reveal>
        )}
      </div>
    </section>
  );
}
