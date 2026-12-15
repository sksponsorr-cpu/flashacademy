'use client';

// Fiche formation : deux colonnes sur ordinateur (vidéo + onglets à gauche, modules à droite),
// une colonne sur téléphone. Mêmes props que page.tsx : aucune modification nécessaire.
// Aucune donnée fictive : tout vient des props (base réelle).

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import './cours-fiche.css';
import './cours-pro.css';
import Certifie from '@/components/Certifie';
import BoutonEnvoi from '@/components/BoutonEnvoi';
import FilCommentaires from '@/components/FilCommentaires';
import PanneauCommentaires from '@/components/PanneauCommentaires';
import AvisFormation from '@/components/AvisFormation';
import LecteurVideo from '@/components/LecteurVideo';
import ReactionsVideo from '@/components/ReactionsVideo';
import BoutonAbonnement from '@/components/BoutonAbonnement';
import NotesModule from '@/components/NotesModule';

type Ressource = { titre: string; type: string; url: string };
type Module = {
  id: number;
  title: string;
  duration: string;
  video_url?: string | null;
  verrouille: boolean;
  fait: boolean;
  description?: string | null;
  ressources?: Ressource[];
};
type Commentaire = {
  id: string;
  module_id: number;
  contenu: string;
  auteur: string;
  auteur_id: string;
  auteur_role?: string;
  auteur_certifie?: boolean;
  parent_id?: string | null;
  likes?: number;
  aime?: boolean;
  created_at: string;
};
type Formateur = { id: string; name: string; role?: string; certifie?: boolean; reseaux?: Record<string, string>; photo?: string | null };
type Onglet = 'description' | 'ressources' | 'avis' | 'notes';

const icone = (t: string) => (t === 'video' ? '▶' : t === 'skill' ? '⚡' : t === 'guide' ? '≡' : '↗');
const libelle = (t: string) => (t === 'video' ? 'Vidéo' : t === 'skill' ? 'Skill' : t === 'guide' ? 'Guide' : 'Lien');

