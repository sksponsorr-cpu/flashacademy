'use client';

// Vidéo de fond du héros. Elle avance selon le défilement dans la zone du héros.
// Sans JavaScript, ou si la personne demande moins d'animations, la vidéo reste sur sa première image.

import { useEffect, useRef } from 'react';

export default function HeroVideo() {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = video.current;
    const zone = v?.closest('.hero') as HTMLElement | null;
    if (!v || !zone) return;

    const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let attente = false;
    let pret = false;

    const rendre = () => {
      attente = false;
      if (!pret || !isFinite(v.duration)) return;
      const haut = zone.offsetTop;
      const duree = zone.offsetHeight - window.innerHeight;
      const p = Math.min(1, Math.max(0, (window.scrollY - haut) / Math.max(duree, 1)));
      const cible = p * v.duration;
      if (Math.abs(v.currentTime - cible) > 0.03) v.currentTime = cible;
    };

    const onScroll = () => {
      if (!attente) {
        attente = true;
        requestAnimationFrame(rendre);
      }
    };

    const onPret = () => {
      pret = true;
      if (!reduit) rendre();
    };

    v.pause();
    v.addEventListener('loadeddata', onPret);
    if (!reduit) window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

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
      <div className="hero-veil" aria-hidden="true" />
      <style>{`
        .lp .hero-video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 20%;opacity:.5;z-index:0;pointer-events:none}
        .lp .hero-veil{position:absolute;inset:0;z-index:0;pointer-events:none;background:linear-gradient(180deg,rgba(5,6,11,.45) 0%,rgba(5,6,11,.6) 55%,#05060b 100%)}
        .lp .hero > .glow{z-index:1}
        .lp .hero > .container{position:relative;z-index:1}
      `}</style>
    </>
  );
}
