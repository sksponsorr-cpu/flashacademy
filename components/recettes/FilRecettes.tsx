'use client';

// Fil vertical : une recette par écran, défilement fluide, lecture au toucher.
import { useState } from 'react';
import { basculerLikeRecette, commenterRecette } from '@/app/espace/recettes/actions';
import LecteurTikTok from '@/components/recettes/LecteurTikTok';

type Item = { id: number; prix?: number; vues?: number; titre: string; description: string | null; type: string; url: string | null; auteur: string; likes: number; aime: boolean; commentaires: { texte: string; auteur: string }[]; tags?: string[]; date?: string; miniature?: string | null; liens?: string[]; auteurId?: string; auteurPhoto?: string | null; favori?: boolean; abonne?: boolean };

function Like({ id, likes, aime }: { id: number; likes: number; aime: boolean }) {
  const [etat, setEtat] = useState({ likes, aime });
  async function cliquer() {
    const avant = etat;
    setEtat({ aime: !avant.aime, likes: avant.likes + (avant.aime ? -1 : 1) });
    const r = await basculerLikeRecette(id, avant.aime);
    setEtat(r.ok ? { aime: r.aime, likes: r.total } : avant);
  }
  return (
    <button type="button" onClick={cliquer} aria-pressed={etat.aime} style={{ pointerEvents: 'auto', border: 0, borderRadius: 999, padding: '8px 14px', color: '#fff', background: etat.aime ? 'rgba(255,59,48,.85)' : 'rgba(255,255,255,.18)', backdropFilter: 'blur(10px)', fontWeight: 700, cursor: 'pointer', transition: 'background .3s, transform .2s' }}>
      {etat.aime ? '♥' : '♡'} {etat.likes}
    </button>
  );
}

function Commentaires({ id, initial }: { id: number; initial: { texte: string; auteur: string }[] }) {
  const [liste, setListe] = useState(initial);
  const [texte, setTexte] = useState('');
  const [ouvert, setOuvert] = useState(false);
  async function envoyer() {
    const t = texte.trim();
    if (!t) return;
    setListe([{ texte: t, auteur: 'Vous' }, ...liste]);
    setTexte('');
    await commenterRecette(id, t);
  }
  return (
    <div style={{ pointerEvents: 'auto' }}>
      <button type="button" onClick={() => setOuvert(!ouvert)} style={{ border: 0, borderRadius: 999, padding: '8px 14px', color: '#fff', background: 'rgba(255,255,255,.18)', backdropFilter: 'blur(10px)', fontWeight: 700, cursor: 'pointer' }}>
        💬 {liste.length}
      </button>
      {ouvert && (
        <div style={{ marginTop: 10, maxHeight: 220, overflowY: 'auto', display: 'grid', gap: 8 }}>
          {liste.map((c, i) => (
            <div key={i} style={{ fontSize: 14, background: 'rgba(0,0,0,.35)', borderRadius: 14, padding: '8px 12px' }}>
              <strong>{c.auteur}</strong> <span style={{ opacity: .9 }}>{c.texte}</span>
            </div>
          ))}
          <div style={{ display: 'flex', gap: 8 }}>
            <input value={texte} maxLength={150} onChange={(e) => setTexte(e.target.value)} placeholder="Ton commentaire" style={{ flex: 1, borderRadius: 999, border: 0, padding: '10px 14px', font: 'inherit' }} />
            <button type="button" onClick={envoyer} style={{ border: 0, borderRadius: 999, padding: '10px 14px', fontWeight: 700, color: '#fff', background: '#4f8cff', cursor: 'pointer' }}>Envoyer</button>
          </div>
        </div>
      )}
    </div>
  );
}

const ONGLETS = [
  ['tous', 'Tous'],
  ['videos', 'Vidéos'],
  ['textes', 'Textes'],
  ['pdf', 'PDF'],
  ['utilisateurs', 'Utilisateurs'],
] as const;

