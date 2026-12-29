import { Field, IconPicker, ImagePicker, ChipsInput } from './ui.jsx';
import { ParagraphsField, Repeatable } from './ContentParts.jsx';

export function GeneralTab({ s, setObj }) {
  const g = s.general;
  return (
    <div className="adm-form">
      <Field label="Nom du site" htmlFor="g-siteName" hint="Affiché dans le pied de page et les mentions.">
        <input id="g-siteName" type="text" value={g.siteName} onChange={(e) => setObj('general', 'siteName', e.target.value)} maxLength={80} />
      </Field>
      <div className="adm-form__grid adm-form__grid--2">
        <Field label="Texte du logo" htmlFor="g-logoText" hint="Nom affiché à côté du logotype.">
          <input id="g-logoText" type="text" value={g.logoText} onChange={(e) => setObj('general', 'logoText', e.target.value)} maxLength={80} />
        </Field>
        <Field label="Accroche (badge du héros)" htmlFor="g-tagline" hint="Courte ligne affichée en haut de la page d’accueil.">
          <input id="g-tagline" type="text" value={g.tagline} onChange={(e) => setObj('general', 'tagline', e.target.value)} maxLength={140} />
        </Field>
      </div>
      <Field label="Baseline" htmlFor="g-baseline" hint="Phrase de présentation reprise dans le pied de page.">
        <textarea id="g-baseline" rows={2} value={g.baseline} onChange={(e) => setObj('general', 'baseline', e.target.value)} maxLength={220} />
      </Field>
    </div>
  );
}

export function HeroTab({ s, setObj }) {
  const h = s.hero;
  return (
    <div className="adm-form">
      <div className="adm-form__grid adm-form__grid--2">
        <Field label="Sur-titre" htmlFor="h-eyebrow" hint="Petite ligne au-dessus du grand titre.">
          <input id="h-eyebrow" type="text" value={h.eyebrow} onChange={(e) => setObj('hero', 'eyebrow', e.target.value)} maxLength={80} />
        </Field>
        <Field label="Libellé de la vidéo" htmlFor="h-videoLabel" hint="Affiché sur la carte vidéo du héros.">
          <input id="h-videoLabel" type="text" value={h.videoLabel} onChange={(e) => setObj('hero', 'videoLabel', e.target.value)} maxLength={80} />
        </Field>
      </div>
      <div className="adm-form__grid adm-form__grid--2">
        <Field label="Titre — 1re ligne" htmlFor="h-titleMain">
          <input id="h-titleMain" type="text" value={h.titleMain} onChange={(e) => setObj('hero', 'titleMain', e.target.value)} maxLength={60} />
        </Field>
        <Field label="Titre — 2e ligne (colorée)" htmlFor="h-titleAccent">
          <input id="h-titleAccent" type="text" value={h.titleAccent} onChange={(e) => setObj('hero', 'titleAccent', e.target.value)} maxLength={80} />
        </Field>
      </div>
      <Field label="Texte de présentation" htmlFor="h-description">
        <textarea id="h-description" rows={4} value={h.description} onChange={(e) => setObj('hero', 'description', e.target.value)} maxLength={600} />
      </Field>
      <div className="adm-form__grid adm-form__grid--2">
        <Field label="Bouton principal" htmlFor="h-primaryCta">
          <input id="h-primaryCta" type="text" value={h.primaryCta} onChange={(e) => setObj('hero', 'primaryCta', e.target.value)} maxLength={40} />
        </Field>
        <Field label="Bouton secondaire" htmlFor="h-secondaryCta">
          <input id="h-secondaryCta" type="text" value={h.secondaryCta} onChange={(e) => setObj('hero', 'secondaryCta', e.target.value)} maxLength={40} />
        </Field>
      </div>
      <Field label="Points forts (sous les boutons)" hint="Trois petites phrases avec icônes. Entrée pour ajouter.">
        <ChipsInput value={h.bullets} onChange={(v) => setObj('hero', 'bullets', v)} placeholder="Ex. Interventions partout au Congo" />
      </Field>
    </div>
  );
}

export function AboutTab({ s, setObj, setGroup }) {
  const a = s.about;
  return (
    <div className="adm-form">
      <div className="adm-form__grid adm-form__grid--2">
        <Field label="Sur-titre" htmlFor="a-eyebrow">
          <input id="a-eyebrow" type="text" value={a.eyebrow} onChange={(e) => setObj('about', 'eyebrow', e.target.value)} maxLength={80} />
        </Field>
        <Field label="Titre de la section" htmlFor="a-title">
          <input id="a-title" type="text" value={a.title} onChange={(e) => setObj('about', 'title', e.target.value)} maxLength={140} />
        </Field>
      </div>

      <ParagraphsField
        label="Paragraphes de présentation"
        hint="Un champ par paragraphe. Vous pouvez en ajouter ou en retirer."
        value={a.paragraphs}
        onChange={(v) => setObj('about', 'paragraphs', v)}
      />

      <div className="adm-form__grid adm-form__grid--2">
        <Field label="Titre de l’encadré mission" htmlFor="a-missionTitle">
          <input id="a-missionTitle" type="text" value={a.missionTitle} onChange={(e) => setObj('about', 'missionTitle', e.target.value)} maxLength={60} />
        </Field>
        <Field label="Texte de l’encadré mission" htmlFor="a-missionText">
          <textarea id="a-missionText" rows={3} value={a.missionText} onChange={(e) => setObj('about', 'missionText', e.target.value)} maxLength={400} />
        </Field>
      </div>

      <div className="adm-subcard">
        <h3 className="adm-subcard__title">Photos de la section</h3>
        <ImagePicker
          value={a.imageMain}
          onChange={(v) => setObj('about', 'imageMain', v)}
          label="Photo principale (format paysage)"
          recommended="Utilisez de préférence une photo d’équipe."
        />
        <ImagePicker
          value={a.imageSecondary}
          onChange={(v) => setObj('about', 'imageSecondary', v)}
          label="Photo secondaire (format portrait)"
          recommended="Affichée en médaillon superposé."
        />
      </div>

      <div className="adm-subcard">
        <h3 className="adm-subcard__title">Chiffres clés</h3>
        <Repeatable
          items={s.stats}
          onChange={(v) => setGroup('stats', v)}
          blank={{ value: '', label: '' }}
          addLabel="Ajouter un chiffre clé"
          itemTitle="Chiffre clé"
          hint="Affichés dans le bandeau sombre sous la section À propos. 4 éléments maximum pour un rendu optimal."
        >
          {(item, patch, i) => (
            <div className="adm-form__grid adm-form__grid--2">
              <Field label="Valeur" htmlFor={`stat-v-${i}`}>
                <input id={`stat-v-${i}`} type="text" value={item.value} onChange={(e) => patch({ value: e.target.value })} placeholder="Ex. 6" maxLength={20} />
              </Field>
              <Field label="Libellé" htmlFor={`stat-l-${i}`}>
                <input id={`stat-l-${i}`} type="text" value={item.label} onChange={(e) => patch({ label: e.target.value })} placeholder="Ex. domaines d’expertise" maxLength={80} />
              </Field>
            </div>
          )}
        </Repeatable>
      </div>
    </div>
  );
}

