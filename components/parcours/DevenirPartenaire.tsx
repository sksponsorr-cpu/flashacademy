'use client';

// Parcours « Devenir partenaire coach » : une étape à la fois, thème du site.
// Les vidéos sont envoyées dans un espace privé, puis la demande est enregistrée côté serveur.

import { useMemo, useState } from 'react';
import { supabaseNavigateur } from '@/lib/supabase/navigateur';
import { enregistrerDemande } from '@/app/espace/devenir-partenaire/actions';

const NICHES: Record<string, string[]> = {
  'Monétisation': ['YouTube', 'TikTok', 'Instagram', 'Facebook', 'Programme d’affiliation'],
  'Formation en ligne': ['Cours vidéo', 'Coaching en groupe', 'Communauté payante'],
  'Vente en ligne': ['Produits digitaux', 'Produits numériques (modèles, prompts)', 'Produits physiques'],
  'Marketing digital': ['Gestion de réseaux sociaux', 'Publicité en ligne', 'Création de contenu pour marques'],
  'Montage vidéo': ['Montage pour créateurs', 'Montage pour entreprises'],
  'Autre': ['Je précise moi-même'],
};
const PLATEFORMES = ['TikTok', 'YouTube', 'Instagram', 'Facebook'];
const REVENUS = ['1 000 000 à 2 000 000 FCFA', '2 000 000 à 5 000 000 FCFA', 'Plus de 5 000 000 FCFA'];
const TOTAL = 7;

type Props = { userId: string };