export default function CoursInteractif({
  courseId,
  titre,
  formateurNom,
  barreFavori,
  progression,
  modules,
  commentaires,
  acces,
  formateurs,
  avisFaits = [],
  envoyerCommentaire,
  marquerModule,
  reactions = {},
  abonnement = null,
  suivi = 0,
  notes,
  moiId,
  estAdmin = false,
}: {
  courseId: number;
  titre?: string;
  formateurNom?: string;
  barreFavori?: ReactNode;
  progression?: { done: number; total: number };
  modules: Module[];
  commentaires: Commentaire[];
  acces: boolean;
  formateurs: Formateur[];
  avisFaits?: number[];
  envoyerCommentaire: (fd: FormData) => Promise<void>;
  marquerModule: (fd: FormData) => Promise<void>;
  reactions?: Record<string, { likes: number; dislikes: number; mon: number }>;
  abonnement?: { formateurId: string; nombre: number; moi: boolean; estSoi?: boolean } | null;
  suivi?: number;
  moiId?: string;
  estAdmin?: boolean;
  notes?: Record<string, string>;
}) {
  const premier = modules.find((m) => !m.verrouille) || modules[0];
  const [choisi, setChoisi] = useState<number | null>(premier ? premier.id : null);
  const [onglet, setOnglet] = useState<Onglet>('description');

  const index = modules.findIndex((m) => m.id === choisi);
  const mod = index >= 0 ? modules[index] : null;
  const suivant = index >= 0 && index + 1 < modules.length && !modules[index + 1].verrouille ? modules[index + 1] : null;
  const [avisFermes, setAvisFermes] = useState<number[]>([]);
  const nbFaitsAvis = modules.filter((m) => m.fait).length;
  const etapeAvis: 3 | 4 | null =
    nbFaitsAvis >= 4 && !avisFaits.includes(4) && !avisFermes.includes(4) ? 4
    : nbFaitsAvis >= 3 && !avisFaits.includes(3) && !avisFermes.includes(3) ? 3
    : null;
  const nbFaits = progression?.done ?? modules.filter((m) => m.fait).length;
  const total = progression?.total ?? modules.length;
  const ressourcesModule = mod?.ressources || [];
  const avisDuModule = commentaires.filter((c) => c.module_id === choisi);
  const toutesRessources = modules.flatMap((m) => (m.ressources || []).map((r) => ({ ...r, module: m.title })));

  return (
    <div className="cf">
      {/* En-tête de la formation */}
      {titre && (
        <div className="cf-titre">
          <Link href="/espace/formations" className="cf-retour">←</Link>
          <div>
            <p className="cf-kicker">Formation</p>
            <h1>{titre}</h1>
          </div>
        </div>
      )}

      <div className="cf-layout">
        <div className="cf-main">

          {/* Vidéo */}
          <div className="cf-video">
            {mod && !mod.verrouille ? (
              <LecteurVideo
                key={mod.id}
                url={mod.video_url}
                moduleId={mod.id}
                courseId={courseId}
                onFin={() => {
                  const f = document.getElementById(`fin-${mod.id}`) as HTMLFormElement | null;
                  const fait = f?.querySelector<HTMLInputElement>('input[name="fait"]');
                  if (f && fait && fait.value === '0') f.requestSubmit();
                }}
              />
            ) : (
              <div className="cf-verrou">Module réservé aux abonnés</div>
            )}
          </div>

          {/* Infos du module en cours */}
          {mod && (
            <section className="cf-info">
              <p className="cf-kicker">
                Module {index + 1} sur {modules.length}{mod.duration ? ` · ${mod.duration}` : ''} · {suivi} % suivi
              </p>
              <h2>{mod.title}</h2>
              <p className="cf-meta" style={{ margin: '6px 0 14px', fontSize: 14, color: 'var(--muted, #9aa1b5)', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                <span>{formateurs[0]?.name || formateurNom}</span>
                <span aria-hidden>·</span>
                <span>{reactions[String(mod.id)]?.likes || 0} j'aime</span>
              </p>

          {/* Auteur de la vidéo : sous le titre, comme sur la référence */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, margin: '0 0 14px' }}>
          {formateurs.length > 0 || formateurNom ? (
            <div className="cf-formateur" style={{ flexWrap: 'wrap', gap: 12 }}>
              {formateurs.map((f) => (
                <div key={f.id} style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <Link href={`/espace/membres/${f.id}`} className="cf-avatar">
                    {f.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={f.photo} alt={f.name} loading="lazy" decoding="async" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                    ) : (
                      f.name.charAt(0).toUpperCase()
                    )}
                  </Link>
                  <div className="cf-who">
                    <Link href={`/espace/membres/${f.id}`}>
                      <strong>{f.name}</strong> <Certifie certifie={f.certifie} role={f.role} />
                    </Link>
                    <small>Voir le profil</small>
                  </div>
                  {abonnement && abonnement.formateurId === f.id && (
                    <BoutonAbonnement
                      formateur={abonnement.formateurId}
                      cours={String(courseId)}
                      nombre={abonnement.nombre}
                      moi={abonnement.moi}
                      connecte={acces}
                      estSoi={abonnement.estSoi}
                    />
                  )}
                </div>
              ))}
              {formateurs.length === 0 && (
                <span className="cf-who"><strong>{formateurNom}</strong></span>
              )}
            </div>
          ) : null}
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <ReactionsVideo
                  module={mod.id}
                  cours={String(courseId)}
                  likes={reactions[String(mod.id)]?.likes || 0}
                  dislikes={reactions[String(mod.id)]?.dislikes || 0}
                  monVote={((reactions[String(mod.id)]?.mon || 0) as 1 | -1 | 0)}
                  acces={acces}
                />
          </div>
          </div>


              <div className="cf-actions">
                {acces && (
                  <form id={`fin-${mod.id}`} action={marquerModule}>
                    <input type="hidden" name="module" value={mod.id} />
                    <input type="hidden" name="cours" value={courseId} />
                    <input type="hidden" name="fait" value={mod.fait ? '1' : '0'} />
                    <button className={`cf-btn ${mod.fait ? 'ok' : 'primary'}`} type="submit">
                      {mod.fait ? '✓ Terminé' : 'Marquer comme terminé'}
                    </button>
                  </form>
                )}
                {suivant && (
                  <button className="cf-btn" type="button" onClick={() => setChoisi(suivant.id)}>Module suivant →</button>
                )}
                {barreFavori}
              </div>
            </section>
          )}

          {/* Onglets : Description, Ressources, Avis, Notes */}
          {acces && etapeAvis && (
            <div style={{ margin: '18px 0' }}>
              <AvisFormation
                courseId={courseId}
                etape={etapeAvis}
                onFini={() => setAvisFermes((x) => [...x, etapeAvis])}
              />
            </div>
          )}

          <nav className="cf-tabs" role="tablist">
            <button role="tab" aria-selected={onglet === 'description'} className={onglet === 'description' ? 'on' : ''} onClick={() => setOnglet('description')}>
              Description
            </button>
            <button role="tab" aria-selected={onglet === 'ressources'} className={onglet === 'ressources' ? 'on' : ''} onClick={() => setOnglet('ressources')}>
              Ressources
            </button>
            <button role="tab" aria-selected={onglet === 'avis'} className={onglet === 'avis' ? 'on' : ''} onClick={() => setOnglet('avis')}>
              Commentaires ({commentaires.length})
            </button>
            {notes && (
              <button role="tab" aria-selected={onglet === 'notes'} className={onglet === 'notes' ? 'on' : ''} onClick={() => setOnglet('notes')}>
                Mes notes
              </button>
            )}
          </nav>

          {onglet === 'description' && <DescriptionDepliable texte={mod?.description || 'Aucune description pour ce module.'} />}

          {onglet === 'ressources' && (
            <ul className="cf-res">
              {(acces ? toutesRessources : ressourcesModule).length === 0 && (
                <li className="cf-empty">Aucune ressource pour cette formation.</li>
              )}
              {(acces ? toutesRessources : ressourcesModule).map((r: any, i: number) => (
                <li key={`${r.url}-${i}`}>
                  <span className="cf-res-ico">{icone(r.type)}</span>
                  <span className="cf-rowtxt">
                    <b>{r.titre}</b>
                    <small>{libelle(r.type)}{r.module ? ` · ${r.module}` : ''}</small>
                  </span>
                  <a className="cf-link" href={r.url} target="_blank" rel="noopener noreferrer nofollow">Ouvrir</a>
                </li>
              ))}
            </ul>
          )}

          {onglet === 'avis' && (
            <div className="cf-avis">
              {!mod || mod.verrouille ? (
                <p className="cf-empty">Les commentaires s’ouvrent avec le module choisi.</p>
              ) : (
                <PanneauCommentaires
                  total={avisDuModule.length}
                  onClose={() => setOnglet('description')}
                  saisie={
                    !!moiId ? (
                      <form action={envoyerCommentaire} className="cf-compose" style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
                        <input type="hidden" name="module" value={mod.id} />
                        <input type="hidden" name="cours" value={courseId} />
                        <textarea name="contenu" rows={1} placeholder="Ajouter un commentaire…" required style={{ flex: 1, minWidth: 0, resize: 'none', borderRadius: 999, padding: '10px 14px', border: '1px solid var(--line)', background: 'transparent', color: 'inherit', font: 'inherit' }} />
                        <BoutonEnvoi className="cf-btn primary" enCours="…">Publier</BoutonEnvoi>
                      </form>
                    ) : null
                  }
                >
                  <FilCommentaires items={avisDuModule as any} cours={String(courseId)} module={mod.id} acces={!!moiId} moiId={moiId} admin={estAdmin} />
                </PanneauCommentaires>
              )}
            </div>
          )}

          {onglet === 'notes' && notes && mod && (
            <NotesModule key={mod.id} moduleId={mod.id} initial={notes[String(mod.id)] || ''} />
          )}
        </div>

        {/* Colonne des modules : toujours visible sur ordinateur */}
        <aside className="cf-side">
          <div className="cf-progress">
            <span>{nbFaits} / {total} terminées</span>
            <div className="cf-bar"><i style={{ width: `${suivi}%` }} /></div>
          </div>
          <ol className="cf-list">
            {modules.map((m, i) => (
              <li key={m.id}>
                <button
                  type="button"
                  className={`cf-row ${m.id === choisi ? 'actif' : ''} ${m.fait ? 'fait' : ''}`}
                  disabled={m.verrouille}
                  onClick={() => {
                    setChoisi(m.id);
                    setOnglet('description');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <span className="cf-dot">{m.fait ? '✓' : m.verrouille ? '🔒' : m.id === choisi ? '▶' : i + 1}</span>
                  <span className="cf-rowtxt">
                    <b>{m.title}</b>
                    {(m.verrouille || m.duration) && (
                      <small>{m.verrouille ? 'Réservé aux abonnés' : m.duration}</small>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </aside>
      </div>

      <div className="cf-safe" />
    </div>
  );
}

// Description : aperçu court, puis « Voir plus » pour tout afficher, comme sur la référence.
function DescriptionDepliable({ texte }: { texte: string }) {
  const [ouvert, setOuvert] = useState(false);
  const longue = texte.length > 180;
  const apercu = longue && !ouvert ? texte.slice(0, 180).trimEnd() + '…' : texte;
  return (
    <div className="cf-desc" style={{ whiteSpace: 'pre-line' }}>
      <p style={{ margin: 0 }}>{apercu}</p>
      {longue && (
        <button type="button" onClick={() => setOuvert(!ouvert)} style={{ border: 0, background: 'transparent', color: 'inherit', fontWeight: 700, padding: '6px 0 0', cursor: 'pointer' }}>
          {ouvert ? 'Voir moins' : 'Voir plus'}
        </button>
      )}
    </div>
  );
}
