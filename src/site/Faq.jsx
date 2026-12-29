import { useState } from 'react';
import { ChevronDown, MessageCircleQuestion } from 'lucide-react';
import { useSite } from './context.js';
import { Reveal } from '../lib/hooks.jsx';
import { cx } from '../lib/helpers.js';
import { SectionHead } from './Brand.jsx';

export default function Faq() {
  const { settings } = useSite();
  const { titles, faq } = settings;
  const [open, setOpen] = useState(0);

  if (!faq?.length) return null;

  return (
    <section id="faq" className="section faq">
      <div className="container faq__inner">
        <SectionHead center eyebrow={titles.faqEyebrow} title={titles.faqTitle} />

        <div className="faq__list">
          {faq.map((item, i) => {
            const isOpen = open === i;
            return (
              <Reveal key={i} className={cx('faq__item', isOpen && 'is-open')} delay={(i % 4) * 50}>
                <h3 className="faq__q">
                  <button
                    type="button"
                    id={`faq-btn-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${i}`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                  >
                    <span className="faq__num">{String(i + 1).padStart(2, '0')}</span>
                    <span className="faq__label">{item.q}</span>
                    <span className="faq__chevron" aria-hidden="true">
                      <ChevronDown size={20} />
                    </span>
                  </button>
                </h3>
                <div
                  id={`faq-panel-${i}`}
                  role="region"
                  aria-labelledby={`faq-btn-${i}`}
                  className="faq__panel"
                  hidden={!isOpen}
                >
                  <p>{item.a}</p>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal className="faq__more" delay={80}>
          <MessageCircleQuestion size={22} aria-hidden="true" />
          <span>Vous ne trouvez pas votre réponse ?</span>
          <a href="#contact" className="link-arrow">
            Posez-nous votre question
          </a>
        </Reveal>
      </div>
    </section>
  );
}
