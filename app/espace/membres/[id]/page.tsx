import { notFound } from 'next/navigation';
import Link from 'next/link';
import { session } from '@/lib/session';
import { peutAcceder, initiale } from '@/lib/access';
import { supabaseService } from '@/lib/supabase/service';
import { sauverProfil } from '../../actions';
import { supprimerRecette } from '@/app/espace/recettes/supprimer-actions';
import { modifierRecette } from '@/app/espace/recettes/modifier-actions';
import Certifie from '@/components/Certifie';

export const dynamic = 'force-dynamic';

const libelleType = (t: string) => (t === 'video' ? 'Vidéo' : t === 'pdf' ? 'PDF' : 'Texte');
const montant = (n: number) => `${Number(n || 0).toLocaleString('fr-FR')} FCFA`;

export default async function ProfilMembre({ params }: { params: { id: string } }) {
  const { supabase, user, profil: moi } = await session();
  const { data: p } = await supabase.from('profiles').select('*').eq('id', params.id).maybeSingle();
  if (!p) notFound();

  const isMe = user?.id === p.id;
  const acces = peutAcceder(moi);
  const peutGerer = isMe || moi?.role === 'admin';
  const db = supabaseService();

  const [pubsRes, recettesRes, abosRes, formationsRes] = await Promise.all([
    supabase.from('stories').select('*').eq('author_id', p.id).order('created_at', { ascending: false }),
    supabase
      .from('recettes')
      .select('id, titre, description, type, prix, created_at, fichier, miniature')
      .eq('auteur_id', p.id)
      .order('created_at', { ascending: false }),
    db.from('abonnements_formateurs').select('follower_id', { count: 'exact', head: true }).eq('formateur_id', p.id),
    supabase.from('courses').select('id', { count: 'exact', head: true }).eq('partner_id', p.id),
  ]);

  const pubs = pubsRes.data || [];
  const recettes = (recettesRes.data || []) as any[];
  const abonnes = abosRes.count ?? 0;
  const nbFormations = formationsRes.count ?? 0;

  // Statistiques par recette : j'aime et favoris (lus côté serveur, sans exposer les personnes).
  const ids = recettes.map((r) => r.id);
  const [likesRes, favorisRes] = ids.length
    ? await Promise.all([
        db.from('recette_likes').select('recette_id').in('recette_id', ids),
        db.from('recette_favoris').select('recette_id').in('recette_id', ids),
      ])
    : [{ data: [] as any[] }, { data: [] as any[] }];
  const compte = (rows: any[] | null) => {
    const m: Record<string, number> = {};
    (rows || []).forEach((x) => (m[x.recette_id] = (m[x.recette_id] || 0) + 1));
    return m;
  };
  const likes = compte(likesRes.data as any[]);
  const favoris = compte(favorisRes.data as any[]);
  const totalLikes = Object.values(likes).reduce((s, n) => s + n, 0);
  const totalFavoris = Object.values(favoris).reduce((s, n) => s + n, 0);

  // Vues par recette, et lien temporaire pour lire chaque vidéo.
  const vuesRes = ids.length ? await db.from('recette_vues').select('recette_id').in('recette_id', ids) : { data: [] as any[] };
  const vues = compte(vuesRes.data as any[]);
  const totalVues = Object.values(vues).reduce((s, n) => s + n, 0);
  const liens: Record<string, string> = {};
  await Promise.all(
    recettes
      .filter((r) => r.type === 'video' && r.fichier)
      .map(async (r) => {
        const { data } = await db.storage.from('recettes').createSignedUrl(r.fichier, 3600);
        if (data?.signedUrl) liens[r.id] = data.signedUrl;
      })
  );

  return (
    <>
      <div className="card profile-card" style={{ padding: 0, overflow: 'hidden', marginTop: 18 }}>
        <div className="cover"><span className="profile-cover-label">FLASHACADEMY · PROFIL</span><span className="profile-cover-orbit" /></div>
        <div style={{ padding: '0 20px 18px' }}>
          <div className="profile-avatar-wrap">
            <div
              className="avatar profile-avatar"
              style={{
                width: 112, height: 112, fontSize: 38, border: '6px solid var(--card)',
                boxShadow: '0 12px 35px rgba(0,0,0,.2)',
                ...(p.photo ? { backgroundImage: `url('${p.photo}')` } : {}),
              }}
            >
              {p.photo ? '' : initiale(p.name)}
            </div>
          </div>

          <div className="row" style={{ justifyContent: 'flex-end', marginTop: 12, position: 'relative' }}>
            {!isMe && (acces || p.role === 'admin' ? (
              <Link className="btn sm" href={`/espace/messages?avec=${p.id}`}>Envoyer un message</Link>
            ) : (
              <Link className="btn sm off" href="/espace/offres">🔒 Message (abonnés)</Link>
            ))}
          </div>

          <h2 style={{ margin: '14px 0 2px', wordBreak: 'break-word', lineHeight: 1.2 }}>
            {p.name || 'Membre'}<Certifie certifie={p.certifie} role={p.role} />
          </h2>
          {p.role !== 'membre' && <div className="muted">{p.role}</div>}
          {p.head && <div className="muted" style={{ marginTop: 2 }}>{p.head}</div>}
          <p style={{ whiteSpace: 'pre-line', margin: '12px 0' }}>
            {p.bio || (isMe ? 'Ajoutez une biographie pour vous présenter.' : 'Pas encore de biographie.')}
          </p>
          {p.link && (
            <a href={p.link} target="_blank" rel="noopener" style={{ color: 'var(--accent)', fontWeight: 600 }}>
              🔗 {p.link.replace(/^https?:\/\//, '')}
            </a>
          )}

          <div className="profile-stats" style={{ gap: 18, marginTop: 20, paddingTop: 18, borderTop: '1px solid var(--line)', flexWrap: 'wrap' }}>
            <div><b>{abonnes}</b> <span className="muted">abonné{abonnes > 1 ? 's' : ''}</span></div>
            <div><b>{nbFormations}</b> <span className="muted">formations</span></div>
            <div><b>{recettes.length}</b> <span className="muted">recettes</span></div>
            <div><b>{totalLikes}</b> <span className="muted">j'aime</span></div>
            <div><b>{totalFavoris}</b> <span className="muted">favoris</span></div>
            <div><b>{totalVues}</b> <span className="muted">vues</span></div>
          </div>
        </div>
      </div>

      {isMe && (
        <details className="card">
          <summary style={{ cursor: 'pointer', fontWeight: 700, color: 'var(--accent)' }}>✏️ Modifier mon profil</summary>
          <form action={sauverProfil}>
            <label>Photo de profil</label>
            <input name="photo" type="file" accept="image/*" style={{ padding: 8 }} />
            <label>Nom affiché</label>
            <input name="name" defaultValue={p.name} />
            <label>Titre</label>
            <input name="head" defaultValue={p.head} placeholder="Votre activité en une phrase" />
            <label>Biographie</label>
            <textarea name="bio" rows={3} defaultValue={p.bio} />
            <label>Lien</label>
            <input name="link" defaultValue={p.link} placeholder="https://" />
            <button className="btn block" style={{ marginTop: 16 }} type="submit">Valider mon profil</button>
          </form>
        </details>
      )}

      <h2>Recettes</h2>
      {recettes.length === 0 && <div className="card muted">Aucune recette publiée.</div>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 4, marginBottom: 14 }}>
        {recettes.filter((r) => r.type === 'video' && liens[r.id]).map((r) => (
          <a key={r.id} href={`#rec-${r.id}`} style={{ position: 'relative', aspectRatio: '9 / 13', borderRadius: 8, overflow: 'hidden', background: '#111', display: 'block' }}>
            <video src={`${liens[r.id]}#t=0.1`} muted playsInline preload="metadata" poster={r.miniature || undefined} style={{ width: '100%', height: '100%', objectFit: 'cover', pointerEvents: 'none' }} />
            <span style={{ position: 'absolute', left: 4, bottom: 4, fontSize: 11, fontWeight: 700, color: '#fff', textShadow: '0 1px 4px rgba(0,0,0,.7)' }}>▶ {vues[r.id] || 0}</span>
          </a>
        ))}
      </div>
      {recettes.map((r) => (
        <div key={r.id} id={`rec-${r.id}`} className="card" style={{ display: 'grid', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'flex-start' }}>
            <strong style={{ wordBreak: 'break-word' }}>{r.titre}</strong>
            <span className="pastille">{libelleType(r.type)}{r.prix > 0 ? ` · ${montant(r.prix)}` : ' · Gratuite'}</span>
          </div>
          {r.type === 'video' && liens[r.id] && (
            <video src={liens[r.id]} controls playsInline preload="metadata" poster={r.miniature || undefined} style={{ display: 'block', width: 'min(100%, 300px)', aspectRatio: '9 / 16', maxHeight: 420, margin: '0 auto', objectFit: 'contain', borderRadius: 16, background: '#000' }} />
          )}
          {r.description && <p className="muted" style={{ margin: 0, whiteSpace: 'pre-line', wordBreak: 'break-word' }}>{r.description}</p>}
          <div className="muted" style={{ fontSize: 13, display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <span>👁 {vues[r.id] || 0} vue{(vues[r.id] || 0) > 1 ? 's' : ''}</span>
            <span>♡ {likes[r.id] || 0} j'aime</span>
            <span>★ {favoris[r.id] || 0} favori{(favoris[r.id] || 0) > 1 ? 's' : ''}</span>
            <span>{r.created_at ? new Date(r.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : ''}</span>
          </div>
          {peutGerer && (
            <details>
              <summary className="btn sm ghost" style={{ display: 'inline-block', cursor: 'pointer', listStyle: 'none' }}>Modifier</summary>
              <form action={modifierRecette} style={{ display: 'grid', gap: 8, marginTop: 10 }}>
                <input type="hidden" name="id" value={r.id} />
                <input name="titre" defaultValue={r.titre} maxLength={120} required />
                <textarea name="description" defaultValue={r.description || ''} maxLength={2000} rows={3} />
                <label style={{ display: 'grid', gap: 4 }}>Prix en FCFA (0 = recette gratuite)
                  <input name="prix" type="number" min={0} step={1} defaultValue={r.prix || 0} />
                </label>
                <button className="btn sm" type="submit">Enregistrer</button>
              </form>
            </details>
          )}
          {peutGerer && (
            <form action={supprimerRecette}>
              <input type="hidden" name="id" value={r.id} />
              <button className="btn sm ghost" type="submit">Supprimer la recette</button>
            </form>
          )}
        </div>
      ))}

      <h2>Publications</h2>
      {pubs.length === 0 && <div className="card muted">Aucune publication.</div>}
      {pubs.map((r: any) => (
        <article key={r.id} className="card lift" style={{ display: 'grid', gap: 12 }}>
          <header style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div className="avatar" style={{ width: 42, height: 42, fontSize: 16, ...(p.photo ? { backgroundImage: `url('${p.photo}')` } : {}) }}>{p.photo ? '' : initiale(p.name)}</div>
            <div style={{ minWidth: 0 }}>
              <strong style={{ display: 'block' }}>{p.name || 'Membre'}</strong>
              <span className="muted" style={{ fontSize: 13 }}>{r.created_at ? new Date(r.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) : ''}</span>
            </div>
          </header>
          <p style={{ margin: 0, whiteSpace: 'pre-line', lineHeight: 1.6, wordBreak: 'break-word' }}>{r.description}</p>
        </article>
      ))}
    </>
  );
}
