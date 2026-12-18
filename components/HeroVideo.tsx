'use client';

import { useEffect, useRef } from 'react';

/**
 * Scrubbing vidéo piloté par le scroll.
 * Une seule recherche vidéo peut être active à la fois : les positions reçues
 * pendant le décodage sont fusionnées vers la dernière position demandée.
 * Cela évite d'empiler des dizaines de seeks et de rendre le scroll saccadé.
 */
export default function HeroVideo() {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = video.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    let lastSeekAt = 0;
    let seeking = false;
    let pendingTime: number | null = null;
    let duration = 0;
    let disposed = false;

    const getTargetTime = () => {
      // La séquence est répartie sur la première partie de la page.
      // Une distance fixe évite que la vitesse dépende de la hauteur d'écran.
      const distance = Math.max(900, Math.min(1450, window.innerHeight * 1.35));
      const progress = Math.max(0, Math.min(1, window.scrollY / distance));
      return progress * Math.max(0, duration - 0.06);
    };

    const seekLatest = () => {
      if (disposed || seeking || pendingTime === null || !duration) return;
      const now = performance.now();
      // Limite les seeks à environ 24 images/s sur mobile.
      if (now - lastSeekAt < 42) {
        window.setTimeout(seekLatest, 42 - (now - lastSeekAt));
        return;
      }

      const target = pendingTime;
      pendingTime = null;
      if (Math.abs(el.currentTime - target) < 0.075) return;

      lastSeekAt = now;
      seeking = true;
      try {
        el.currentTime = target;
      } catch {
        seeking = false;
      }
    };

    const requestUpdate = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (!duration) return;
        pendingTime = getTargetTime();
        seekLatest();
      });
    };

    const onMetadata = () => {
      duration = Number.isFinite(el.duration) ? el.duration : 0;
      requestUpdate();
    };

    const onSeeked = () => {
      seeking = false;
      // Si l'utilisateur a continué à défiler pendant le décodage,
      // on va directement à la position la plus récente (pas aux anciennes).
      if (pendingTime !== null) seekLatest();
    };

    el.pause();
    el.addEventListener('loadedmetadata', onMetadata);
    el.addEventListener('durationchange', onMetadata);
    el.addEventListener('seeked', onSeeked);
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });

    if (el.readyState >= HTMLMediaElement.HAVE_METADATA) onMetadata();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      el.removeEventListener('loadedmetadata', onMetadata);
      el.removeEventListener('durationchange', onMetadata);
      el.removeEventListener('seeked', onSeeked);
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
    };
  }, []);

  return (
    <>
      <video
        ref={video}
        className="hero-video"
        src="/hero.mp4"
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        tabIndex={-1}
      />
      <div className="hero-veil" aria-hidden="true" />
      <style>{`
        .hero-video {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100svh;
          object-fit: cover;
          object-position: center 32%;
          z-index: 0;
          pointer-events: none;
          opacity: .72;
          filter: saturate(.98) contrast(1.04);
          contain: strict;
        }
        .hero-veil {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100svh;
          z-index: 0;
          pointer-events: none;
          background: linear-gradient(180deg,rgba(5,6,11,.08),rgba(5,6,11,.2) 48%,rgba(5,6,11,.68));
        }
        .lp .hero { position: relative; z-index: 1; }
        @media(max-width:640px) {
          .hero-video { opacity: .66; object-position: 54% center; }
          .hero-veil { background: linear-gradient(180deg,rgba(5,6,11,.12),rgba(5,6,11,.28) 52%,rgba(5,6,11,.74)); }
        }
        @media(prefers-reduced-motion:reduce) {
          .hero-video { display: none; }
        }
      `}</style>
    </>
  );
}
