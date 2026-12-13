import { redirect } from 'next/navigation';
import { session } from '@/lib/session';
import { estAdmin } from '@/lib/access';
import { marquerTraite } from '@/app/espace/support/actions';

export const dynamic = 'force-dynamic';

export default async function MessagesSupport() {
  const { supabase, profil } = await session();
  if (!estAdmin(profil)) redirect('/espace');
  const { data } = await supabase
    .from('support_messages')
    .select('id, sujet, message, traite, created_at, profiles(name)')
    .order('created_at', { ascending: false })
    .limit(100);

  const liste = data || [];
  const attente = liste.filter((m: any) => !m.traite);

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div>
        <h1 style={{ margin: 0 }}>Messages du support</h1>
        <p className="muted" style={{ margin: '6px 0 0' }}>{attente.length} message(s) à traiter</p>
      </div>
      {liste.length === 0 && <p className="muted">Aucun message pour le moment.</p>}
      {liste.map((m: any) => (
        <article key={m.id} className="card" style={{ display: 'grid', gap: 10, opacity: m.traite ? 0.55 : 1, transition: 'opacity .4s' }}>
          <header style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
            <strong>{m.sujet}</strong>
            <span className="muted" style={{ fontSize: 13 }}>{(m as any).profiles?.name || 'Membre'} · {new Date(m.created_at).toLocaleDateString('fr-FR')}</span>
          </header>
          <p style={{ margin: 0, whiteSpace: 'pre-line', lineHeight: 1.6 }}>{m.message}</p>
          {!m.traite && (
            <form action={marquerTraite} style={{ justifySelf: 'end' }}>
              <input type="hidden" name="id" value={m.id} />
              <button className="btn" type="submit">Marquer comme traité</button>
            </form>
          )}
        </article>
      ))}
    </div>
  );
}
