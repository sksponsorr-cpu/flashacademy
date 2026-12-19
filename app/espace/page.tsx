import LecteurVideo from '@/components/LecteurVideo';
import Link from 'next/link';
import { session } from '@/lib/session';
import { peutAcceder } from '@/lib/access';
import BandeauAnnonce from '@/components/BandeauAnnonce';

export const dynamic = 'force-dynamic';

export default async function Flux() {
  const { supabase, profil } = await session();
  const acces = peutAcceder(profil);
  const [{ data: vr }, { data: annonceReg }] = await Promise.all([
    supabase.from('settings').select('value').eq('key', 'video_une').maybeSingle(),
    supabase.from('settings').select('value').eq('key', 'annonce_accueil').maybeSingle(),
  ]);
  const video: any = vr?.value || null;
  const annonce: any = annonceReg?.value || null;
  const prenom = (profil?.name || '').trim().split(/\s+/)[0] || 'Membre';

  return (
    <div className="fa-home">
      <BandeauAnnonce annonce={annonce} />

      <section className="fa-welcome">
        <div className="fa-welcome-top">
          <span className="fa-eyebrow">
            <i /> {acces ? 'Accès complet' : 'Espace membre'}
          </span>
          <h1>Bonjour, {prenom}</h1>
          <p>Reprenez vos formations là où vous les avez laissées ou échangez avec la communauté.</p>
        </div>
        <div className="fa-welcome-actions">
          <Link className="fa-cta" href="/espace/formations">Explorer les formations →</Link>
          <Link className="fa-cta-sec" href="/espace/progression">Ma progression</Link>
        </div>
      </section>

      {!acces && (
        <section className="fa-access">
          <div>
            <strong>Débloquez l’ensemble du catalogue</strong>
            <p>Accédez à tous les modules vidéo, aux ressources et au suivi complet.</p>
          </div>
          <Link href="/espace/offres">Voir les offres →</Link>
        </section>
      )}

      <section className="fa-bento" aria-label="Accès rapides">
        <Link href="/espace/formations" className="fa-bento-card">
          <span className="fa-bento-ico" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
          </span>
          <strong>Formations</strong>
          <span>Modules vidéo et exercices pratiques</span>
        </Link>

        <Link href="/espace/messages" className="fa-bento-card">
          <span className="fa-bento-ico" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          </span>
          <strong>Messages</strong>
          <span>Discussions avec les membres</span>
        </Link>

        <Link href="/espace/membres" className="fa-bento-card">
          <span className="fa-bento-ico" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          </span>
          <strong>Membres</strong>
          <span>Annuaire de la communauté</span>
        </Link>

        <Link href={acces ? '/espace/profil' : '/espace/offres'} className="fa-bento-card">
          <span className="fa-bento-ico" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
          </span>
          <strong>{acces ? 'Mon profil' : 'Offres'}</strong>
          <span>{acces ? 'Paramètres et certificats' : 'Choisir un abonnement'}</span>
        </Link>
      </section>

      {video?.titre && (
        <section className="fa-feature">
          <div className="fa-section-heading">
            <span>À LA UNE</span>
            <h2>{video.titre}</h2>
          </div>
          <div className="fa-feature-card">
            <div className="fa-feature-player"><LecteurVideo url={video.url} poster={video.image} /></div>
          </div>
        </section>
      )}

      <style>{`
        .fa-home{width:min(960px,100%);margin:0 auto;display:grid;gap:18px;color:var(--text)}
        .fa-welcome{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:18px;padding:clamp(20px,3.2vw,30px);border:1px solid var(--line);border-radius:22px;background:linear-gradient(135deg,color-mix(in srgb,var(--accent) 12%,var(--card)),var(--card));box-shadow:0 10px 30px rgba(0,0,0,.08)}
        .fa-welcome-top{max-width:520px}
        .fa-eyebrow{display:inline-flex;align-items:center;gap:7px;padding:5px 10px;border-radius:99px;background:var(--soft);font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--accent)}
        .fa-eyebrow i{width:6px;height:6px;border-radius:50%;background:#30d158}
        .fa-welcome h1{font-size:clamp(24px,3vw,30px);line-height:1.12;letter-spacing:-.03em;margin:10px 0 6px}
        .fa-welcome p{color:var(--muted);font-size:14px;line-height:1.5;margin:0}
        .fa-welcome-actions{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
        .fa-cta{display:inline-flex;align-items:center;text-decoration:none;color:#fff;font-size:13.5px;font-weight:600;padding:10px 18px;border-radius:999px;background:linear-gradient(135deg,var(--accent),var(--accent2));box-shadow:0 8px 20px rgba(79,140,255,.28);transition:transform .2s,box-shadow .2s}
        .fa-cta:hover{transform:translateY(-1px);box-shadow:0 12px 26px rgba(79,140,255,.4)}
        .fa-cta-sec{display:inline-flex;align-items:center;text-decoration:none;color:var(--text);font-size:13.5px;font-weight:600;padding:10px 16px;border-radius:999px;border:1px solid var(--line);background:var(--card);transition:background .2s}
        .fa-cta-sec:hover{background:var(--soft)}

        .fa-access{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:14px 18px;border-radius:16px;background:var(--card);border:1px solid var(--line)}
        .fa-access strong{font-size:14px;display:block}
        .fa-access p{margin:2px 0 0;color:var(--muted);font-size:13px}
        .fa-access>a{white-space:nowrap;color:var(--accent);text-decoration:none;background:var(--soft);padding:8px 14px;border-radius:999px;font-size:13px;font-weight:600}

        .fa-bento{display:grid;gap:12px;grid-template-columns:repeat(4,minmax(0,1fr))}
        .fa-bento-card{display:flex;flex-direction:column;gap:6px;padding:16px;border-radius:18px;border:1px solid var(--line);background:var(--card);text-decoration:none;color:inherit;transition:transform .25s cubic-bezier(.22,1,.36,1),border-color .25s}
        .fa-bento-card:hover{transform:translateY(-2px);border-color:color-mix(in srgb,var(--accent) 45%,transparent)}
        .fa-bento-ico{width:36px;height:36px;border-radius:10px;background:var(--soft);color:var(--accent);display:grid;place-items:center;margin-bottom:4px}
        .fa-bento-card strong{font-size:15px;letter-spacing:-.01em}
        .fa-bento-card span:last-child{font-size:12.5px;color:var(--muted);line-height:1.4}

        .fa-feature{margin-top:4px}
        .fa-section-heading{margin-bottom:10px}
        .fa-section-heading span{font-size:11px;letter-spacing:.1em;font-weight:700;color:var(--accent)}
        .fa-section-heading h2{font-size:19px;letter-spacing:-.02em;margin:4px 0 0}
        .fa-feature-card{overflow:hidden;border:1px solid var(--line);border-radius:18px;background:var(--card)}
        .fa-feature-player{aspect-ratio:16/9;max-height:440px;background:#05060a;overflow:hidden}
        .fa-feature-player>div,.fa-feature-player video,.fa-feature-player iframe{width:100%;height:100%;max-height:440px;object-fit:contain}

        @media(max-width:860px){.fa-bento{grid-template-columns:repeat(2,minmax(0,1fr))}}
        @media(max-width:560px){
          .fa-welcome{padding:18px}
          .fa-access{flex-direction:column;align-items:flex-start}
          .fa-bento-card{padding:14px}
        }
      `}</style>
    </div>
  );
}
