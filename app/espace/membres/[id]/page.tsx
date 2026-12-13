import { notFound } from 'next/navigation';
import Link from 'next/link';
import { session } from '@/lib/session';
import { peutAcceder, initiale } from '@/lib/access';
import { sauverProfil } from '../../actions';
import Certifie from '@/components/Certifie';

export const dynamic = 'force-dynamic';

export default async function ProfilMembre({ params }: { params: { id: string } }) {
  const { supabase, user, profil: moi } = await session();
  const { data: p } = await supabase.from('profiles').select('*').eq('id', params.id).maybeSingle();
  if (!p) notFound();

  const isMe = user.id === p.id;
  const acces = peutAcceder(moi);

  const [{ data: pubs }, { data: recettes }, { count }] = await Promise.all([
    supabase.from('stories').select('*').eq('author_id', p.id).order('created_at', { ascending: false }),
    supabase.from('recettes').select('id, description, created_at').eq('auteur_id', p.id).eq('type', 'texte').order('created_at', { ascending: false }),
    supabase.from('recipes').select('*').eq('author_id', p.id).order('created_at', { ascending: false }),
    supabase.from('courses').select('id', { count: 'exact', head: true }).eq('partner_id', p.id),
  ]);

  return (
    <>
      <div className="card" style={{ padding: 0, overflow: 'hidden', marginTop: 18 }}>
        <div className="cover" />
        <div style={{ padding: '0 20px 18px' }}>
          <div
            className="avatar"
            style={{
              width: 100, height: 100, fontSize: 38, marginTop: -50, border: '5px solid var(--card)',
              boxShadow: '0 8px 24px rgba(0,0,0,.25)',
              ...(p.photo ? { backgroundImage: `url('${p.photo}')` } : {}),
            }}
          >
            {p.photo ? '' : initiale(p.name)}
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

          <div className="row" style={{ gap: 26, marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--line)' }}>
            <div><b>{count ?? 0}</b> <span className="muted">formations</span></div>
            <div><b>{(recettes || []).length}</b> <span className="muted">recettes</span></div>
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

      {isMe && (
        <a href="/espace/recettes/publier" className="btn block" style={{ marginBottom: 14, textAlign: 'center', textDecoration: 'none' }}>+ Publier</a>
      )}
      <h2>Publications</h2>
      {(pubs || []).length === 0 && <div className="card muted">Aucune publication.</div>}
      {(pubs || []).map((r: any) => (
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

      <h2>Recettes</h2>
      {(recettes || []).length === 0 && <div className="card muted">Aucune recette publiée.</div>}
      {(recettes || []).map((r: any) => (
        <div key={r.id} className="card">
          <h3>{r.title}</h3>
          <p className="muted">{r.time}</p>
        </div>
      ))}
    </>
  );
}
