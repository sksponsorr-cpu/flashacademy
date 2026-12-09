import Link from 'next/link';
import Certifie from '@/components/Certifie';
import {
  repondreCommentaire,
  basculerLike,
  modifierCommentaire,
  supprimerCommentaire,
} from '@/app/espace/commentaires-actions';

export type Fil = {
  id: string;
  contenu: string;
  created_at: string;
  auteur: string;
  auteur_id: string;
  auteur_role?: string;
  auteur_certifie?: boolean;
  parent_id?: string | null;
  likes?: number;
  aime?: boolean;
};

const quand = (d: string) => {
  const x = new Date(d);
  const maintenant = new Date();
  if (x.toDateString() === maintenant.toDateString()) {
    return x.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  }
  return x.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
};

function Ligne({
  c,
  cours,
  module,
  acces,
  moiId,
  admin,
}: {
  c: Fil;
  cours: string;
  module: number;
  acces: boolean;
  moiId?: string;
  admin?: boolean;
}) {
  const estAuteur = !!moiId && moiId === c.auteur_id;
  const peutSupprimer = estAuteur || !!admin;

  return (
    <div className="fc-ligne">
      <div className="fc-av">{(c.auteur || '?').charAt(0).toUpperCase()}</div>
      <div className="fc-corps">
        <div className="fc-tete">
          <Link href={`/espace/membres/${c.auteur_id}`} className="fc-nom">{c.auteur}</Link>
          <Certifie certifie={c.auteur_certifie} role={c.auteur_role} />
          <span className="fc-date">· {quand(c.created_at)}</span>
        </div>
        <p className="fc-txt">{c.contenu}</p>
        <div className="fc-actions">
          {acces ? (
            <form action={basculerLike}>
              <input type="hidden" name="comment" value={c.id} />
              <input type="hidden" name="cours" value={cours} />
              <button type="submit" className={`fc-like ${c.aime ? 'on' : ''}`}>
                {c.aime ? '♥' : '♡'} {c.likes || 0}
              </button>
            </form>
          ) : (
            <span className="fc-like">♡ {c.likes || 0}</span>
          )}
          {acces && (
            <details className="fc-rep">
              <summary>Répondre</summary>
              <form action={repondreCommentaire}>
                <input type="hidden" name="parent" value={c.id} />
                <input type="hidden" name="module" value={module} />
                <input type="hidden" name="cours" value={cours} />
                <textarea name="contenu" rows={2} required maxLength={1000} placeholder={`Répondre à ${c.auteur}…`} />
                <button className="btn sm" type="submit">Envoyer</button>
              </form>
            </details>
          )}
          {(estAuteur || peutSupprimer) && (
            <details className="fc-menu">
              <summary aria-label="Options du commentaire">⋯</summary>
              <div className="fc-pop" role="menu">
                {estAuteur && (
                  <details className="fc-item">
                    <summary>Modifier</summary>
                    <form action={modifierCommentaire}>
                      <input type="hidden" name="id" value={c.id} />
                      <input type="hidden" name="cours" value={cours} />
                      <textarea name="contenu" rows={3} required maxLength={1000} defaultValue={c.contenu} />
                      <button className="fc-enreg" type="submit">Enregistrer</button>
                    </form>
                  </details>
                )}
                {peutSupprimer && (
                  <details className="fc-item fc-danger">
                    <summary>Supprimer</summary>
                    <form action={supprimerCommentaire}>
                      <input type="hidden" name="id" value={c.id} />
                      <input type="hidden" name="cours" value={cours} />
                      <button className="fc-enreg danger" type="submit">Confirmer la suppression</button>
                    </form>
                  </details>
                )}
              </div>
            </details>
          )}
        </div>
      </div>
    </div>
  );
}

