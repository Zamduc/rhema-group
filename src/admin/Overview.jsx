import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  FileText,
  Images,
  Inbox,
  Layers,
  MailOpen,
  Plus,
  Users,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { formatDate } from '../lib/helpers.js';
import { ErrorState, Loading, StatusBadge } from './ui.jsx';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Bonjour';
  if (h < 18) return 'Bon après-midi';
  return 'Bonsoir';
}

export default function Overview({ user, onNavigate, refreshBadge }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    api('/api/admin/overview')
      .then((d) => setData(d))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading && !data) return <Loading label="Chargement du tableau de bord…" />;
  if (error && !data) return <ErrorState message={error} onRetry={load} />;

  const s = data?.stats || {};
  const recent = data?.recentMessages || [];
  const today = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
  const firstName = (user.name || '').split(' ')[0] || 'à vous';

  const cards = [
    {
      key: 'messages',
      label: 'Demandes de devis',
      value: s.messages ?? 0,
      sub: `${s.newMessages ?? 0} nouvelle(s) à traiter`,
      icon: Inbox,
      tone: 'green',
      action: () => onNavigate('messages'),
    },
    {
      key: 'services',
      label: 'Services en ligne',
      value: `${s.publishedServices ?? 0}/${s.services ?? 0}`,
      sub: 'Publiés sur le site',
      icon: Layers,
      tone: 'sky',
      action: () => onNavigate('services'),
    },
    {
      key: 'gallery',
      label: 'Photos dans la galerie',
      value: s.gallery ?? 0,
      sub: 'Visibles dans « Réalisations »',
      icon: Images,
      tone: 'amber',
      action: () => onNavigate('gallery'),
    },
    {
      key: 'users',
      label: 'Comptes actifs',
      value: s.users ?? 0,
      sub: 'Accès à l’espace de gestion',
      icon: Users,
      tone: 'lime',
      action: () => onNavigate(user.role === 'admin' ? 'users' : 'account'),
    },
  ];

  const quick = [
    { label: 'Ajouter un service', text: 'Créer une nouvelle prestation avec photo et description.', icon: Plus, view: 'services' },
    { label: 'Ajouter une photo', text: 'Enrichir la galerie de réalisations.', icon: Images, view: 'gallery' },
    { label: 'Modifier les textes', text: 'Titres, à propos, coordonnées, mentions légales…', icon: FileText, view: 'content' },
  ];

  return (
    <div className="ov">
      <section className="ov__hero">
        <div className="ov__hero-text">
          <span className="ov__date">{today}</span>
          <h2>
            {greeting()}, {firstName} !
          </h2>
          <p>
            {s.newMessages > 0
              ? `Vous avez ${s.newMessages} nouvelle${s.newMessages > 1 ? 's' : ''} demande${s.newMessages > 1 ? 's' : ''} de devis en attente.`
              : 'Aucune nouvelle demande de devis en attente pour le moment.'}{' '}
            Gérez ici le contenu de votre site RHEMA GROUP’.
          </p>
        </div>
        <div className="ov__hero-actions">
          <button type="button" className="adm-btn adm-btn--lime" onClick={() => onNavigate('messages')}>
            <MailOpen size={17} aria-hidden="true" /> Voir les messages
          </button>
          <button type="button" className="adm-btn adm-btn--ghost-light" onClick={() => onNavigate('content')}>
            Modifier le site <ArrowUpRight size={16} aria-hidden="true" />
          </button>
        </div>
        <span className="ov__hero-ring" aria-hidden="true" />
      </section>

      <section className="ov__stats" aria-label="Indicateurs du site">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <button key={c.key} type="button" className={`ov-stat ov-stat--${c.tone}`} onClick={c.action}>
              <span className="ov-stat__icon">
                <Icon size={21} aria-hidden="true" />
              </span>
              <span className="ov-stat__value">{c.value}</span>
              <span className="ov-stat__label">{c.label}</span>
              <span className="ov-stat__sub">{c.sub}</span>
            </button>
          );
        })}
      </section>

      <div className="ov__cols">
        <section className="adm-card ov__recent">
          <header className="adm-card__head">
            <div>
              <h3>Dernières demandes</h3>
              <p>Les 5 messages les plus récents reçus via le formulaire de contact.</p>
            </div>
            <button type="button" className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => onNavigate('messages')}>
              Tout voir <ArrowRight size={15} aria-hidden="true" />
            </button>
          </header>

          {recent.length === 0 ? (
            <div className="ov__empty">
              <Inbox size={26} aria-hidden="true" />
              <p>Aucune demande pour l’instant. Les messages envoyés depuis le formulaire du site apparaîtront ici.</p>
            </div>
          ) : (
            <ul className="ov__messages">
              {recent.map((m) => (
                <li key={m.id}>
                  <button type="button" onClick={() => onNavigate('messages')}>
                    <span className="ov__msg-avatar" aria-hidden="true">
                      {(m.name || '?').charAt(0).toUpperCase()}
                    </span>
                    <span className="ov__msg-main">
                      <strong>{m.name}</strong>
                      <em>
                        {m.service ? `${m.service} · ` : ''}
                        {m.phone}
                      </em>
                      <span>{m.message}</span>
                    </span>
                    <span className="ov__msg-side">
                      <StatusBadge status={m.status} />
                      <em>{formatDate(m.created_at)}</em>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="adm-card ov__quick">
          <header className="adm-card__head">
            <div>
              <h3>Que souhaitez-vous faire ?</h3>
              <p>Accès rapides aux actions les plus courantes.</p>
            </div>
          </header>
          <div className="ov__quick-list">
            {quick.map((q) => {
              const Icon = q.icon;
              return (
                <button key={q.view} type="button" className="ov-quick" onClick={() => onNavigate(q.view)}>
                  <span className="ov-quick__icon">
                    <Icon size={19} aria-hidden="true" />
                  </span>
                  <span className="ov-quick__text">
                    <strong>{q.label}</strong>
                    <em>{q.text}</em>
                  </span>
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
              );
            })}
          </div>
          <div className="ov__tip">
            <strong>Bon à savoir</strong>
            <p>
              Les modifications publiées depuis cet espace sont visibles immédiatement sur le site public. Pensez à
              vérifier les services et la galerie après chaque ajout.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