export default function FilRecettes({ items }: { items: Item[] }) {
  const [recherche, setRecherche] = useState('');
  const [onglet, setOnglet] = useState<(typeof ONGLETS)[number][0]>('tous');
  const [ouvert, setOuvert] = useState<Item | null>(null);
  const q = recherche.trim().toLowerCase();
  const correspond = (r: Item) => `${r.titre} ${r.auteur} ${r.description || ''} ${(r.tags || []).join(' ')}`.toLowerCase().includes(q);
  const parType = (t: string) => items.filter((r) => (onglet === 'tous' ? true : onglet === 'videos' ? r.type === 'video' : onglet === 'textes' ? r.type === 'texte' : onglet === 'pdf' ? r.type === 'pdf' : true) && correspond(r));
  const auteurs = Array.from(new Map(items.filter(correspond).map((r) => [r.auteur, r.auteur])).values());

  if (items.length === 0) return <p className="muted">Aucune recette pour le moment.</p>;

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button type="button" onClick={() => history.back()} aria-label="Retour" style={{ border: 0, background: 'none', color: 'inherit', fontSize: 22, cursor: 'pointer', padding: 4 }}>←</button>
        <input value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="Rechercher des recettes, des utilisateurs, des PDF" style={{ flex: 1, minWidth: 0, padding: '12px 18px', borderRadius: 999, border: '1px solid var(--line)', background: 'var(--card, #0f1220)', color: 'inherit', font: 'inherit', fontSize: 15 }} />
      </div>
      <div role="tablist" style={{ display: 'flex', gap: 22, overflowX: 'auto', scrollbarWidth: 'none', borderBottom: '1px solid var(--line)' }}>
        {ONGLETS.map(([k, libelle]) => (
          <button key={k} type="button" role="tab" aria-selected={onglet === k} onClick={() => setOnglet(k)} style={{ border: 0, background: 'none', padding: '10px 2px', whiteSpace: 'nowrap', font: 'inherit', fontWeight: 700, color: onglet === k ? 'inherit' : 'var(--muted)', borderBottom: onglet === k ? '3px solid #4f8cff' : '3px solid transparent', cursor: 'pointer', transition: 'all .35s cubic-bezier(.22,1,.36,1)' }}>{libelle}</button>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', scrollbarWidth: 'none' }}>
        {['Tous', ...Array.from(new Set(items.flatMap((r) => r.tags || [])))].map((t) => (
          <button key={t} type="button" onClick={() => setRecherche(t === 'Tous' ? '' : t)} style={{ border: '1px solid var(--line)', background: (t === 'Tous' && !q) || (t !== 'Tous' && q === t.toLowerCase()) ? 'var(--text, #f4f5f8)' : 'transparent', color: (t === 'Tous' && !q) || (t !== 'Tous' && q === t.toLowerCase()) ? 'var(--bg, #05060b)' : 'inherit', borderRadius: 10, padding: '8px 14px', whiteSpace: 'nowrap', font: 'inherit', fontSize: 14, cursor: 'pointer' }}>{t}</button>
        ))}
      </div>
      {onglet === 'utilisateurs' ? (
        <div style={{ display: 'grid', gap: 10 }}>
          {auteurs.length === 0 && <p className="muted">Aucun utilisateur trouvé.</p>}
          {auteurs.map((a) => (
            <div key={a} className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14 }}>
              <span style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg,#4f8cff,#8b5cf6)', display: 'grid', placeItems: 'center', fontWeight: 700, color: '#fff' }}>{a.charAt(0).toUpperCase()}</span>
              <strong>{a}</strong>
            </div>
          ))}
        </div>
      ) : (onglet === 'tous' || onglet === 'videos') ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 165px), 1fr))', gap: 12 }}>
          {parType('').map((r) => (
            <article key={r.id} onClick={() => setOuvert(r)} style={{ cursor: 'pointer', borderRadius: 12, overflow: 'hidden', background: 'transparent' }}>
              <div style={{ aspectRatio: '9 / 12', background: '#111', display: 'grid', placeItems: 'center', position: 'relative', overflow: 'hidden' }}>
                {r.miniature ? (
                  <img src={r.miniature} alt={r.titre} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#05060b' }} />
                ) : r.type === 'video' && r.url ? (
                  <video src={`${r.url}#t=0.1`} muted playsInline preload="metadata" style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#05060b' }} />
                ) : (
                  <span style={{ color: '#fff', fontWeight: 700, fontSize: 13, padding: 10, textAlign: 'center' }}>{r.type === 'pdf' ? 'PDF' : r.titre}</span>
                )}
              </div>
              <div style={{ padding: '6px 2px 0' }}>
                <strong style={{ display: 'block', fontSize: 13, lineHeight: 1.3, fontWeight: 600 }}>{r.titre}</strong>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, fontSize: 12, color: 'var(--muted)' }}>
                  <span>{r.auteur}</span>
                  <span>{r.prix ? `${r.prix.toLocaleString('fr-FR')} FCFA · ` : ''}▶ {r.vues || 0} · ♡ {r.likes}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <FilListe items={parType('')} />
      )}
      {ouvert && <LecteurTikTok items={parType('')} depart={ouvert.id} onFermer={() => setOuvert(null)} />}
    </div>
  );
}

