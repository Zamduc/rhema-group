import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ExternalLink,
  FileText,
  Images,
  Inbox,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { cx } from '../lib/helpers.js';
import { ToastProvider, useToast } from './ui.jsx';
import Login from './Login.jsx';
import Overview from './Overview.jsx';
import Messages from './Messages.jsx';
import ServicesAdmin from './ServicesAdmin.jsx';
import GalleryAdmin from './GalleryAdmin.jsx';
import ContentAdmin from './ContentAdmin.jsx';
import UsersAdmin from './UsersAdmin.jsx';
import Account from './Account.jsx';

const VIEWS = [
  { key: 'overview', label: "Vue d'ensemble", icon: LayoutDashboard, title: "Vue d'ensemble" },
  { key: 'messages', label: 'Messages', icon: Inbox, title: 'Demandes de devis' },
  { key: 'services', label: 'Services', icon: Layers, title: 'Services' },
  { key: 'gallery', label: 'Galerie', icon: Images, title: 'Galerie photos' },
  { key: 'content', label: 'Contenu du site', icon: FileText, title: 'Contenu du site' },
  { key: 'users', label: 'Utilisateurs', icon: Users, title: 'Utilisateurs', adminOnly: true },
  { key: 'account', label: 'Mon compte', icon: UserCircle, title: 'Mon compte' },
];

function readHashView() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  return VIEWS.some((v) => v.key === hash) ? hash : 'overview';
}

function Shell({ user, onLogout, onUserUpdate }) {
  const toast = useToast();
  const isAdmin = user.role === 'admin';
  const [view, setView] = useState(readHashView);
  const [menuOpen, setMenuOpen] = useState(false);
  const [newMessages, setNewMessages] = useState(0);

  const visibleViews = useMemo(() => VIEWS.filter((v) => !v.adminOnly || isAdmin), [isAdmin]);
  const current = visibleViews.find((v) => v.key === view) || visibleViews[0];

  const loadBadge = useCallback(() => {
    api('/api/admin/overview')
      .then((d) => setNewMessages(d?.stats?.newMessages || 0))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadBadge();
  }, [loadBadge, view]);

  useEffect(() => {
    const onHash = () => {
      const next = readHashView();
      setView(next);
      setMenuOpen(false);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (current.key !== view) setView(current.key);
  }, [current.key, view]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const go = (key) => {
    window.location.hash = key === 'overview' ? '' : key;
    setView(key);
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  };

  const handleLogout = async () => {
    try {
      await api('/api/auth/logout', { method: 'POST' });
    } catch {
      /* la session est de toute façon effacée côté client */
    }
    toast('Vous êtes déconnecté.', 'info');
    onLogout();
  };

  const badge = newMessages > 99 ? '99+' : String(newMessages);
  const initial = (user.name || user.email || '?').trim().charAt(0).toUpperCase();

  return (
    <div className={cx('adm', menuOpen && 'adm--menu-open')}>
      <aside className="adm__sidebar" aria-label="Navigation de l'administration">
        <div className="adm__brand">
          <a href="/" className="adm__brand-link" aria-label="RHEMA GROUP' — site public">
            <img src="/images/brand/logo-mark-white.webp" alt="" width="520" height="396" />
            <span>
              <strong>RHEMA GROUP'</strong>
              <em>Espace de gestion</em>
            </span>
          </a>
          <button type="button" className="adm__sidebar-close" onClick={() => setMenuOpen(false)} aria-label="Fermer le menu">
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <nav className="adm__nav">
          <span className="adm__nav-label">Gestion du site</span>
          {visibleViews.slice(0, 5).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                className={cx('adm__nav-item', view === item.key && 'is-active')}
                onClick={() => go(item.key)}
                aria-current={view === item.key ? 'page' : undefined}
              >
                <Icon size={19} aria-hidden="true" />
                <span>{item.label}</span>
                {item.key === 'messages' && newMessages > 0 && (
                  <span className="adm__nav-badge" aria-label={`${newMessages} nouveau(x) message(s)`}>
                    {badge}
                  </span>
                )}
              </button>
            );
          })}

          <span className="adm__nav-label">Mon espace</span>
          {visibleViews.slice(5).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                className={cx('adm__nav-item', view === item.key && 'is-active')}
                onClick={() => go(item.key)}
                aria-current={view === item.key ? 'page' : undefined}
              >
                <Icon size={19} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="adm__side-foot">
          <a href="/" className="adm__side-link" target="_blank" rel="noopener noreferrer">
            <ExternalLink size={17} aria-hidden="true" /> Voir le site
          </a>
          <div className="adm__me">
            <span className="adm__avatar" aria-hidden="true">
              {initial}
            </span>
            <span className="adm__me-text">
              <strong>{user.name}</strong>
              <em>{user.role === 'admin' ? 'Administrateur' : 'Gestionnaire'}</em>
            </span>
            <button type="button" className="adm__logout" onClick={handleLogout} aria-label="Se déconnecter" title="Se déconnecter">
              <LogOut size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>

      <button type="button" className="adm__scrim" aria-label="Fermer le menu" onClick={() => setMenuOpen(false)} tabIndex={-1} />

      <div className="adm__main">
        <header className="adm__topbar">
          <button type="button" className="adm__burger" onClick={() => setMenuOpen(true)} aria-label="Ouvrir le menu">
            <Menu size={22} aria-hidden="true" />
          </button>
          <div className="adm__topbar-title">
            <h1>{current.title}</h1>
            <span>
              <ShieldCheck size={14} aria-hidden="true" /> Connecté en tant que {user.role === 'admin' ? 'administrateur' : 'gestionnaire'}
            </span>
          </div>
          <a href="/" target="_blank" rel="noopener noreferrer" className="adm-btn adm-btn--soft adm-btn--sm adm__topbar-site">
            <ExternalLink size={15} aria-hidden="true" /> Voir le site
          </a>
        </header>

        <main className="adm__content" id="adm-contenu">
          {view === 'overview' && <Overview user={user} onNavigate={go} refreshBadge={loadBadge} />}
          {view === 'messages' && <Messages onChanged={loadBadge} />}
          {view === 'services' && <ServicesAdmin onChanged={loadBadge} />}
          {view === 'gallery' && <GalleryAdmin onChanged={loadBadge} />}
          {view === 'content' && <ContentAdmin />}
          {view === 'users' && isAdmin && <UsersAdmin currentUser={user} />}
          {view === 'account' && <Account user={user} onUserUpdate={onUserUpdate} />}
        </main>
      </div>
    </div>
  );
}

export default function AdminApp() {
  const [user, setUser] = useState(undefined);

  useEffect(() => {
    let alive = true;
    api('/api/auth/me')
      .then((data) => {
        if (alive) setUser(data?.user || null);
      })
      .catch(() => {
        if (alive) setUser(null);
      });
    return () => {
      alive = false;
    };
  }, []);

  if (user === undefined) {
    return (
      <div className="adm-boot" role="status" aria-live="polite">
        <img src="/images/brand/logo-mark.webp" alt="" width="520" height="396" />
        <span>Chargement de l’espace de gestion…</span>
      </div>
    );
  }

  return (
    <ToastProvider>
      {user ? (
        <Shell user={user} onLogout={() => setUser(null)} onUserUpdate={(u) => setUser((prev) => ({ ...prev, ...u }))} />
      ) : (
        <Login onLogin={(u) => setUser(u)} />
      )}
    </ToastProvider>
  );
}
