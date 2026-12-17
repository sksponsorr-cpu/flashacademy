'use client';

// Publication d'une recette en trois étapes : type, fichier, informations.
// La vidéo est vérifiée (60 s maximum) et le PDF limité à 100 Mo avant envoi.
import { useState } from 'react';
import { supabaseNavigateur } from '@/lib/supabase/navigateur';
import { publierRecette } from '@/app/espace/recettes/actions';

const LIMITE_PDF = 100 * 1024 * 1024;

export default function FormulaireRecette({ userId }: { userId: string }) {
  const [etape, setEtape] = useState(0);
  const [type, setType] = useState<'video' | 'pdf' | 'texte'>('video');
  const [fichierLocal, setFichierLocal] = useState<File | null>(null);
  const [duree, setDuree] = useState(0);
  const [titre, setTitre] = useState('');
  const [description, setDescription] = useState('');
  const [message, setMessage] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [ok, setOk] = useState(false);
  const [miniature, setMiniature] = useState('');
  const [liens, setLiens] = useState('');
  const [prix, setPrix] = useState('0');
  const [miniatureEnvoi, setMiniatureEnvoi] = useState(false);

  // Miniature facultative : si elle n'est pas ajoutée, l'aperçu de la vidéo est affiché.
  async function choisirMiniature(f: File | null) {
    if (!f) return;
    setMiniatureEnvoi(true);
    try {
      const db = supabaseNavigateur();
      const chemin = `${userId}/${Date.now()}-${f.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const { error } = await db.storage.from('miniatures').upload(chemin, f, { upsert: false });
      if (error) throw new Error(error.message);
      setMiniature(db.storage.from('miniatures').getPublicUrl(chemin).data.publicUrl);
    } catch (e: any) {
      setMessage(e?.message || 'Envoi de la miniature impossible.');
    } finally {
      setMiniatureEnvoi(false);
    }
  }

  const choisirFichier = (f: File | null) => {
    setMessage('');
    setFichierLocal(f);
    setDuree(0);
    if (!f) return;
    if (type === 'pdf' && f.size > LIMITE_PDF) { setMessage('Le PDF dépasse 100 Mo.'); setFichierLocal(null); return; }
    if (type === 'video') {
      const url = URL.createObjectURL(f);
      const v = document.createElement('video');
      v.preload = 'metadata';
      v.onloadedmetadata = () => {
        setDuree(v.duration);
        if (v.duration > 60) setMessage(`Cette vidéo dure ${Math.round(v.duration)} s. Maximum 60 s.`);
        URL.revokeObjectURL(url);
      };
      v.src = url;
    }
  };

  async function envoyer() {
    setEnvoi(true);
    setMessage('');
    try {
      let chemin = '';
      if (fichierLocal) {
        const db = supabaseNavigateur();
        chemin = `${userId}/${Date.now()}-${fichierLocal.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
        const { error } = await db.storage.from('recettes').upload(chemin, fichierLocal, { upsert: false });
        if (error) throw new Error('Envoi du fichier impossible : ' + error.message);
      }
      const fd = new FormData();
      fd.set('titre', titre);
      fd.set('description', description);
      fd.set('type', type);
      fd.set('fichier', chemin);
      fd.set('duree', String(duree));
      fd.set('miniature', miniature);
      fd.set('liens', liens);
      fd.set('prix', prix);
      const r = await publierRecette(fd);
      if (!r.ok) throw new Error(r.message || 'Publication impossible.');
      setOk(true);
    } catch (e: any) {
      setMessage(e?.message || 'Une erreur est survenue.');
    } finally {
      setEnvoi(false);
    }
  }

  const bouton: React.CSSProperties = { border: 0, borderRadius: 999, padding: '14px 22px', font: 'inherit', fontWeight: 700, color: '#fff', background: 'linear-gradient(135deg,#4f8cff,#8b5cf6)', cursor: 'pointer' };
  const champ: React.CSSProperties = { width: '100%', padding: '14px 16px', borderRadius: 14, border: '1px solid var(--line)', background: 'var(--card2, #131829)', color: 'inherit', font: 'inherit', fontSize: 16, marginTop: 6 };

  if (ok) return <div className="card" style={{ textAlign: 'center', padding: 30 }}><h1>Recette publiée.</h1><a href="/espace/recettes/videos">Voir les recettes</a></div>;

  return (
    <div style={{ maxWidth: 620, margin: '0 auto', display: 'grid', gap: 18 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        {['Type', 'Fichier', 'Informations'].map((n, i) => (
          <div key={n} style={{ flex: 1 }}>
            <div style={{ height: 4, borderRadius: 99, background: i <= etape ? 'linear-gradient(90deg,#4f8cff,#8b5cf6)' : 'var(--line)', transition: 'background .4s' }} />
            <small style={{ fontWeight: i === etape ? 700 : 500, color: i === etape ? 'inherit' : 'var(--muted)' }}>{i + 1}. {n}</small>
          </div>
        ))}
      </div>

      {etape === 0 && (
        <section style={{ display: 'grid', gap: 12 }}>
          <h1 style={{ margin: 0 }}>Quel type de recette ?</h1>
          {([['video', 'Vidéo courte', '60 secondes maximum, depuis ta galerie'], ['pdf', 'Document PDF', '100 Mo maximum'], ['texte', 'Texte', 'Une recette écrite']] as const).map(([v, t, d]) => (
            <button key={v} type="button" onClick={() => setType(v)} className="card lift" style={{ textAlign: 'left', cursor: 'pointer', border: type === v ? '2px solid #4f8cff' : undefined }}>
              <strong style={{ display: 'block' }}>{t}</strong><span className="muted" style={{ fontSize: 14 }}>{d}</span>
            </button>
          ))}
          <button type="button" style={bouton} onClick={() => setEtape(type === 'texte' ? 2 : 1)}>Continuer</button>
        </section>
      )}

      {etape === 1 && (
        <section style={{ display: 'grid', gap: 12 }}>
          <h1 style={{ margin: 0 }}>{type === 'video' ? 'Choisis ta vidéo' : 'Choisis ton PDF'}</h1>
          <input type="file" accept={type === 'video' ? 'video/*' : 'application/pdf'} onChange={(e) => choisirFichier(e.target.files?.[0] || null)} style={champ} />
          {fichierLocal && type === 'video' && duree > 0 && <span className="muted">Durée : {Math.round(duree)} s</span>}
          {message && <span style={{ color: '#ff5f57' }}>{message}</span>}
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <button type="button" style={{ ...bouton, background: 'rgba(255,255,255,.08)' }} onClick={() => setEtape(0)}>Retour</button>
            <button type="button" style={{ ...bouton, opacity: fichierLocal && !message ? 1 : 0.4 }} disabled={!fichierLocal || !!message} onClick={() => setEtape(2)}>Continuer</button>
          </div>
        </section>
      )}

      {etape === 2 && (
        <section style={{ display: 'grid', gap: 12 }}>
          <h1 style={{ margin: 0 }}>Informations</h1>
          <label>Titre<input style={champ} value={titre} maxLength={120} onChange={(e) => setTitre(e.target.value)} /></label>
          <label>Prix en FCFA (0 = gratuit)<input style={champ} type="number" min="0" max="10000000" step="1" inputMode="numeric" value={prix} onChange={(e) => setPrix(e.target.value)} /></label>
          <small className="muted">Le prix sera affiché sur la recette. Le paiement et le verrouillage automatique nécessitent encore le branchement du parcours d’achat.</small>
          <div style={{ display: 'grid', gap: 8 }}>
            <span>Miniature (facultatif)</span>
            {miniature ? <img src={miniature} alt="Miniature choisie" style={{ width: '100%', maxWidth: 240, aspectRatio: '3 / 4', objectFit: 'cover', borderRadius: 16 }} /> : <span className="muted" style={{ fontSize: 14 }}>Sans miniature, l’aperçu de la vidéo sera affiché.</span>}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => choisirMiniature(e.target.files?.[0] || null)} style={champ} />
            {miniatureEnvoi && <span className="muted">Envoi de la miniature…</span>}
          </div>
          <label>Liens (facultatif, un par ligne, commençant par https://)<textarea style={{ ...champ, minHeight: 70 }} value={liens} onChange={(e) => setLiens(e.target.value)} /></label>
          <label>Description (facultatif)<textarea style={{ ...champ, minHeight: 90 }} value={description} maxLength={500} onChange={(e) => setDescription(e.target.value)} /></label>
          {message && <span style={{ color: '#ff5f57' }}>{message}</span>}
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <button type="button" style={{ ...bouton, background: 'rgba(255,255,255,.08)' }} onClick={() => setEtape(type === 'texte' ? 0 : 1)}>Retour</button>
            <button type="button" style={{ ...bouton, opacity: titre.trim() && !envoi ? 1 : 0.4 }} disabled={!titre.trim() || envoi} onClick={envoyer}>{envoi ? 'Publication…' : 'Publier la recette'}</button>
          </div>
        </section>
      )}
    </div>
  );
}
