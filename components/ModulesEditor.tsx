'use client';

import { useState, type ChangeEvent } from 'react';
import { createBrowserClient } from '@supabase/ssr';

type Ressource = { titre: string; type: string; url: string };
type Module = {
  id?: number;
  titre: string;
  duree: string;
  video: string;
  description?: string;
  ressources?: Ressource[];
};

const TYPES: { valeur: string; libelle: string }[] = [
  { valeur: 'guide', libelle: 'PDF / Guide' },
  { valeur: 'skill', libelle: 'Skill (fichier)' },
  { valeur: 'video', libelle: 'Vidéo' },
  { valeur: 'lien', libelle: 'Lien externe' },
];

const acceptPourType = (type: string) => {
  if (type === 'guide') return '.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.zip,application/pdf';
  if (type === 'skill') return '.zip,.md,.txt,.json,.pdf,.skill,text/markdown,text/plain,application/json,application/zip';
  if (type === 'video') return 'video/*';
  return '*/*';
};

const libelleBoutonUpload = (type: string) => {
  if (type === 'guide') return 'Importer un PDF / document';
  if (type === 'skill') return 'Importer un fichier Skill';
  if (type === 'video') return 'Importer une vidéo';
  return 'Importer un fichier';
};

const vide = (): Module => ({ titre: '', duree: '', video: '', description: '', ressources: [] });

