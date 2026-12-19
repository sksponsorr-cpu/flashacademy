import { notFound } from 'next/navigation';
import Link from 'next/link';
import { session } from '@/lib/session';
import { peutAcceder, initiale } from '@/lib/access';
import { supabaseService } from '@/lib/supabase/service';
import { sauverProfil } from '../../actions';
import { supprimerRecette } from '@/app/espace/recettes/supprimer-actions';
import { modifierRecette } from '@/app/espace/recettes/modifier-actions';
import Certifie from '@/components/Certifie';
import ProfilTikTokTabs from '@/components/ProfilTikTokTabs';

export const dynamic = 'force-dynamic';

const libelleType = (t: string) => (t === 'video' ? 'Vidéo' : t === 'pdf' ? 'PDF' : 'Texte');
const montant = (n: number) => `${Number(n || 0).toLocaleString('fr-FR')} FCFA`;
const formatCompact = (n: number) => {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace('.', ',')} M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace('.', ',')} K`;
  return String(n);
};

export default async function ProfilMembre({ params }: { params: { id: string } }) {
  const { supabase, user, profil: moi } = await session();
  const { data: p } = await supabase.from('profiles').select('*').eq('id', params.id).maybeSingle();
  if (!p) notFound();

  const isMe = user?.id === p.id;
  const acces = peutAcceder(moi);
  const peutGerer = isMe || moi?.role === 'admin';
  const db = supabaseService();

  const [pubsRes, recettesRes, abosRes, suivisRes, formationsRes] = await Promise.all([
    supabase.from('stories').select('*').eq('author_id', p.id).order('created_at', { ascending: false }),
    supabase
      .from('recettes')
      .select('id, titre, description, type, prix, created_at, fichier, miniature')
      .eq('auteur_id', p.id)
      .order('created_at', { ascending: false }),
    db.from('abonnements_formateurs').select('follower_id', { count: 'exact', head: true }).eq('formateur_id', p.id),
    db.from('abonnements_formateurs').select('formateur_id', { count: 'exact', head: true }).eq('follower_id', p.id),
    supabase.from('courses').select('id', { count: 'exact', head: true }).eq('partner_id', p.id),
  ]);

  const pubs = pubsRes.data || [];
  const recettes = (recettesRes.data || []) as any[];
  const abonnes = abosRes.count ?? 0;
  const suivis = suivisRes.count ?? 0;
  const nbFormations = formationsRes.count ?? 0;

  const ids = recettes.map((r) => r.id);
  const [likesRes, favorisRes, vuesRes] = ids.length
    ? await Promise.all([
        db.from('recette_likes').select('recette_id').in('recette_id', ids),
        db.from('recette_favoris').select('recette_id').in('recette_id', ids),
        db.from('recette_vues').select('recette_id').in('recette_id', ids),
      ])
    : [{ data: [] as any[] }, { data: [] as any[] }, { data: [] as any[] }];

  const compte = (rows: any[] | null) => {
    const m: Record<string, number> = {};
    (rows || []).forEach((x) => (m[x.recette_id] = (m[x.recette_id] || 0) + 1));
    return m;
  };

  const likes = compte(likesRes.data as any[]);
  const favoris = compte(favorisRes.data as any[]);
  const vues = compte(vuesRes.data as any[]);
  const totalLikes = Object.values(likes).reduce((s, n) => s + n, 0);

  const liens: Record<string, string> = {};
  await Promise.all(
    recettes
      .filter((r) => r.type === 'video' && r.fichier)
      .map(async (r) => {
        const { data } = await db.storage.from('recettes').createSignedUrl(r.fichier, 3600);
        if (data?.signedUrl) liens[r.id] = data.signedUrl;
      })
  );

  const handle = `@${String(p.name || 'membre')
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[^a-z0-9._-]/g, '') || 'membre'}`;

  const grilleVideos = (
    <>
      {recettes.length === 0 ? (
        <div className="tk-empty">
          <strong>Aucune vidéo ou recette publiée</strong>
          <p>{isMe ? 'Partagez votre première recette ou vidéo pour remplir votre grille.' : 'Ce membre n’a pas encore publié de contenu.'}</p>
        </div>
      ) : (
        <div className="tk-grid">
          {recettes.map((r) => (
            <a key={r.id} href={`#rec-${r.id}`} className="tk-tile" aria-label={`Voir ${r.titre}`}>
              {r.type === 'video' && liens[r.id] ? (
                <video src={`${liens[r.id]}#t=0.1`} muted playsInline preload="metadata" poster={r.miniature || undefined} />
              ) : r.miniature ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={r.miniature} alt={r.titre} loading="lazy" decoding="async" />
              ) : (
                <div className="tk-tile-text">
                  <span className="tk-tile-type">{libelleType(r.type)}</span>
                  <strong>{r.titre}</strong>
                </div>
              )}
              {r.prix > 0 && <span className="tk-pin">{montant(r.prix)}</span>}
              <span className="tk-views">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M8 5v14l11-7z" />
                </svg>
                {formatCompact(vues[r.id] || 0)}
              </span>
            </a>
          ))}
        </div>
      )}
    </>
  );

  const blocPublications = (
    <div className="tk-pubs">
      {pubs.length === 0 && (
        <div className="tk-empty">
          <strong>Aucune publication</strong>
          <p>Les actualités et notes partagées apparaîtront ici.</p>
        </div>
      )}
      {pubs.map((r: any) => (
        <article key={r.id} className="tk-pub-card">
          <header>
            <div
              className="tk-pub-avatar"
              style={p.photo ? { backgroundImage: `url('${p.photo}')` } : undefined}
            >
              {p.photo ? '' : initiale(p.name)}
            </div>
            <div>
              <strong>{p.name || 'Membre'}</strong>
              <span>
                {r.created_at
                  ? new Date(r.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })
                  : ''}
              </span>
            </div>
          </header>
          <p>{r.description}</p>
        </article>
      ))}
    </div>
  );

  const blocGestion = peutGerer ? (
    <div className="tk-pubs">
      {recettes.length === 0 && (
        <div className="tk-empty">
          <strong>Rien à gérer pour le moment</strong>
          <p>Publiez une recette pour pouvoir la modifier ou la retirer ici.</p>
        </div>
      )}
      {recettes.map((r) => (
        <div key={r.id} id={`rec-${r.id}`} className="tk-manage-card">
          <div className="tk-manage-head">
            <strong>{r.titre}</strong>
            <span className="tk-badge-type">
              {libelleType(r.type)}{r.prix > 0 ? ` · ${montant(r.prix)}` : ' · Gratuite'}
            </span>
          </div>
          {r.type === 'video' && liens[r.id] && (
            <video
              src={liens[r.id]}
              controls
              playsInline
              preload="metadata"
              poster={r.miniature || undefined}
              className="tk-manage-video"
            />
          )}
          {r.description && <p className="tk-manage-desc">{r.description}</p>}
          <div className="tk-manage-meta">
            <span>👁 {vues[r.id] || 0}</span>
            <span>♡ {likes[r.id] || 0}</span>
            <span>★ {favoris[r.id] || 0}</span>
            <span>
              {r.created_at
                ? new Date(r.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
                : ''}
            </span>
          </div>
          <div className="tk-manage-actions">
            <details className="tk-manage-edit">
              <summary className="btn sm ghost">Modifier</summary>
              <form action={modifierRecette} style={{ display: 'grid', gap: 8, marginTop: 10 }}>
                <input type="hidden" name="id" value={r.id} />
                <input name="titre" defaultValue={r.titre} maxLength={120} required />
                <textarea name="description" defaultValue={r.description || ''} maxLength={2000} rows={3} />
                <label style={{ display: 'grid', gap: 4 }}>
                  Prix en FCFA (0 = recette gratuite)
                  <input name="prix" type="number" min={0} step={1} defaultValue={r.prix || 0} />
                </label>
                <button className="btn sm" type="submit">Enregistrer</button>
              </form>
            </details>
            <form action={supprimerRecette}>
              <input type="hidden" name="id" value={r.id} />
              <button className="btn sm ghost" type="submit">Supprimer</button>
            </form>
          </div>
        </div>
      ))}
    </div>
  ) : undefined;

  return (
    <div className="tk-page">
      <section className="tk-card">
        <div className="tk-banner">
          <Link href="/espace/membres" className="tk-circle-btn" aria-label="Retour">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </Link>
          <div className="tk-banner-right">
            {isMe && (
              <Link href="/espace/recettes/publier" className="tk-circle-btn" aria-label="Publier">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </Link>
            )}
          </div>
        </div>

        <div className="tk-body">
          <div className="tk-identity">
            <div className="tk-names">
              <h1>
                {p.name || 'Membre'}
                <Certifie certifie={p.certifie} role={p.role} />
              </h1>
              <span className="tk-handle">
                {handle}
                {p.role && p.role !== 'membre' ? ` · ${p.role}` : ''}
              </span>
            </div>

            <div
              className="tk-avatar"
              style={p.photo ? { backgroundImage: `url('${p.photo}')` } : undefined}
            >
              {p.photo ? '' : initiale(p.name)}
            </div>
          </div>

          <div className="tk-stats" aria-label="Statistiques du profil">
            <div>
              <b>{formatCompact(suivis)}</b>
              <span>Suivis</span>
            </div>
            <div>
              <b>{formatCompact(abonnes)}</b>
              <span>Followers</span>
            </div>
            <div>
              <b>{formatCompact(totalLikes)}</b>
              <span>J’aime</span>
            </div>
            <div>
              <b>{formatCompact(nbFormations)}</b>
              <span>Formations</span>
            </div>
          </div>

          <div className="tk-actions">
            {!isMe ? (
              <>
                <Link
                  className="tk-btn-accent"
                  href={acces || p.role === 'admin' ? `/espace/messages?avec=${p.id}` : '/espace/offres'}
                >
                  {acces || p.role === 'admin' ? 'Message' : '🔒 Message'}
                </Link>
                <Link className="tk-btn-soft" href="/espace/formations">
                  Formations
                </Link>
              </>
            ) : (
              <>
                <Link className="tk-btn-soft" href="/espace/recettes/publier">
                  + Publier
                </Link>
                <Link className="tk-btn-soft" href="/espace/progression">
                  Progression
                </Link>
              </>
            )}
          </div>

          <div className="tk-bio">
            {p.head && <p className="tk-head">{p.head}</p>}
            <p>{p.bio || (isMe ? 'Ajoutez une biographie pour vous présenter.' : 'Aucune biographie.')}</p>
            {p.link && (
              <a href={p.link} target="_blank" rel="noopener noreferrer" className="tk-link-pill">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>
                {p.link.replace(/^https?:\/\//, '')}
              </a>
            )}
          </div>

          {isMe && (
            <details className="tk-edit">
              <summary>Modifier le profil</summary>
              <form action={sauverProfil}>
                <label>Photo de profil</label>
                <input name="photo" type="file" accept="image/*" style={{ padding: 8 }} />
                <label>Nom affiché</label>
                <input name="name" defaultValue={p.name} />
                <label>Titre / spécialité</label>
                <input name="head" defaultValue={p.head} placeholder="Votre activité en une phrase" />
                <label>Biographie</label>
                <textarea name="bio" rows={3} defaultValue={p.bio} />
                <label>Lien</label>
                <input name="link" defaultValue={p.link} placeholder="https://" />
                <button className="btn block" style={{ marginTop: 14 }} type="submit">
                  Enregistrer mon profil
                </button>
              </form>
            </details>
          )}
        </div>

        <ProfilTikTokTabs
          grilleVideos={grilleVideos}
          publications={blocPublications}
          gestion={blocGestion}
          peutGerer={peutGerer}
          nbVideos={recettes.length}
          nbPublications={pubs.length}
        />
      </section>

      <style>{`
        .tk-page{
          width:min(760px,100%);
          margin:0 auto;
          padding-bottom:24px;
        }
        .tk-card{
          max-width:none;
          margin:0;
          padding:0;
          overflow:hidden;
          border-radius:24px;
          border:1px solid var(--line);
          background:var(--card);
          color:var(--text);
        }
        .tk-banner{
          position:relative;
          height:clamp(118px,19vw,164px);
          padding:14px;
          display:flex;
          justify-content:space-between;
          align-items:flex-start;
          background:
            radial-gradient(circle at 80% 22%,rgba(255,255,255,.28),transparent 34%),
            linear-gradient(125deg,#132a6e 0%,#4f6df5 52%,#8b5cf6 100%);
        }
        .tk-banner-right{display:flex;gap:8px}
        .tk-circle-btn{
          width:36px;
          height:36px;
          border-radius:50%;
          display:grid;
          place-items:center;
          color:#fff;
          background:rgba(0,0,0,.38);
          backdrop-filter:blur(12px);
          text-decoration:none;
          transition:transform .18s;
        }
        .tk-circle-btn:active{transform:scale(.92)}

        .tk-body{
          padding:0 clamp(16px,4vw,24px) 14px;
          position:relative;
        }
        .tk-identity{
          display:flex;
          justify-content:space-between;
          align-items:flex-end;
          gap:14px;
          margin-top:-18px;
          margin-bottom:14px;
        }
        .tk-names{
          padding-top:26px;
          min-width:0;
          flex:1;
        }
        .tk-names h1{
          margin:0;
          font-size:clamp(22px,5vw,28px);
          font-weight:800;
          line-height:1.12;
          letter-spacing:-.035em;
          display:flex;
          align-items:center;
          gap:6px;
          flex-wrap:wrap;
        }
        .tk-handle{
          display:block;
          margin-top:3px;
          font-size:13.5px;
          font-weight:500;
          color:var(--muted);
        }
        .tk-avatar{
          width:92px;
          height:92px;
          flex:none;
          border-radius:50%;
          border:4px solid var(--card);
          background:linear-gradient(135deg,var(--accent),var(--accent2));
          background-size:cover;
          background-position:center;
          display:grid;
          place-items:center;
          font-size:32px;
          font-weight:750;
          color:#fff;
          box-shadow:0 10px 28px rgba(0,0,0,.22);
        }

        .tk-stats{
          display:flex;
          align-items:center;
          gap:22px;
          flex-wrap:wrap;
          margin:6px 0 16px;
        }
        .tk-stats>div{
          display:flex;
          flex-direction:column;
          gap:1px;
        }
        .tk-stats b{
          font-size:17px;
          font-weight:800;
          letter-spacing:-.025em;
          line-height:1.15;
          color:var(--text);
        }
        .tk-stats span{
          font-size:12px;
          color:var(--muted);
        }

        .tk-actions{
          display:flex;
          gap:8px;
          margin-bottom:14px;
        }
        .tk-btn-accent{
          flex:1;
          height:42px;
          border-radius:10px;
          display:inline-flex;
          align-items:center;
          justify-content:center;
          background:#fe2c55;
          color:#fff;
          font-size:14.5px;
          font-weight:700;
          text-decoration:none;
          transition:transform .16s,opacity .16s;
        }
        .tk-btn-accent:hover{opacity:.92}
        .tk-btn-soft{
          flex:1;
          height:42px;
          border-radius:10px;
          display:inline-flex;
          align-items:center;
          justify-content:center;
          background:color-mix(in srgb,var(--text) 8%,transparent);
          color:var(--text);
          font-size:14.5px;
          font-weight:650;
          text-decoration:none;
          border:1px solid var(--line);
          transition:background .16s;
        }
        .tk-btn-soft:hover{background:color-mix(in srgb,var(--text) 12%,transparent)}

        .tk-bio{
          display:grid;
          gap:6px;
          font-size:14px;
          line-height:1.45;
        }
        .tk-bio p{margin:0;white-space:pre-line;word-break:break-word}
        .tk-head{font-weight:650;color:var(--text)}
        .tk-link-pill{
          display:inline-flex;
          align-items:center;
          gap:6px;
          width:fit-content;
          margin-top:4px;
          padding:5px 11px;
          border-radius:999px;
          background:color-mix(in srgb,var(--accent) 12%,transparent);
          color:var(--accent);
          font-size:12.5px;
          font-weight:650;
          text-decoration:none;
        }

        .tk-edit{
          margin-top:14px;
          border:1px solid var(--line);
          border-radius:14px;
          padding:10px 14px;
          background:color-mix(in srgb,var(--text) 3%,transparent);
        }
        .tk-edit summary{
          cursor:pointer;
          font-size:13.5px;
          font-weight:650;
          color:var(--accent);
        }
        .tk-edit form{margin-top:10px}

        .tk-tabs-wrap{margin-top:6px}
        .tk-tabs{
          display:flex;
          border-top:1px solid var(--line);
          border-bottom:1px solid var(--line);
        }
        .tk-tabs button{
          flex:1;
          height:46px;
          border:0;
          background:transparent;
          color:var(--muted);
          display:inline-flex;
          align-items:center;
          justify-content:center;
          gap:6px;
          font:inherit;
          font-size:12.5px;
          font-weight:650;
          cursor:pointer;
          box-shadow:inset 0 -2px 0 transparent;
          transition:color .18s,box-shadow .18s;
        }
        .tk-tabs button.on{
          color:var(--text);
          box-shadow:inset 0 -2px 0 var(--text);
        }

        .tk-panel{min-height:180px}
        .tk-grid{
          display:grid;
          grid-template-columns:repeat(3,minmax(0,1fr));
          gap:2px;
        }
        .tk-tile{
          position:relative;
          aspect-ratio:3/4;
          overflow:hidden;
          background:#111;
          text-decoration:none;
          color:#fff;
        }
        .tk-tile video,.tk-tile img{
          width:100%;
          height:100%;
          object-fit:cover;
          display:block;
        }
        .tk-tile-text{
          width:100%;
          height:100%;
          padding:12px 10px;
          display:flex;
          flex-direction:column;
          justify-content:center;
          gap:6px;
          background:linear-gradient(155deg,#192038,#0e111b);
        }
        .tk-tile-type{
          font-size:10px;
          font-weight:750;
          text-transform:uppercase;
          letter-spacing:.06em;
          color:var(--accent);
        }
        .tk-tile-text strong{
          font-size:12.5px;
          line-height:1.25;
          display:-webkit-box;
          -webkit-line-clamp:3;
          -webkit-box-orient:vertical;
          overflow:hidden;
        }
        .tk-pin{
          position:absolute;
          top:6px;
          left:6px;
          padding:2px 6px;
          border-radius:4px;
          font-size:10px;
          font-weight:750;
          background:#fe2c55;
          color:#fff;
        }
        .tk-views{
          position:absolute;
          left:7px;
          bottom:7px;
          display:inline-flex;
          align-items:center;
          gap:4px;
          font-size:12px;
          font-weight:700;
          color:#fff;
          text-shadow:0 1px 4px rgba(0,0,0,.7);
        }

        .tk-pubs{
          padding:14px;
          display:grid;
          gap:12px;
        }
        .tk-pub-card,.tk-manage-card{
          padding:14px;
          border-radius:16px;
          border:1px solid var(--line);
          background:color-mix(in srgb,var(--text) 3%,transparent);
          display:grid;
          gap:10px;
        }
        .tk-pub-card header{
          display:flex;
          align-items:center;
          gap:10px;
        }
        .tk-pub-avatar{
          width:38px;
          height:38px;
          border-radius:50%;
          background:linear-gradient(135deg,var(--accent),var(--accent2));
          background-size:cover;
          background-position:center;
          display:grid;
          place-items:center;
          color:#fff;
          font-weight:700;
          flex:none;
        }
        .tk-pub-card header strong{display:block;font-size:14px}
        .tk-pub-card header span{font-size:12px;color:var(--muted)}
        .tk-pub-card p{margin:0;white-space:pre-line;line-height:1.55}

        .tk-manage-head{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}
        .tk-badge-type{font-size:11.5px;font-weight:650;padding:4px 9px;border-radius:999px;background:var(--soft);color:var(--accent);white-space:nowrap}
        .tk-manage-video{width:min(100%,260px);aspect-ratio:9/16;max-height:360px;border-radius:12px;background:#000;object-fit:contain;margin:0 auto}
        .tk-manage-desc{margin:0;font-size:13.5px;color:var(--muted);white-space:pre-line}
        .tk-manage-meta{display:flex;gap:14px;font-size:12.5px;color:var(--muted);flex-wrap:wrap}
        .tk-manage-actions{display:flex;gap:8px;align-items:flex-start;flex-wrap:wrap}
        .tk-manage-edit summary{list-style:none;cursor:pointer}

        .tk-empty{
          padding:38px 20px;
          text-align:center;
          color:var(--muted);
        }
        .tk-empty strong{display:block;color:var(--text);font-size:15px;margin-bottom:4px}
        .tk-empty p{margin:0;font-size:13.5px}

        @media(max-width:540px){
          .tk-page{margin:-4px -4px 0}
          .tk-card{border-radius:0;border-left:0;border-right:0}
          .tk-avatar{width:82px;height:82px;font-size:28px}
          .tk-stats{gap:18px}
        }
      `}</style>
    </div>
  );
}
