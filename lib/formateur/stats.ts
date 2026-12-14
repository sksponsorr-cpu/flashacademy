import { supabaseService } from '@/lib/supabase/service';

// Chiffres d'un formateur sur une période. Seules les formations dont il est le partenaire sont lues.
export type Periode = 7 | 30 | 90;

export async function chargerStats(formateurId: string, periode: Periode) {
  const db = supabaseService();
  const depuis = new Date(Date.now() - periode * 86400000).toISOString();

  const { data: cours } = await db.from('courses').select('id, title').eq('partner_id', formateurId);
  const formations = (cours || []) as { id: number; title: string }[];
  const idsCours = formations.map((c) => c.id);

  if (idsCours.length === 0) {
    return { formations: [], totaux: { minutes: 0, abonnes: 0, favoris: 0, likes: 0, avis: 0, note: null as number | null }, parJour: [] as { jour: string; minutes: number }[], parCours: [] as any[] };
  }

  const { data: modules } = await db.from('modules').select('id, course_id').in('course_id', idsCours);
  const idsModules = (modules || []).map((m: any) => m.id);
  const coursDeModule = new Map((modules || []).map((m: any) => [m.id, m.course_id]));

  const [visionsRes, favRes, reactRes, avisRes, abosRes] = await Promise.all([
    db.from('visionnages').select('course_id, secondes, created_at').in('course_id', idsCours).gte('created_at', depuis),
    db.from('favoris').select('course_id, created_at').in('course_id', idsCours),
    idsModules.length
      ? db.from('module_reactions').select('module_id, valeur').in('module_id', idsModules).eq('valeur', 1)
      : Promise.resolve({ data: [] as any[] }),
    db.from('avis_formations').select('course_id, etoiles, commentaire, avis_video, created_at').in('course_id', idsCours).gte('created_at', depuis),
    db.from('abonnements_formateurs').select('created_at').eq('formateur_id', formateurId).gte('created_at', depuis),
  ]);

  const visions = (visionsRes.data || []) as any[];
  const favoris = (favRes.data || []) as any[];
  const reactions = (reactRes.data || []) as any[];
  const avis = (avisRes.data || []) as any[];
  const abos = (abosRes.data || []) as any[];

  const minutesDe = (liste: any[]) => Math.round(liste.reduce((s, v) => s + (v.secondes || 0), 0) / 60);
  const notes = avis.map((a) => a.etoiles).filter((n) => typeof n === 'number') as number[];

  const parJour: { jour: string; minutes: number }[] = [];
  for (let i = periode - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const debut = new Date(d); debut.setHours(0, 0, 0, 0);
    const fin = new Date(debut.getTime() + 86400000);
    const jour = visions.filter((v) => new Date(v.created_at) >= debut && new Date(v.created_at) < fin);
    parJour.push({ jour: debut.toISOString().slice(0, 10), minutes: minutesDe(jour) });
  }

  const parCours = formations.map((c) => {
    const v = visions.filter((x) => x.course_id === c.id);
    const a = avis.filter((x) => x.course_id === c.id && typeof x.etoiles === 'number');
    const likes = reactions.filter((r) => coursDeModule.get(r.module_id) === c.id).length;
    return {
      id: c.id,
      titre: c.title,
      minutes: minutesDe(v),
      favoris: favoris.filter((f) => f.course_id === c.id && new Date(f.created_at) >= new Date(depuis)).length,
      likes,
      avis: a.length,
      note: a.length ? Math.round((a.reduce((s, x) => s + x.etoiles, 0) / a.length) * 10) / 10 : null,
    };
  });

  return {
    formations,
    totaux: {
      minutes: minutesDe(visions),
      abonnes: abos.length,
      favoris: favoris.filter((f) => new Date(f.created_at) >= new Date(depuis)).length,
      likes: reactions.length,
      avis: avis.length,
      note: notes.length ? Math.round((notes.reduce((s, n) => s + n, 0) / notes.length) * 10) / 10 : null,
    },
    parJour,
    parCours,
  };
}
