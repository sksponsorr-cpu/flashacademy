'use client';

// Lecteur vertical plein écran façon TikTok.
// - Chaque recette occupe tout l'écran (format vertical, s'adapte à l'écran).
// - Défilement vertical (swipe) : une recette à la fois.
// - Lecture automatique quand la recette est visible ; toucher pour lire / mettre en pause.
// - Barre d'actions à droite : profil, s'abonner, j'aime, commentaires, favoris, partager.
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import { basculerLikeRecette, commenterRecette } from '@/app/espace/recettes/actions';
import { basculerAbonnement, basculerFavori } from '@/app/espace/recettes/suivi-actions';
import { enregistrerVue } from '@/app/espace/recettes/modifier-actions';

export type RecetteLecteur = {
  id: number;
  titre: string;
  description: string | null;
  type: string;
  url: string | null;
  auteur: string;
  likes: number;
  aime: boolean;
  commentaires: { texte: string; auteur: string }[];
  tags?: string[];
  liens?: string[];
  auteurId?: string;
  auteurPhoto?: string | null;
  favori?: boolean;
  abonne?: boolean;
};

export default function LecteurTikTok({ items, depart, onFermer }: { items: RecetteLecteur[]; depart: number; onFermer: () => void }) {
  const conteneur = useRef<HTMLDivElement>(null);
  // Abonnements partagés : un formateur suivi l'est pour toutes ses vidéos.
  const [suivis, setSuivis] = useState<Set<string>>(() => new Set(items.filter((r) => r.abonne && r.auteurId).map((r) => r.auteurId as string)));
  const basculerSuivi = (auteurId: string, nouveau: boolean) =>
    setSuivis((prev) => {
      const copie = new Set(prev);
      if (nouveau) copie.add(auteurId); else copie.delete(auteurId);
      return copie;
    });

  // Ouvre directement la recette touchée dans la grille.
  useEffect(() => {
    const cible = document.getElementById(`rec-${depart}`);
    cible?.scrollIntoView({ block: 'start' });
  }, [depart]);

  const contenu = (
    <div role="dialog" aria-label="Recettes" style={{ position: 'fixed', inset: 0, background: '#000', zIndex: 9999 }}>
      <button type="button" onClick={onFermer} style={{ position: 'absolute', top: 14, left: 14, zIndex: 5, border: 0, background: 'rgba(0,0,0,.5)', color: '#fff', borderRadius: 999, padding: '8px 14px', fontWeight: 700, cursor: 'pointer' }}>‹ Fermer</button>
      <div ref={conteneur} style={{ height: '100%', overflowY: 'auto', scrollSnapType: 'y mandatory', overscrollBehavior: 'contain' }}>
        {items.map((r) => (
          <Diapositive key={r.id} recette={r} suivi={!!r.auteurId && suivis.has(r.auteurId)} onSuivi={basculerSuivi} />
        ))}
      </div>
    </div>
  );
  // Affiché au niveau de la page entière : rien ne passe par-dessus (barre du bas comprise).
  return typeof document === 'undefined' ? null : createPortal(contenu, document.body);
}

