import { useState } from 'react';
import { Eye, EyeOff, KeyRound, Save, ShieldCheck, UserRound } from 'lucide-react';
import { api } from '../lib/api.js';
import { Field, useToast } from './ui.jsx';

export default function Account({ user, onUserUpdate }) {
  const toast = useToast();
  const [name, setName] = useState(user.name || '');
  const [nameBusy, setNameBusy] = useState(false);
  const [nameError, setNameError] = useState('');

  const [pass, setPass] = useState({ current: '', next: '', confirm: '' });
  const [showPass, setShowPass] = useState(false);
  const [passErrors, setPassErrors] = useState({});
  const [passBusy, setPassBusy] = useState(false);

  const saveName = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setNameError('Le nom doit contenir au moins 2 caractères.');
      return;
    }
    setNameBusy(true);
    setNameError('');
    try {
      const data = await api('/api/auth/account', { method: 'PUT', body: { name: name.trim() } });
      onUserUpdate?.(data.user);
      toast('Votre nom a été mis à jour.');
    } catch (err) {
      setNameError(err.message);
      toast(err.message, 'error');
    } finally {
      setNameBusy(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!pass.current) errs.current = 'Saisissez votre mot de passe actuel.';
    if (pass.next.length < 8) errs.next = 'Le nouveau mot de passe doit contenir au moins 8 caractères.';
    if (pass.next !== pass.confirm) errs.confirm = 'Les deux mots de passe ne correspondent pas.';
    if (pass.current && pass.next && pass.current === pass.next) errs.next = 'Choisissez un mot de passe différent de l’actuel.';
    setPassErrors(errs);
    if (Object.keys(errs).length) return;
    setPassBusy(true);
    try {
      await api('/api/auth/account', { method: 'PUT', body: { currentPassword: pass.current, newPassword: pass.next } });
      setPass({ current: '', next: '', confirm: '' });
      toast('Mot de passe modifié. Utilisez-le lors de votre prochaine connexion.');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setPassBusy(false);
    }
  };

  const setP = (key) => (e) => {
    setPass((p) => ({ ...p, [key]: e.target.value }));
    if (passErrors[key]) setPassErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  return (
    <div className="acc">
      <section className="adm-card acc__card">
        <header className="acc__head">
          <span className="acc__icon">
            <UserRound size={21} aria-hidden="true" />
          </span>
          <div>
            <h2>Informations personnelles</h2>
            <p>Votre nom s’affiche dans l’espace de gestion (et sur les messages que vous laissez).</p>
          </div>
        </header>

        <form className="adm-form" onSubmit={saveName} noValidate>
          <div className="adm-form__grid adm-form__grid--2">
            <Field label="Nom affiché" htmlFor="acc-name" error={nameError}>
              <input id="acc-name" type="text" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />
            </Field>
            <Field label="Adresse e-mail (identifiant)" htmlFor="acc-email" hint="Contactez un administrateur pour changer d’adresse e-mail.">
              <input id="acc-email" type="email" value={user.email} disabled />
            </Field>
          </div>
          <div className="adm-form__actions">
            <button type="submit" className="adm-btn adm-btn--primary" disabled={nameBusy}>
              <Save size={17} aria-hidden="true" /> {nameBusy ? 'Enregistrement…' : 'Enregistrer mon nom'}
            </button>
          </div>
        </form>
      </section>

      <section className="adm-card acc__card">
        <header className="acc__head">
          <span className="acc__icon acc__icon--lime">
            <KeyRound size={21} aria-hidden="true" />
          </span>
          <div>
            <h2>Mot de passe</h2>
            <p>Choisissez un mot de passe fort et unique, d’au moins 8 caractères.</p>
          </div>
        </header>

        <form className="adm-form" onSubmit={savePassword} noValidate>
          <Field label="Mot de passe actuel" htmlFor="acc-current" required error={passErrors.current}>
            <div className="acc__pass">
              <input
                id="acc-current"
                type={showPass ? 'text' : 'password'}
                value={pass.current}
                onChange={setP('current')}
                autoComplete="current-password"
                placeholder="Votre mot de passe actuel"
              />
              <button
                type="button"
                className="acc__eye"
                onClick={() => setShowPass((s) => !s)}
                aria-label={showPass ? 'Masquer les mots de passe' : 'Afficher les mots de passe'}
              >
                {showPass ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            </div>
          </Field>

          <div className="adm-form__grid adm-form__grid--2">
            <Field label="Nouveau mot de passe" htmlFor="acc-next" required error={passErrors.next} hint="8 caractères minimum.">
              <input id="acc-next" type={showPass ? 'text' : 'password'} value={pass.next} onChange={setP('next')} autoComplete="new-password" />
            </Field>
            <Field label="Confirmer le nouveau mot de passe" htmlFor="acc-confirm" required error={passErrors.confirm}>
              <input id="acc-confirm" type={showPass ? 'text' : 'password'} value={pass.confirm} onChange={setP('confirm')} autoComplete="new-password" />
            </Field>
          </div>

          <div className="adm-form__actions">
            <button type="submit" className="adm-btn adm-btn--primary" disabled={passBusy}>
              <ShieldCheck size={17} aria-hidden="true" /> {passBusy ? 'Modification…' : 'Modifier mon mot de passe'}
            </button>
          </div>
        </form>
      </section>

      <div className="adm-info">
        <ShieldCheck size={18} aria-hidden="true" />
        <span>
          Votre session reste active pendant 7 jours sur cet appareil. Sur un ordinateur partagé, pensez à cliquer sur « Se
          déconnecter » en quittant l’espace de gestion.
        </span>
      </div>
    </div>
  );
}
