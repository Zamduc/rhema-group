import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  Clapperboard,
  HardHat,
  Home,
  Images,
  Layers,
  ListChecks,
  Phone,
  RotateCcw,
  Save,
  Scale,
  Settings,
  UserRound,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { cx } from '../lib/helpers.js';
import { ErrorState, Loading, useToast } from './ui.jsx';
import { GeneralTab, HeroTab, AboutTab, ServicesTab, WhyTab } from './ContentTabsA.jsx';
import { ProcessTab, EquipmentTab, GalleryFaqTab, VideoTab, ContactTab, LegalTab } from './ContentTabsB.jsx';

const TABS = [
  { key: 'general', label: 'Identité', icon: Settings, groups: ['general'], Component: GeneralTab, desc: 'Nom du site, logo textuel et accroches générales.' },
  { key: 'hero', label: 'Accueil', icon: Home, groups: ['hero'], Component: HeroTab, desc: 'Grand titre, texte de présentation et boutons de la page d’accueil.' },
  { key: 'about', label: 'À propos', icon: UserRound, groups: ['about', 'stats'], Component: AboutTab, desc: 'Présentation de l’entreprise, mission, photos et chiffres clés.' },
  { key: 'services', label: 'Section Services', icon: Layers, groups: ['titles'], Component: ServicesTab, desc: 'Titres et introduction de la section Services.' },
  { key: 'why', label: 'Pourquoi nous', icon: Award, groups: ['titles', 'reasons', 'engagements'], Component: WhyTab, desc: 'Raisons de vous choisir et engagements de l’entreprise.' },
  { key: 'process', label: 'Méthode', icon: ListChecks, groups: ['titles', 'process'], Component: ProcessTab, desc: 'Les étapes de votre méthode de travail.' },
  { key: 'equipment', label: 'Équipements', icon: HardHat, groups: ['equipment'], Component: EquipmentTab, desc: 'Équipements de protection individuelle et matériel professionnel.' },
  { key: 'gallery', label: 'Réalisations & FAQ', icon: Images, groups: ['titles', 'faq'], Component: GalleryFaqTab, desc: 'Textes de la galerie et questions fréquentes.' },
  { key: 'video', label: 'Vidéo', icon: Clapperboard, groups: ['video'], Component: VideoTab, desc: 'Film de présentation : titre, description, vidéo et affiche.' },
  { key: 'contact', label: 'Contact', icon: Phone, groups: ['contact'], Component: ContactTab, desc: 'Coordonnées, téléphones, WhatsApp et adresse.' },
  { key: 'legal', label: 'Légal & réseaux', icon: Scale, groups: ['legal', 'social'], Component: LegalTab, desc: 'Mentions légales et liens vers les réseaux sociaux.' },
];

const trim = (v) => String(v ?? '').trim();