export default function DevenirPartenaire({ userId }: Props) {
  const [etape, setEtape] = useState(1);
  const [niche, setNiche] = useState('');
  const [types, setTypes] = useState<string[]>([]);
  const [naissance, setNaissance] = useState('');
  const [plateformes, setPlateformes] = useState<string[]>([]);
  const [revenus, setRevenus] = useState('');
  const [fichierCamera, setFichierCamera] = useState<File | null>(null);
  const [fichierEcran, setFichierEcran] = useState<File | null>(null);
  const [datePreuve, setDatePreuve] = useState('');
  const [envoi, setEnvoi] = useState<'idle' | 'upload' | 'erreur' | 'ok'>('idle');
  const [message, setMessage] = useState('');

  const ageOk = useMemo(() => {
    if (!naissance) return false;
    return (Date.now() - new Date(naissance).getTime()) / (365.25 * 24 * 3600 * 1000) >= 18;
  }, [naissance]);

  const datePreuveOk = useMemo(() => {
    if (!datePreuve) return false;
    const j = (Date.now() - new Date(datePreuve).getTime()) / (24 * 3600 * 1000);
    return j <= 90 && j >= -1;
  }, [datePreuve]);

  const bascule = (liste: string[], valeur: string, set: (v: string[]) => void) =>
    set(liste.includes(valeur) ? liste.filter((x) => x !== valeur) : [...liste, valeur]);

  const suivant = () => setEtape((e) => Math.min(TOTAL, e + 1));
  const retour = () => setEtape((e) => Math.max(1, e - 1));

  async function envoyer() {
    if (!fichierCamera || !fichierEcran) return;
    try {
      setEnvoi('upload');
      const db = supabaseNavigateur();
      const chemin = (nom: string, f: File) => `${userId}/${Date.now()}-${nom}.${f.name.split('.').pop()}`;
      const cheminCamera = chemin('camera', fichierCamera);
      const cheminEcran = chemin('ecran', fichierEcran);

      const up1 = await db.storage.from('preuves').upload(cheminCamera, fichierCamera, { upsert: false });
      if (up1.error) throw new Error('Vidéo 1 : ' + up1.error.message);
      const up2 = await db.storage.from('preuves').upload(cheminEcran, fichierEcran, { upsert: false });
      if (up2.error) throw new Error('Vidéo 2 : ' + up2.error.message);

      const fd = new FormData();
      fd.set('niche', niche);
      types.forEach((t) => fd.append('types', t));
      fd.set('naissance', naissance);
      plateformes.forEach((p) => fd.append('plateformes', p));
      fd.set('revenus', revenus);
      fd.set('video_camera', cheminCamera);
      fd.set('video_ecran', cheminEcran);
      fd.set('date_preuve', datePreuve);
      const r = await enregistrerDemande(fd);
      if (!r.ok) {
        setEnvoi('erreur');
        setMessage(r.message || 'Envoi impossible.');
        return;
      }
      setEnvoi('ok');
      setEtape(8);
    } catch (e: any) {
      setEnvoi('erreur');
      setMessage(e?.message || 'Une erreur est survenue.');
    }
  }

  const barre = (
    <div style={{ display: 'flex', gap: 6, marginBottom: 22 }}>
      {Array.from({ length: TOTAL - 1 }, (_, i) => (
        <i key={i} style={{ flex: 1, height: 4, borderRadius: 99, background: i + 1 <= etape ? 'linear-gradient(90deg,#4f8cff,#8b5cf6)' : 'rgba(255,255,255,.08)', transition: 'background .4s' }} />
      ))}
    </div>
  );

  const bouton = (label: string, onClick: () => void, disabled = false, sec = false) => (
    <button
      type="button"
      className={sec ? 'btn' : 'btn btn-primary'}
      disabled={disabled}
      onClick={onClick}
      style={{ width: '100%', marginTop: 18, opacity: disabled ? 0.4 : 1 }}
    >
      {label}
    </button>
  );

  const choix = (valeurs: string[], actives: string[], onToggle: (v: string) => void) => (
    <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
      {valeurs.map((v) => {
        const on = actives.includes(v);
        return (
          <button
            key={v}
            type="button"
            onClick={() => onToggle(v)}
            className="card"
            style={{ textAlign: 'left', cursor: 'pointer', borderColor: on ? '#4f8cff' : undefined, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
          >
            <span>{v}</span>
            <span aria-hidden>{on ? '✓' : ''}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div style={{ maxWidth: 680, margin: '0 auto' }}>
      {etape < TOTAL && barre}

      {etape === 1 && (
        <section>
          <p className="muted" style={{ letterSpacing: '.16em', textTransform: 'uppercase', fontSize: 12, fontWeight: 700, color: '#4f8cff' }}>Programme partenaire</p>
          <h1>Partage ton savoir, et gagne avec.</h1>
          <p className="muted">Un parcours guidé en quelques minutes. On vérifie ton profil, tes revenus et tes vidéos, puis l’équipe valide ta demande.</p>
          <div className="card" style={{ marginTop: 18 }}>
            <strong>Comment ça marche</strong>
            <ol style={{ margin: '10px 0 0', paddingLeft: 20, lineHeight: 1.7 }}>
              <li>Renseigne ton profil : niche, plateformes, revenus.</li>
              <li>Ajoute deux vidéos : toi avec ton téléphone, et l’enregistrement de ton écran.</li>
              <li>Envoie ta demande. Réponse sous 48 heures.</li>
            </ol>
          </div>
          <div className="card" style={{ marginTop: 12 }}>
            <strong>Les conditions</strong>
            <ul style={{ margin: '10px 0 0', paddingLeft: 20, lineHeight: 1.7 }}>
              <li>Avoir 18 ans ou plus.</li>
              <li>Avoir généré au moins 1 000 000 FCFA (environ 1 525 € ou 1 670 $) sur les 3 derniers mois.</li>
              <li>Fournir des vidéos datées de moins de 3 mois.</li>
            </ul>
          </div>
          {bouton('Commencer', suivant)}
        </section>
      )}

      {etape === 2 && (
        <section>
          <p className="muted">Étape 1 · Niche</p>
          <h1>Quelle est ta niche ?</h1>
          {Object.keys(NICHES).map((n) => (
            <button key={n} type="button" className="card" onClick={() => { setNiche(n); setTypes([]); }} style={{ display: 'flex', justifyContent: 'space-between', width: '100%', marginTop: 10, textAlign: 'left', cursor: 'pointer', borderColor: niche === n ? '#4f8cff' : undefined }}>
              <span>{n}</span><span aria-hidden>{niche === n ? '✓' : ''}</span>
            </button>
          ))}
          {bouton('Continuer', suivant, !niche)}
          {bouton('Retour', retour, false, true)}
        </section>
      )}

      {etape === 3 && (
        <section>
          <p className="muted">Étape 1 · Précision</p>
          <h1>Quel type de {niche.toLowerCase()} ?</h1>
          <p className="muted">Tu peux en choisir plusieurs.</p>
          {choix(NICHES[niche] || [], types, (v) => bascule(types, v, setTypes))}
          {bouton('Continuer', suivant, types.length === 0)}
          {bouton('Retour', retour, false, true)}
        </section>
      )}

      {etape === 4 && (
        <section>
          <p className="muted">Étape 2 · Ton profil</p>
          <h1>Parle-nous de toi.</h1>
          <div className="card" style={{ marginTop: 14 }}>
            <label style={{ display: 'block', marginBottom: 14 }}>
              Date de naissance
              <input type="date" value={naissance} onChange={(e) => setNaissance(e.target.value)} style={{ display: 'block', width: '100%', marginTop: 6 }} />
            </label>
            <strong>Plateformes où tu publies</strong>
            {choix(PLATEFORMES, plateformes, (v) => bascule(plateformes, v, setPlateformes))}
            <strong style={{ display: 'block', marginTop: 16 }}>Revenus mensuels sur les 3 derniers mois</strong>
            {choix(REVENUS, revenus ? [revenus] : [], (v) => setRevenus(v))}
          </div>
          {naissance && !ageOk && <p style={{ color: '#ff5f57', marginTop: 10 }}>Il faut avoir 18 ans ou plus pour rejoindre le programme.</p>}
          {bouton('Continuer', suivant, !(ageOk && plateformes.length > 0 && revenus))}
          {bouton('Retour', retour, false, true)}
        </section>
      )}

      {etape === 5 && (
        <section>
          <p className="muted">Étape 3 · Vidéo 1 sur 2</p>
          <h1>Toi avec tes revenus.</h1>
          <p className="muted">Filme-toi face caméra, téléphone en main, revenus visibles à l’écran. Tu dois être reconnaissable.</p>
          <div className="card" style={{ marginTop: 14 }}>
            <input type="file" accept="video/*" onChange={(e) => setFichierCamera(e.target.files?.[0] || null)} />
            {fichierCamera && <p className="muted" style={{ marginTop: 8 }}>✓ {fichierCamera.name}</p>}
          </div>
          {bouton('Continuer', suivant, !fichierCamera)}
          {bouton('Retour', retour, false, true)}
        </section>
      )}

      {etape === 6 && (
        <section>
          <p className="muted">Étape 3 · Vidéo 2 sur 2</p>
          <h1>L’enregistrement de ton écran.</h1>
          <p className="muted">Ouvre tes statistiques et enregistre l’écran pendant 10 à 20 secondes. Les chiffres et la date doivent être visibles.</p>
          <div className="card" style={{ marginTop: 14 }}>
            <input type="file" accept="video/*" onChange={(e) => setFichierEcran(e.target.files?.[0] || null)} />
            {fichierEcran && <p className="muted" style={{ marginTop: 8 }}>✓ {fichierEcran.name}</p>}
            <label style={{ display: 'block', marginTop: 16 }}>
              Date affichée dans tes preuves
              <input type="date" value={datePreuve} onChange={(e) => setDatePreuve(e.target.value)} style={{ display: 'block', width: '100%', marginTop: 6 }} />
            </label>
            {datePreuve && !datePreuveOk && <p style={{ color: '#ff5f57', marginTop: 8 }}>Cette date dépasse 3 mois : la demande sera refusée.</p>}
          </div>
          {bouton('Continuer', suivant, !(fichierEcran && datePreuveOk))}
          {bouton('Retour', retour, false, true)}
        </section>
      )}

      {etape === 7 && (
        <section>
          <p className="muted">Étape 4 · Vérification</p>
          <h1>Vérifie et envoie.</h1>
          <div className="card" style={{ marginTop: 14, display: 'grid', gap: 10 }}>
            <div><span className="muted">Niche : </span>{niche}</div>
            <div><span className="muted">Types : </span>{types.join(', ')}</div>
            <div><span className="muted">Plateformes : </span>{plateformes.join(', ')}</div>
            <div><span className="muted">Revenus : </span>{revenus}</div>
            <div><span className="muted">Vidéo 1 : </span>{fichierCamera?.name}</div>
            <div><span className="muted">Vidéo 2 : </span>{fichierEcran?.name}</div>
          </div>
          {envoi === 'erreur' && <p style={{ color: '#ff5f57', marginTop: 12 }}>{message}</p>}
          {bouton(envoi === 'upload' ? 'Envoi en cours…' : 'Envoyer ma demande', envoyer, envoi === 'upload')}
          {bouton('Retour', retour, false, true)}
        </section>
      )}

      {etape === 8 && (
        <section style={{ textAlign: 'center', padding: '30px 0' }}>
          <h1>Demande reçue.</h1>
          <p className="muted">L’équipe vérifie tes vidéos. Tu recevras une réponse dans les 48 heures.</p>
          <span className="muted">Statut : en attente de validation</span>
        </section>
      )}
    </div>
  );
}
