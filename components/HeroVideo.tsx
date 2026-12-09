'use client';

// Vidéo de fond de la page d'accueil, fixée à l'écran.
// Le défilement fait avancer la vidéo ; elle s'estompe ensuite quand on quitte le héros.
// Si la personne réduit les animations, la vidéo reste sur sa première image.

import { useEffect, useRef } from 'react';

export default function HeroVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const voile = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const v = video.current;
    const fond = voile.current;
    if (!v || !fond) return;

    const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let pret = false;
    let attente = false;

    const rendre = () => {
      attente = false;
      const h = window.innerHeight;
      const y = window.scrollY;

      // Progression : toute la vidéo est parcourue sur 2,4 écrans de défilement.
      const p = Math.min(1, Math.max(0, y / (h * 2.4)));
      if (pret && !reduit && isFinite(v.duration)) {
        const cible = p * v.duration;
        if (Math.abs(v.currentTime - cible) > 0.03) v.currentTime = cible;
      }

      // Estompage : la vidéo disparaît quand on a dépassé le héros.
      const sortie = Math.min(1, Math.max(0, (y - h * 1.1) / (h * 0.7)));
      v.style.opacity = String(0.9 * (1 - sortie));
      fond.style.opacity = String(1 - sortie);
    };

    const onScroll = () => {
      if (!attente) { attente = true; requestAnimationFrame(rendre); }
    };

    const onPret = () => { pret = true; v.pause(); rendre(); };

    v.pause();
    v.addEventListener('loadeddata', onPret);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    rendre();

    return () => {
      v.removeEventListener('loadeddata', onPret);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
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
      />
      <div ref={voile} className="hero-veil" aria-hidden="true" />
      <style>{`
        .hero-video{position:fixed;inset:0;width:100vw;height:100vh;height:100svh;object-fit:cover;object-position:center 30%;z-index:0;pointer-events:none;opacity:.9}
        .hero-veil{position:fixed;inset:0;z-index:0;pointer-events:none;background:linear-gradient(180deg,rgba(5,6,11,.35) 0%,rgba(5,6,11,.55) 60%,#05060b 100%)}
        .lp .hero{position:relative;z-index:1}
      `}</style>
    </>
  );
}