function Diapositive({ recette, suivi, onSuivi }: { recette: RecetteLecteur; suivi: boolean; onSuivi: (auteurId: string, nouveau: boolean) => void }) {
  const zone = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [like, setLike] = useState({ aime: recette.aime, total: recette.likes });
  const [favori, setFavori] = useState(!!recette.favori);
  const [commentaires, setCommentaires] = useState(recette.commentaires || []);
  const [panneau, setPanneau] = useState(false);
  const [texte, setTexte] = useState('');
  const [info, setInfo] = useState('');

  // Lecture automatique : la vidéo joue quand la recette est à l'écran, sinon elle se met en pause.
  useEffect(() => {
    const v = video.current;
    const z = zone.current;
    if (!v || !z) return;
    let vue = false;
    const obs = new IntersectionObserver(
      ([entree]) => {
        if (entree.isIntersecting && entree.intersectionRatio > 0.6) {
          v.play().then(() => {
            // Une vue par recette et par ouverture de la page.
            if (!vue) { vue = true; enregistrerVue(recette.id); }
          }).catch(() => {});
        }
        else v.pause();
      },
      { threshold: [0, 0.6] }
    );
    obs.observe(z);
    return () => obs.disconnect();
  }, []);

  // Toucher : lecture ou pause.
  function basculerLecture() {
    const v = video.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  }

  async function jaime() {
    const avant = like;
    setLike({ aime: !avant.aime, total: avant.total + (avant.aime ? -1 : 1) });
    const r = await basculerLikeRecette(recette.id, avant.aime);
    setLike(r.ok ? { aime: r.aime, total: r.total } : avant);
  }

  async function envoyerCommentaire() {
    const t = texte.trim();
    if (!t) return;
    setCommentaires([{ texte: t, auteur: 'Vous' }, ...commentaires]);
    setTexte('');
    await commenterRecette(recette.id, t);
  }

  async function partager() {
    const lien = `${window.location.origin}/espace/recettes/videos`;
    try {
      if (navigator.share) await navigator.share({ title: recette.titre, url: lien });
      else {
        await navigator.clipboard.writeText(lien);
        setInfo('Lien copié');
        setTimeout(() => setInfo(''), 2000);
      }
    } catch {
      /* partage annulé */
    }
  }

  const bouton: React.CSSProperties = { border: 0, background: 'transparent', color: '#fff', display: 'grid', justifyItems: 'center', gap: 2, cursor: 'pointer', fontSize: 12, fontWeight: 700, padding: 0 };
  const pictogramme: React.CSSProperties = { width: 40, height: 40, borderRadius: '50%', background: 'rgba(0,0,0,.35)', display: 'grid', placeItems: 'center', fontSize: 22 };

  return (
    <section id={`rec-${recette.id}`} style={{ position: 'relative', height: '100%', scrollSnapAlign: 'start', background: '#000', overflow: 'hidden' }}>
      <div ref={zone} style={{ position: 'absolute', inset: 0 }} onClick={recette.type === 'video' ? basculerLecture : undefined}>
        {recette.type === 'video' && recette.url ? (
          <video ref={video} src={recette.url} loop playsInline style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : recette.type === 'pdf' && recette.url ? (
          <div style={{ height: '100%', display: 'grid', placeItems: 'center' }}>
            <a href={recette.url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} style={{ color: '#fff', fontWeight: 700, background: 'linear-gradient(135deg,#4f8cff,#8b5cf6)', padding: '14px 22px', borderRadius: 999, textDecoration: 'none' }}>Ouvrir le PDF</a>
          </div>
        ) : (
          <div style={{ height: '100%', display: 'grid', alignContent: 'center', padding: '90px 28px 160px', background: 'linear-gradient(135deg,#1d3bff,#5b2ca0)', color: '#fff' }}>
            <p style={{ fontSize: 22, lineHeight: 1.5, margin: 0, whiteSpace: 'pre-line' }}>{recette.description}</p>
          </div>
        )}
      </div>

      {/* Informations en bas à gauche */}
      <div style={{ position: 'absolute', left: 14, right: 96, bottom: 26, color: '#fff', pointerEvents: 'none', textShadow: '0 1px 6px rgba(0,0,0,.6)' }}>
        <strong style={{ display: 'block', fontSize: 14 }}>@{recette.auteur}</strong>
        <p style={{ margin: '4px 0 0', fontSize: 14, fontWeight: 600 }}>{recette.titre}</p>
        {recette.description && recette.type === 'video' && <p style={{ margin: '3px 0 0', fontSize: 13, opacity: .92 }}>{recette.description}</p>}
        {recette.tags && recette.tags.length > 0 && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>{recette.tags.map((t) => <span key={t} style={{ fontSize: 12, fontWeight: 700 }}>{t}</span>)}</div>}
        {recette.liens && recette.liens.length > 0 && (
          <div style={{ display: 'grid', gap: 6, marginTop: 8, pointerEvents: 'auto' }}>
            {recette.liens.map((l) => <a key={l} href={l} target="_blank" rel="noopener noreferrer" style={{ color: '#fff', background: 'rgba(0,0,0,.4)', borderRadius: 12, padding: '6px 10px', fontSize: 13, wordBreak: 'break-all' }}>🔗 {l}</a>)}
          </div>
        )}
      </div>

      {/* Barre d'actions à droite, alignée verticalement */}
      <div style={{ position: 'absolute', right: 8, bottom: 80, display: 'grid', justifyItems: 'center', gap: 12, zIndex: 3 }}>
        <Link href={recette.auteurId ? `/espace/membres/${recette.auteurId}` : '#'} aria-label={`Profil de ${recette.auteur}`} style={{ textDecoration: 'none' }}>
          {recette.auteurPhoto ? (
            <img src={recette.auteurPhoto} alt="" style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', border: '2px solid #fff' }} />
          ) : (
            <span aria-hidden style={{ width: 48, height: 48, borderRadius: '50%', background: 'linear-gradient(135deg,#4f8cff,#8b5cf6)', display: 'grid', placeItems: 'center', color: '#fff', fontWeight: 800, border: '2px solid #fff' }}>{recette.auteur.charAt(0).toUpperCase()}</span>
          )}
        </Link>
        <button type="button" onClick={async () => { if (!recette.auteurId) return; const avant = suivi; onSuivi(recette.auteurId, !avant); const r = await basculerAbonnement(recette.auteurId, avant); if (!r.ok) onSuivi(recette.auteurId, avant); else onSuivi(recette.auteurId, r.abonne); }} style={{ border: 0, borderRadius: 999, padding: '4px 10px', fontSize: 12, fontWeight: 800, color: '#fff', background: suivi ? 'rgba(255,255,255,.25)' : '#ff2d55', cursor: 'pointer' }}>
          {suivi ? 'Abonné' : '+ S’abonner'}
        </button>
        <button type="button" onClick={jaime} aria-pressed={like.aime} style={bouton}>
          <span style={{ ...pictogramme, color: like.aime ? '#ff2d55' : '#fff' }}>{like.aime ? '♥' : '♡'}</span>
          {like.total}
        </button>
        <button type="button" onClick={() => setPanneau(!panneau)} style={bouton}>
          <span style={pictogramme}>💬</span>
          {commentaires.length}
        </button>
        <button type="button" onClick={async () => { const avant = favori; setFavori(!avant); const r = await basculerFavori(recette.id, avant); setFavori(r.ok ? r.favori : avant); }} aria-pressed={favori} style={bouton}>
          <span style={{ ...pictogramme, color: favori ? '#ffd60a' : '#fff' }}>{favori ? '★' : '☆'}</span>
          Favoris
        </button>
        <button type="button" onClick={partager} style={bouton}>
          <span style={pictogramme}>↗</span>
          Partager
        </button>
        {info && <span style={{ fontSize: 11, color: '#fff', background: 'rgba(0,0,0,.6)', borderRadius: 999, padding: '4px 8px' }}>{info}</span>}
      </div>

      {/* Commentaires : panneau en bas */}
      {panneau && (
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: '55%', overflowY: 'auto', background: 'rgba(16,18,28,.97)', borderRadius: '20px 20px 0 0', padding: 16, zIndex: 4, color: '#fff', display: 'grid', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong>Commentaires ({commentaires.length})</strong>
            <button type="button" onClick={() => setPanneau(false)} style={{ border: 0, background: 'transparent', color: '#fff', fontSize: 18, cursor: 'pointer' }}>✕</button>
          </div>
          {commentaires.length === 0 && <span style={{ opacity: .7 }}>Soyez le premier à commenter.</span>}
          {commentaires.map((c, i) => (
            <div key={i} style={{ fontSize: 14, background: 'rgba(255,255,255,.08)', borderRadius: 14, padding: '8px 12px' }}><strong>{c.auteur}</strong> {c.texte}</div>
          ))}
          <div style={{ display: 'flex', gap: 8 }}>
            <input value={texte} maxLength={150} onChange={(e) => setTexte(e.target.value)} placeholder="Ajouter un commentaire" style={{ flex: 1, borderRadius: 999, border: 0, padding: '10px 14px', font: 'inherit' }} />
            <button type="button" onClick={envoyerCommentaire} style={{ border: 0, borderRadius: 999, padding: '10px 14px', fontWeight: 700, color: '#fff', background: '#4f8cff', cursor: 'pointer' }}>Envoyer</button>
          </div>
        </div>
      )}
    </section>
  );
}
