import { ArrowRight, CheckCircle2, Target } from 'lucide-react';
import { useSite } from './context.js';
import { Reveal } from '../lib/hooks.jsx';
import { safeUrl } from '../lib/helpers.js';
import { SectionHead } from './Brand.jsx';

export default function About() {
  const { settings } = useSite();
  const { about, stats } = settings;

  return (
    <section id="apropos" className="section about">
      <div className="container about__grid">
        <Reveal className="about__visual">
          <span className="about__blob" aria-hidden="true" />
          <div className="about__img about__img--main">
            <img
              src={safeUrl(about.imageMain, '/images/photos/equipe-rhema-1600.webp')}
              alt="L'équipe RHEMA GROUP' en tenue professionnelle"
              loading="lazy"
              width="1600"
              height="738"
            />
          </div>
          <div className="about__img about__img--sub">
            <img
              src={safeUrl(about.imageSecondary, '/images/photos/agent-tondeuse-900.webp')}
              alt="Agent RHEMA GROUP' lors de l'entretien d'un espace vert"
              loading="lazy"
              width="738"
              height="1600"
            />
          </div>
          <div className="about__badge">
            <strong>6</strong>
            <span>
              domaines
              <br />
              d'expertise
            </span>
          </div>
          <svg className="about__doodle" viewBox="0 0 120 120" aria-hidden="true">
            <path d="M8 60 C 8 28, 36 6, 66 8 C 96 10, 114 36, 112 64 C 110 92, 86 112, 58 112" fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray="2 9" strokeLinecap="round" />
          </svg>
        </Reveal>

        <div className="about__copy">
          <SectionHead eyebrow={about.eyebrow} title={about.title} />
          {(about.paragraphs || []).map((p, i) => (
            <Reveal as="p" key={i} className="about__p" delay={120 + i * 60}>
              {p}
            </Reveal>
          ))}

          <Reveal className="about__mission" delay={220}>
            <span className="about__mission-icon">
              <Target size={22} aria-hidden="true" />
            </span>
            <div>
              <h3>{about.missionTitle}</h3>
              <p>{about.missionText}</p>
            </div>
          </Reveal>

          <Reveal className="about__points" delay={260}>
            {['Personnel formé et encadré', 'Matériel professionnel récent', 'Interventions ponctuelles ou régulières'].map((t) => (
              <span key={t}>
                <CheckCircle2 size={18} aria-hidden="true" />
                {t}
              </span>
            ))}
          </Reveal>

          <Reveal delay={300}>
            <a href="#contact" className="btn btn--primary">
              Parlons de votre projet
              <ArrowRight size={18} aria-hidden="true" />
            </a>
          </Reveal>
        </div>
      </div>

      <div className="container">
        <Reveal className="stats" delay={80}>
          {(stats || []).map((s, i) => (
            <div className="stats__item" key={i}>
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