// Éditeur de modules : permet d'ajouter un PDF ou un Skill directement depuis un fichier
// (stocké dans Supabase Storage) OU via un lien externe.
export default function ModulesEditor({ name = 'modules', initial }: { name?: string; initial?: Module[] }) {
  const [modules, setModules] = useState<Module[]>(
    initial && initial.length ? initial : [vide()]
  );
  const [enCours, setEnCours] = useState<Record<string, boolean>>({});
  const [erreurs, setErreurs] = useState<Record<string, string>>({});

  const modifier = (i: number, champ: keyof Module, valeur: string) =>
    setModules((m) => m.map((x, k) => (k === i ? { ...x, [champ]: valeur } : x)));
  const retirer = (i: number) => setModules((m) => m.filter((_, k) => k !== i));
  const ajouter = () => setModules((m) => [...m, vide()]);
  const monter = (i: number) =>
    setModules((m) => {
      if (i === 0) return m;
      const copie = [...m];
      [copie[i - 1], copie[i]] = [copie[i], copie[i - 1]];
      return copie;
    });

  const modifierRessource = (i: number, j: number, champ: keyof Ressource, valeur: string) =>
    setModules((m) =>
      m.map((x, k) =>
        k !== i
          ? x
          : {
              ...x,
              ressources: (x.ressources || []).map((r, n) => (n === j ? { ...r, [champ]: valeur } : r)),
            }
      )
    );
  const ajouterRessource = (i: number) =>
    setModules((m) =>
      m.map((x, k) =>
        k !== i ? x : { ...x, ressources: [...(x.ressources || []), { titre: '', type: 'guide', url: '' }] }
      )
    );
  const retirerRessource = (i: number, j: number) =>
    setModules((m) =>
      m.map((x, k) => (k !== i ? x : { ...x, ressources: (x.ressources || []).filter((_, n) => n !== j) }))
    );

  async function importerFichierRessource(i: number, j: number, type: string, e: ChangeEvent<HTMLInputElement>) {
    const fichier = e.target.files?.[0];
    if (!fichier) return;
    const cle = `${i}-${j}`;
    setEnCours((p) => ({ ...p, [cle]: true }));
    setErreurs((p) => ({ ...p, [cle]: '' }));

    try {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      );
      const nomPropre = fichier.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const dossier = type === 'skill' ? 'skills' : type === 'guide' ? 'pdfs' : 'ressources';
      const chemin = `${dossier}/${Date.now()}-${nomPropre}`;

      const { error } = await supabase.storage
        .from('photos')
        .upload(chemin, fichier, {
          contentType: fichier.type || 'application/octet-stream',
          upsert: true,
        });

      if (error) {
        setErreurs((p) => ({ ...p, [cle]: `Envoi impossible : ${error.message}` }));
      } else {
        const { data } = supabase.storage.from('photos').getPublicUrl(chemin);
        const titreAuto = fichier.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
        setModules((m) =>
          m.map((x, k) =>
            k !== i
              ? x
              : {
                  ...x,
                  ressources: (x.ressources || []).map((r, n) =>
                    n === j
                      ? {
                          ...r,
                          url: data.publicUrl,
                          titre: r.titre.trim() ? r.titre : titreAuto,
                        }
                      : r
                  ),
                }
          )
        );
      }
    } catch (err: any) {
      setErreurs((p) => ({ ...p, [cle]: err?.message || 'Erreur lors de l’envoi du fichier.' }));
    } finally {
      setEnCours((p) => ({ ...p, [cle]: false }));
      e.target.value = '';
    }
  }

  return (
    <div style={{ display: 'grid', gap: 12, marginTop: 8 }}>
      {modules.map((m, i) => (
        <div key={m.id ?? `nouveau-${i}`} className="card" style={{ margin: 0, display: 'grid', gap: 8 }}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <strong>Module {i + 1}{m.id ? '' : ' (nouveau)'}</strong>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" className="btn ghost sm" onClick={() => monter(i)} disabled={i === 0}>↑</button>
              <button type="button" className="btn danger sm" onClick={() => retirer(i)} disabled={modules.length === 1}>Retirer</button>
            </div>
          </div>

          <label>Titre du module</label>
          <input value={m.titre} onChange={(e) => modifier(i, 'titre', e.target.value)} placeholder="Ex : Créer son compte" />

          <label>Durée</label>
          <input value={m.duree} onChange={(e) => modifier(i, 'duree', e.target.value)} placeholder="Ex : 12 min" />

          <label>Lien vidéo (YouTube, Vimeo ou fichier direct)</label>
          <input type="url" value={m.video} onChange={(e) => modifier(i, 'video', e.target.value)} placeholder="https://..." />

          <label>Description (texte et liens, affichés sous la vidéo)</label>
          <textarea rows={3} value={m.description || ''} onChange={(e) => modifier(i, 'description', e.target.value)} placeholder="Ex : Ressources et étapes du module..." />

          <label>Ressources : PDF, Skills (fichier) et liens — réservés aux abonnés (verrouillés pour les gratuits)</label>
          <div style={{ display: 'grid', gap: 10 }}>
            {(m.ressources || []).map((r, j) => {
              const cle = `${i}-${j}`;
              const chargement = !!enCours[cle];
              const erreur = erreurs[cle];
              return (
                <div key={j} className="card" style={{ margin: 0, display: 'grid', gap: 8, padding: 12 }}>
                  <select value={r.type} onChange={(e) => modifierRessource(i, j, 'type', e.target.value)}>
                    {TYPES.map((t) => (
                      <option key={t.valeur} value={t.valeur}>{t.libelle}</option>
                    ))}
                  </select>

                  <input
                    value={r.titre}
                    onChange={(e) => modifierRessource(i, j, 'titre', e.target.value)}
                    placeholder="Titre du PDF, du Skill ou du lien"
                  />

                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <label
                      style={{
                        margin: 0,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '9px 14px',
                        borderRadius: 12,
                        cursor: chargement ? 'wait' : 'pointer',
                        background: 'var(--accent, #2563eb)',
                        color: '#fff',
                        fontSize: 13,
                        fontWeight: 650,
                      }}
                    >
                      {chargement ? 'Envoi en cours…' : libelleBoutonUpload(r.type)}
                      <input
                        type="file"
                        accept={acceptPourType(r.type)}
                        disabled={chargement}
                        onChange={(e) => importerFichierRessource(i, j, r.type, e)}
                        style={{ display: 'none' }}
                      />
                    </label>

                    {r.url && (
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ fontSize: 12.5, fontWeight: 650, color: 'var(--green, #30d158)' }}
                      >
                        ✓ Fichier prêt · Vérifier
                      </a>
                    )}
                  </div>

                  {erreur && (
                    <p style={{ margin: 0, fontSize: 12.5, color: 'var(--red, #ff453a)' }}>
                      {erreur}
                    </p>
                  )}

                  <input
                    type="url"
                    value={r.url}
                    onChange={(e) => modifierRessource(i, j, 'url', e.target.value)}
                    placeholder="ou coller un lien externe https://..."
                  />

                  <button type="button" className="btn danger sm" onClick={() => retirerRessource(i, j)}>
                    Retirer la ressource
                  </button>
                </div>
              );
            })}
            <button type="button" className="btn ghost sm" onClick={() => ajouterRessource(i)}>
              + Ajouter un PDF, un Skill ou un lien
            </button>
          </div>
        </div>
      ))}
      <button type="button" className="btn ghost block" onClick={ajouter}>+ Ajouter un module</button>
      <input
        type="hidden"
        name={name}
        value={JSON.stringify(
          modules
            .filter((m) => m.titre.trim())
            .map((m) => ({
              ...m,
              ressources: (m.ressources || []).filter((r) => r.titre.trim() && r.url.trim()),
            }))
        )}
      />
    </div>
  );
}
