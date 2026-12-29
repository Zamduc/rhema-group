import { Field, ImagePicker, ChipsInput, VideoPicker } from './ui.jsx';
import { Repeatable } from './ContentParts.jsx';

export function ProcessTab({ s, setObj, setGroup }) {
  const t = s.titles;
  return (
    <div className="adm-form">
      <div className="adm-form__grid adm-form__grid--2">
        <Field label="Sur-titre" htmlFor="t-processEyebrow">
          <input id="t-processEyebrow" type="text" value={t.processEyebrow} onChange={(e) => setObj('titles', 'processEyebrow', e.target.value)} maxLength={60} />
        </Field>
        <Field label="Titre de la section" htmlFor="t-processTitle">
          <input id="t-processTitle" type="text" value={t.processTitle} onChange={(e) => setObj('titles', 'processTitle', e.target.value)} maxLength={140} />
        </Field>
      </div>
      <Field label="Introduction" htmlFor="t-processIntro">
        <textarea id="t-processIntro" rows={2} value={t.processIntro} onChange={(e) => setObj('titles', 'processIntro', e.target.value)} maxLength={400} />
      </Field>

      <div className="adm-subcard">
        <h3 className="adm-subcard__title">Étapes de la méthode</h3>
        <Repeatable
          items={s.process}
          onChange={(v) => setGroup('process', v)}
          blank={{ title: '', text: '' }}
          addLabel="Ajouter une étape"
          itemTitle="Étape"
          hint="4 étapes est l’idéal pour un affichage sur une seule ligne sur ordinateur."
        >
          {(item, patch, i) => (
            <>
              <Field label="Titre de l’étape" htmlFor={`step-title-${i}`}>
                <input id={`step-title-${i}`} type="text" value={item.title} onChange={(e) => patch({ title: e.target.value })} placeholder="Ex. Prise de contact" maxLength={80} />
              </Field>
              <Field label="Description">
                <textarea rows={3} value={item.text} onChange={(e) => patch({ text: e.target.value })} maxLength={400} />
              </Field>
            </>
          )}
        </Repeatable>
      </div>
    </div>
  );
}

export function EquipmentTab({ s, setObj }) {
  const eq = s.equipment;
  return (
    <div className="adm-form">
      <Field label="Titre de la section" htmlFor="eq-title">
        <input id="eq-title" type="text" value={eq.title} onChange={(e) => setObj('equipment', 'title', e.target.value)} maxLength={140} />
      </Field>
      <Field label="Introduction" htmlFor="eq-intro">
        <textarea id="eq-intro" rows={3} value={eq.intro} onChange={(e) => setObj('equipment', 'intro', e.target.value)} maxLength={500} />
      </Field>
      <Field
        label="Équipements de protection individuelle (EPI)"
        hint="Chaque élément s’affiche dans la liste numérotée. Entrée ou virgule pour ajouter."
      >
        <ChipsInput value={eq.epi} onChange={(v) => setObj('equipment', 'epi', v)} placeholder="Ex. Casques de protection…" />
      </Field>
      <Field
        label="Matériel professionnel"
        hint="Affiché sous forme d’étiquettes. Entrée ou virgule pour ajouter."
      >
        <ChipsInput value={eq.tools} onChange={(v) => setObj('equipment', 'tools', v)} placeholder="Ex. Tondeuses Honda…" />
      </Field>
    </div>
  );
}

export function GalleryFaqTab({ s, setObj, setGroup }) {
  const t = s.titles;
  return (
    <div className="adm-form">
      <div className="adm-subcard">
        <h3 className="adm-subcard__title">Section « Réalisations »</h3>
        <Field label="Sur-titre" htmlFor="t-galleryEyebrow">
          <input id="t-galleryEyebrow" type="text" value={t.galleryEyebrow} onChange={(e) => setObj('titles', 'galleryEyebrow', e.target.value)} maxLength={60} />
        </Field>
        <Field label="Titre" htmlFor="t-galleryTitle">
          <input id="t-galleryTitle" type="text" value={t.galleryTitle} onChange={(e) => setObj('titles', 'galleryTitle', e.target.value)} maxLength={140} />
        </Field>
        <Field label="Introduction" htmlFor="t-galleryIntro">
          <textarea id="t-galleryIntro" rows={2} value={t.galleryIntro} onChange={(e) => setObj('titles', 'galleryIntro', e.target.value)} maxLength={400} />
        </Field>
        <div className="adm-info">
          Les photos de cette section s’ajoutent et se réorganisent depuis l’onglet <strong>Galerie</strong> du menu principal.
        </div>
      </div>

      <div className="adm-subcard">
        <h3 className="adm-subcard__title">Questions fréquentes</h3>
        <div className="adm-form__grid adm-form__grid--2">
          <Field label="Sur-titre" htmlFor="t-faqEyebrow">
            <input id="t-faqEyebrow" type="text" value={t.faqEyebrow} onChange={(e) => setObj('titles', 'faqEyebrow', e.target.value)} maxLength={60} />
          </Field>
          <Field label="Titre" htmlFor="t-faqTitle">
            <input id="t-faqTitle" type="text" value={t.faqTitle} onChange={(e) => setObj('titles', 'faqTitle', e.target.value)} maxLength={140} />
          </Field>
        </div>
        <Repeatable
          items={s.faq}
          onChange={(v) => setGroup('faq', v)}
          blank={{ q: '', a: '' }}
          addLabel="Ajouter une question"
          itemTitle="Question"
        >
          {(item, patch, i) => (
            <>
              <Field label="Question" htmlFor={`faq-q-${i}`}>
                <input id={`faq-q-${i}`} type="text" value={item.q} onChange={(e) => patch({ q: e.target.value })} maxLength={220} />
              </Field>
              <Field label="Réponse">
                <textarea rows={3} value={item.a} onChange={(e) => patch({ a: e.target.value })} maxLength={1200} />
              </Field>
            </>
          )}
        </Repeatable>
      </div>
    </div>
  );
}

