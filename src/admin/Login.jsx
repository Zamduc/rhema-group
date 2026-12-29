import { useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, ShieldCheck, LoaderCircle, Layers, Users } from 'lucide-react';
import { api } from '../lib/api.js';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!email.trim() || !password) {
      setError('Merci de renseigner votre e-mail et votre mot de passe.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const data = await api('/api/auth/login', { method: 'POST', body: { email: email.trim(), password } });
      onLogin(data.user);
    } catch (err) {
      setError(err.message || 'Connexion impossible.');
      setBusy(false);
    }
  };

  return (
    <div className="login">
      <aside className="login__brand">
        <div className="login__brand-decor" aria-hidden="true">
          <span className="login__blob login__blob--a" />
          <span className="login__blob login__blob--b" />
        </div>

        <a href="/" className="login__logo" aria-label="RHEMA GROUP' — retour au site">
          <img src="/images/brand/logo-mark-white.webp" alt="" width="520" height="396" />
          <span>
            <strong>RHEMA GROUP'</strong>
            <em>Espace de gestion du site</em>
          </span>
        </a>

        <div className="login__pitch">
          <span className="login__eyebrow">Administration</span>
          <h1>Pilotez votre présence en ligne, en toute simplicité.</h1>
          <p>
            Mettez à jour vos prestations, vos photos et vos textes, suivez les demandes de devis reçues depuis le site
            et gardez votre vitrine à jour.
          </p>
          <ul>
            <li>
              <span><Layers size={19} aria-hidden="true" /></span>
              Services, galerie et contenus modifiables sans compétences techniques
            </li>
            <li>
              <span><Users size={19} aria-hidden="true" /></span>
              Demandes de devis centralisées et suivi de leur traitement
            </li>
            <li>
              <span><ShieldCheck size={19} aria-hidden="true" /></span>
              Accès sécurisé et comptes dédiés à chaque gestionnaire
            </li>
          </ul>
        </div>

        <p className="login__brand-foot">© {new Date().getFullYear()} RHEMA GROUP' — Nettoyage &amp; Environnement</p>
      </aside>

      <main className="login__main">
        <div className="login__card">
          <a href="/" className="login__back">
            <ArrowLeft size={16} aria-hidden="true" /> Retour au site
          </a>

          <div className="login__badge">
            <Lock size={15} aria-hidden="true" /> Connexion sécurisée
          </div>
          <h2>Bonjour,</h2>
          <p className="login__sub">Connectez-vous à votre espace de gestion.</p>

          <form onSubmit={onSubmit} className="login__form" noValidate>
            {error && (
              <div className="adm-alert adm-alert--error" role="alert">
                {error}
              </div>
            )}

            <div className="adm-field">
              <label htmlFor="login-email">Adresse e-mail</label>
              <input
                id="login-email"
                type="email"
                autoComplete="username"
                placeholder="vous@rhemagroup.cg"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoFocus
                required
              />
            </div>

            <div className="adm-field">
              <label htmlFor="login-password">Mot de passe</label>
              <div className="login__password">
                <input
                  id="login-password"
                  type={show ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Votre mot de passe"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="login__eye"
                  onClick={() => setShow((s) => !s)}
                  aria-label={show ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  title={show ? 'Masquer' : 'Afficher'}
                >
                  {show ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>
            </div>

            <button type="submit" className="adm-btn adm-btn--primary adm-btn--lg login__submit" disabled={busy}>
              {busy ? (
                <>
                  <LoaderCircle size={18} className="spin" aria-hidden="true" /> Connexion…
                </>
              ) : (
                <>
                  Se connecter <ArrowRight size={18} aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          <p className="login__help">
            Mot de passe oublié ? Contactez l’administrateur du site pour qu’il réinitialise votre accès.
          </p>
        </div>
      </main>
    </div>
  );
}
