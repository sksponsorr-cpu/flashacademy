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

      // Estompage : la vidéo disparaît quand on a dépassé le héros.
      const sortie = Math.min(1, Math.max(0, (y - h * 1.1) / (h * 0.7)));
      v.style.opacity = String((window.innerWidth <= 640 ? 0.3 : 0.42) * (1 - sortie));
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
        .hero-video{position:absolute;top:0;left:0;width:100%;height:min(680px,100svh);object-fit:contain;object-position:center top;background:#05060b;z-index:0;pointer-events:none;opacity:.42}
        .hero-veil{position:absolute;top:0;left:0;width:100%;height:min(680px,100svh);z-index:0;pointer-events:none;background:linear-gradient(180deg,rgba(5,6,11,.42) 0%,rgba(5,6,11,.62) 58%,#05060b 100%)}
        .lp .hero{position:relative;z-index:1}
        @media(max-width:640px){.hero-video,.hero-veil{height:560px}.hero-video{object-fit:contain}}
      `}</style>
    </>
  );
}