export default function FilCommentaires({
  items,
  cours,
  module,
  acces,
  moiId,
  admin,
}: {
  items: Fil[];
  cours: string;
  module: number;
  acces: boolean;
  moiId?: string;
  admin?: boolean;
}) {
  if (items.length === 0) {
    return <p className="muted">Soyez le premier à commenter ce module.</p>;
  }

  const ids = new Set(items.map((i) => i.id));
  const racines = items.filter((i) => !i.parent_id || !ids.has(i.parent_id));
  const reponsesDe = (id: string) => items.filter((i) => i.parent_id === id);

  return (
    <div className="fc">
      <style>{`
        .fc{display:grid;gap:18px}
        .fc-ligne{display:flex;gap:12px;align-items:flex-start}
        .fc-av{width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,var(--accent),var(--accent2));color:#fff;display:grid;place-items:center;font-weight:700;flex-shrink:0;font-size:15px}
        .fc-corps{flex:1;min-width:0}
        .fc-tete{display:flex;flex-wrap:wrap;align-items:center;gap:4px;font-size:14px}
        .fc-nom{font-weight:700;color:var(--text)}
        .fc-date{color:var(--muted);font-size:12px}
        .fc-txt{margin:4px 0 0;white-space:pre-line;font-size:15px;line-height:1.5}
        .fc-actions{display:flex;align-items:center;gap:14px;margin-top:8px;flex-wrap:wrap}
        .fc-like{background:none;border:0;padding:4px 2px;color:var(--muted);font:inherit;font-size:14px;cursor:pointer}
        .fc-like.on{color:#ff4d6d}
        .fc-rep summary{list-style:none;cursor:pointer;color:var(--muted);font-size:14px;font-weight:600}
        .fc-rep summary::-webkit-details-marker{display:none}
        .fc-rep form{display:grid;gap:8px;margin-top:10px}
        .fc-rep textarea{margin-top:0}
        .fc-rep button{justify-self:end}
        .fc-menu{position:relative;margin-left:auto}
        .fc-menu>summary{list-style:none;cursor:pointer;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;color:var(--muted);font-size:18px;line-height:1;background:transparent;transition:background .2s}
        .fc-menu>summary::-webkit-details-marker{display:none}
        .fc-menu>summary:hover{background:var(--soft)}
        .fc-pop{position:absolute;right:0;top:34px;z-index:5;min-width:220px;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:6px;box-shadow:0 18px 40px rgba(0,0,0,.18);animation:fc-in .25s cubic-bezier(.22,1,.36,1)}
        @keyframes fc-in{from{opacity:0;transform:translateY(-4px) scale(.98)}to{opacity:1;transform:none}}
        .fc-item>summary{list-style:none;cursor:pointer;padding:10px 12px;border-radius:10px;font-size:14px;font-weight:600;color:var(--text)}
        .fc-item>summary::-webkit-details-marker{display:none}
        .fc-item>summary:hover{background:var(--soft)}
        .fc-item[open]{padding-bottom:8px}
        .fc-item form{display:grid;gap:8px;padding:4px 10px 0}
        .fc-item textarea{width:100%;border:1px solid var(--line);border-radius:12px;padding:10px;font:inherit;font-size:14px;background:var(--bg);color:var(--text);resize:vertical}
        .fc-item textarea:focus{outline:none;border-color:var(--accent);box-shadow:0 0 0 4px color-mix(in srgb,var(--accent) 18%,transparent)}
        .fc-enreg{justify-self:end;border:0;border-radius:999px;padding:8px 16px;font:inherit;font-size:13px;font-weight:700;color:#fff;background:var(--accent);cursor:pointer}
        .fc-enreg.danger{background:var(--red)}
        .fc-danger>summary{color:var(--red)}
        .fc-reps{margin:12px 0 0 50px;display:grid;gap:14px;padding-left:14px;border-left:2px solid var(--line)}
      `}</style>
      {racines.map((r) => (
        <div key={r.id}>
          <Ligne c={r} cours={cours} module={module} acces={acces} moiId={moiId} admin={admin} />
          {reponsesDe(r.id).length > 0 && (
            <div className="fc-reps">
              {reponsesDe(r.id).map((x) => (
                <Ligne key={x.id} c={x} cours={cours} module={module} acces={acces} moiId={moiId} admin={admin} />
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
