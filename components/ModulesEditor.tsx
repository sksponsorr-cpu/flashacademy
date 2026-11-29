'use client';

import { useState } from 'react';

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
  { valeur: 'guide', libelle: 'Guide / PDF' },
  { valeur: 'video', libelle: 'Vidéo' },
  { valeur: 'skill', libelle: 'Skill' },
  { valeur: 'lien', libelle: 'Lien' },
];

const vide = (): Module => ({ titre: '', duree: '', video: '', description: '', ressources: [] });

// Éditeur de modules : un bloc par module (titre, durée, vidéo, description, ressources).
// Envoie la liste en JSON dans un champ caché.
export default function ModulesEditor({ name = 'modules', initial }: { name?: string; initial?: Module[] }) {
  const [modules, setModules] = useState<Module[]>(
    initial && initial.length ? initial : [vide()]
  );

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
          <textarea rows={3} value={m.description || ''} onChange={(e) => modifier(i, 'description', e.target.value)} placeholder="Ex : Ressources : https://..." />

          <label>Ressources et skills</label>
          <div style={{ display: 'grid', gap: 8 }}>
            {(m.ressources || []).map((r, j) => (
              <div key={j} className="card" style={{ margin: 0, display: 'grid', gap: 6, padding: 10 }}>
                <select value={r.type} onChange={(e) => modifierRessource(i, j, 'type', e.target.value)}>
                  {TYPES.map((t) => (
                    <option key={t.valeur} value={t.valeur}>{t.libelle}</option>
                  ))}
                </select>
                <input value={r.titre} onChange={(e) => modifierRessource(i, j, 'titre', e.target.value)} placeholder="Titre de la ressource" />
                <input type="url" value={r.url} onChange={(e) => modifierRessource(i, j, 'url', e.target.value)} placeholder="https://..." />
                <button type="button" className="btn danger sm" onClick={() => retirerRessource(i, j)}>Retirer la ressource</button>
              </div>
            ))}
            <button type="button" className="btn ghost sm" onClick={() => ajouterRessource(i)}>+ Ajouter une ressource ou un skill</button>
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
