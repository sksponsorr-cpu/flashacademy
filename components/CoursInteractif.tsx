'use client';

// Visionneuse de formation façon YouTube :
// - Mobile : lecteur 16:9 bord à bord, titre compact, métadonnées en 1 ligne, barre créateur + pilules d'action scrollable.
// - Ordinateur : lecteur + onglets à gauche, liste des modules collante à droite.

import { useEffect, useState, type ReactNode } from 'react';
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
  ressourcesCount?: number;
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

const icone = (t: string) => (t === 'video' ? '▶' : t === 'skill' ? '⚡' : t === 'guide' ? 'PDF' : '↗');
const libelle = (t: string) => (t === 'video' ? 'Vidéo' : t === 'skill' ? 'Skill' : t === 'guide' ? 'PDF / Guide' : 'Lien');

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
  apercuSecondes = 60,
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
  apercuSecondes?: number;
  moiId?: string;
  estAdmin?: boolean;
  notes?: Record<string, string>;
}) {
  const premier = modules.find((m) => !m.verrouille) || modules[0];
  const [choisi, setChoisi] = useState<number | null>(premier ? premier.id : null);
  const [onglet, setOnglet] = useState<Onglet>('description');
  const [descOuverte, setDescOuverte] = useState(false);
  const [apercuBloque, setApercuBloque] = useState(false);
  const [finModule, setFinModule] = useState(false);
  const [compteARebours, setCompteARebours] = useState(3);
  const [replayKey, setReplayKey] = useState(0);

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
  const totalRessourcesAffiche = acces
    ? toutesRessources.length
    : (mod?.ressourcesCount ?? ressourcesModule.length);

  useEffect(() => {
    setApercuBloque(!acces && apercuSecondes === 0);
    setFinModule(false);
    setCompteARebours(3);
  }, [choisi]);

  useEffect(() => {
    if (!finModule || !suivant) return;
    if (compteARebours <= 0) {
      setFinModule(false);
      setChoisi(suivant.id);
      setOnglet('description');
      setDescOuverte(false);
      return;
    }
    const t = window.setTimeout(() => setCompteARebours((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [finModule, compteARebours, suivant]);

  const formateurPrincipal = formateurs[0];
  const handle = `@${String(formateurPrincipal?.name || formateurNom || 'formateur')
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[^a-z0-9._-]/g, '') || 'formateur'}`;
  const nbLikesMod = mod ? (reactions[String(mod.id)]?.likes || 0) : 0;

  return (
    <div className="cf">
      {titre && (
        <div className="cf-titre">
          <Link href="/espace/formations" className="cf-retour" aria-label="Retour aux formations">←</Link>
          <div>
            <p className="cf-kicker">Formation</p>
            <h1>{titre}</h1>
          </div>
        </div>
      )}

      <div className="cf-layout">
        <div className="cf-main">
          {/* Lecteur vidéo 16:9 bord à bord façon YouTube */}
          <div className="cf-video">
            {mod && !mod.verrouille ? (
              <>
                <LecteurVideo
                  key={`${mod.id}-${replayKey}`}
                  url={mod.video_url}
                  moduleId={mod.id}
                  courseId={courseId}
                  apercuSecondes={!acces ? apercuSecondes : undefined}
                  onApercuFin={() => setApercuBloque(true)}
                  onFin={() => {
                    const f = document.getElementById(`fin-${mod.id}`) as HTMLFormElement | null;
                    const fait = f?.querySelector<HTMLInputElement>('input[name="fait"]');
                    if (f && fait && fait.value === '0') f.requestSubmit();
                    setCompteARebours(3);
                    setFinModule(true);
                  }}
                />

                {apercuBloque && !acces && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      zIndex: 6,
                      background: 'rgba(8, 10, 18, 0.92)',
                      backdropFilter: 'blur(12px)',
                      color: '#fff',
                      display: 'grid',
                      placeItems: 'center',
                      textAlign: 'center',
                      padding: 20,
                    }}
                  >
                    <div style={{ maxWidth: 340, display: 'grid', gap: 10 }}>
                      <strong style={{ fontSize: 18, letterSpacing: '-0.02em' }}>Aperçu gratuit terminé</strong>
                      <p style={{ margin: 0, fontSize: 13.5, color: 'rgba(255,255,255,0.78)', lineHeight: 1.45 }}>
                        Passez à l’abonnement pour débloquer la suite de cette formation, les PDF et les Skills.
                      </p>
                      <Link
                        href="/espace/offres"
                        style={{
                          marginTop: 4,
                          display: 'inline-flex',
                          justifyContent: 'center',
                          padding: '11px 20px',
                          borderRadius: 999,
                          background: '#fff',
                          color: '#0f0f0f',
                          fontWeight: 700,
                          fontSize: 14,
                          textDecoration: 'none',
                        }}
                      >
                        Choisir votre offre →
                      </Link>
                    </div>
                  </div>
                )}

                {finModule && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      zIndex: 6,
                      background: 'rgba(8, 10, 18, 0.88)',
                      backdropFilter: 'blur(12px)',
                      color: '#fff',
                      display: 'grid',
                      placeItems: 'center',
                      textAlign: 'center',
                      padding: 20,
                    }}
                  >
                    <div style={{ maxWidth: 340, display: 'grid', gap: 12 }}>
                      <span style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#8fb4ff' }}>
                        Module terminé
                      </span>
                      <strong style={{ fontSize: 18, letterSpacing: '-0.02em' }}>
                        {suivant ? `Module suivant dans ${compteARebours} s…` : 'Vous avez terminé cette formation !'}
                      </strong>
                      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          onClick={() => {
                            setFinModule(false);
                            setReplayKey((k) => k + 1);
                          }}
                          style={{
                            border: '1px solid rgba(255,255,255,0.28)',
                            background: 'rgba(255,255,255,0.1)',
                            color: '#fff',
                            borderRadius: 999,
                            padding: '10px 18px',
                            fontWeight: 650,
                            fontSize: 13.5,
                            cursor: 'pointer',
                          }}
                        >
                          ↺ Recommencer
                        </button>
                        {suivant && (
                          <button
                            type="button"
                            onClick={() => {
                              setFinModule(false);
                              setChoisi(suivant.id);
                              setOnglet('description');
                              setDescOuverte(false);
                            }}
                            style={{
                              border: 0,
                              background: '#fff',
                              color: '#0f0f0f',
                              borderRadius: 999,
                              padding: '10px 18px',
                              fontWeight: 700,
                              fontSize: 13.5,
                              cursor: 'pointer',
                            }}
                          >
                            Passer maintenant →
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="cf-verrou" style={{ display: 'grid', gap: 10, textAlign: 'center', padding: 20 }}>
                <span>Module réservé aux abonnés</span>
                <Link
                  href="/espace/offres"
                  style={{
                    padding: '9px 18px',
                    borderRadius: 999,
                    background: '#fff',
                    color: '#0f0f0f',
                    fontWeight: 700,
                    fontSize: 13.5,
                    textDecoration: 'none',
                  }}
                >
                  Choisir votre offre →
                </Link>
              </div>
            )}
          </div>

          {mod && (
            <section className="yt-info">
              <h2 className="yt-title">{mod.title}</h2>

              {/* Ligne de métadonnées compacte façon YouTube */}
              <div className="yt-meta-line">
                <span className="yt-meta-handle">{handle}</span>
                <span>{nbLikesMod} &quot;J&apos;aime&quot;</span>
                <span>Module {index + 1}/{modules.length}</span>
                {mod.duration && <span>{mod.duration}</span>}
                <span>{suivi} % suivi</span>
                <button
                  type="button"
                  className="yt-more-btn"
                  onClick={() => {
                    setOnglet('description');
                    setDescOuverte((v) => !v);
                  }}
                >
                  {descOuverte ? 'moins' : 'plus'}
                </button>
              </div>

              {/* Barre horizontale unique : Avatar + S'abonner à gauche, icônes nues YouTube à droite */}
              <div className="yt-action-bar">
                <div className="yt-creator">
                  {formateurPrincipal ? (
                    <>
                      <Link href={`/espace/membres/${formateurPrincipal.id}`} className="yt-avatar" aria-label={formateurPrincipal.name}>
                        {formateurPrincipal.photo ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={formateurPrincipal.photo} alt={formateurPrincipal.name} loading="lazy" decoding="async" />
                        ) : (
                          formateurPrincipal.name.charAt(0).toUpperCase()
                        )}
                      </Link>
                      {abonnement && abonnement.formateurId === formateurPrincipal.id && (
                        <BoutonAbonnement
                          formateur={abonnement.formateurId}
                          cours={String(courseId)}
                          nombre={abonnement.nombre}
                          moi={abonnement.moi}
                          connecte={acces}
                          estSoi={abonnement.estSoi}
                        />
                      )}
                    </>
                  ) : formateurNom ? (
                    <span className="yt-avatar">{formateurNom.charAt(0).toUpperCase()}</span>
                  ) : null}
                </div>

                <div className="yt-icons-right">
                  <ReactionsVideo
                    module={mod.id}
                    cours={String(courseId)}
                    likes={nbLikesMod}
                    dislikes={reactions[String(mod.id)]?.dislikes || 0}
                    monVote={((reactions[String(mod.id)]?.mon || 0) as 1 | -1 | 0)}
                    acces={acces}
                  />
                </div>
              </div>

              {/* Actions du cours discrètes sous la ligne d'icônes */}
              <div className="yt-course-actions">
                {acces && (
                  <form id={`fin-${mod.id}`} action={marquerModule}>
                    <input type="hidden" name="module" value={mod.id} />
                    <input type="hidden" name="cours" value={courseId} />
                    <input type="hidden" name="fait" value={mod.fait ? '1' : '0'} />
                    <button className={`yt-chip-btn ${mod.fait ? 'ok' : 'primary'}`} type="submit">
                      {mod.fait ? '✓ Terminé' : 'Marquer terminé'}
                    </button>
                  </form>
                )}

                {suivant && (
                  <button
                    className="yt-chip-btn"
                    type="button"
                    onClick={() => {
                      setChoisi(suivant.id);
                      setOnglet('description');
                      setDescOuverte(false);
                    }}
                  >
                    Module suivant →
                  </button>
                )}

                {barreFavori}
              </div>
            </section>
          )}

          {acces && etapeAvis && (
            <div style={{ margin: '14px 16px' }}>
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
              Ressources ({totalRessourcesAffiche}){!acces ? ' 🔒' : ''}
            </button>
            <button role="tab" aria-selected={onglet === 'avis'} className={onglet === 'avis' ? 'on' : ''} onClick={() => setOnglet('avis')}>
              Commentaires ({commentaires.length})
            </button>
            {notes && (
              <button role="tab" aria-selected={onglet === 'notes'} className={onglet === 'notes' ? 'on' : ''} onClick={() => setOnglet('notes')}>
                Notes
              </button>
            )}
          </nav>

          {onglet === 'description' && (
            <DescriptionDepliable
              texte={mod?.description || 'Aucune description pour ce module.'}
              ouvertForce={descOuverte}
            />
          )}

          {onglet === 'ressources' && !acces && (
            <div
              style={{
                marginTop: 12,
                padding: '24px 18px',
                borderRadius: 16,
                border: '1px solid var(--line)',
                background: 'var(--card)',
                textAlign: 'center',
                display: 'grid',
                gap: 10,
                justifyItems: 'center',
              }}
            >
              <strong style={{ fontSize: 16 }}>🔒 PDF et Skills réservés aux abonnés</strong>
              <p className="muted" style={{ margin: 0, maxWidth: 380 }}>
                Les utilisateurs gratuits ne peuvent pas télécharger les fichiers. Choisissez une offre pour débloquer tous les PDF et Skills.
              </p>
              <Link href="/espace/offres" className="btn" style={{ marginTop: 4 }}>
                Choisir votre offre →
              </Link>
            </div>
          )}

          {onglet === 'ressources' && acces && (
            <ul className="cf-res">
              {toutesRessources.length === 0 && (
                <li className="cf-empty">Aucune ressource (PDF ou skill) pour cette formation.</li>
              )}
              {toutesRessources.map((r: any, i: number) => (
                <li key={`${r.url}-${i}`}>
                  <span className={`cf-res-ico ${r.type === 'guide' ? 'pdf' : r.type === 'skill' ? 'skill' : ''}`}>
                    {icone(r.type)}
                  </span>
                  <span className="cf-rowtxt">
                    <b>{r.titre}</b>
                    <small>{libelle(r.type)}{r.module ? ` · ${r.module}` : ''}</small>
                  </span>
                  <a
                    className="cf-link"
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    download={r.type === 'skill' || /\.pdf(\?|$)/i.test(r.url) ? '' : undefined}
                  >
                    {r.type === 'skill' ? 'Télécharger' : 'Ouvrir'}
                  </a>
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

        {/* Colonne des modules : liste façon « À suivre » de YouTube */}
        <aside className="cf-side">
          <div className="cf-progress">
            <span>{nbFaits} / {total} modules terminés · {suivi} %</span>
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
                    setDescOuverte(false);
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

function DescriptionDepliable({ texte, ouvertForce = false }: { texte: string; ouvertForce?: boolean }) {
  const [ouvert, setOuvert] = useState(false);
  const affiche = ouvert || ouvertForce;
  const longue = texte.length > 180;
  const apercu = longue && !affiche ? texte.slice(0, 180).trimEnd() + '…' : texte;
  return (
    <div className="cf-desc" style={{ whiteSpace: 'pre-line' }}>
      <p style={{ margin: 0 }}>{apercu}</p>
      {longue && !ouvertForce && (
        <button type="button" onClick={() => setOuvert(!ouvert)} style={{ border: 0, background: 'transparent', color: 'inherit', fontWeight: 700, padding: '6px 0 0', cursor: 'pointer' }}>
          {ouvert ? 'Voir moins' : 'Voir plus'}
        </button>
      )}
    </div>
  );
}
