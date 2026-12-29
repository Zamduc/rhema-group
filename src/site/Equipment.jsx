import { HardHat, ShieldCheck, Wrench } from 'lucide-react';
import { useSite } from './context.js';
import { Reveal } from '../lib/hooks.jsx';
import { SectionHead } from './Brand.jsx';

export default function Equipment() {
  const { settings } = useSite();
  const eq = settings.equipment;

  return (
    <section id="equipements" className="section equip">
      <div className="container equip__grid">
        <div className="equip__intro">
          <SectionHead eyebrow="Équipements & sécurité" title={eq.title} intro={eq.intro} />

          <Reveal className="equip__photo" delay={140}>
            <img
              src="/images/photos/equipe-high-vis-1600.webp"
              alt="Les agents RHEMA GROUP' équipés en tenues haute visibilité, casques et gants"
              loading="lazy"
              width="1600"
              height="738"
            />
            <div className="equip__photo-badge">
              <span className="equip__photo-badge-icon">
                <HardHat size={22} aria-hidden="true" />
              </span>
              <span>
                <strong>100 % EPI</strong>
                <em>Sécurité, confort &amp; fiabilité</em>
              </span>
            </div>
          </Reveal>
        </div>

        <div className="equip__cards">
          <Reveal className="equip-card" delay={80}>
            <div className="equip-card__head">
              <span className="equip-card__icon">
                <ShieldCheck size={24} aria-hidden="true" />
              </span>
              <div>
                <h3>Équipements de protection individuelle</h3>
                <p>La sécurité et le confort de nos équipes avant tout.</p>
              </div>
            </div>
            <ul className="equip-list">
              {(eq.epi || []).map((item, i) => (
                <li key={i}>
                  <span className="equip-list__num">{String(i + 1).padStart(2, '0')}</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="equip-card equip-card--tools" delay={160}>
            <div className="equip-card__head">
              <span className="equip-card__icon equip-card__icon--lime">
                <Wrench size={24} aria-hidden="true" />
              </span>
              <div>
                <h3>Matériel professionnel</h3>
                <p>Des équipements neufs et performants pour chaque intervention.</p>
              </div>
            </div>
            <div className="chips">
              {(eq.tools || []).map((tool, i) => (
                <span className="chip" key={i}>
                  <span className="chip__dot" aria-hidden="true" />
                  {tool}
                </span>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
