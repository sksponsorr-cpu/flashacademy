'use client';

import { useState, useTransition } from 'react';
import { enregistrerAvis, ignorerAvis } from '@/app/espace/avis-actions';

// Bloc d'avis proposé après le 3e module (note et commentaire) puis après le 4e (avis sur la vidéo).
// Il peut être ignoré. Rien n'est obligatoire.
export default function AvisFormation({
  courseId,
  etape,
  onFini,
}: {
  courseId: number;
  etape: 3 | 4;
  onFini: () => void;
}) {
  const [etoiles, setEtoiles] = useState(0);
  const [survol, setSurvol] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [enCours, startTransition] = useTransition();

  const envoyer = (fd: FormData) => {
    fd.set('cours', String(courseId));
    fd.set('etape', String(etape));
    if (etoiles) fd.set('etoiles', String(etoiles));
    startTransition(async () => {
      const r = await enregistrerAvis(fd);
      if (!r.ok) setMessage(r.message || 'Une erreur est survenue.');
      else onFini();
    });
  };

  const ignorer = () => {
    const fd = new FormData();
    fd.set('cours', String(courseId));
    fd.set('etape', String(etape));
    startTransition(async () => {
      await ignorerAvis(fd);
      onFini();
    });
  };

  const affiche = survol || etoiles;

  return (
    <div className="card" style={{ display: 'grid', gap: 14, padding: 20, border: '1px solid var(--line)' }}>
      <div>
        <strong style={{ fontSize: 16 }}>
          {etape === 3 ? 'Comment trouvez-vous la formation ?' : 'Comment trouvez-vous la vidéo ?'}
        </strong>
        <p className="muted" style={{ margin: '4px 0 0', fontSize: 14 }}>
          {etape === 3 ? 'Donnez une note et, si vous voulez, un commentaire.' : 'Dites-nous ce que vous en pensez, en quelques mots.'}
        </p>
      </div>

      {etape === 3 && (
        <div role="radiogroup" aria-label="Note sur 5" style={{ display: 'flex', gap: 6 }}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={etoiles === n}
              aria-label={`${n} étoile${n > 1 ? 's' : ''}`}
              onMouseEnter={() => setSurvol(n)}
              onMouseLeave={() => setSurvol(0)}
              onClick={() => setEtoiles(n)}
              style={{ border: 0, background: 'none', fontSize: 30, cursor: 'pointer', color: n <= affiche ? '#f5b301' : 'var(--muted)', padding: 0, lineHeight: 1 }}
            >
              ★
            </button>
          ))}
        </div>
      )}

      <form action={envoyer} style={{ display: 'grid', gap: 10 }}>
        {etape === 3 ? (
          <textarea name="commentaire" rows={3} maxLength={500} placeholder="Votre commentaire (facultatif)" />
        ) : (
          <textarea name="avis_video" rows={3} maxLength={500} placeholder="Votre avis sur la vidéo (facultatif)" />
        )}
        {message && <p style={{ color: 'var(--red)', margin: 0, fontSize: 14 }}>{message}</p>}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          <button type="button" className="btn ghost sm" onClick={ignorer} disabled={enCours}>Ignorer</button>
          <button type="submit" className="btn sm" disabled={enCours}>{enCours ? 'Envoi…' : 'Envoyer'}</button>
        </div>
      </form>
    </div>
  );
}
