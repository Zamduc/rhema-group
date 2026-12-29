import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, CheckCircle2, HardHat, Layers, Play, ShieldCheck } from 'lucide-react';
import { useSite } from './context.js';
import { Reveal } from '../lib/hooks.jsx';
import { prefersReducedMotion, safeUrl } from '../lib/helpers.js';

export default function Hero({ onWatchVideo }) {
  const { settings } = useSite();
  const { hero, general, video } = settings;
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    setReduce(prefersReducedMotion());
  }, []);

  return (
    <section id="accueil" className="hero">
      <div className="hero__bg" aria-hidden="true">
        <span className="hero__blob hero__blob--sky" />
        <span className="hero__blob hero__blob--lime" />
        <span className="hero__dots" />
      </div>

      <div className="container hero__grid">
        <div className="hero__copy">
          <Reveal as="p" className="hero__badge">
            <span className="hero__badge-dot" aria-hidden="true" />
            {general.tagline}
          </Reveal>

          <Reveal delay={70}>
            <h1 className="hero__title">
              <span className="hero__title-top">{hero.eyebrow}</span>
              <span className="hero__title-main">{hero.titleMain}</span>
              <span className="hero__title-accent">
                {hero.titleAccent}
                <svg className="hero__underline" viewBox="0 0 320 18" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M4 12 C 70 2, 150 16, 316 6" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
          </Reveal>

          <Reveal as="p" className="hero__desc" delay={140}>
            {hero.description}
          </Reveal>

          <Reveal className="hero__actions" delay={200}>
            <a href="#contact" className="btn btn--primary btn--lg">
              {hero.primaryCta || 'Demander un devis'}
              <ArrowRight size={19} aria-hidden="true" />
            </a>
            <a href="#services" className="btn btn--ghost btn--lg">
              {hero.secondaryCta || 'Découvrir nos services'}
              <ArrowUpRight size={19} aria-hidden="true" />
            </a>
          </Reveal>

          <Reveal as="ul" className="hero__bullets" delay={260}>
            {(hero.bullets || []).map((b, i) => (
              <li key={i}>
                {i === 0 ? (
                  <CheckCircle2 size={19} aria-hidden="true" />
                ) : i === 1 ? (
                  <HardHat size={19} aria-hidden="true" />
                ) : (
                  <ShieldCheck size={19} aria-hidden="true" />
                )}
                <span>{b}</span>
              </li>
            ))}
          </Reveal>
        </div>

        <Reveal className="hero__visual" delay={120}>
          <span className="hero__visual-blob" aria-hidden="true" />
          <span className="hero__visual-ring" aria-hidden="true" />

          <div className="hero__phone">
            <video
              className="hero__video"
              src={safeUrl(video.url, '/videos/rhema-presentation.mp4')}
              poster={safeUrl(video.poster, '/videos/rhema-presentation-poster.jpg')}
              autoPlay={!reduce}
              muted
              loop
              playsInline
              preload="metadata"
              aria-label="Film de présentation RHEMA GROUP'"
            />
            <div className="hero__phone-shade" aria-hidden="true" />
            <div className="hero__phone-ui">
              <span className="hero__phone-tag">
                <span className="pulse-dot" aria-hidden="true" />
                {hero.videoLabel || "RHEMA GROUP' en 41 secondes"}
              </span>
              <button type="button" className="hero__play" onClick={onWatchVideo}>
                <span className="hero__play-icon">
                  <Play size={17} fill="currentColor" aria-hidden="true" />
                </span>
                Voir avec le son
              </button>
            </div>
          </div>

          <div className="hero__float hero__float--a">
            <span className="hero__float-icon hero__float-icon--green">
              <Layers size={20} aria-hidden="true" />
            </span>
            <span>
              <strong>6 expertises</strong>
              <em>1 seul partenaire</em>
            </span>
          </div>

          <div className="hero__float hero__float--b">
            <span className="hero__float-icon hero__float-icon--lime">
              <HardHat size={20} aria-hidden="true" />
            </span>
            <span>
              <strong>Équipes équipées</strong>
              <em>EPI &amp; matériel pro</em>
            </span>
          </div>

          <div className="hero__rotor" aria-hidden="true">
            <svg viewBox="0 0 120 120">
              <defs>
                <path id="rotor-path" d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0" />
              </defs>
              <circle cx="60" cy="60" r="58" className="hero__rotor-bg" />
              <text className="hero__rotor-text">
                <textPath href="#rotor-path" startOffset="0">
                  PROPRE • SAIN • AGRÉABLE • RHEMA GROUP' •
                </textPath>
              </text>
            </svg>
            <span className="hero__rotor-core">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
              </svg>
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
