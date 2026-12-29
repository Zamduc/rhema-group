import { useSite } from './context.js';
import { Reveal } from '../lib/hooks.jsx';
import { pad2 } from '../lib/helpers.js';
import { SectionHead } from './Brand.jsx';

export default function Process() {
  const { settings } = useSite();
  const { titles, process } = settings;

  if (!process?.length) return null;

  return (
    <section id="methode" className="section section--cream process">
      <div className="container">
        <SectionHead center eyebrow={titles.processEyebrow} title={titles.processTitle} intro={titles.processIntro} />
        <ol className="process__list">
          {process.map((step, i) => (
            <Reveal as="li" key={i} className="process__step" delay={i * 90}>
              <div className="process__marker">
                <span className="process__num">{pad2(i + 1)}</span>
              </div>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
