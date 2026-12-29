import { cx } from '../lib/helpers.js';
import { useSite } from './context.js';
import { Reveal } from '../lib/hooks.jsx';

export default function Logo({ variant = 'color', compact = false, className = '', asLink = true, onClick }) {
  const { settings } = useSite();
  const name = settings.general?.logoText || "RHEMA GROUP'";
  const img = (
    <img
      className="logo__mark"
      src={variant === 'white' ? '/images/brand/logo-mark-white.webp' : '/images/brand/logo-mark.webp'}
      alt=""
      width="520"
      height="396"
      aria-hidden="true"
    />
  );
  const content = (
    <>
      {img}
      <span className="logo__text">
        <span className="logo__name">{name}</span>
        {!compact && <span className="logo__sub">Nettoyage &amp; Environnement</span>}
      </span>
    </>
  );
  const classes = cx('logo', `logo--${variant}`, compact && 'logo--compact', className);
  return asLink ? (
    <a href="#accueil" className={classes} aria-label={`${name} — retour à l'accueil`} onClick={onClick}>
      {content}
    </a>
  ) : (
    <span className={classes}>{content}</span>
  );
}

export function SectionHead({ eyebrow, title, intro, align = 'left', light = false, className = '' }) {
  return (
    <div className={cx('sec-head', `sec-head--${align}`, light && 'sec-head--light', className)}>
      {eyebrow && (
        <Reveal as="span" className="eyebrow">
          <span className="eyebrow__dot" aria-hidden="true" />
          {eyebrow}
        </Reveal>
      )}
      {title && (
        <Reveal as="h2" className="sec-head__title" delay={60}>
          {title}
        </Reveal>
      )}
      {intro && (
        <Reveal as="p" className="sec-head__intro" delay={120}>
          {intro}
        </Reveal>
      )}
    </div>
  );
}