export function VideoTab({ s, setObj }) {
  const v = s.video;
  return (
    <div className="adm-form">
      <div className="adm-form__grid adm-form__grid--2">
        <Field label="Titre de la section" htmlFor="v-title">
          <input id="v-title" type="text" value={v.title} onChange={(e) => setObj('video', 'title', e.target.value)} maxLength={140} />
        </Field>
        <Field label="Durée affichée" htmlFor="v-duration" hint="Pastille sur la vidéo, ex. « 41 s ».">
          <input id="v-duration" type="text" value={v.duration} onChange={(e) => setObj('video', 'duration', e.target.value)} maxLength={12} />
        </Field>
      </div>
      <Field label="Description" htmlFor="v-description">
        <textarea id="v-description" rows={3} value={v.description} onChange={(e) => setObj('video', 'description', e.target.value)} maxLength={600} />
      </Field>
      <Field label="Note sous les boutons" htmlFor="v-note">
        <input id="v-note" type="text" value={v.note} onChange={(e) => setObj('video', 'note', e.target.value)} maxLength={200} />
      </Field>

      <div className="adm-subcard">
        <h3 className="adm-subcard__title">Fichiers vidéo</h3>
        <div className="adm-info">
          Cette vidéo est utilisée à deux endroits : le lecteur de la section « Vidéo » et l’animation en arrière-plan du téléphone
          en haut de la page d’accueil. Après avoir remplacé la vidéo, pensez à mettre à jour l’image d’affiche (capture d’écran de la
          nouvelle vidéo) pour un rendu homogène.
        </div>
        <VideoPicker value={v.url} onChange={(val) => setObj('video', 'url', val)} />
        <ImagePicker
          value={v.poster}
          onChange={(val) => setObj('video', 'poster', val)}
          label="Image d’affiche (poster)"
          hint="Image affichée avant la lecture de la vidéo — JPG ou WebP, format vertical 9:16 conseillé."
        />
      </div>
    </div>
  );
}

export function ContactTab({ s, setObj, setGroup }) {
  const c = s.contact;
  return (
    <div className="adm-form">
      <div className="adm-form__grid adm-form__grid--2">
        <Field label="Sur-titre" htmlFor="c-eyebrow">
          <input id="c-eyebrow" type="text" value={c.eyebrow} onChange={(e) => setObj('contact', 'eyebrow', e.target.value)} maxLength={60} />
        </Field>
        <Field label="Titre de la section" htmlFor="c-title">
          <input id="c-title" type="text" value={c.title} onChange={(e) => setObj('contact', 'title', e.target.value)} maxLength={140} />
        </Field>
      </div>
      <Field label="Introduction" htmlFor="c-intro">
        <textarea id="c-intro" rows={3} value={c.intro} onChange={(e) => setObj('contact', 'intro', e.target.value)} maxLength={500} />
      </Field>

      <div className="adm-subcard">
        <h3 className="adm-subcard__title">Numéros de téléphone</h3>
        <Repeatable
          items={c.phones}
          onChange={(v) => setGroup('contact', { ...c, phones: v })}
          blank={{ label: '', raw: '', display: '' }}
          addLabel="Ajouter un numéro"
          itemTitle="Numéro"
          hint="Le libellé et le numéro affiché sont visibles par les visiteurs ; le numéro brut sert au lien d’appel direct."
        >
          {(item, patch) => (
            <div className="adm-form__grid adm-form__grid--3">
              <Field label="Libellé">
                <input type="text" value={item.label} onChange={(e) => patch({ label: e.target.value })} placeholder="Ex. Congo — mobile 1" maxLength={60} />
              </Field>
              <Field label="Numéro affiché">
                <input type="text" value={item.display} onChange={(e) => patch({ display: e.target.value })} placeholder="Ex. +242 06 644 03 67" maxLength={30} />
              </Field>
              <Field label="Numéro pour l’appel" hint="Format international, sans espace.">
                <input type="text" value={item.raw} onChange={(e) => patch({ raw: e.target.value })} placeholder="+242066440367" maxLength={20} />
              </Field>
            </div>
          )}
        </Repeatable>
      </div>

      <div className="adm-form__grid adm-form__grid--2">
        <Field label="Numéro WhatsApp Business" htmlFor="c-whatsapp" hint="Chiffres uniquement, avec indicatif pays (ex. 242066440367).">
          <input id="c-whatsapp" type="text" inputMode="numeric" value={c.whatsapp} onChange={(e) => setObj('contact', 'whatsapp', e.target.value.replace(/[^0-9]/g, ''))} maxLength={18} />
        </Field>
        <Field label="Adresse e-mail de contact (facultative)" htmlFor="c-email" hint="Laissez vide pour masquer l’e-mail sur le site.">
          <input id="c-email" type="email" value={c.email} onChange={(e) => setObj('contact', 'email', e.target.value)} placeholder="contact@rhemagroup.cg" maxLength={120} />
        </Field>
      </div>

      <div className="adm-form__grid adm-form__grid--2">
        <Field label="Adresse du siège" htmlFor="c-address">
          <input id="c-address" type="text" value={c.address} onChange={(e) => setObj('contact', 'address', e.target.value)} maxLength={200} />
        </Field>
        <Field label="Ville" htmlFor="c-city">
          <input id="c-city" type="text" value={c.city} onChange={(e) => setObj('contact', 'city', e.target.value)} maxLength={60} />
        </Field>
      </div>
      <Field label="Mention sous le formulaire" htmlFor="c-formNote">
        <input id="c-formNote" type="text" value={c.formNote} onChange={(e) => setObj('contact', 'formNote', e.target.value)} maxLength={220} />
      </Field>
    </div>
  );
}

