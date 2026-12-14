import { redirect } from 'next/navigation';
import { session } from '@/lib/session';
import { estPartenaire } from '@/lib/access';
import { supabaseService } from '@/lib/supabase/service';
import { BarreTitre } from '@/components/dashboard/Dashboard';

export const dynamic = 'force-dynamic';

const etoiles = (n: number | null) => (n ? '★'.repeat(n) + '☆'.repeat(5 - n) : '—');

// Avis et notes laissés sur les formations du formateur.
export default async function Avis() {
  const { user, profil } = await session();
  if (!estPartenaire(profil)) redirect('/espace');
  const db = supabaseService();

  const { data: cours } = await db.from('courses').select('id, title').eq('partner_id', user!.id);
  const idsCours = (cours || []).map((c: any) => c.id);
  const titreDe = new Map((cours || []).map((c: any) => [c.id, c.title]));

  const { data: avis } = idsCours.length
    ? await db.from('avis_formations').select('id, course_id, user_id, etape, etoiles, commentaire, avis_video, created_at').in('course_id', idsCours).order('created_at', { ascending: false })
    : { data: [] as any[] };
  const liste = ((avis || []) as any[]).filter((a) => a.etoiles || a.commentaire || a.avis_video);

  const notes = liste.map((a) => a.etoiles).filter((n) => typeof n === 'number') as number[];
  const moyenne = notes.length ? Math.round((notes.reduce((s, n) => s + n, 0) / notes.length) * 10) / 10 : null;

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <BarreTitre titre="Avis" sous={`${liste.length} avis`} retour="/espace/partenaire" />

      <div className="card" style={{ padding: 18, display: 'flex', gap: 24, flexWrap: 'wrap' }}>
        <div><b style={{ fontSize: 24 }}>{moyenne ?? '—'}</b> <span className="muted">/ 5 de moyenne</span></div>
        <div><b style={{ fontSize: 24 }}>{notes.length}</b> <span className="muted">note(s)</span></div>
      </div>

      {liste.length === 0 && <p className="muted">Aucun avis pour le moment.</p>}

      {liste.map((a) => (
        <article key={a.id} className="card" style={{ display: 'grid', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
            <strong style={{ wordBreak: 'break-word' }}>{titreDe.get(a.course_id)}</strong>
            <span className="muted" style={{ fontSize: 13 }}>
              {a.etape === 4 ? 'Avis vidéo' : 'Avis formation'} · {new Date(a.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
            </span>
          </div>
          {a.etoiles && <div style={{ color: '#f5b301', letterSpacing: 2 }}>{etoiles(a.etoiles)}</div>}
          {a.commentaire && <p style={{ margin: 0, whiteSpace: 'pre-line', wordBreak: 'break-word' }}>{a.commentaire}</p>}
          {a.avis_video && <p style={{ margin: 0, whiteSpace: 'pre-line', wordBreak: 'break-word' }}><span className="muted">Vidéo : </span>{a.avis_video}</p>}
        </article>
      ))}
    </div>
  );
}
