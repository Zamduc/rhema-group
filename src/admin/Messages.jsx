import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Building2,
  CheckCheck,
  Clock,
  Eye,
  Inbox,
  Mail,
  MailOpen,
  Phone,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { cx, formatDate, telHref, waLink } from '../lib/helpers.js';
import WhatsAppIcon from '../site/WhatsAppIcon.jsx';
import { EmptyState, ErrorState, Loading, StatusBadge, useToast } from './ui.jsx';

const FILTERS = [
  { key: 'all', label: 'Tous' },
  { key: 'nouveau', label: 'Nouveaux' },
  { key: 'lu', label: 'Lus' },
  { key: 'traite', label: 'Traités' },
];

const STATUS_ACTIONS = [
  { key: 'nouveau', label: 'Nouveau', icon: Inbox },
  { key: 'lu', label: 'Lu', icon: Eye },
  { key: 'traite', label: 'Traité', icon: CheckCheck },
];

export default function Messages({ onChanged }) {
  const toast = useToast();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    (silent = false) => {
      if (!silent) setLoading(true);
      setError('');
      api('/api/admin/messages')
        .then((d) => setMessages(d.messages || []))
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    },
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(() => {
    const c = { all: messages.length, nouveau: 0, lu: 0, traite: 0 };
    messages.forEach((m) => {
      if (c[m.status] !== undefined) c[m.status] += 1;
    });
    return c;
  }, [messages]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return messages.filter((m) => {
      if (filter !== 'all' && m.status !== filter) return false;
      if (!q) return true;
      return [m.name, m.phone, m.email, m.service, m.message].some((v) => String(v || '').toLowerCase().includes(q));
    });
  }, [messages, filter, query]);

  const selected = messages.find((m) => m.id === selectedId) || null;

  const replace = (updated) => {
    setMessages((list) => list.map((m) => (m.id === updated.id ? updated : m)));
  };

  const setStatus = async (msg, status, silent = false) => {
    if (msg.status === status) return;
    setBusy(true);
    try {
      const data = await api(`/api/admin/messages/${msg.id}`, { method: 'PATCH', body: { status } });
      replace(data.message);
      onChanged?.();
      if (!silent) {
        const labels = { nouveau: 'marqué comme nouveau', lu: 'marqué comme lu', traite: 'marqué comme traité' };
        toast(`Message de ${msg.name} ${labels[status]}.`);
      }
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const open = (msg) => {
    setSelectedId(msg.id);
    if (msg.status === 'nouveau') setStatus(msg, 'lu', true);
  };

  const remove = async (msg) => {
    const ok = window.confirm(`Supprimer définitivement le message de ${msg.name} ? Cette action est irréversible.`);
    if (!ok) return;
    setBusy(true);
    try {
      await api(`/api/admin/messages/${msg.id}`, { method: 'DELETE' });
      setMessages((list) => list.filter((m) => m.id !== msg.id));
      if (selectedId === msg.id) setSelectedId(null);
      onChanged?.();
      toast('Message supprimé.');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  if (loading && !messages.length) return <Loading label="Chargement des messages…" />;
  if (error && !messages.length) return <ErrorState message={error} onRetry={() => load()} />;

  return (
    <div className="msg">
      <div className="msg__toolbar">
        <div className="adm-tabs" role="tablist" aria-label="Filtrer les messages">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              role="tab"
              aria-selected={filter === f.key}
              className={cx('adm-tab', filter === f.key && 'is-active')}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
              <span>{counts[f.key]}</span>
            </button>
          ))}
        </div>
        <div className="msg__tools">
          <div className="adm-search">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              placeholder="Rechercher un nom, un numéro…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Rechercher dans les messages"
            />
          </div>
          <button type="button" className="adm-btn adm-btn--soft adm-btn--sm" onClick={() => load()} title="Actualiser">
            <RefreshCw size={15} aria-hidden="true" /> Actualiser
          </button>
        </div>
      </div>

      {messages.length === 0 ? (
        <div className="adm-card">
          <EmptyState
            icon={<Inbox size={28} aria-hidden="true" />}
            title="Aucune demande de devis pour le moment"
            text="Les messages envoyés depuis le formulaire de contact du site s’afficheront automatiquement ici."
          />
        </div>
      ) : (
        <div className="msg__layout">
          <div className="adm-card msg__list-card">
            {filtered.length === 0 ? (
              <div className="msg__none">Aucun message ne correspond à votre recherche.</div>
            ) : (
              <ul className="msg__list">
                {filtered.map((m) => (
                  <li key={m.id}>
                    <button
                      type="button"
                      className={cx('msg__item', selectedId === m.id && 'is-selected', m.status === 'nouveau' && 'is-new')}
                      onClick={() => open(m)}
                    >
                      <span className="msg__avatar" aria-hidden="true">
                        {(m.name || '?').charAt(0).toUpperCase()}
                      </span>
                      <span className="msg__item-main">
                        <span className="msg__item-top">
                          <strong>{m.name}</strong>
                          <em>{formatDate(m.created_at)}</em>
                        </span>
                        <span className="msg__item-service">{m.service || 'Demande générale'}</span>
                        <span className="msg__item-preview">{m.message}</span>
                      </span>
                      <StatusBadge status={m.status} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="adm-card msg__detail-card">
            {!selected ? (
              <div className="msg__placeholder">
                <MailOpen size={34} aria-hidden="true" />
                <strong>Sélectionnez un message</strong>
                <p>Cliquez sur une demande dans la liste pour afficher son contenu et la traiter.</p>
              </div>
            ) : (
              <article className="msg__detail">
                <header className="msg__detail-head">
                  <div className="msg__detail-who">
                    <span className="msg__avatar msg__avatar--lg" aria-hidden="true">
                      {(selected.name || '?').charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <h2>{selected.name}</h2>
                      <p>
                        <Clock size={14} aria-hidden="true" /> Reçu le {formatDate(selected.created_at)}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={selected.status} />
                </header>

                <dl className="msg__meta">
                  <div>
                    <dt>
                      <Phone size={15} aria-hidden="true" /> Téléphone
                    </dt>
                    <dd>
                      <a href={telHref(selected.phone)}>{selected.phone}</a>
                    </dd>
                  </div>
                  {selected.email && (
                    <div>
                      <dt>
                        <Mail size={15} aria-hidden="true" /> E-mail
                      </dt>
                      <dd>
                        <a href={`mailto:${selected.email}`}>{selected.email}</a>
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt>
                      <Building2 size={15} aria-hidden="true" /> Prestation souhaitée
                    </dt>
                    <dd>{selected.service || 'Non précisée'}</dd>
                  </div>
                </dl>

                <div className="msg__message">
                  <span>Message</span>
                  <p>{selected.message}</p>
                </div>

                <div className="msg__actions">
                  <a
                    href={waLink(selected.phone, `Bonjour ${selected.name.split(' ')[0]}, RHEMA GROUP' revient vers vous concernant votre demande.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="adm-btn adm-btn--wa adm-btn--sm"
                  >
                    <WhatsAppIcon size={16} /> Répondre sur WhatsApp
                  </a>
                  <a href={telHref(selected.phone)} className="adm-btn adm-btn--soft adm-btn--sm">
                    <Phone size={15} aria-hidden="true" /> Appeler
                  </a>
                  {selected.email && (
                    <a href={`mailto:${selected.email}?subject=${encodeURIComponent("Votre demande auprès de RHEMA GROUP'")}`} className="adm-btn adm-btn--soft adm-btn--sm">
                      <Mail size={15} aria-hidden="true" /> Répondre par e-mail
                    </a>
                  )}
                </div>

                <div className="msg__status-row">
                  <span className="msg__status-label">Statut du message</span>
                  <div className="msg__status-btns" role="group" aria-label="Changer le statut du message">
                    {STATUS_ACTIONS.map((s) => {
                      const Icon = s.icon;
                      return (
                        <button
                          key={s.key}
                          type="button"
                          className={cx('msg__status-btn', selected.status === s.key && 'is-active', `is-${s.key}`)}
                          onClick={() => setStatus(selected, s.key)}
                          disabled={busy || selected.status === s.key}
                          aria-pressed={selected.status === s.key}
                        >
                          <Icon size={15} aria-hidden="true" /> {s.label}
                        </button>
                      );
                    })}
                  </div>
                  <button type="button" className="adm-btn adm-btn--ghost-danger adm-btn--sm msg__delete" onClick={() => remove(selected)} disabled={busy}>
                    <Trash2 size={15} aria-hidden="true" /> Supprimer
                  </button>
                </div>
              </article>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