export function LegalTab({ s, setObj, setGroup }) {
  const l = s.legal;
  return (
    <div className="adm-form">
      <div className="adm-subcard">
        <h3 className="adm-subcard__title">Informations légales</h3>
        <p className="adm-repeat__hint">Ces informations s’affichent dans le pied de page du site.</p>
        <div className="adm-form__grid adm-form__grid--2">
          <Field label="Dénomination" htmlFor="l-denomination">
            <input id="l-denomination" type="text" value={l.denomination} onChange={(e) => setObj('legal', 'denomination', e.target.value)} maxLength={120} />
          </Field>
          <Field label="Forme juridique" htmlFor="l-forme">
            <input id="l-forme" type="text" value={l.forme} onChange={(e) => setObj('legal', 'forme', e.target.value)} maxLength={60} />
          </Field>
          <Field label="Capital social" htmlFor="l-capital">
            <input id="l-capital" type="text" value={l.capital} onChange={(e) => setObj('legal', 'capital', e.target.value)} maxLength={60} />
          </Field>
          <Field label="Siège social" htmlFor="l-siege">
            <input id="l-siege" type="text" value={l.siege} onChange={(e) => setObj('legal', 'siege', e.target.value)} maxLength={160} />
          </Field>
          <Field label="RCCM" htmlFor="l-rccm">
            <input id="l-rccm" type="text" value={l.rccm} onChange={(e) => setObj('legal', 'rccm', e.target.value)} maxLength={60} />
          </Field>
          <Field label="NIU" htmlFor="l-niu">
            <input id="l-niu" type="text" value={l.niu} onChange={(e) => setObj('legal', 'niu', e.target.value)} maxLength={60} />
          </Field>
          <Field label="N° SCIEN" htmlFor="l-scien">
            <input id="l-scien" type="text" value={l.scien} onChange={(e) => setObj('legal', 'scien', e.target.value)} maxLength={60} />
          </Field>
          <Field label="N° SCIET" htmlFor="l-sciet">
            <input id="l-sciet" type="text" value={l.sciet} onChange={(e) => setObj('legal', 'sciet', e.target.value)} maxLength={60} />
          </Field>
        </div>
      </div>

      <div className="adm-subcard">
        <h3 className="adm-subcard__title">Réseaux sociaux</h3>
        <Repeatable
          items={s.social}
          onChange={(v) => setGroup('social', v)}
          blank={{ label: '', url: '' }}
          addLabel="Ajouter un réseau social"
          itemTitle="Réseau social"
          hint="Ajoutez uniquement les adresses officielles de l’entreprise (Facebook, LinkedIn, Instagram…). Laissez vide si aucun compte n’existe."
        >
          {(item, patch) => (
            <div className="adm-form__grid adm-form__grid--2">
              <Field label="Nom affiché">
                <input type="text" value={item.label} onChange={(e) => patch({ label: e.target.value })} placeholder="Ex. Facebook" maxLength={40} />
              </Field>
              <Field label="Adresse du profil" hint="Doit commencer par https://">
                <input type="url" value={item.url} onChange={(e) => patch({ url: e.target.value })} placeholder="https://www.facebook.com/…" maxLength={300} />
              </Field>
            </div>
          )}
        </Repeatable>
      </div>
    </div>
  );
}
