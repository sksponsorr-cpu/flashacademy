import { notFound } from 'next/navigation';
import Link from 'next/link';
import { session } from '@/lib/session';
import { peutAcceder, fcfa } from '@/lib/access';
import { marquerModule, publierCommentaire } from '../../actions';
import CoursInteractif from '@/components/CoursInteractif';

export const dynamic = 'force-dynamic';

const RESEAUX: Record<string, string> = {
  site: 'Site',
  instagram: 'Instagram',
  youtube: 'YouTube',
  tiktok: 'TikTok',
  linkedin: 'LinkedIn',
};

export default async function Cours({ params }: { params: { id: string } }) {
  const { supabase, profil, user } = await session();
  const acces = peutAcceder(profil);

  const { data: c } = await supabase
    .from('courses')
    .select('id,title,level,emoji,thumb,partner_id,niches(id,nom),modules_gratuits,modules(id,position,title,duration,video_url,gratuit,description,ressources)')
    .eq('id', params.id)
    .maybeSingle();

  if (!c) notFound();

  const mods = [...((c as any).modules || [])].sort(
    (a: any, b: any) => a.position - b.position
  );

  // Les commentaires sont publics : tout visiteur peut les lire.
  const idsModules = mods.map((m: any) => m.id);

  // Requêtes indépendantes lancées en parallèle.
  const [{ data: offres }, { data: fait }, { data: com }, { data: liens }] =
    await Promise.all([
      supabase.from('offers').select('price').order('price').limit(1),

      supabase
        .from('progress')
        .select('module_id')
        .eq('user_id', profil?.id),

      idsModules.length
        ? supabase
            .from('commentaires_module')
            .select('id,module_id,user_id,contenu,created_at,parent_id')
            .in('module_id', idsModules)
            .order('created_at')
        : Promise.resolve({ data: [] as any[] }),

      supabase
        .from('cours_formateurs')
        .select('profile_id')
        .eq('course_id', c.id),
    ]);

  const faits = new Set((fait || []).map((f: any) => f.module_id));
  // Étapes d'avis déjà répondues ou ignorées par la personne (3 et/ou 4).
  let avisFaits: number[] = [];
  if (user && acces) {
    const { data: avisLus } = await supabase
      .from('avis_formations')
      .select('etape')
      .match({ course_id: c.id, user_id: user.id });
    avisFaits = (avisLus || []).map((a: any) => Number(a.etape));
  }

  const suivi = mods.length
    ? Math.round(
        (mods.filter((m: any) => faits.has(m.id)).length / mods.length) * 100
      )
    : 0;

  const min = offres?.[0]?.price;

  // Les N premiers modules sont gratuits (N choisi par le formateur, 0 à 10).
  // Un module marqué « gratuit » par l'admin reste gratuit en plus.
  const nbGratuits = Number.isInteger(c.modules_gratuits) ? c.modules_gratuits : 1;
  const estGratuit = (m: any, i: number) => i < nbGratuits || !!m.gratuit;

  const modulesUI = mods.map((m: any, i: number) => ({
    id: m.id,
    title: m.title,
    duration: m.duration,
    description: m.description,
    // Sécurité : les liens PDF et Skills ne sont JAMAIS envoyés aux comptes gratuits.
    ressources: acces ? (m.ressources || []) : [],
    ressourcesCount: (m.ressources || []).length,
    // L'URL vidéo n'est jamais envoyée au navigateur pour un module verrouillé.
    video_url: acces || estGratuit(m, i) ? m.video_url : null,
    verrouille: !acces && !estGratuit(m, i),
    estGratuitComplet: estGratuit(m, i),
    fait: faits.has(m.id),
  }));

  // Réactions (j'aime / je n'aime pas) par module, et mon vote.
  const idsModulesR = mods.map((m: any) => m.id);
  const { data: reactRows } = idsModulesR.length
    ? await supabase.from('module_reactions').select('module_id,user_id,valeur').in('module_id', idsModulesR)
    : { data: [] as any[] };
  const reactions: Record<string, { likes: number; dislikes: number; mon: number }> = {};
  (reactRows || []).forEach((r: any) => {
    const k = String(r.module_id);
    reactions[k] = reactions[k] || { likes: 0, dislikes: 0, mon: 0 };
    if (r.valeur === 1) reactions[k].likes++;
    else reactions[k].dislikes++;
    if (user && r.user_id === user.id) reactions[k].mon = r.valeur;
  });

  // Abonnements au formateur principal du cours.
  const formateurPrincipal = (liens || [])[0]?.profile_id as string | undefined;
  let abonnement: { formateurId: string; nombre: number; moi: boolean; estSoi: boolean } | null = null;
  if (formateurPrincipal) {
    const { count } = await supabase
      .from('abonnements_formateurs')
      .select('follower_id', { count: 'exact', head: true })
      .eq('formateur_id', formateurPrincipal);
    const { data: monAbo } = user
      ? await supabase
          .from('abonnements_formateurs')
          .select('follower_id')
          .match({ formateur_id: formateurPrincipal, follower_id: user.id })
          .maybeSingle()
      : { data: null };
    abonnement = { formateurId: formateurPrincipal, nombre: count || 0, moi: !!monAbo, estSoi: !!user && user.id === formateurPrincipal };
  }

  const userIds = [...new Set((com || []).map((x: any) => x.user_id))];

  // Formateurs : ceux rattachés au cours ; à défaut, le partenaire qui a publié la formation.
  const idsFormateurs: string[] = (liens || []).map((l: any) => l.profile_id);
  if (idsFormateurs.length === 0 && c.partner_id) idsFormateurs.push(c.partner_id);

  // Auteurs des commentaires et formateurs chargés ensemble.
  const idsProfils = [...new Set([...userIds, ...idsFormateurs])];

  const { data: profils } = idsProfils.length
    ? await supabase
        .from('profiles')
        .select('id,name,role,certifie,reseaux,photo')
        .in('id', idsProfils)
    : { data: [] as any[] };

  const auteurs = (profils || []).map((p: any) => ({
    id: p.id,
    name: p.name,
    role: p.role,
    certifie: p.certifie,
  }));
  const parId = new Map(auteurs.map((a: any) => [a.id, a]));

  const formateurs = (profils || []).filter((p: any) =>
    idsFormateurs.includes(p.id)
  );

  const nomDe = new Map((auteurs || []).map((p: any) => [p.id, p.name]));

  const idsCom = (com || []).map((x: any) => x.id);
  const { data: likesRows } = idsCom.length
    ? await supabase.from('comment_likes').select('comment_id,user_id').in('comment_id', idsCom)
    : { data: [] as any[] };
  const likesDe = new Map<string, number>();
  const aimeDe = new Set<string>();
  (likesRows || []).forEach((l: any) => {
    likesDe.set(l.comment_id, (likesDe.get(l.comment_id) || 0) + 1);
    if (user && l.user_id === user.id) aimeDe.add(l.comment_id);
  });

  const commentaires = (com || []).map((x: any) => ({
    id: x.id,
    module_id: x.module_id,
    contenu: x.contenu,
    created_at: x.created_at,
    auteur: nomDe.get(x.user_id) || 'Membre',
    auteur_id: x.user_id,
    auteur_role: parId.get(x.user_id)?.role,
    auteur_certifie: parId.get(x.user_id)?.certifie,
    parent_id: x.parent_id,
    likes: likesDe.get(x.id) || 0,
    aime: aimeDe.has(x.id),
  }));

  const { data: apercuReg } = await supabase
    .from('settings')
    .select('value')
    .eq('key', 'apercu_formations')
    .maybeSingle();
  const apercuMap = (apercuReg?.value && typeof apercuReg.value === 'object') ? apercuReg.value : {};
  const rawApercu = apercuMap[String(c.id)];
  const apercuSecondes = Number.isFinite(Number(rawApercu)) ? Number(rawApercu) : 60;

  return (
    <>


      {/* Accès visiteur */}
      {!acces && (
        <div
          className="card"
          style={{
            background: 'var(--soft)',
            borderColor: 'transparent',
            marginBottom: 16,
          }}
        >
          <strong>Accès visiteur</strong>

          <p className="muted">
            {nbGratuits > 0
              ? `${nbGratuits} module${nbGratuits > 1 ? 's' : ''} accessible${nbGratuits > 1 ? 's' : ''} gratuitement. Débloquez les autres pour continuer.`
              : 'Cette formation est entièrement réservée aux abonnés. Débloquez-la pour y accéder.'}
          </p>

          <Link className="btn block" href="/espace/offres">
            Débloquer la formation · dès {min ? fcfa(min) : ''}
          </Link>
        </div>
      )}

      {/* Modules interactifs */}
      <CoursInteractif
        courseId={c.id}
        apercuSecondes={apercuSecondes}
        modules={modulesUI}
        commentaires={commentaires}
        acces={acces}
        formateurs={(formateurs || []) as any[]}
        avisFaits={avisFaits}
        envoyerCommentaire={publierCommentaire}
        reactions={reactions}
        suivi={suivi}
        abonnement={abonnement}
        marquerModule={marquerModule}
        moiId={user?.id}
        estAdmin={profil?.role === 'admin'}
      />
    </>
  );
      }
