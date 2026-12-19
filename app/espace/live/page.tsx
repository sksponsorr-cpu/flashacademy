import { session } from '@/lib/session';
import { estAdmin, estPartenaire } from '@/lib/access';
import { lireSessionsLive, planifierLive, supprimerLive } from './actions';

export const dynamic = 'force-dynamic';

export default async function PageLive() {
  const { supabase, user, profil } = await session();
  const peutPublier = estAdmin(profil) || estPartenaire(profil);
  const sessions = await lireSessionsLive(supabase);
  const maintenant = Date.now();

  return (
    <div className="lv-page">
      <header className="lv-head">
        <div>
          <span className="lv-eyebrow">
            <i /> Live &amp; Rendez-vous
          </span>
          <h1>Sessions en direct</h1>
          <p>Retrouvez les lives, ateliers et rendez-vous planifiés par FlashAcademy et les formateurs partenaires.</p>
        </div>
      </header>

      {peutPublier && (
        <details className="lv-create">
          <summary>+ Planifier un live ou un rendez-vous</summary>
          <form action={planifierLive} className="lv-form">
            <div className="lv-grid2">
              <div>
                <label>Type</label>
                <select name="type" defaultValue="live">
                  <option value="live">Session Live</option>
                  <option value="rdv">Rendez-vous</option>
                </select>
              </div>
              <div>
                <label>Date et heure</label>
                <input name="date_heure" type="datetime-local" required />
              </div>
            </div>

            <label>Titre de la session</label>
            <input name="titre" required placeholder="Ex : Live Q&A — Lancer sa première offre" />

            <label>Lien du live ou rendez-vous (Zoom, Google Meet, YouTube Live…)</label>
            <input name="lien" type="url" placeholder="https://..." />

            <label>Description</label>
            <textarea name="description" rows={3} placeholder="Points abordés, préparation conseillée…" />

            <button className="btn block" type="submit" style={{ marginTop: 12 }}>
              Publier la session
            </button>
          </form>
        </details>
      )}

      {sessions.length === 0 ? (
        <div className="lv-empty">
          <strong>Aucune session planifiée pour le moment</strong>
          <p>
            {peutPublier
              ? 'Utilisez le bouton « + Planifier un live ou un rendez-vous » ci-dessus pour publier votre prochaine session.'
              : 'Revenez bientôt pour découvrir les prochains lives et ateliers.'}
          </p>
        </div>
      ) : (
        <div className="lv-list">
          {sessions.map((s) => {
            const ts = new Date(s.date_heure).getTime();
            const passe = Number.isFinite(ts) && ts + 2 * 3600 * 1000 < maintenant;
            const enDirect = Number.isFinite(ts) && ts <= maintenant && ts + 2 * 3600 * 1000 >= maintenant;
            const dateFmt = Number.isFinite(ts)
              ? new Date(ts).toLocaleString('fr-FR', {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'long',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : s.date_heure;
            const peutSupprimer = estAdmin(profil) || (user && s.hote_id === user.id);

            return (
              <article key={s.id} className={`lv-card ${passe ? 'past' : ''}`}>
                <div className="lv-card-top">
                  <span className={`lv-badge ${enDirect ? 'live' : passe ? 'past' : ''}`}>
                    {enDirect ? '● EN DIRECT' : passe ? 'Terminé' : s.type === 'rdv' ? 'Rendez-vous' : 'Live à venir'}
                  </span>
                  <span className="lv-date">{dateFmt}</span>
                </div>

                <h2>{s.titre}</h2>
                <div className="lv-host">Animé par <strong>{s.hote_nom}</strong></div>
                {s.description && <p className="lv-desc">{s.description}</p>}

                <div className="lv-actions">
                  {s.lien && !passe && (
                    <a href={s.lien} target="_blank" rel="noopener noreferrer" className="lv-join">
                      {enDirect ? 'Rejoindre maintenant →' : 'Ouvrir le lien →'}
                    </a>
                  )}
                  {peutSupprimer && (
                    <form action={supprimerLive}>
                      <input type="hidden" name="id" value={s.id} />
                      <button type="submit" className="btn ghost sm">Retirer</button>
                    </form>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <style>{`
        .lv-page{width:min(860px,100%);margin:0 auto;display:grid;gap:18px;color:var(--text)}
        .lv-head{padding:clamp(20px,4vw,30px);border-radius:24px;border:1px solid var(--line);background:radial-gradient(500px 220px at 90% 0%,color-mix(in srgb,var(--red,#ff453a) 16%,transparent),transparent 65%),var(--card)}
        .lv-eyebrow{display:inline-flex;align-items:center;gap:7px;padding:4px 10px;border-radius:999px;border:1px solid var(--line);background:color-mix(in srgb,var(--text) 6%,transparent);font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--muted)}
        .lv-eyebrow i{width:7px;height:7px;border-radius:50%;background:var(--red,#ff453a)}
        .lv-head h1{margin:10px 0 6px;font-size:clamp(26px,4vw,34px);letter-spacing:-.035em}
        .lv-head p{margin:0;color:var(--muted);font-size:14.5px;line-height:1.5}

        .lv-create{border:1px solid var(--line);border-radius:20px;background:var(--card);padding:14px 18px}
        .lv-create summary{cursor:pointer;font-weight:700;font-size:14.5px;color:var(--accent);list-style:none}
        .lv-form{margin-top:12px}
        .lv-grid2{display:grid;gap:10px;grid-template-columns:1fr 1fr}
        @media(max-width:540px){.lv-grid2{grid-template-columns:1fr}}

        .lv-list{display:grid;gap:12px}
        .lv-card{padding:20px;border-radius:22px;border:1px solid var(--line);background:var(--card);display:grid;gap:8px}
        .lv-card.past{opacity:.68}
        .lv-card-top{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
        .lv-badge{font-size:11px;font-weight:750;letter-spacing:.04em;text-transform:uppercase;padding:4px 10px;border-radius:999px;background:color-mix(in srgb,var(--accent) 14%,transparent);color:var(--accent)}
        .lv-badge.live{background:rgba(255,69,58,.18);color:#ff453a}
        .lv-badge.past{background:color-mix(in srgb,var(--text) 8%,transparent);color:var(--muted)}
        .lv-date{font-size:12.5px;color:var(--muted);font-weight:600}
        .lv-card h2{margin:4px 0 0;font-size:20px;letter-spacing:-.025em}
        .lv-host{font-size:13px;color:var(--muted)}
        .lv-desc{margin:2px 0 4px;font-size:14px;line-height:1.5;color:var(--text)}
        .lv-actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:6px}
        .lv-join{display:inline-flex;align-items:center;padding:10px 18px;border-radius:999px;background:var(--text);color:var(--bg);font-size:13.5px;font-weight:700;text-decoration:none}

        .lv-empty{padding:42px 20px;border-radius:22px;border:1px solid var(--line);background:var(--card);text-align:center;color:var(--muted)}
        .lv-empty strong{display:block;color:var(--text);font-size:16px;margin-bottom:4px}
        .lv-empty p{margin:0;font-size:14px}
      `}</style>
    </div>
  );
}
