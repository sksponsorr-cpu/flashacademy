'use client';

// Création d'une formation par étapes : informations, modules (avec vidéo), vérification.
// Les modules sont envoyés au serveur sous forme de liste structurée (titre, durée, vidéo, description).

import { useMemo, useState, type ReactNode } from 'react';
import BoutonEnvoi from '@/components/BoutonEnvoi';

type Ressource = { titre: string; type: 'guide' | 'skill'; url: string };
type Module = { titre: string; duree: string; video: string; description: string; ressources: Ressource[] };
const VIDE: Module = { titre: '', duree: '', video: '', description: '', ressources: [] };
const ETAPES = ['Informations', 'Modules', 'Vérification'];

export default function ConstructeurFormation({ action, children }: { action: (fd: FormData) => Promise<void>; children?: ReactNode }) {
  const [etape, setEtape] = useState(0);
  const [titre, setTitre] = useState('');
  const [niveau, setNiveau] = useState('Débutant');
  const [miniature, setMiniature] = useState('');
  const [sens, setSens] = useState<'avance' | 'recule'>('avance');
  const [miniatureEnvoi, setMiniatureEnvoi] = useState(false);
  const [miniatureErreur, setMiniatureErreur] = useState('');
  const [ressourceEnvoi, setRessourceEnvoi] = useState<Record<number, boolean>>({});
  const [ressourceErreur, setRessourceErreur] = useState<Record<number, string>>({});

  // Miniature choisie dans la galerie : envoyée dans l'espace public des miniatures.
  async function choisirMiniature(f: File | null) {
    if (!f) return;
    setMiniatureErreur('');
    if (f.size > 5 * 1024 * 1024) { setMiniatureErreur('L’image dépasse 5 Mo.'); return; }
    setMiniatureEnvoi(true);
    try {
      const { supabaseNavigateur } = await import('@/lib/supabase/navigateur');
      const db = supabaseNavigateur();
      const { data: session } = await db.auth.getUser();
      const uid = session.user?.id;
      if (!uid) throw new Error('Connecte-toi pour envoyer une image.');
      const chemin = `${uid}/${Date.now()}-${f.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const { error } = await db.storage.from('miniatures').upload(chemin, f, { upsert: false });
      if (error) throw new Error(error.message);
      setMiniature(db.storage.from('miniatures').getPublicUrl(chemin).data.publicUrl);
    } catch (e: any) {
      setMiniatureErreur(e?.message || 'Envoi impossible.');
    } finally {
      setMiniatureEnvoi(false);
    }
  }
  const [modules, setModules] = useState<Module[]>([{ ...VIDE }]);

  async function ajouterRessource(index: number, fichier: File | null) {
    if (!fichier) return;
    const extension = fichier.name.split('.').pop()?.toLowerCase() || '';
    const estPdf = extension === 'pdf' || fichier.type === 'application/pdf';
    const estSkill = ['zip', 'md', 'txt'].includes(extension);
    if (!estPdf && !estSkill) {
      setRessourceErreur((p) => ({ ...p, [index]: 'Choisis un vrai fichier PDF, ZIP, MD ou TXT.' }));
      return;
    }
    const limite = estPdf ? 100 * 1024 * 1024 : 50 * 1024 * 1024;
    if (fichier.size > limite) {
      setRessourceErreur((p) => ({ ...p, [index]: estPdf ? 'PDF limité à 100 Mo.' : 'Fichier Skill limité à 50 Mo.' }));
      return;
    }
    setRessourceErreur((p) => ({ ...p, [index]: '' }));
    setRessourceEnvoi((p) => ({ ...p, [index]: true }));
    try {
      const { supabaseNavigateur } = await import('@/lib/supabase/navigateur');
      const db = supabaseNavigateur();
      const { data: auth } = await db.auth.getUser();
      const uid = auth.user?.id;
      if (!uid) throw new Error('Connecte-toi pour envoyer un fichier.');
      const nom = fichier.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const chemin = `${uid}/${Date.now()}-${nom}`;
      const { error } = await db.storage.from('formation-ressources').upload(chemin, fichier, { upsert: false });
      if (error) throw new Error(error.message);
      const url = db.storage.from('formation-ressources').getPublicUrl(chemin).data.publicUrl;
      setModules((liste) => liste.map((m, i) => i === index ? {
        ...m,
        ressources: [...m.ressources, { titre: fichier.name, type: estPdf ? 'guide' : 'skill', url }]
      } : m));
    } catch (e: any) {
      setRessourceErreur((p) => ({ ...p, [index]: e?.message || 'Envoi du fichier impossible.' }));
    } finally {
      setRessourceEnvoi((p) => ({ ...p, [index]: false }));
    }
  }

  const retirerRessource = (index: number, ressourceIndex: number) =>
    setModules((liste) => liste.map((m, i) => i === index ? {
      ...m, ressources: m.ressources.filter((_, j) => j !== ressourceIndex)
    } : m));

  const modulesValides = useMemo(() => modules.filter((m) => m.titre.trim()), [modules]);
  const videoOk = (v: string) => !v || /^https?:\/\//i.test(v.trim());

  const maj = (i: number, champ: 'titre' | 'duree' | 'video' | 'description', valeur: string) =>
    setModules((liste) => liste.map((m, k) => (k === i ? { ...m, [champ]: valeur } : m)));
  const deplacer = (i: number, sens: -1 | 1) =>
    setModules((liste) => {
      const j = i + sens;
      if (j < 0 || j >= liste.length) return liste;
      const copie = [...liste];
      [copie[i], copie[j]] = [copie[j], copie[i]];
      return copie;
    });
  const retirer = (i: number) => setModules((liste) => (liste.length > 1 ? liste.filter((_, k) => k !== i) : liste));

  const peutAller = etape === 0 ? titre.trim().length > 0 : etape === 1 ? modulesValides.length > 0 && modulesValides.every((m) => videoOk(m.video)) : true;

  const champ: React.CSSProperties = { width: '100%', padding: '14px 16px', borderRadius: 14, border: '1px solid var(--line)', background: 'var(--card2, #131829)', color: 'inherit', font: 'inherit', fontSize: 16, marginTop: 6 };
  const bouton = (sec = false): React.CSSProperties => ({ border: 0, borderRadius: 999, padding: '14px 22px', font: 'inherit', fontWeight: 700, color: '#fff', background: sec ? 'rgba(255,255,255,.08)' : 'linear-gradient(135deg,#4f8cff,#8b5cf6)', cursor: 'pointer', transition: 'transform .2s cubic-bezier(.22,1,.36,1)' });

  return (
    <form action={action} style={{ display: 'grid', gap: 18 }}>
      <style>{`
        @keyframes etape-entree { from { opacity: 0; transform: translateX(18px); filter: blur(3px); } to { opacity: 1; transform: none; filter: none; } }
        @keyframes etape-entree-inverse { from { opacity: 0; transform: translateX(-18px); filter: blur(3px); } to { opacity: 1; transform: none; filter: none; } }
        .etape-avance { animation: etape-entree .55s cubic-bezier(.22,1,.36,1) both; }
        .etape-recule { animation: etape-entree-inverse .55s cubic-bezier(.22,1,.36,1) both; }
        @media (prefers-reduced-motion: reduce) { .etape-avance, .etape-recule { animation: none; } }
      `}</style>
      <input type="hidden" name="modules" value={JSON.stringify(modulesValides.map((m) => ({ titre: m.titre.trim(), duree: m.duree.trim(), video: m.video.trim(), description: m.description.trim(), ressources: m.ressources })))} />
      <input type="hidden" name="titre" value={titre} />
      <input type="hidden" name="niveau" value={niveau} />
      <input type="hidden" name="miniature" value={miniature} />

      <div style={{ display: 'flex', gap: 8 }}>
        {ETAPES.map((nom, i) => (
          <div key={nom} style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ height: 4, borderRadius: 99, background: 'var(--line)', overflow: 'hidden' }}><div style={{ height: '100%', width: i < etape ? '100%' : i === etape ? '100%' : '0%', background: 'linear-gradient(90deg,#4f8cff,#8b5cf6)', transform: i <= etape ? 'scaleX(1)' : 'scaleX(0)', transformOrigin: 'left', transition: 'transform .6s cubic-bezier(.22,1,.36,1)' }} /></div>
            <small style={{ color: i === etape ? 'inherit' : 'var(--muted)', fontWeight: i === etape ? 700 : 500 }}>{i + 1}. {nom}</small>
          </div>
        ))}
      </div>

      {etape === 0 && (
        <section key={`e0-${sens}`} className={sens === 'avance' ? 'etape-avance' : 'etape-recule'} style={{ display: 'grid', gap: 14 }}>
          <label>Titre de la formation<input style={champ} value={titre} onChange={(e) => setTitre(e.target.value)} placeholder="Ex : Monétiser sur TikTok" /></label>
          <label>Niveau
            <select style={champ} value={niveau} onChange={(e) => setNiveau(e.target.value)}>
              <option>Débutant</option><option>Intermédiaire</option><option>Avancé</option>
            </select>
          </label>
          <div style={{ display: 'grid', gap: 10 }}>
            <span>Miniature</span>
            {miniature && <img src={miniature} alt="Aperçu de la miniature" style={{ width: '100%', maxWidth: 360, aspectRatio: '16 / 9', objectFit: 'cover', borderRadius: 18 }} />}
            <label style={{ display: 'grid', placeItems: 'center', padding: 22, borderRadius: 18, border: '1.5px dashed rgba(79,140,255,.45)', cursor: 'pointer', color: 'var(--muted)' }}>
              {miniatureEnvoi ? 'Envoi de l’image…' : miniature ? 'Changer l’image depuis la galerie' : 'Choisir une image dans la galerie'}
              <input type="file" accept="image/jpeg,image/png,image/webp" style={{ display: 'none' }} onChange={(e) => choisirMiniature(e.target.files?.[0] || null)} />
            </label>
            {miniatureErreur && <small style={{ color: '#ff5f57' }}>{miniatureErreur}</small>}
          </div>
        </section>
      )}

      {etape === 1 && (
        <section key={`e1-${sens}`} className={sens === 'avance' ? 'etape-avance' : 'etape-recule'} style={{ display: 'grid', gap: 14 }}>
          {modules.map((m, i) => (
            <div key={i} style={{ border: '1px solid var(--line)', borderRadius: 20, padding: 18, display: 'grid', gap: 10, background: 'var(--card, #0f1220)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>Module {i + 1}</strong>
                <span style={{ display: 'flex', gap: 6 }}>
                  <button type="button" style={{ ...bouton(true), padding: '6px 12px' }} onClick={() => deplacer(i, -1)} aria-label="Monter">↑</button>
                  <button type="button" style={{ ...bouton(true), padding: '6px 12px' }} onClick={() => deplacer(i, 1)} aria-label="Descendre">↓</button>
                  <button type="button" style={{ ...bouton(true), padding: '6px 12px', color: '#ff5f57' }} onClick={() => retirer(i)}>Supprimer</button>
                </span>
              </div>
              <label>Titre du module<input style={champ} value={m.titre} onChange={(e) => maj(i, 'titre', e.target.value)} /></label>
              <label>Durée<input style={champ} value={m.duree} onChange={(e) => maj(i, 'duree', e.target.value)} placeholder="Ex : 12 min" /></label>
              <label>Lien de la vidéo<input style={champ} value={m.video} onChange={(e) => maj(i, 'video', e.target.value)} placeholder="https://… (lien direct du fichier vidéo)" />
                {m.video && !videoOk(m.video) && <small style={{ color: '#ff5f57' }}>Le lien doit commencer par https://</small>}
              </label>
              <label>Description (facultatif)<textarea style={{ ...champ, minHeight: 80 }} value={m.description} onChange={(e) => maj(i, 'description', e.target.value)} /></label>
              <div style={{ display: 'grid', gap: 8 }}>
                <strong>Documents et Skills à télécharger</strong>
                <small className="muted">Ajoute les vrais fichiers PDF ou Skills (ZIP, MD, TXT), pas des liens externes.</small>
                {m.ressources.map((r, j) => (
                  <div key={`${r.url}-${j}`} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 10, border: '1px solid var(--line)', borderRadius: 12 }}>
                    <span>{r.type === 'guide' ? '📄' : '⚡'}</span>
                    <span style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere', fontSize: 13 }}>{r.titre}</span>
                    <button type="button" onClick={() => retirerRessource(i, j)} style={{ ...bouton(true), padding: '6px 10px' }}>Retirer</button>
                  </div>
                ))}
                <label style={{ display: 'grid', placeItems: 'center', padding: 14, borderRadius: 14, border: '1px dashed rgba(79,140,255,.55)', cursor: 'pointer', color: 'var(--muted)' }}>
                  {ressourceEnvoi[i] ? 'Envoi du fichier…' : '+ Ajouter un PDF ou un fichier Skill'}
                  <input type="file" accept=".pdf,.zip,.md,.txt,application/pdf,application/zip,text/markdown,text/plain" disabled={!!ressourceEnvoi[i]} style={{ display: 'none' }} onChange={(e) => { void ajouterRessource(i, e.target.files?.[0] || null); e.currentTarget.value = ''; }} />
                </label>
                {ressourceErreur[i] && <small style={{ color: '#ff5f57' }}>{ressourceErreur[i]}</small>}
              </div>
            </div>
          ))}
          <button type="button" style={bouton(true)} onClick={() => setModules((l) => [...l, { ...VIDE }])}>+ Ajouter un module</button>
        </section>
      )}

      {etape === 2 && (
        <section key={`e2-${sens}`} className={sens === 'avance' ? 'etape-avance' : 'etape-recule'} style={{ display: 'grid', gap: 12 }}>
          <div className="card"><strong>{titre || 'Sans titre'}</strong><div className="muted">{niveau} · {modulesValides.length} module(s)</div></div>
          {modulesValides.map((m, i) => (
            <div key={i} className="card" style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span>{i + 1}. {m.titre}</span>
              <span className="muted">{m.duree || '—'} · {m.video ? 'Vidéo ajoutée' : 'Sans vidéo'}</span>
            </div>
          ))}
          <p className="muted" style={{ fontSize: 14 }}>Après envoi, la formation est examinée par l’administration avant publication.</p>
          {children}
        </section>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
        {etape > 0 ? <button type="button" style={bouton(true)} onClick={() => { setSens('recule'); setEtape(etape - 1); }}>← Retour</button> : <span />}
        {etape < 2 ? (
          <button type="button" style={{ ...bouton(), opacity: peutAller ? 1 : 0.4 }} disabled={!peutAller} onClick={() => { setSens('avance'); setEtape(etape + 1); }}>Continuer →</button>
        ) : (
          <BoutonEnvoi className="" style={bouton()} enCours="Envoi en cours…">Envoyer pour validation</BoutonEnvoi>
        )}
      </div>
    </form>
  );
}
