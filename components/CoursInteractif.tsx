'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Certifie from '@/components/Certifie';
import FilCommentaires from '@/components/FilCommentaires';
import LecteurVideo from '@/components/LecteurVideo';
import ReactionsVideo from '@/components/ReactionsVideo';
import BoutonAbonnement from '@/components/BoutonAbonnement';

type Module = {
  id: number;
  title: string;
  duration: string;
  video_url?: string | null;
  verrouille: boolean;
  fait: boolean;
  description?: string | null;
  ressources?: { titre: string; type: string; url: string }[];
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

type Formateur = {
  id: string;
  name: string;
  role?: string;
  certifie?: boolean;
  reseaux?: Record<string, string>;
};

export default function CoursInteractif({
  courseId,
  modules,
  commentaires,
  acces,
  formateurs,
  envoyerCommentaire,
  marquerModule,
  reactions = {},
  abonnement = null,
  suivi = 0,
}: {
  courseId: number;
  modules: Module[];
  commentaires: Commentaire[];
  acces: boolean;
  formateurs: Formateur[];
  envoyerCommentaire: (fd: FormData) => Promise<void>;
  marquerModule: (fd: FormData) => Promise<void>;
  reactions?: Record<string, { likes: number; dislikes: number; mon: number }>;
  abonnement?: { formateurId: string; nombre: number; moi: boolean; estSoi?: boolean } | null;
  suivi?: number;
}) {
  const premier = modules.find((m) => !m.verrouille) || modules[0];
  const [choisi, setChoisi] = useState<number | null>(premier ? premier.id : null);
  const [descOuverte, setDescOuverte] = useState(false);
  const [feuilleOuverte, setFeuilleOuverte] = useState(false);
  const [ordre, setOrdre] = useState<'pop' | 'rec'>('pop');
  const [finVideo, setFinVideo] = useState(false);
  const [compte, setCompte] = useState(5);

  const index = modules.findIndex((m) => m.id === choisi);
  const mod = index >= 0 ? modules[index] : null;
  const suivant =
    index >= 0 && index + 1 < modules.length && !modules[index + 1].verrouille
      ? modules[index + 1]
      : null;

  const liste = commentaires.filter((c) => c.module_id === choisi);
  const listeTriee =
    ordre === 'pop'
      ? [...liste].sort((a, b) => (b.likes || 0) - (a.likes || 0))
      : [...liste].sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  const formateur = formateurs[0];

  // Après la fin d'une vidéo : compte à rebours de 5 secondes avant le module suivant.
  useEffect(() => {
    setFinVideo(false);
    setCompte(5);
  }, [choisi]);

  useEffect(() => {
    if (!finVideo || !suivant) return;
    if (compte <= 0) {
      setChoisi(suivant.id);
      setFinVideo(false);
      return;
    }
    const t = setTimeout(() => setCompte((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [finVideo, compte, suivant]);

  return (
    <>
      <style>{`
        .yt{max-width:760px;width:100%;margin:0 auto;display:grid;gap:0;grid-template-columns:minmax(0,1fr);min-width:0;overflow-x:hidden}
        .yt > *{min-width:0;max-width:100%}
        .yt-player{position:relative;width:100%;aspect-ratio:16/9;background:#000;overflow:hidden;border-radius:0}
        .yt-abo button{background:#f1f1f1 !important;color:#0f0f0f !important;border-radius:18px !important;box-shadow:none !important;font-weight:600}
        .yt-abo button.btn.ghost{background:#272727 !important;color:#f1f1f1 !important}
        .yt-pills-ligne{margin-top:12px}
        .yt-pills{display:flex;gap:8px;flex-wrap:wrap}
        .yt-pills .btn{background:#272727 !important;color:#f1f1f1 !important;border:0 !important;border-radius:18px !important;box-shadow:none !important}
        .yt-pills .btn:not(.ghost){background:#f1f1f1 !important;color:#0f0f0f !important}
        .yt-apercu-txt{font-size:13px;color:var(--muted);margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .yt-verrou{height:100%;display:grid;place-items:center;color:#fff;text-align:center;padding:16px}
        .yt-titre{font-size:19px;font-weight:700;line-height:1.3;margin:14px 0 0}
        .yt-meta{font-size:13px;color:var(--muted);margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;align-items:center}
        .yt-plus{font-weight:700;color:var(--text);background:none;border:0;padding:0;font-size:13px;cursor:pointer}
        .yt-desc{margin-top:12px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px;font-size:14px;line-height:1.6;white-space:pre-wrap;word-break:break-word}
        .yt-desc a{color:var(--accent);text-decoration:underline}
        .yt-form{display:flex;gap:12px;align-items:center;justify-content:space-between;margin-top:14px;flex-wrap:wrap}
        .yt-formateur{display:flex;gap:12px;align-items:center;color:inherit;text-decoration:none;min-width:0}
        .yt-formateur .av{width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,var(--accent),var(--accent2));color:#fff;display:grid;place-items:center;font-weight:700;flex-shrink:0}
        .yt-actions{display:flex;gap:8px;flex-wrap:wrap}
        .yt-apercu{margin-top:16px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px;cursor:pointer}
        .yt-apercu .l1{display:flex;justify-content:space-between;font-weight:700;font-size:14px}
        .yt-apercu .l2{display:flex;gap:10px;align-items:center;margin-top:12px}
        .yt-apercu .fake{flex:1;background:var(--soft);border-radius:20px;padding:9px 14px;color:var(--muted);font-size:14px}
        .yt-ressources{margin-top:16px;display:grid;gap:8px}
        .yt-ressources h3{font-size:16px;margin:0 0 4px}
        .yt-res{display:flex;gap:12px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px;text-decoration:none;color:inherit}
        .yt-res:hover{border-color:var(--accent)}
        .yt-res .ico{width:38px;height:38px;border-radius:10px;background:var(--soft);display:grid;place-items:center;flex-shrink:0}
        .yt-res b{display:block;font-size:14px}
        .yt-res small{font-size:12px;color:var(--muted)}
        .yt-chap{margin-top:22px;min-width:0;max-width:100%}
        .yt-chap h3{font-size:16px;margin:0 0 10px}
        .yt-rail{display:flex;gap:10px;overflow-x:auto;padding-bottom:6px;min-width:0;max-width:100%;width:100%}
        .yt-carte{width:210px;flex-shrink:0;background:none;border:0;padding:0;text-align:left;cursor:pointer;color:inherit}
        .yt-carte:disabled{opacity:.5;cursor:not-allowed}
        .yt-vign{aspect-ratio:16/9;border-radius:10px;background:linear-gradient(135deg,#1c2a4a,#2c1f4d);display:grid;place-items:center;color:#fff;font-weight:700;font-size:13px;position:relative;outline:2px solid transparent}
        .yt-carte.actif .yt-vign{outline-color:var(--text)}
        .yt-carte .t{font-size:13px;font-weight:600;margin-top:8px;line-height:1.3}
        .yt-carte .s{font-size:12px;color:var(--muted);margin-top:2px}
        .yt-carte.fait .s::after{content:' · Terminé';color:var(--green)}
        .yt-fin{position:absolute;inset:0;background:rgba(0,0,0,.8);display:none;place-items:center;text-align:center;padding:18px}
        .yt-fin.on{display:grid}
        .yt-feuille-voile{position:fixed;inset:0;background:rgba(0,0,0,.6);opacity:0;pointer-events:none;transition:opacity .25s;z-index:299}
        .yt-feuille-voile.on{opacity:1;pointer-events:auto}
        .yt-feuille{position:fixed;left:0;right:0;bottom:70px;width:100%;height:calc(88vh - 70px);max-width:760px;margin:0 auto;background:#212121;border-radius:14px 14px 0 0;transform:translateY(100%);transition:transform .3s cubic-bezier(.2,.8,.2,1);z-index:300;display:flex;flex-direction:column;color:var(--text)}
        .yt-feuille.on{transform:translateY(0)}
        .yt-feuille .poignee{width:40px;height:4px;background:#666;border-radius:4px;margin:8px auto 0}
        .yt-feuille .tete{display:flex;align-items:center;justify-content:space-between;padding:12px 16px 6px}
        .yt-feuille .tete h2{margin:0;font-size:18px;font-weight:600}
        .yt-feuille .tete button{background:none;border:0;font-size:20px;color:var(--text);width:36px;height:36px;cursor:pointer}
        .yt-onglets{display:flex;gap:8px;padding:8px 16px 12px;border-bottom:1px solid #333}
        .yt-onglets button{background:var(--s1,#272727);color:var(--text);border:0;border-radius:8px;padding:8px 14px;font-size:14px;font-weight:600;cursor:pointer}
        .yt-onglets button.on{background:#f1f1f1;color:#0f0f0f}
        .yt-courtoisie{background:#2a2a2a;padding:12px 16px;font-size:13px;color:#ddd;line-height:1.4}
        .yt-liste{flex:1;overflow-y:auto;padding:4px 16px 16px}
        .yt-saisie{display:flex;gap:10px;align-items:center;padding:10px 12px 12px;border-top:1px solid #333;background:#212121}
        .yt-saisie textarea{flex:1;background:#303030;border:0;border-radius:20px;color:var(--text);padding:10px 16px;font:inherit;font-size:14px;resize:none;min-height:42px}
        .yt-saisie button{background:var(--accent);color:#fff;border:0;border-radius:18px;padding:9px 14px;font-weight:600;font-size:13px;cursor:pointer}
      `}</style>

      <div className="yt">

        {/* LECTEUR */}
        <div className="yt-player">
          {mod && !mod.verrouille ? (
            <LecteurVideo
              key={mod.id}
              url={mod.video_url}
              onFin={() => {
                // Fin de la vidéo : on marque le module terminé, une seule fois.
                const f = document.getElementById(`fin-${mod.id}`) as HTMLFormElement | null;
                const fait = f?.querySelector<HTMLInputElement>('input[name="fait"]');
                if (f && fait && fait.value === '0') f.requestSubmit();
                if (suivant) setFinVideo(true);
              }}
            />
          ) : (
            <div className="yt-verrou">🔒 Module verrouillé. Abonnez-vous pour accéder à cette vidéo.</div>
          )}
          {finVideo && suivant && (
            <div className="yt-fin on">
              <div>
                <p style={{ margin: '0 0 6px', fontWeight: 700 }}>Module terminé</p>
                <p style={{ margin: '0 0 12px', color: '#ddd', fontSize: 14 }}>
                  Le module suivant commence dans {compte} seconde{compte > 1 ? 's' : ''}.
                </p>
                <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button type="button" className="btn sm" onClick={() => { setChoisi(suivant.id); setFinVideo(false); }}>
                    Passer maintenant
                  </button>
                  <button type="button" className="btn ghost sm" onClick={() => setFinVideo(false)}>
                    Rester ici
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {mod && (
          <>
            <h2 className="yt-titre">{mod.title}</h2>
            <div className="yt-meta">
              <span>Module {index + 1} sur {modules.length}</span>
              <span>· {suivi} % suivi</span>
              {mod.description && (
                <button className="yt-plus" onClick={() => setDescOuverte(!descOuverte)}>
                  {descOuverte ? 'Moins' : '…plus'}
                </button>
              )}
            </div>
            {descOuverte && mod.description && (
              <div className="yt-desc">
                {mod.description.split(/(https?:\/\/[^\s]+)/g).map((m, i) =>
                  /^https?:\/\//.test(m) ? (
                    <a key={i} href={m} target="_blank" rel="noopener noreferrer nofollow">{m}</a>
                  ) : (
                    <span key={i}>{m}</span>
                  )
                )}
              </div>
            )}

            <div className="yt-form">
              {formateur ? (
                <Link href={`/espace/membres/${formateur.id}`} className="yt-formateur">
                  <div className="av">{(formateur.name || '?').charAt(0).toUpperCase()}</div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700 }}>
                      {formateur.name}
                      <Certifie certifie={formateur.certifie} role={formateur.role} />
                    </div>
                    <div className="muted" style={{ fontSize: 13 }}>Voir le profil</div>
                  </div>
                </Link>
              ) : (
                <div />
              )}
              <div className="yt-actions">
                {abonnement && formateur && abonnement.formateurId === formateur.id && (
                  <div className="yt-abo">
                  <BoutonAbonnement
                    formateur={abonnement.formateurId}
                    cours={String(courseId)}
                    nombre={abonnement.nombre}
                    moi={abonnement.moi}
                    connecte={acces}
                    estSoi={abonnement.estSoi}
                  />
                  </div>
                )}
                {acces && (
                  <form action={marquerModule} id={`fin-${mod.id}`}>
                    <input type="hidden" name="module" value={mod.id} />
                    <input type="hidden" name="cours" value={courseId} />
                    <input type="hidden" name="fait" value={mod.fait ? '1' : '0'} />
                    <button className="btn ghost sm" type="submit">
                      {mod.fait ? '✓ Terminé · revoir' : 'Marquer comme terminé'}
                    </button>
                  </form>
                )}
                {suivant && (
                  <button className="btn sm" type="button" onClick={() => setChoisi(suivant.id)}>
                    Module suivant →
                  </button>
                )}
              </div>
            </div>

            <div className="yt-pills-ligne">
              <div className="yt-pills">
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

            {mod.ressources && mod.ressources.length > 0 && (
              <div className="yt-ressources">
                <h3>Ressources et skills</h3>
                {mod.ressources.map((r, i) => (
                  <a key={i} href={r.url} target="_blank" rel="noopener noreferrer nofollow" className="yt-res">
                    <span className="ico">{r.type === 'video' ? '🎬' : r.type === 'skill' ? '⚡' : r.type === 'guide' ? '📄' : '🔗'}</span>
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <b>{r.titre}</b>
                      <small>{r.type === 'video' ? 'Vidéo' : r.type === 'skill' ? 'Skill' : r.type === 'guide' ? 'Guide' : 'Lien'}</small>
                    </span>
                    <span style={{ color: 'var(--muted)' }}>›</span>
                  </a>
                ))}
              </div>
            )}


            {/* APERÇU DES COMMENTAIRES, JUSTE SOUS LES ACTIONS */}
            <div className="yt-apercu" onClick={() => setFeuilleOuverte(true)} role="button" tabIndex={0}>
              <div className="l1">
                <span>Commentaires · {liste.length}</span>
                <span>⌄</span>
              </div>
              <div className="l2">
                <div className="av" style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg,var(--accent),var(--accent2))', display: 'grid', placeItems: 'center', color: '#fff', fontSize: 13, fontWeight: 700, flexShrink: 0 }}>
                  {acces ? '+' : '🔒'}
                </div>
                <div className="fake">{acces ? 'Commenter…' : 'Abonnez-vous pour commenter'}</div>
              </div>
              {liste[0] && (
                <div className="yt-apercu-txt">@{liste[0].auteur} : {liste[0].contenu}</div>
              )}
            </div>
          </>
        )}

        {/* CHAPITRES */}
        <div className="yt-chap">
          <h3>Chapitres</h3>
          <div className="yt-rail">
            {modules.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`yt-carte ${m.id === choisi ? 'actif' : ''} ${m.fait ? 'fait' : ''}`}
                disabled={m.verrouille}
                onClick={() => setChoisi(m.id)}
              >
                <div className="yt-vign">
                  {m.verrouille ? '🔒' : m.id === choisi ? '▶ En cours' : `Module ${modules.indexOf(m) + 1}`}
                </div>
                <div className="t">{m.title}</div>
                <div className="s">{m.duration}</div>
              </button>
            ))}
          </div>
        </div>

        {/* FORMATEURS (liens réseaux) */}
        {formateurs.length > 0 && (
          <div style={{ marginTop: 22 }}>
            <h3 style={{ fontSize: 16, margin: '0 0 10px' }}>Formateurs</h3>
            <div style={{ display: 'grid', gap: 10 }}>
              {formateurs.map((f) => {
                const liens = Object.entries(f.reseaux || {}).filter(([, v]) => v) as [string, string][];
                return (
                  <div key={f.id} className="card" style={{ margin: 0 }}>
                    <Link href={`/espace/membres/${f.id}`} style={{ color: 'inherit' }}>
                      <strong>{f.name}</strong>
                    </Link>
                    <Certifie certifie={f.certifie} role={f.role} />
                    {liens.length > 0 && (
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                        {liens.map(([cle, url]) => (
                          <a key={cle} className="btn ghost sm" href={url} target="_blank" rel="noopener noreferrer">{cle}</a>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* PANNEAU DES COMMENTAIRES */}
      <div className={`yt-feuille-voile ${feuilleOuverte ? 'on' : ''}`} onClick={() => setFeuilleOuverte(false)} />
      <div className={`yt-feuille ${feuilleOuverte ? 'on' : ''}`} role="dialog" aria-label="Commentaires">
        <div className="poignee" />
        <div className="tete">
          <h2>Commentaires <span style={{ color: 'var(--muted)', fontWeight: 400, fontSize: 15 }}>{liste.length}</span></h2>
          <button type="button" onClick={() => setFeuilleOuverte(false)} aria-label="Fermer">✕</button>
        </div>
        <div className="yt-onglets">
          <button type="button" className={ordre === 'pop' ? 'on' : ''} onClick={() => setOrdre('pop')}>Les plus populaires</button>
          <button type="button" className={ordre === 'rec' ? 'on' : ''} onClick={() => setOrdre('rec')}>Les plus récents</button>
        </div>
        <div className="yt-courtoisie">Soyez toujours courtois dans vos commentaires et respectez le règlement de la communauté.</div>
        <div className="yt-liste">
          {!mod || mod.verrouille ? (
            <p className="muted">Les commentaires s'ouvrent avec le module choisi.</p>
          ) : (
            <FilCommentaires items={listeTriee as any} cours={String(courseId)} module={mod.id} acces={acces} />
          )}
        </div>
        {mod && !mod.verrouille && acces && (
          <form action={envoyerCommentaire} className="yt-saisie">
            <input type="hidden" name="module" value={mod.id} />
            <input type="hidden" name="cours" value={courseId} />
            <textarea name="contenu" rows={1} placeholder="Commenter…" required />
            <button type="submit">Envoyer</button>
          </form>
        )}
      </div>
    </>
  );
}
