import { redirect } from 'next/navigation';
import Link from 'next/link';
import { session } from '@/lib/session';
import { estPartenaire } from '@/lib/access';
import { libelleStatut } from '@/lib/statuts';
import { REGLES } from '@/lib/finance/regles-commissions';

export const dynamic = 'force-dynamic';

// Vue d'ensemble de l'espace formateur : design épuré Apple UI, raccourcis Live & Revenus.
export default async function VueEnsemble() {
  const { supabase, profil } = await session();
  if (!estPartenaire(profil)) redirect('/espace');

  const { data } = await supabase
    .from('courses')
    .select('id,title,thumb,level,statut,modules(id)')
    .eq('partner_id', profil.id)
    .order('id', { ascending: false });

  const formations = data || [];
  const publiees = formations.filter((c: any) => (c.statut || 'published') === 'published').length;
  const totalModules = formations.reduce((sum: number, c: any) => sum + ((c.modules || []).length), 0);
  const pctFormateurs = Math.round(REGLES.partFormateurs * 100);
  const pctPlateforme = Math.round(REGLES.partPlateforme * 100);

  return (
    <div className="pt-home">
      <header className="pt-hero">
        <div>
          <span className="pt-eyebrow">
            <i /> Espace formateur
          </span>
          <h1>Bonjour, {profil.name || 'Partenaire'}</h1>
          <p>Pilotez vos formations, planifiez vos lives et suivez vos revenus en temps réel.</p>
        </div>
        <div className="pt-hero-actions">
          <Link href="/espace/partenaire/nouvelle-formation" className="pt-btn-primary">
            + Nouvelle formation
          </Link>
          <Link href="/espace/live" className="pt-btn-secondary">
            Planifier un live
          </Link>
        </div>
      </header>

      <section className="pt-metrics" aria-label="Indicateurs clés">
        <div className="pt-metric">
          <span>Formations</span>
          <strong>{formations.length}</strong>
        </div>
        <div className="pt-metric">
          <span>Publiées</span>
          <strong>{publiees}</strong>
        </div>
        <div className="pt-metric">
          <span>En attente</span>
          <strong>{formations.length - publiees}</strong>
        </div>
        <div className="pt-metric">
          <span>Modules</span>
          <strong>{totalModules}</strong>
        </div>
      </section>

      <section className="pt-quick" aria-label="Accès rapides">
        <Link href="/espace/partenaire/revenus" className="pt-qcard">
          <strong>Revenus &amp; commissions</strong>
          <span>Période en cours, montants validés et historique.</span>
        </Link>
        <Link href="/espace/partenaire/retraits" className="pt-qcard">
          <strong>Retraits</strong>
          <span>Demander un paiement et suivre son avancement.</span>
        </Link>
        <Link href="/espace/partenaire/statistiques" className="pt-qcard">
          <strong>Statistiques</strong>
          <span>Visionnages, avis et engagement de vos élèves.</span>
        </Link>
        <Link href="/espace/live" className="pt-qcard">
          <strong>Live &amp; Rendez-vous</strong>
          <span>Publier une session en direct ou un atelier Q&amp;A.</span>
        </Link>
      </section>

      <section className="pt-share" aria-label="Règle de calcul des revenus">
        <div>
          <strong>Comment vos revenus sont calculés</strong>
          <p>
            Répartition nette <b>{pctFormateurs} % partenaires</b> / <b>{pctPlateforme} % FlashAcademy</b>.
            Votre part est pondérée par l’activité vérifiée des abonnés actifs (visionnages, avis et j’aime),
            selon la même formule pour les formations et les futures recettes.
          </p>
        </div>
        <Link href="/espace/partenaire/revenus">Voir le détail →</Link>
      </section>

      <section className="pt-list-sec">
        <div className="pt-sec-head">
          <h2>Mes formations</h2>
          <Link href="/espace/partenaire/formations">Tout gérer</Link>
        </div>

        {formations.length === 0 ? (
          <div className="pt-empty">
            <strong>Aucune formation pour le moment</strong>
            <p>Créez votre première formation pour commencer à enseigner et générer des commissions.</p>
          </div>
        ) : (
          <div className="pt-courses">
            {formations.map((c: any) => (
              <Link key={c.id} href={`/espace/formations/${c.id}`} className="pt-course-row">
                <div className="pt-thumb">
                  {c.thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.thumb} alt={c.title} loading="lazy" decoding="async" />
                  ) : (
                    <span>{(c.title || 'F').charAt(0).toUpperCase()}</span>
                  )}
                </div>
                <div className="pt-cinfo">
                  <strong>{c.title}</strong>
                  <span>{(c.modules || []).length} module(s){c.level ? ` · ${c.level}` : ''}</span>
                </div>
                <span className="pt-status">{libelleStatut(c.statut)}</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <style>{`
        .pt-home{display:grid;gap:18px;color:var(--text);max-width:980px;margin:0 auto}
        .pt-hero{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:16px;padding:clamp(20px,3.5vw,30px);border-radius:24px;border:1px solid var(--line);background:radial-gradient(560px 220px at 88% -10%,color-mix(in srgb,var(--accent2) 20%,transparent),transparent 65%),var(--card)}
        .pt-eyebrow{display:inline-flex;align-items:center;gap:7px;padding:4px 10px;border-radius:999px;background:color-mix(in srgb,var(--text) 6%,transparent);border:1px solid var(--line);font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--muted)}
        .pt-eyebrow i{width:6px;height:6px;border-radius:50%;background:var(--accent)}
        .pt-hero h1{margin:10px 0 6px;font-size:clamp(25px,4vw,34px);letter-spacing:-.035em;line-height:1.08}
        .pt-hero p{margin:0;color:var(--muted);font-size:14.5px;max-width:500px}
        .pt-hero-actions{display:flex;gap:8px;flex-wrap:wrap}
        .pt-btn-primary{padding:11px 18px;border-radius:999px;background:var(--text);color:var(--bg);font-size:13.5px;font-weight:700;text-decoration:none}
        .pt-btn-secondary{padding:11px 18px;border-radius:999px;background:color-mix(in srgb,var(--text) 6%,transparent);border:1px solid var(--line);color:var(--text);font-size:13.5px;font-weight:650;text-decoration:none}

        .pt-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;max-width:none;margin:0;padding:0}
        .pt-metric{padding:16px;border-radius:18px;border:1px solid var(--line);background:var(--card)}
        .pt-metric span{display:block;font-size:12px;color:var(--muted)}
        .pt-metric strong{display:block;font-size:24px;font-weight:800;letter-spacing:-.04em;margin-top:3px}

        .pt-quick{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;max-width:none;margin:0;padding:0}
        .pt-qcard{padding:16px 18px;border-radius:18px;border:1px solid var(--line);background:var(--card);text-decoration:none;color:inherit;display:grid;gap:4px;transition:transform .2s,border-color .2s}
        .pt-qcard:hover{transform:translateY(-2px);border-color:color-mix(in srgb,var(--accent) 42%,var(--line))}
        .pt-qcard strong{font-size:15px;letter-spacing:-.01em}
        .pt-qcard span{font-size:13px;color:var(--muted);line-height:1.4}

        .pt-share{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;padding:16px 20px;border-radius:18px;border:1px solid color-mix(in srgb,var(--accent) 32%,var(--line));background:color-mix(in srgb,var(--accent) 8%,var(--card));max-width:none;margin:0}
        .pt-share strong{font-size:14.5px}
        .pt-share p{margin:4px 0 0;font-size:13px;color:var(--muted);max-width:600px;line-height:1.45}
        .pt-share a{white-space:nowrap;font-size:13px;font-weight:700;color:var(--accent);text-decoration:none}

        .pt-list-sec{display:grid;gap:10px;max-width:none;margin:0;padding:0}
        .pt-sec-head{display:flex;justify-content:space-between;align-items:baseline}
        .pt-sec-head h2{margin:0;font-size:19px;letter-spacing:-.02em}
        .pt-sec-head a{font-size:13px;font-weight:650;color:var(--accent);text-decoration:none}
        .pt-courses{display:grid;gap:8px}
        .pt-course-row{display:flex;align-items:center;gap:12px;padding:12px;border-radius:16px;border:1px solid var(--line);background:var(--card);text-decoration:none;color:inherit}
        .pt-thumb{width:88px;aspect-ratio:16/9;border-radius:10px;overflow:hidden;background:color-mix(in srgb,var(--accent) 18%,var(--bg));display:grid;place-items:center;font-weight:800;flex:none}
        .pt-thumb img{width:100%;height:100%;object-fit:cover;display:block}
        .pt-cinfo{flex:1;min-width:0;display:grid;gap:2px}
        .pt-cinfo strong{font-size:14.5px;line-height:1.3}
        .pt-cinfo span{font-size:12.5px;color:var(--muted)}
        .pt-status{font-size:11.5px;font-weight:700;padding:4px 10px;border-radius:999px;background:var(--soft);color:var(--accent);white-space:nowrap}
        .pt-empty{padding:30px 18px;border-radius:18px;border:1px solid var(--line);background:var(--card);text-align:center;color:var(--muted)}
        .pt-empty strong{display:block;color:var(--text);margin-bottom:4px}
        .pt-empty p{margin:0;font-size:13.5px}

        @media(max-width:680px){
          .pt-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}
          .pt-quick{grid-template-columns:1fr}
          .pt-hero-actions{width:100%}
          .pt-btn-primary,.pt-btn-secondary{flex:1;text-align:center}
        }
      `}</style>
    </div>
  );
}
