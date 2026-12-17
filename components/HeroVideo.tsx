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
    const cible = { current: 0 };
    let lisse = 0;
    let image = 0;

    // Lissage : la position suit la cible en douceur, image après image (pas de saut).
    const boucle = () => {
      image = 0;
      if (!pret || reduit || !isFinite(v.duration)) return;
      lisse += (cible.current - lisse) * 0.18;
      const t = lisse * v.duration;
      if (!v.seeking && Math.abs(v.currentTime - t) > 0.02) v.currentTime = t;
      if (Math.abs(cible.current - lisse) > 0.0005) demarrer();
    };
    const demarrer = () => { if (!image) image = requestAnimationFrame(boucle); };

    const rendre = () => {
      attente = false;
      const h = window.innerHeight;
      const y = window.scrollY;

      // Progression : toute la vidéo est parcourue sur 2,4 écrans de défilement.
      cible.current = Math.min(1, Math.max(0, y / (h * 2.4)));
      demarrer();

      // La vidéo reste visible pendant le défilement de toute la page.
      // Seule sa lecture évolue avec le scroll ; elle ne s'efface plus après le héros.
      v.style.opacity = String(window.innerWidth <= 640 ? 0.24 : 0.34);
      fond.style.opacity = '1';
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
      cancelAnimationFrame(image);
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
        .hero-video{position:fixed;inset:0;width:100%;height:100svh;object-fit:cover;object-position:center;background:#05060b;z-index:0;pointer-events:none;opacity:.34}
        .hero-veil{position:fixed;inset:0;width:100%;height:100svh;z-index:0;pointer-events:none;background:linear-gradient(180deg,rgba(5,6,11,.48) 0%,rgba(5,6,11,.66) 58%,rgba(5,6,11,.88) 100%)}
        .lp .hero{position:relative;z-index:1}
        @media(max-width:640px){.hero-video,.hero-veil{height:100svh}.hero-video{object-fit:cover}}
      `}</style>
    </>
  );
}