function FilListe({ items }: { items: Item[] }) {
  if (items.length === 0) return <p className="muted">Aucun résultat.</p>;
  return (
    <div style={{ height: 'calc(100svh - 150px)', minHeight: 520, overflowY: 'auto', scrollSnapType: 'y mandatory', borderRadius: 24, scrollbarWidth: 'none' }}>
      {items.map((r) => (
        <article key={r.id} style={{ position: 'relative', height: '100%', minHeight: 520, scrollSnapAlign: 'start', borderRadius: 24, overflow: 'hidden', background: '#05060b', marginBottom: 12 }}>
          {r.type === 'video' && r.url && (
            <video src={r.url} playsInline loop controls preload="metadata" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          )}
          {r.type === 'texte' && (
            <div style={{ height: '100%', minHeight: 420, display: 'grid', alignContent: 'center', padding: 26, background: 'linear-gradient(135deg,#1d3bff,#5b2ca0)', color: '#fff' }}>
              <p style={{ fontSize: 20, lineHeight: 1.5, margin: 0, whiteSpace: 'pre-line' }}>{r.description}</p>
            </div>
          )}
          {r.type === 'pdf' && r.url && (
            <div style={{ display: 'grid', placeItems: 'center', height: '100%' }}>
              <a href={r.url} target="_blank" rel="noopener noreferrer" style={{ color: '#fff', fontWeight: 700, padding: '14px 22px', borderRadius: 999, background: 'linear-gradient(135deg,#4f8cff,#8b5cf6)', textDecoration: 'none' }}>Ouvrir le PDF</a>
            </div>
          )}
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '40px 18px 20px', background: 'linear-gradient(transparent,rgba(0,0,0,.78))', color: '#fff', pointerEvents: 'none' }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}><span style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#4f8cff,#8b5cf6)', display: 'grid', placeItems: 'center', fontWeight: 700 }}>{r.auteur.charAt(0).toUpperCase()}</span><div><strong style={{ display: 'block', fontSize: 16 }}>{r.auteur}</strong><span style={{ fontSize: 12, opacity: .8 }}>Recette</span></div></div>
            <strong style={{ display: 'block', fontSize: 18, marginTop: 10 }}>{r.titre}</strong>
            {r.tags && r.tags.length > 0 && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>{r.tags.map((t) => <span key={t} style={{ fontSize: 12, fontWeight: 700, padding: '4px 10px', borderRadius: 999, background: 'rgba(255,255,255,.16)' }}>{t}</span>)}</div>}
            {r.description && <p style={{ margin: '6px 0 0', fontSize: 14, opacity: .9 }}>{r.description}</p>}
            <div style={{ marginTop: 10, pointerEvents: 'auto' }}><Like id={r.id} likes={r.likes} aime={r.aime} /> <Commentaires id={r.id} initial={r.commentaires} /></div>
          </div>
        </article>
      ))}
    </div>
  );
}