/** Nettoie les valeurs avant enregistrement (supprime les lignes laissées vides). */
function prepare(group, value) {
  switch (group) {
    case 'stats':
      return (value || [])
        .filter((i) => trim(i.value) || trim(i.label))
        .map((i) => ({ value: trim(i.value), label: trim(i.label) }));
    case 'reasons':
      return (value || [])
        .filter((i) => trim(i.title) || trim(i.text))
        .map((i) => ({ icon: i.icon || 'sparkles', title: trim(i.title), text: trim(i.text) }));
    case 'process':
      return (value || [])
        .filter((i) => trim(i.title) || trim(i.text))
        .map((i) => ({ title: trim(i.title), text: trim(i.text) }));
    case 'faq':
      return (value || [])
        .filter((i) => trim(i.q) || trim(i.a))
        .map((i) => ({ q: trim(i.q), a: trim(i.a) }));
    case 'engagements':
      return (value || []).map(trim).filter(Boolean);
    case 'social':
      return (value || [])
        .filter((i) => trim(i.url) || trim(i.label))
        .map((i) => ({ label: trim(i.label), url: trim(i.url) }));
    case 'about': {
      const paragraphs = (value.paragraphs || []).map(trim).filter(Boolean);
      return { ...value, paragraphs };
    }
    case 'hero': {
      const bullets = (value.bullets || []).map(trim).filter(Boolean);
      return { ...value, bullets };
    }
    case 'equipment': {
      return {
        ...value,
        epi: (value.epi || []).map(trim).filter(Boolean),
        tools: (value.tools || []).map(trim).filter(Boolean),
      };
    }
    case 'contact': {
      const phones = (value.phones || [])
        .filter((p) => trim(p.raw) || trim(p.display))
        .map((p) => ({ label: trim(p.label), raw: trim(p.raw), display: trim(p.display) }));
      return { ...value, phones };
    }
    default:
      return value;
  }
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export default function ContentAdmin() {
  const toast = useToast();
  const [saved, setSaved] = useState(null);
  const [draft, setDraft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('general');
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    api('/api/admin/content')
      .then((data) => {
        const settings = structuredClone(data.settings || {});
        setSaved(settings);
        setDraft(structuredClone(settings));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const dirtyGroups = useMemo(() => {
    if (!saved || !draft) return [];
    return Object.keys(saved).filter((g) => !same(prepare(g, draft[g]), saved[g]));
  }, [saved, draft]);

  const hasDirty = dirtyGroups.length > 0;

  const dirtyByTab = useMemo(() => {
    const map = {};
    TABS.forEach((t) => {
      map[t.key] = t.groups.some((g) => dirtyGroups.includes(g));
    });
    return map;
  }, [dirtyGroups]);

  useEffect(() => {
    if (!hasDirty) return undefined;
    const handler = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [hasDirty]);

  const setGroup = useCallback((group, value) => {
    setDraft((d) => ({ ...d, [group]: value }));
  }, []);

  const setObj = useCallback((group, key, value) => {
    setDraft((d) => ({ ...d, [group]: { ...d[group], [key]: value } }));
  }, []);

  const reset = () => {
    if (!hasDirty) return;
    const ok = window.confirm('Annuler toutes les modifications non enregistrées ?');
    if (!ok) return;
    setDraft(structuredClone(saved));
    toast('Modifications non enregistrées annulées.', 'info');
  };

  const saveAll = async () => {
    if (!hasDirty || saving) return;
    setSaving(true);
    try {
      const nextSaved = { ...saved };
      for (const group of dirtyGroups) {
        const value = prepare(group, draft[group]);
        const data = await api(`/api/admin/settings/${group}`, { method: 'PUT', body: { value } });
        nextSaved[group] = data.value;
      }
      setSaved(nextSaved);
      setDraft(structuredClone(nextSaved));
      toast('Modifications enregistrées. Le site public est à jour.');
    } catch (err) {
      toast(`Enregistrement interrompu : ${err.message}`, 'error');
      load();
    } finally {
      setSaving(false);
    }
  };

  if (loading && !draft) return <Loading label="Chargement du contenu du site…" />;
  if (error && !draft) return <ErrorState message={error} onRetry={load} />;
  if (!draft) return null;

  const current = TABS.find((t) => t.key === tab) || TABS[0];
  const Component = current.Component;

  return (
    <div className="cnt">
      <div className="cnt__intro">
        <div>
          <h2>Contenu du site</h2>
          <p>
            Modifiez les textes, photos et informations de chaque section. Vos changements sont conservés en brouillon jusqu’à
            l’enregistrement, puis publiés immédiatement.
          </p>
        </div>
      </div>

      <div className="cnt__tabs" role="tablist" aria-label="Sections du site">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              id={`cnt-tab-${t.key}`}
              aria-selected={tab === t.key}
              aria-controls="cnt-panel"
              className={cx('cnt__tab', tab === t.key && 'is-active', dirtyByTab[t.key] && 'has-dirty')}
              onClick={() => setTab(t.key)}
            >
              <Icon size={16} aria-hidden="true" />
              {t.label}
              {dirtyByTab[t.key] && <span className="cnt__tab-dot" aria-label="Modifications non enregistrées" />}
            </button>
          );
        })}
      </div>

      <section className="adm-card cnt__panel" id="cnt-panel" role="tabpanel" aria-labelledby={`cnt-tab-${current.key}`} key={current.key}>
        <header className="cnt__panel-head">
          <h3>{current.label}</h3>
          <p>{current.desc}</p>
        </header>
        <Component s={draft} setObj={setObj} setGroup={setGroup} />
      </section>

      {hasDirty && (
        <div className="adm-savebar" role="region" aria-label="Modifications en attente">
          <div className="adm-savebar__text">
            <span className="adm-savebar__dot" aria-hidden="true" />
            <strong>
              {dirtyGroups.length} section{dirtyGroups.length > 1 ? 's' : ''} modifiée{dirtyGroups.length > 1 ? 's' : ''}
            </strong>
            <em>non enregistrée{dirtyGroups.length > 1 ? 's' : ''}</em>
          </div>
          <div className="adm-savebar__actions">
            <button type="button" className="adm-btn adm-btn--ghost-light adm-btn--sm" onClick={reset} disabled={saving}>
              <RotateCcw size={15} aria-hidden="true" /> Annuler
            </button>
            <button type="button" className="adm-btn adm-btn--lime adm-btn--sm" onClick={saveAll} disabled={saving}>
              <Save size={16} aria-hidden="true" /> {saving ? 'Enregistrement…' : 'Enregistrer et publier'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
