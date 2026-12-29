import { useCallback, useEffect, useState } from 'react';
import { KeyRound, Pencil, Plus, Save, ShieldCheck, Trash2, UserCheck, UserX, Users } from 'lucide-react';
import { api } from '../lib/api.js';
import { cx, formatDate } from '../lib/helpers.js';
import { ErrorState, Field, Loading, Modal, Switch, useToast } from './ui.jsx';

const EMPTY = { name: '', email: '', password: '', role: 'editor' };

export default function UsersAdmin({ currentUser }) {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    api('/api/admin/users')
      .then((d) => setUsers(d.users || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const isSelf = editing && editing !== 'new' && editing.id === currentUser.id;

  const openNew = () => {
    setForm(EMPTY);
    setErrors({});
    setEditing('new');
  };

  const openEdit = (u) => {
    setForm({ name: u.name || '', email: u.email || '', password: '', role: u.role || 'editor', active: u.active ? 1 : 0 });
    setErrors({});
    setEditing(u);
  };

  const close = () => {
    if (saving) return;
    setEditing(null);
  };

  const setInput = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const save = async (e) => {
    e?.preventDefault();
    if (saving) return;
    const errs = {};
    if (form.name.trim().length < 2) errs.name = 'Le nom doit contenir au moins 2 caractères.';
    if (editing === 'new') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) errs.email = 'Indiquez une adresse e-mail valide.';
      if (form.password.length < 8) errs.password = 'Le mot de passe doit contenir au moins 8 caractères.';
    } else if (form.password && form.password.length < 8) {
      errs.password = 'Le nouveau mot de passe doit contenir au moins 8 caractères.';
    }
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      if (editing === 'new') {
        const data = await api('/api/admin/users', {
          method: 'POST',
          body: { name: form.name.trim(), email: form.email.trim(), password: form.password, role: form.role },
        });
        setUsers((list) => [...list, data.user]);
        toast(`Compte créé pour ${data.user.name}.`);
      } else {
        const body = {
          name: form.name.trim(),
          role: form.role,
          active: form.active ? 1 : 0,
        };
        if (form.password) body.password = form.password;
        const data = await api(`/api/admin/users/${editing.id}`, { method: 'PUT', body });
        setUsers((list) => list.map((u) => (u.id === editing.id ? data.user : u)));
        toast('Compte mis à jour.');
      }
      setEditing(null);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (u) => {
    if (u.id === currentUser.id) return;
    try {
      const data = await api(`/api/admin/users/${u.id}`, {
        method: 'PUT',
        body: { name: u.name, role: u.role, active: u.active ? 0 : 1 },
      });
      setUsers((list) => list.map((x) => (x.id === u.id ? data.user : x)));
      toast(data.user.active ? `Compte de ${u.name} réactivé.` : `Compte de ${u.name} désactivé.`);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const remove = async (u) => {
    const ok = window.confirm(
      `Supprimer définitivement le compte de ${u.name} (${u.email}) ? Cette personne ne pourra plus accéder à l’espace de gestion.`
    );
    if (!ok) return;
    try {
      await api(`/api/admin/users/${u.id}`, { method: 'DELETE' });
      setUsers((list) => list.filter((x) => x.id !== u.id));
      toast('Compte supprimé.');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  if (loading && !users.length) return <Loading label="Chargement des utilisateurs…" />;
  if (error && !users.length) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="adm-listpage">
      <div className="adm-pagehead">
        <div>
          <h2>Utilisateurs de l’espace de gestion</h2>
          <p>
            Créez un accès pour chaque gestionnaire, attribuez un rôle et désactivez un compte sans le supprimer. Les
            administrateurs gèrent aussi les utilisateurs ; les gestionnaires éditent le contenu du site.
          </p>
        </div>
        <button type="button" className="adm-btn adm-btn--primary" onClick={openNew}>
          <Plus size={18} aria-hidden="true" /> Nouvel utilisateur
        </button>
      </div>

      <div className="adm-card adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th scope="col">Utilisateur</th>
              <th scope="col">Rôle</th>
              <th scope="col">Statut</th>
              <th scope="col">Dernière connexion</th>
              <th scope="col">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className={cx(!u.active && 'is-inactive')}>
                <td>
                  <div className="adm-user">
                    <span className="adm-user__avatar" aria-hidden="true">
                      {(u.name || '?').charAt(0).toUpperCase()}
                    </span>
                    <span>
                      <strong>
                        {u.name}
                        {u.id === currentUser.id && <em className="adm-you">vous</em>}
                      </strong>
                      <em>{u.email}</em>
                    </span>
                  </div>
                </td>
                <td>
                  <span className={cx('adm-badge', u.role === 'admin' ? 'adm-badge--admin' : 'adm-badge--editor')}>
                    {u.role === 'admin' ? (
                      <>
                        <ShieldCheck size={13} aria-hidden="true" /> Administrateur
                      </>
                    ) : (
                      'Gestionnaire'
                    )}
                  </span>
                </td>
                <td>
                  <span className={cx('adm-badge', u.active ? 'adm-badge--publie' : 'adm-badge--masque')}>
                    {u.active ? 'Actif' : 'Désactivé'}
                  </span>
                </td>
                <td className="adm-table__muted">
                  {u.last_login ? formatDate(u.last_login) : 'Jamais'}
                  <em className="adm-table__sub">Créé le {formatDate(u.created_at)}</em>
                </td>
                <td>
                  <div className="adm-table__actions">
                    <button type="button" className="adm-icon-btn adm-icon-btn--sm" onClick={() => openEdit(u)} aria-label={`Modifier : ${u.name}`} title="Modifier">
                      <Pencil size={15} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="adm-icon-btn adm-icon-btn--sm"
                      onClick={() => toggleActive(u)}
                      disabled={u.id === currentUser.id}
                      aria-label={u.active ? `Désactiver : ${u.name}` : `Réactiver : ${u.name}`}
                      title={u.id === currentUser.id ? 'Vous ne pouvez pas désactiver votre propre compte' : u.active ? 'Désactiver le compte' : 'Réactiver le compte'}
                    >
                      {u.active ? <UserX size={15} aria-hidden="true" /> : <UserCheck size={15} aria-hidden="true" />}
                    </button>
                    <button
                      type="button"
                      className="adm-icon-btn adm-icon-btn--sm adm-icon-btn--danger"
                      onClick={() => remove(u)}
                      disabled={u.id === currentUser.id}
                      aria-label={`Supprimer : ${u.name}`}
                      title={u.id === currentUser.id ? 'Vous ne pouvez pas supprimer votre propre compte' : 'Supprimer le compte'}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="adm-info adm-info--spaced">
        <Users size={18} aria-hidden="true" />
        <span>
          <strong>Bonnes pratiques :</strong> une seule personne par compte, un mot de passe fort et unique d’au moins 8 caractères,
          et suppression immédiate des accès lorsqu’un gestionnaire quitte l’entreprise. Le dernier administrateur actif ne peut être
          ni désactivé, ni rétrogradé, ni supprimé.
        </span>
      </div>

      {editing && (
        <Modal
          title={editing === 'new' ? 'Nouvel utilisateur' : 'Modifier l’utilisateur'}
          subtitle={editing === 'new' ? 'La personne pourra se connecter sur /admin avec ces identifiants.' : editing.email}
          onClose={close}
          size="md"
          footer={
            <>
              <button type="button" className="adm-btn adm-btn--soft" onClick={close} disabled={saving}>
                Annuler
              </button>
              <button type="submit" form="user-form" className="adm-btn adm-btn--primary" disabled={saving}>
                <Save size={17} aria-hidden="true" /> {saving ? 'Enregistrement…' : editing === 'new' ? 'Créer le compte' : 'Enregistrer'}
              </button>
            </>
          }
        >
          <form id="user-form" className="adm-form" onSubmit={save} noValidate>
            <div className="adm-form__grid adm-form__grid--2">
              <Field label="Nom complet" htmlFor="u-name" required error={errors.name}>
                <input id="u-name" type="text" value={form.name} onChange={setInput('name')} placeholder="Ex. Awa Nkodia" maxLength={80} autoFocus />
              </Field>
              <Field label="Adresse e-mail" htmlFor="u-email" required error={errors.email} hint={editing === 'new' ? 'Servira d’identifiant de connexion.' : 'L’adresse e-mail ne peut pas être modifiée.'}>
                <input
                  id="u-email"
                  type="email"
                  value={form.email}
                  onChange={setInput('email')}
                  placeholder="prenom@rhemagroup.cg"
                  maxLength={120}
                  disabled={editing !== 'new'}
                  autoComplete="off"
                />
              </Field>
            </div>

            <div className="adm-form__grid adm-form__grid--2">
              <Field label="Rôle" htmlFor="u-role" hint={isSelf ? 'Vous ne pouvez pas modifier votre propre rôle.' : 'Un gestionnaire édite le contenu ; un administrateur gère aussi les comptes.'}>
                <select id="u-role" value={form.role} onChange={setInput('role')} disabled={isSelf}>
                  <option value="editor">Gestionnaire</option>
                  <option value="admin">Administrateur</option>
                </select>
              </Field>
              <Field
                label={editing === 'new' ? 'Mot de passe' : 'Nouveau mot de passe'}
                htmlFor="u-password"
                required={editing === 'new'}
                error={errors.password}
                hint={editing === 'new' ? '8 caractères minimum.' : 'Laissez vide pour conserver le mot de passe actuel.'}
              >
                <input
                  id="u-password"
                  type="password"
                  value={form.password}
                  onChange={setInput('password')}
                  placeholder={editing === 'new' ? '8 caractères minimum' : '••••••••'}
                  autoComplete="new-password"
                  maxLength={120}
                />
              </Field>
            </div>

            {editing !== 'new' && (
              <div className="adm-form__switchrow">
                <Switch
                  id="u-active"
                  checked={Boolean(form.active)}
                  onChange={(v) => setForm((f) => ({ ...f, active: v ? 1 : 0 }))}
                  label="Compte actif (peut se connecter à l’espace de gestion)"
                />
                {isSelf && <small className="adm-field__hint">Vous ne pouvez pas désactiver votre propre compte.</small>}
              </div>
            )}

            {editing === 'new' && (
              <div className="adm-info">
                <KeyRound size={18} aria-hidden="true" />
                <span>Communiquez ces identifiants de vive voix ou par un canal sûr, et invitez la personne à changer son mot de passe depuis « Mon compte ».</span>
              </div>
            )}
          </form>
        </Modal>
      )}
    </div>
  );
}
