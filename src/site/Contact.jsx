import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  CircleAlert,
  Clock,
  LoaderCircle,
  Lock,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { useSite } from './context.js';
import { api } from '../lib/api.js';
import { cx, safeUrl, telHref, waLink } from '../lib/helpers.js';
import { Reveal } from '../lib/hooks.jsx';
import { SectionHead } from './Brand.jsx';
import WhatsAppIcon from './WhatsAppIcon.jsx';

const EMPTY = { name: '', phone: '', email: '', service: '', message: '', company: '' };

function validate(form) {
  const errs = {};
  if (form.name.trim().length < 2) errs.name = 'Merci d’indiquer votre nom complet.';
  const digits = form.phone.replace(/[^0-9+]/g, '');
  if (digits.length < 6) errs.phone = 'Indiquez un numéro valide (ex. +242 06 644 03 67).';
  if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
    errs.email = 'L’adresse e-mail indiquée n’est pas valide.';
  }
  if (form.message.trim().length < 5) errs.message = 'Décrivez votre besoin en quelques mots (5 caractères minimum).';
  return errs;
}

export default function Contact({ quoteRequest }) {
  const { settings, services } = useSite();
  const contact = settings.contact;
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [serverError, setServerError] = useState('');
  const [sent, setSent] = useState(null);
  const [flash, setFlash] = useState(false);
  const formCardRef = useRef(null);

  const phoneOptions = useMemo(
    () => [
      ...services.map((s) => s.title),
      'Plusieurs prestations / autre besoin',
    ],
    [services]
  );

  useEffect(() => {
    if (!quoteRequest) return undefined;
    const title = quoteRequest.title;
    setForm((f) => ({
      ...f,
      service: phoneOptions.includes(title) ? title : 'Plusieurs prestations / autre besoin',
    }));
    setStatus('idle');
    setSent(null);
    setFlash(true);
    const t = window.setTimeout(() => setFlash(false), 2200);
    return () => window.clearTimeout(t);
  }, [quoteRequest, phoneOptions]);

  const update = (key) => (e) => {
    const value = e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (status === 'sending') return;
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) {
      const firstKey = Object.keys(errs)[0];
      const el = formCardRef.current?.querySelector(`[name="${firstKey}"]`);
      el?.focus();
      return;
    }
    setStatus('sending');
    setServerError('');
    try {
      await api('/api/messages', { method: 'POST', body: form });
      setSent({ ...form });
      setForm(EMPTY);
      setStatus('success');
    } catch (err) {
      setStatus('error');
      setServerError(err.message || 'Une erreur est survenue. Merci de réessayer ou de nous appeler.');
    }
  };

  const waDirect = waLink(
    contact.whatsapp,
    "Bonjour RHEMA GROUP', je souhaite des informations sur vos prestations."
  );
  const waFollowUp = sent
    ? waLink(
        contact.whatsapp,
        `Bonjour RHEMA GROUP', je suis ${sent.name}.${
          sent.service ? ` Prestation souhaitée : ${sent.service}.` : ''
        } ${sent.message} (Téléphone : ${sent.phone})`
      )
    : waDirect;
  const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.address)}`;

  return (
    <section id="contact" className="section contact">
      <div className="contact__decor" aria-hidden="true">
        <span className="contact__glow contact__glow--a" />
        <span className="contact__glow contact__glow--b" />
      </div>

      <div className="container contact__grid">
        <div className="contact__info">
          <SectionHead light eyebrow={contact.eyebrow} title={contact.title} intro={contact.intro} />

          <div className="contact__cards">
            {(contact.phones || []).map((p, i) => (
              <Reveal key={p.raw} delay={80 + i * 60}>
                <a href={telHref(p.raw)} className="contact-card contact-card--phone">
                  <span className="contact-card__icon">
                    <Phone size={20} aria-hidden="true" />
                  </span>
                  <span className="contact-card__text">
                    <em>{p.label}</em>
                    <strong>{p.display}</strong>
                  </span>
                  <ArrowUpRight size={19} className="contact-card__arrow" aria-hidden="true" />
                </a>
              </Reveal>
            ))}

            <Reveal delay={80 + (contact.phones?.length || 0) * 60}>
              <a href={waDirect} target="_blank" rel="noopener noreferrer" className="contact-card contact-card--wa">
                <span className="contact-card__icon contact-card__icon--wa">
                  <WhatsAppIcon size={22} />
                </span>
                <span className="contact-card__text">
                  <em>WhatsApp Business</em>
                  <strong>Écrivez-nous directement</strong>
                </span>
                <ArrowUpRight size={19} className="contact-card__arrow" aria-hidden="true" />
              </a>
            </Reveal>

            <Reveal className="contact__address" delay={160}>
              <a href={mapHref} target="_blank" rel="noopener noreferrer" className="contact-card contact-card--address">
                <span className="contact-card__icon contact-card__icon--lime">
                  <MapPin size={20} aria-hidden="true" />
                </span>
                <span className="contact-card__text">
                  <em>Siège social</em>
                  <strong>{contact.address}</strong>
                </span>
                <ArrowUpRight size={19} className="contact-card__arrow" aria-hidden="true" />
              </a>
              {contact.email && (
                <a href={`mailto:${contact.email}`} className="contact-card">
                  <span className="contact-card__icon">
                    <Mail size={20} aria-hidden="true" />
                  </span>
                  <span className="contact-card__text">
                    <em>E-mail</em>
                    <strong>{contact.email}</strong>
                  </span>
                </a>
              )}
            </Reveal>
          </div>

          <Reveal className="contact__hours" delay={200}>
            <Clock size={18} aria-hidden="true" />
            <span>
              <strong>Interventions partout au Congo</strong> — particuliers, entreprises, collectivités et
              professionnels.
            </span>
          </Reveal>
        </div>

        <Reveal className={cx('contact__form-card', flash && 'is-flash')} delay={120}>
          <div className="contact__form-inner" ref={formCardRef}>
            {status === 'success' && sent ? (
              <div className="form-success" role="status" aria-live="polite">
                <span className="form-success__icon">
                  <CheckCircle2 size={38} aria-hidden="true" />
                </span>
                <h3>Merci {sent.name.split(' ')[0]} !</h3>
                <p>
                  Votre demande a bien été enregistrée. Nous vous recontactons rapidement au{' '}
                  <strong>{sent.phone}</strong> pour échanger sur votre besoin.
                </p>
                <div className="form-success__recap">
                  {sent.service && (
                    <span>
                      <em>Prestation</em>
                      <strong>{sent.service}</strong>
                    </span>
                  )}
                  <span>
                    <em>Votre message</em>
                    <strong>{sent.message}</strong>
                  </span>
                </div>
                <div className="form-success__actions">
                  <a href={waFollowUp} target="_blank" rel="noopener noreferrer" className="btn btn--whatsapp btn--lg">
                    <WhatsAppIcon size={19} /> Envoyer aussi sur WhatsApp
                  </a>
                  <button
                    type="button"
                    className="btn btn--ghost-dark btn--lg"
                    onClick={() => {
                      setStatus('idle');
                      setSent(null);
                    }}
                  >
                    Envoyer une autre demande
                  </button>
                </div>
              </div>
            ) : (
              <form className="quote-form" onSubmit={onSubmit} noValidate>
                <div className="quote-form__head">
                  <span className="quote-form__pill">Devis personnalisé</span>
                  <h3>Demandez votre devis</h3>
                  <p>Réponse par téléphone ou WhatsApp. Tous les champs marqués d’un * sont obligatoires.</p>
                </div>

                {status === 'error' && (
                  <div className="form-alert" role="alert">
                    <CircleAlert size={19} aria-hidden="true" />
                    <span>{serverError}</span>
                  </div>
                )}

                {/* Honeypot anti-spam (invisible pour les visiteurs) */}
                <div className="hp-field" aria-hidden="true">
                  <label htmlFor="company">Société</label>
                  <input
                    id="company"
                    name="company"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.company}
                    onChange={update('company')}
                  />
                </div>

                <div className="quote-form__row">
                  <div className="field">
                    <label htmlFor="cf-name">Nom complet *</label>
                    <input
                      id="cf-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder="Ex. Jean Mabiala"
                      value={form.name}
                      onChange={update('name')}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'cf-name-err' : undefined}
                      maxLength={80}
                    />
                    {errors.name && (
                      <span className="field__error" id="cf-name-err">
                        {errors.name}
                      </span>
                    )}
                  </div>
                  <div className="field">
                    <label htmlFor="cf-phone">Téléphone / WhatsApp *</label>
                    <input
                      id="cf-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="Ex. +242 06 000 00 00"
                      value={form.phone}
                      onChange={update('phone')}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? 'cf-phone-err' : undefined}
                      maxLength={30}
                    />
                    {errors.phone && (
                      <span className="field__error" id="cf-phone-err">
                        {errors.phone}
                      </span>
                    )}
                  </div>
                </div>

                <div className="quote-form__row">
                  <div className="field">
                    <label htmlFor="cf-email">E-mail (facultatif)</label>
                    <input
                      id="cf-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="vous@exemple.com"
                      value={form.email}
                      onChange={update('email')}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'cf-email-err' : undefined}
                      maxLength={120}
                    />
                    {errors.email && (
                      <span className="field__error" id="cf-email-err">
                        {errors.email}
                      </span>
                    )}
                  </div>
                  <div className="field">
                    <label htmlFor="cf-service">Service souhaité</label>
                    <select id="cf-service" name="service" value={form.service} onChange={update('service')}>
                      <option value="">Sélectionnez un service…</option>
                      {phoneOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="cf-message">Votre message *</label>
                  <textarea
                    id="cf-message"
                    name="message"
                    rows={5}
                    placeholder="Décrivez votre besoin : type de local ou d’espace, surface, fréquence souhaitée, délais…"
                    value={form.message}
                    onChange={update('message')}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'cf-message-err' : undefined}
                    maxLength={2500}
                  />
                  {errors.message && (
                    <span className="field__error" id="cf-message-err">
                      {errors.message}
                    </span>
                  )}
                </div>

                <button type="submit" className="btn btn--primary btn--lg quote-form__submit" disabled={status === 'sending'}>
                  {status === 'sending' ? (
                    <>
                      <LoaderCircle size={19} className="spin" aria-hidden="true" /> Envoi en cours…
                    </>
                  ) : (
                    <>
                      Envoyer ma demande
                      <Send size={18} aria-hidden="true" />
                    </>
                  )}
                </button>

                <p className="quote-form__note">
                  <Lock size={14} aria-hidden="true" />
                  {contact.formNote}
                </p>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
