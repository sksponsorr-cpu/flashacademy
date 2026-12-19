import LecteurVideo from '@/components/LecteurVideo';
import Link from 'next/link';
import { session } from '@/lib/session';
import { peutAcceder } from '@/lib/access';
import BandeauAnnonce from '@/components/BandeauAnnonce';

export const dynamic = 'force-dynamic';

export default async function Flux() {
  const { supabase, user, profil } = await session();
  const acces = peutAcceder(profil);

  const [
    { data: vr },
    { data: annonceReg },
    { data: cours },
    { data: progressRows },
  ] = await Promise.all([
    supabase.from('settings').select('value').eq('key', 'video_une').maybeSingle(),
    supabase.from('settings').select('value').eq('key', 'annonce_accueil').maybeSingle(),
    supabase
      .from('courses')
      .select('id,title,level,thumb,modules(id)')
      .order('id', { ascending: false })
      .limit(6),
    user
      ? supabase.from('progress').select('module_id').eq('user_id', user.id)
      : Promise.resolve({ data: [] as any[] }),
  ]);

  const video: any = vr?.value || null;
  const annonce: any = annonceReg?.value || null;
  const prenom = (profil?.name || '').trim().split(/\s+/)[0] || 'Membre';
  const faits = new Set((progressRows || []).map((r: any) => r.module_id));

  const coursAvecProgression = (cours || []).map((c: any) => {
    const mods = c.modules || [];
    const total = mods.length;
    const done = mods.filter((m: any) => faits.has(m.id)).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { ...c, total, done, pct };
  });

  // Formation en cours (commencée mais pas encore terminée) ou la plus récente.
  const enCours =
    coursAvecProgression.find((c: any) => c.done > 0 && c.done < c.total) ||
    coursAvecProgression[0] ||
    null;

  const decouvrir = coursAvecProgression
    .filter((c: any) => !enCours || c.id !== enCours.id)
    .slice(0, 4);

  const totalTermines = faits.size;
  const nbFormationsCommencees = coursAvecProgression.filter((c: any) => c.done > 0).length;

  return (
    <div className="ap-home">
      <BandeauAnnonce annonce={annonce} />

      <header className="ap-hero">
        <div className="ap-hero-copy">
          <span className="ap-pill">
            <i /> {acces ? 'Accès complet' : 'Espace membre'}
          </span>
          <h1>Bonjour, {prenom}</h1>
          <p>
            {enCours && enCours.done > 0 && enCours.done < enCours.total
              ? `Vous avez terminé ${enCours.done} module${enCours.done > 1 ? 's' : ''} sur ${enCours.total} dans « ${enCours.title} ».`
              : 'Poursuivez votre apprentissage à votre rythme dans un espace pensé pour la clarté.'}
          </p>
        </div>

        <div className="ap-hero-actions">
          <Link
            className="ap-btn-primary"
            href={enCours ? `/espace/formations/${enCours.id}` : '/espace/formations'}
          >
            {enCours && enCours.done > 0 ? 'Reprendre' : 'Commencer'}
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 5l7 7-7 7" />
            </svg>
          </Link>
          <Link className="ap-btn-secondary" href="/espace/progression">
            Ma progression
          </Link>
        </div>
      </header>

      {!acces && (
        <section className="ap-banner">
          <div>
            <strong>Débloquez tout le catalogue</strong>
            <p>Accédez à l’intégralité des modules vidéo, PDF, skills et suivis personnalisés.</p>
          </div>
          <Link href="/espace/offres" className="ap-banner-cta">
            Voir les offres
          </Link>
        </section>
      )}

      {enCours && (
        <section className="ap-section" aria-label="Reprendre">
          <div className="ap-sec-head">
            <h2>{enCours.done > 0 ? 'Reprendre la lecture' : 'À la une du catalogue'}</h2>
            <Link href="/espace/formations">Tout voir</Link>
          </div>

          <Link href={`/espace/formations/${enCours.id}`} className="ap-continue">
            <div className="ap-continue-thumb">
              {enCours.thumb ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={enCours.thumb} alt={enCours.title} loading="lazy" decoding="async" />
              ) : (
                <div className="ap-thumb-fallback" aria-hidden="true">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              )}
              <span className="ap-play-badge" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </div>

            <div className="ap-continue-body">
              <div className="ap-kicker">
                {enCours.level || 'Formation'} · {enCours.total} module{enCours.total > 1 ? 's' : ''}
              </div>
              <h3>{enCours.title}</h3>

              <div className="ap-progress-wrap">
                <div className="ap-progress-meta">
                  <span>{enCours.done} / {enCours.total} terminés</span>
                  <b>{enCours.pct} %</b>
                </div>
                <div className="ap-progress-bar">
                  <i style={{ width: `${Math.max(enCours.pct, enCours.done > 0 ? 6 : 0)}%` }} />
                </div>
              </div>
            </div>
          </Link>
        </section>
      )}

      <section className="ap-metrics" aria-label="Aperçu de votre progression">
        <div className="ap-metric">
          <span>Modules terminés</span>
          <strong>{totalTermines}</strong>
        </div>
        <div className="ap-metric">
          <span>Parcours actifs</span>
          <strong>{nbFormationsCommencees}</strong>
        </div>
        <div className="ap-metric">
          <span>Catalogue</span>
          <strong>{coursAvecProgression.length}</strong>
        </div>
      </section>

      {video?.titre && (
        <section className="ap-section" aria-label="Vidéo à la une">
          <div className="ap-sec-head">
            <h2>{video.titre}</h2>
            <span className="ap-tag">À la une</span>
          </div>
          <div className="ap-video-frame">
            <LecteurVideo url={video.url} poster={video.image} />
          </div>
        </section>
      )}

      {decouvrir.length > 0 && (
        <section className="ap-section" aria-label="À découvrir">
          <div className="ap-sec-head">
            <h2>À découvrir</h2>
            <Link href="/espace/formations">Catalogue</Link>
          </div>
          <div className="ap-grid">
            {decouvrir.map((c: any) => (
              <Link key={c.id} href={`/espace/formations/${c.id}`} className="ap-course-card">
                <div className="ap-course-thumb">
                  {c.thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.thumb} alt={c.title} loading="lazy" decoding="async" />
                  ) : (
                    <div className="ap-thumb-fallback" aria-hidden="true">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </div>
                  )}
                </div>
                <div className="ap-course-info">
                  <span className="ap-kicker">{c.level || 'Formation'} · {c.total} mod.</span>
                  <strong>{c.title}</strong>
                  {c.done > 0 && (
                    <div className="ap-mini-bar">
                      <i style={{ width: `${c.pct}%` }} />
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <style>{`
        .ap-home{
          width:min(940px,100%);
          margin:0 auto;
          display:grid;
          gap:24px;
          color:var(--text);
          padding-bottom:12px;
        }
        .ap-hero{
          display:flex;
          flex-wrap:wrap;
          justify-content:space-between;
          align-items:flex-end;
          gap:20px;
          padding:clamp(22px,4vw,34px);
          border-radius:26px;
          border:1px solid var(--line);
          background:
            radial-gradient(640px 260px at 88% -20%,color-mix(in srgb,var(--accent2) 22%,transparent),transparent 65%),
            radial-gradient(520px 240px at 0% 0%,color-mix(in srgb,var(--accent) 16%,transparent),transparent 68%),
            var(--card);
          backdrop-filter:blur(24px);
        }
        .ap-hero-copy{max-width:520px}
        .ap-pill{
          display:inline-flex;
          align-items:center;
          gap:7px;
          padding:5px 11px;
          border-radius:999px;
          background:color-mix(in srgb,var(--text) 6%,transparent);
          border:1px solid var(--line);
          font-size:11px;
          font-weight:650;
          letter-spacing:.05em;
          text-transform:uppercase;
          color:var(--muted);
        }
        .ap-pill i{width:6px;height:6px;border-radius:50%;background:var(--green,#30d158)}
        .ap-hero h1{
          margin:12px 0 8px;
          font-size:clamp(28px,5vw,40px);
          font-weight:750;
          line-height:1.06;
          letter-spacing:-.04em;
        }
        .ap-hero p{
          margin:0;
          font-size:15px;
          line-height:1.5;
          color:var(--muted);
        }
        .ap-hero-actions{
          display:flex;
          flex-wrap:wrap;
          gap:10px;
          align-items:center;
        }
        .ap-btn-primary{
          display:inline-flex;
          align-items:center;
          gap:8px;
          padding:12px 22px;
          border-radius:999px;
          background:var(--text);
          color:var(--bg);
          font-size:14px;
          font-weight:650;
          letter-spacing:-.01em;
          text-decoration:none;
          transition:transform .2s cubic-bezier(.22,1,.36,1),opacity .2s;
        }
        .ap-btn-primary:hover{opacity:.9;transform:translateY(-1px)}
        .ap-btn-primary:active{transform:scale(.97)}
        .ap-btn-secondary{
          display:inline-flex;
          align-items:center;
          padding:12px 20px;
          border-radius:999px;
          background:color-mix(in srgb,var(--text) 6%,transparent);
          border:1px solid var(--line);
          color:var(--text);
          font-size:14px;
          font-weight:600;
          text-decoration:none;
          transition:background .2s,transform .2s;
        }
        .ap-btn-secondary:hover{background:color-mix(in srgb,var(--text) 10%,transparent)}

        .ap-banner{
          display:flex;
          justify-content:space-between;
          align-items:center;
          gap:16px;
          padding:18px 22px;
          border-radius:20px;
          border:1px solid color-mix(in srgb,var(--accent) 32%,var(--line));
          background:color-mix(in srgb,var(--accent) 8%,var(--card));
        }
        .ap-banner strong{display:block;font-size:15px;letter-spacing:-.01em}
        .ap-banner p{margin:3px 0 0;font-size:13.5px;color:var(--muted)}
        .ap-banner-cta{
          white-space:nowrap;
          padding:9px 16px;
          border-radius:999px;
          background:var(--accent);
          color:#fff;
          font-size:13px;
          font-weight:650;
          text-decoration:none;
        }

        .ap-section{
          display:grid;
          gap:12px;
          max-width:none;
          margin:0;
          padding:0;
        }
        .ap-sec-head{
          display:flex;
          align-items:baseline;
          justify-content:space-between;
          gap:12px;
          padding:0 2px;
        }
        .ap-sec-head h2{
          margin:0;
          font-size:19px;
          font-weight:700;
          letter-spacing:-.025em;
        }
        .ap-sec-head a{
          font-size:13.5px;
          font-weight:600;
          color:var(--accent);
          text-decoration:none;
        }
        .ap-tag{
          font-size:11px;
          font-weight:700;
          letter-spacing:.06em;
          text-transform:uppercase;
          color:var(--accent);
        }

        .ap-continue{
          display:grid;
          grid-template-columns:minmax(0,260px) minmax(0,1fr);
          gap:0;
          overflow:hidden;
          border-radius:24px;
          border:1px solid var(--line);
          background:var(--card);
          text-decoration:none;
          color:inherit;
          transition:transform .28s cubic-bezier(.22,1,.36,1),border-color .25s;
        }
        .ap-continue:hover{
          transform:translateY(-2px);
          border-color:color-mix(in srgb,var(--accent) 42%,var(--line));
        }
        .ap-continue-thumb{
          position:relative;
          aspect-ratio:16/10;
          background:#0c0d14;
          overflow:hidden;
        }
        .ap-continue-thumb img,.ap-course-thumb img{
          display:block;
          width:100%;
          height:100%;
          object-fit:cover;
        }
        .ap-thumb-fallback{
          width:100%;
          height:100%;
          display:grid;
          place-items:center;
          color:rgba(255,255,255,.78);
          background:linear-gradient(135deg,#181c2b,#2b2548);
        }
        .ap-play-badge{
          position:absolute;
          right:12px;
          bottom:12px;
          width:36px;
          height:36px;
          border-radius:50%;
          display:grid;
          place-items:center;
          background:rgba(0,0,0,.62);
          backdrop-filter:blur(12px);
          color:#fff;
          padding-left:2px;
        }
        .ap-continue-body{
          padding:20px 22px;
          display:flex;
          flex-direction:column;
          justify-content:center;
          gap:8px;
          min-width:0;
        }
        .ap-kicker{
          font-size:12px;
          font-weight:600;
          color:var(--muted);
          letter-spacing:-.01em;
        }
        .ap-continue-body h3{
          margin:0;
          font-size:20px;
          font-weight:700;
          line-height:1.22;
          letter-spacing:-.025em;
        }
        .ap-progress-wrap{margin-top:6px;display:grid;gap:7px}
        .ap-progress-meta{
          display:flex;
          justify-content:space-between;
          font-size:12.5px;
          color:var(--muted);
        }
        .ap-progress-meta b{color:var(--text);font-weight:650}
        .ap-progress-bar{
          height:6px;
          border-radius:999px;
          background:color-mix(in srgb,var(--text) 10%,transparent);
          overflow:hidden;
        }
        .ap-progress-bar i{
          display:block;
          height:100%;
          border-radius:999px;
          background:linear-gradient(90deg,var(--accent),var(--accent2));
        }

        .ap-metrics{
          display:grid;
          grid-template-columns:repeat(3,minmax(0,1fr));
          gap:12px;
          max-width:none;
          margin:0;
          padding:0;
        }
        .ap-metric{
          padding:16px 18px;
          border-radius:20px;
          border:1px solid var(--line);
          background:var(--card);
          display:grid;
          gap:4px;
        }
        .ap-metric span{
          font-size:12px;
          font-weight:550;
          color:var(--muted);
        }
        .ap-metric strong{
          font-size:26px;
          font-weight:750;
          letter-spacing:-.04em;
          line-height:1.05;
        }

        .ap-video-frame{
          aspect-ratio:16/9;
          max-height:460px;
          border-radius:22px;
          overflow:hidden;
          border:1px solid var(--line);
          background:#05060a;
        }
        .ap-video-frame>div,.ap-video-frame video,.ap-video-frame iframe{
          width:100%;
          height:100%;
          object-fit:contain;
        }

        .ap-grid{
          display:grid;
          grid-template-columns:repeat(2,minmax(0,1fr));
          gap:14px;
        }
        .ap-course-card{
          display:flex;
          flex-direction:column;
          border-radius:20px;
          overflow:hidden;
          border:1px solid var(--line);
          background:var(--card);
          text-decoration:none;
          color:inherit;
          transition:transform .25s cubic-bezier(.22,1,.36,1),border-color .25s;
        }
        .ap-course-card:hover{
          transform:translateY(-2px);
          border-color:color-mix(in srgb,var(--accent) 40%,var(--line));
        }
        .ap-course-thumb{
          aspect-ratio:16/9;
          background:#0c0d14;
          overflow:hidden;
        }
        .ap-course-info{
          padding:14px 16px;
          display:grid;
          gap:5px;
        }
        .ap-course-info strong{
          font-size:15px;
          line-height:1.3;
          letter-spacing:-.015em;
        }
        .ap-mini-bar{
          margin-top:4px;
          height:4px;
          border-radius:999px;
          background:color-mix(in srgb,var(--text) 10%,transparent);
          overflow:hidden;
        }
        .ap-mini-bar i{
          display:block;
          height:100%;
          border-radius:999px;
          background:var(--accent);
        }

        @media(max-width:680px){
          .ap-home{gap:18px}
          .ap-hero{padding:20px;border-radius:22px}
          .ap-hero-actions{width:100%}
          .ap-btn-primary,.ap-btn-secondary{flex:1;justify-content:center}
          .ap-banner{flex-direction:column;align-items:flex-start}
          .ap-continue{grid-template-columns:1fr}
          .ap-continue-thumb{aspect-ratio:16/9}
          .ap-continue-body{padding:16px 18px}
          .ap-metric{padding:14px}
          .ap-metric strong{font-size:22px}
          .ap-grid{grid-template-columns:1fr 1fr;gap:10px}
          .ap-course-info{padding:11px 12px}
          .ap-course-info strong{font-size:13.5px}
        }
        @media(max-width:420px){
          .ap-grid{grid-template-columns:1fr}
        }
      `}</style>
    </div>
  );
}