export function ServicesTab({ s, setObj }) {
  const t = s.titles;
  return (
    <div className="adm-form">
      <div className="adm-info">
        Les fiches services (titres, descriptions, photos, ordre d’affichage) se gèrent dans l’onglet <strong>Services</strong> du menu
        principal. Vous pouvez ici modifier le titre et l’introduction de la section.
      </div>
      <Field label="Sur-titre de la section" htmlFor="t-servicesEyebrow">
        <input id="t-servicesEyebrow" type="text" value={t.servicesEyebrow} onChange={(e) => setObj('titles', 'servicesEyebrow', e.target.value)} maxLength={60} />
      </Field>
      <Field label="Titre de la section" htmlFor="t-servicesTitle">
        <input id="t-servicesTitle" type="text" value={t.servicesTitle} onChange={(e) => setObj('titles', 'servicesTitle', e.target.value)} maxLength={140} />
      </Field>
      <Field label="Introduction" htmlFor="t-servicesIntro">
        <textarea id="t-servicesIntro" rows={3} value={t.servicesIntro} onChange={(e) => setObj('titles', 'servicesIntro', e.target.value)} maxLength={500} />
      </Field>
    </div>
  );
}

export function WhyTab({ s, setObj, setGroup }) {
  const t = s.titles;
  const engagements = (s.engagements || []).map((text) => ({ text }));
  return (
    <div className="adm-form">
      <div className="adm-form__grid adm-form__grid--2">
        <Field label="Sur-titre" htmlFor="t-whyEyebrow">
          <input id="t-whyEyebrow" type="text" value={t.whyEyebrow} onChange={(e) => setObj('titles', 'whyEyebrow', e.target.value)} maxLength={60} />
        </Field>
        <Field label="Introduction (encadré à droite)" htmlFor="t-whyIntro">
          <textarea id="t-whyIntro" rows={2} value={t.whyIntro} onChange={(e) => setObj('titles', 'whyIntro', e.target.value)} maxLength={400} />
        </Field>
      </div>
      <Field label="Titre de la section" htmlFor="t-whyTitle">
        <input id="t-whyTitle" type="text" value={t.whyTitle} onChange={(e) => setObj('titles', 'whyTitle', e.target.value)} maxLength={140} />
      </Field>

      <div className="adm-subcard">
        <h3 className="adm-subcard__title">Raisons de nous choisir</h3>
        <Repeatable
          items={s.reasons}
          onChange={(v) => setGroup('reasons', v)}
          blank={{ icon: 'sparkles', title: '', text: '' }}
          addLabel="Ajouter une raison"
          itemTitle="Raison"
          hint="Chaque raison s’affiche sous forme de carte avec une icône. La 8e carte est remplacée par un bouton de contact."
        >
          {(item, patch, i) => (
            <>
              <div className="adm-form__grid adm-form__grid--2">
                <Field label="Titre" htmlFor={`reason-title-${i}`}>
                  <input id={`reason-title-${i}`} type="text" value={item.title} onChange={(e) => patch({ title: e.target.value })} placeholder="Ex. Un travail soigné et de qualité" maxLength={120} />
                </Field>
                <div className="adm-field">
                  <label htmlFor={`reason-icon-${i}`}>Icône</label>
                  <IconPicker id={`reason-icon-${i}`} value={item.icon} onChange={(v) => patch({ icon: v })} />
                </div>
              </div>
              <Field label="Texte">
                <textarea rows={3} value={item.text} onChange={(e) => patch({ text: e.target.value })} maxLength={400} />
              </Field>
            </>
          )}
        </Repeatable>
      </div>

      <div className="adm-subcard">
        <h3 className="adm-subcard__title">Nos engagements</h3>
        <Repeatable
          items={engagements}
          onChange={(v) => setGroup('engagements', v.map((it) => it.text))}
          blank={{ text: '' }}
          addLabel="Ajouter un engagement"
          itemTitle="Engagement"
          hint="Engagements affichés avec une coche verte."
        >
          {(item, patch) => (
            <Field label="Engagement">
              <textarea rows={2} value={item.text} onChange={(e) => patch({ text: e.target.value })} maxLength={300} />
            </Field>
          )}
        </Repeatable>
      </div>
    </div>
  );
}
