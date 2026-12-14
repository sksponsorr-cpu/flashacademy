import { redirect } from 'next/navigation';
import Link from 'next/link';
import { session } from '@/lib/session';
import { estPartenaire } from '@/lib/access';
import { supabaseService } from '@/lib/supabase/service';
import { repondreFormateur } from '../reponse-actions';
import { BarreTitre } from '@/components/dashboard/Dashboard';

export const dynamic = 'force-dynamic';

// Commentaires laissés sur les modules du formateur, avec réponse directe.
export default async function Commentaires() {
  const { user, profil } = await session();
  if (!estPartenaire(profil)) redirect('/espace');
  const db = supabaseService();

  const { data: cours } = await db.from('courses').select('id, title').eq('partner_id', user!.id);
  const idsCours = (cours || []).map((c: any) => c.id);
  const titreDe = new Map((cours || []).map((c: any) => [c.id, c.title]));

  const { data: modules } = idsCours.length
    ? await db.from('modules').select('id, course_id, title').in('course_id', idsCours)
    : { data: [] as any[] };
  const idsModules = (modules || []).map((m: any) => m.id);
  const modDe = new Map((modules || []).map((m: any) => [m.id, m]));

  const { data: coms } = idsModules.length
    ? await db.from('commentaires_module').select('id, module_id, user_id, contenu, parent_id, created_at').in('module_id', idsModules).order('created_at', { ascending: true })
    : { data: [] as any[] };
  const liste = (coms || []) as any[];

  const idsAuteurs = [...new Set(liste.map((c) => c.user_id))];
  const { data: auteurs } = idsAuteurs.length
    ? await db.from('profiles').select('id, name').in('id', idsAuteurs)
    : { data: [] as any[] };
  const nomDe = new Map((auteurs || []).map((a: any) => [a.id, a.name]));

  const racines = liste.filter((c) => !c.parent_id);
  const reponsesDe = (id: string) => liste.filter((c) => c.parent_id === id);

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <BarreTitre titre="Commentaires" sous={`${racines.length} commentaire(s)`} retour="/espace/partenaire" />

      {racines.length === 0 && <p className="muted">Aucun commentaire sur vos formations pour le moment.</p>}

      {racines.map((c) => {
        const mod = modDe.get(c.module_id);
        const reps = reponsesDe(c.id);
        return (
          <article key={c.id} className="card" style={{ display: 'grid', gap: 10 }}>
            <div className="muted" style={{ fontSize: 13 }}>
              {titreDe.get(mod?.course_id)} · {mod?.title}
            </div>
            <div>
              <strong>{nomDe.get(c.user_id) || 'Membre'}</strong>
              <p style={{ margin: '4px 0 0', whiteSpace: 'pre-line', wordBreak: 'break-word' }}>{c.contenu}</p>
            </div>

            {reps.map((r) => (
              <div key={r.id} style={{ marginLeft: 16, paddingLeft: 12, borderLeft: '2px solid var(--line)' }}>
                <strong style={{ fontSize: 14 }}>{nomDe.get(r.user_id) || 'Membre'}</strong>
                <p style={{ margin: '2px 0 0', whiteSpace: 'pre-line', wordBreak: 'break-word', fontSize: 14 }}>{r.contenu}</p>
              </div>
            ))}

            <form action={async (fd: FormData) => { 'use server'; await repondreFormateur(fd); }} style={{ display: 'grid', gap: 8 }}>
              <input type="hidden" name="module" value={c.module_id} />
              <input type="hidden" name="parent" value={c.id} />
              <textarea name="contenu" rows={2} maxLength={1000} required placeholder="Répondre à ce commentaire" />
              <button className="btn sm" type="submit" style={{ justifySelf: 'end' }}>Répondre</button>
            </form>
          </article>
        );
      })}

      <Link href="/espace/partenaire" className="muted" style={{ fontSize: 13 }}>Retour à la vue d’ensemble</Link>
    </div>
  );
}
