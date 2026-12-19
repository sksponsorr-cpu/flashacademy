'use client';

import { useEffect, useRef, useState } from 'react';
import { enregistrerVisionnage } from '@/app/espace/visionnages-actions';
import { lienIntegration } from '@/lib/media';

// Lit la vidéo sur le site : YouTube / Vimeo en lecteur intégré, sinon fichier vidéo direct.
// Supporte un aperçu gratuit limité en secondes (apercuSecondes) pour les utilisateurs non abonnés.
export default function LecteurVideo({
  url,
  poster,
  onFin,
  moduleId,
  courseId,
  apercuSecondes,
  onApercuFin,
}: {
  url?: string | null;
  poster?: string | null;
  onFin?: () => void;
  moduleId?: number;
  courseId?: number;
  apercuSecondes?: number;
  onApercuFin?: () => void;
}) {
  const [erreur, setErreur] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const cumul = useRef(0);
  const dernierTemps = useRef(0);
  const apercuSignale = useRef(false);

  useEffect(() => {
    apercuSignale.current = false;
  }, [url, moduleId]);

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
    return () => {
      window.clearInterval(id);
      window.removeEventListener('pagehide', envoyer);
      envoyer();
    };
  }, [moduleId, courseId]);

  const integration = url ? lienIntegration(url) : null;

  // Pour les iframes (YouTube / Vimeo), déclenche le blocage d'aperçu après apercuSecondes.
  useEffect(() => {
    if (!integration || !apercuSecondes || apercuSecondes <= 0 || !onApercuFin) return;
    const timer = window.setTimeout(() => {
      if (!apercuSignale.current) {
        apercuSignale.current = true;
        onApercuFin();
      }
    }, apercuSecondes * 1000);
    return () => window.clearTimeout(timer);
  }, [integration, apercuSecondes, onApercuFin]);

  if (!url) {
    return (
      <div style={{ height: '100%', display: 'grid', placeItems: 'center', color: '#fff', opacity: 0.85 }}>
        Vidéo bientôt disponible
      </div>
    );
  }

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
    return (
      <div style={{ height: '100%', display: 'grid', placeItems: 'center', color: '#fff', padding: 16, textAlign: 'center' }}>
        La vidéo ne peut pas être lue. Vérifiez le lien.
      </div>
    );
  }

  return (
    <video
      ref={video}
      key={url}
      src={url}
      onTimeUpdate={() => {
        const el = video.current;
        const t = el?.currentTime ?? 0;
        const ecart = t - dernierTemps.current;
        if (ecart > 0 && ecart < 2) cumul.current += ecart;
        dernierTemps.current = t;

        if (apercuSecondes && apercuSecondes > 0 && t >= apercuSecondes && !apercuSignale.current) {
          apercuSignale.current = true;
          el?.pause();
          onApercuFin?.();
        }
      }}
      onSeeked={() => {
        const el = video.current;
        const t = el?.currentTime ?? 0;
        if (apercuSecondes && apercuSecondes > 0 && t >= apercuSecondes && el) {
          el.currentTime = Math.max(0, apercuSecondes - 0.5);
          el.pause();
          if (!apercuSignale.current) {
            apercuSignale.current = true;
            onApercuFin?.();
          }
          return;
        }
        dernierTemps.current = t;
      }}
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
