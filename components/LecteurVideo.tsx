'use client';

import { useEffect, useRef, useState } from 'react';
import { enregistrerVisionnage } from '@/app/espace/visionnages-actions';
import { lienIntegration } from '@/lib/media';

// Lit la vidéo sur le site : YouTube / Vimeo en lecteur intégré, sinon fichier vidéo direct (mp4, webm, mov, ou tout lien https).
export default function LecteurVideo({
  url,
  poster,
  onFin,
  moduleId,
  courseId,
}: {
  url?: string | null;
  poster?: string | null;
  onFin?: () => void;
  moduleId?: number;
  courseId?: number;
}) {
  const [erreur, setErreur] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const cumul = useRef(0);
  const dernierTemps = useRef(0);

  // Envoi du temps regardé toutes les 30 secondes, uniquement pendant la lecture.
  useEffect(() => {
    if (!moduleId || !courseId) return;
    const envoyer = () => {
      if (cumul.current > 0) {
        enregistrerVisionnage(moduleId, courseId, Math.min(60, cumul.current));
        cumul.current = 0;
      }
    };
    const id = window.setInterval(envoyer, 30_000);
    window.addEventListener('pagehide', envoyer);
    return () => { window.clearInterval(id); window.removeEventListener('pagehide', envoyer); envoyer(); };
  }, [moduleId, courseId]);

  if (!url) {
    return <div style={{ height: '100%', display: 'grid', placeItems: 'center', color: '#fff', opacity: 0.85 }}>Vidéo bientôt disponible</div>;
  }

  const integration = lienIntegration(url);
  if (integration) {
    return (
      <iframe
        src={integration}
        title="Vidéo"
        style={{ width: '100%', height: '100%', border: 0 }}
        allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
      />
    );
  }

  if (erreur) {
    return <div style={{ height: '100%', display: 'grid', placeItems: 'center', color: '#fff', padding: 16, textAlign: 'center' }}>La vidéo ne peut pas être lue. Vérifiez le lien.</div>;
  }

  return (
    <video
      ref={video}
      key={url}
      src={url}
      onTimeUpdate={() => {
        const t = video.current?.currentTime ?? 0;
        const ecart = t - dernierTemps.current;
        // On compte seulement la lecture continue : un saut dans la vidéo ne compte pas.
        if (ecart > 0 && ecart < 2) cumul.current += ecart;
        dernierTemps.current = t;
      }}
      onSeeked={() => { dernierTemps.current = video.current?.currentTime ?? 0; }}
      poster={poster || undefined}
      controls
      playsInline
      preload="none"
      onError={() => setErreur(true)}
      onEnded={() => onFin?.()}
      style={{ width: '100%', height: '100%', background: '#000' }}
    />
  );
}