// Lecteur plein écran façon TikTok : contenu à gauche, barre d'actions à droite, description en bas.
function LecteurRecette({ recette, onFermer }: { recette: Item; onFermer: () => void }) {
  const [abonne, setAbonne] = useState(false);
  const [copie, setCopie] = useState('');
  const [commentaires, setCommentaires] = useState(recette.commentaires || []);
  const [panneau, setPanneau] = useState<'' | 'commentaires'>('');
  const [texte, setTexte] = useState('');
  async function envoyerCommentaire() {
    const t = texte.trim();
    if (!t) return;
    setCommentaires([{ texte: t, auteur: 'Vous' }, ...commentaires]);
    setTexte('');
    await commenterRecette(recette.id, t);
  }
  const bouton: React.CSSProperties = { border: 0, background: 'rgba(0,0,0,.35)', color: '#fff', borderRadius: 999, width: 52, padding: '8px 0', cursor: 'pointer', fontSize: 13, fontWeight: 700, display: 'grid', justifyItems: 'center', gap: 2 };
  async function partager() {
    const lien = typeof window !== 'undefined' ? `${window.location.origin}/espace/recettes/videos` : '';
    try {
      if (navigator.share) await navigator.share({ title: recette.titre, url: lien });
      else { await navigator.clipboard.writeText(lien); setCopie('Lien copié'); setTimeout(() => setCopie(''), 2000); }
    } catch { /* partage annulé */ }
  }
  return (
    <div role="dialog" aria-label={recette.titre} style={{ position: 'fixed', inset: 0, background: '#000', zIndex: 50, display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto' }}>
      <button type="button" onClick={onFermer} aria-label="Fermer" style={{ position: 'absolute', top: 14, left: 14, zIndex: 2, border: 0, background: 'rgba(0,0,0,.45)', color: '#fff', borderRadius: 999, padding: '8px 14px', fontWeight: 700, cursor: 'pointer' }}>‹ Fermer</button>
      {panneau === 'commentaires' && (
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: '55vh', overflowY: 'auto', background: 'rgba(16,18,28,.96)', borderRadius: '22px 22px 0 0', padding: 16, zIndex: 3, color: '#fff', display: 'grid', gap: 10 }}>
          <strong>Commentaires ({commentaires.length})</strong>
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
      <div style={{ position: 'relative', display: 'grid', placeItems: 'center', overflow: 'hidden' }}>
        {recette.type === 'video' && recette.url ? (
          <video src={recette.url} controls autoPlay playsInline style={{ width: '100%', maxHeight: '78vh', objectFit: 'contain', borderRadius: 16 }} />
        ) : recette.type === 'pdf' && recette.url ? (
          <a href={recette.url} target="_blank" rel="noopener noreferrer" style={{ color: '#fff', fontWeight: 700 }}>Ouvrir le PDF</a>
        ) : (
          <p style={{ color: '#fff', fontSize: 22, lineHeight: 1.5, padding: 28, whiteSpace: 'pre-line' }}>{recette.description}</p>
        )}
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '40px 16px 18px', background: 'linear-gradient(transparent,rgba(0,0,0,.85))', color: '#fff', pointerEvents: 'none' }}>
          <strong style={{ display: 'block', fontSize: 16 }}>@{recette.auteur}</strong>
          <p style={{ margin: '6px 0 0', fontSize: 14, opacity: .95, whiteSpace: 'pre-line' }}>{recette.titre}{recette.description && recette.type === 'video' ? ` · ${recette.description}` : ''}</p>
          {recette.tags && recette.tags.length > 0 && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{recette.tags.map((t) => <span key={t} style={{ fontSize: 12, fontWeight: 700 }}>{t}</span>)}</div>}
          {recette.liens && recette.liens.length > 0 && <div style={{ display: 'grid', gap: 6, marginTop: 10, pointerEvents: 'auto' }}>{recette.liens.map((l) => <a key={l} href={l} target="_blank" rel="noopener noreferrer" style={{ color: '#fff', background: 'rgba(255,255,255,.16)', borderRadius: 12, padding: '8px 12px', fontSize: 13, wordBreak: 'break-all' }}>🔗 {l}</a>)}</div>}
        </div>
      </div>
      <div style={{ display: 'grid', alignContent: 'end', justifyItems: 'center', gap: 14, padding: '0 10px 28px', color: '#fff' }}>
        <span aria-hidden style={{ width: 46, height: 46, borderRadius: '50%', background: 'linear-gradient(135deg,#4f8cff,#8b5cf6)', display: 'grid', placeItems: 'center', fontWeight: 700 }}>{recette.auteur.charAt(0).toUpperCase()}</span>
        <button type="button" onClick={() => setAbonne(!abonne)} style={{ ...bouton, width: 'auto', padding: '6px 10px', background: abonne ? 'rgba(255,255,255,.2)' : '#ff2d55' }}>{abonne ? 'Suivi' : 'Suivre'}</button>
        <button type="button" style={bouton}><span style={{ fontSize: 22 }}>♡</span>{recette.likes}</button>
        <button type="button" style={bouton} onClick={() => setPanneau(panneau ? '' : 'commentaires')}><span style={{ fontSize: 22 }}>💬</span>{commentaires.length}</button>
        <button type="button" style={bouton} onClick={partager}><span style={{ fontSize: 22 }}>↗</span>Partager</button>
        {copie && <span style={{ fontSize: 11, opacity: .85, textAlign: 'center' }}>{copie}</span>}
      </div>
    </div>
  );
}
