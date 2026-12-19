'use client';

import { useEffect, useRef } from 'react';

/**
 * Scrubbing piloté par le scroll.
 * On ne lance jamais une rafale de seek : une seule recherche média est active,
 * les mouvements intermédiaires sont fusionnés et la dernière position gagne.
 * Cela évite la file de décodage qui faisait prendre du retard à Chrome Android.
 */
export default function HeroVideo() {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = video.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    let duration = 0;
    let seeking = false;
    let lastApplied = -1;
    let disposed = false;

    const getTarget = () => {
      // La séquence se déroule sur une zone de défilement dédiée et prévisible.
      const distance = Math.max(900, Math.min(1500, window.innerHeight * 1.45));
      const progress = Math.max(0, Math.min(1, window.scrollY / distance));
      return progress * Math.max(0, duration - 0.12);
    };

    const apply = () => {
      if (disposed || !duration || seeking) return;
      const target = getTarget();
      if (Math.abs(target - lastApplied) < 0.06) return;
      if (Math.abs(el.currentTime - target) < 0.08) { lastApplied = target; return; }

      // Ne pas utiliser fastSeek : sur mobile il saute aux keyframes et donne
      // l'impression que la vidéo est bloquée ou qu'elle avance par à-coups.
      seeking = true;
      try {
        el.currentTime = target;
        lastApplied = target;
      } catch {
        seeking = false;
      }
    };

    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(apply);
    };

    const onSeeked = () => {
      seeking = false;
      // Si l'utilisateur a continué à défiler pendant le décodage, rattraper
      // immédiatement la position la plus récente plutôt que rejouer l'ancienne.
      if (Math.abs(getTarget() - lastApplied) >= 0.06) schedule();
    };

    const onMetadata = () => {
      duration = Number.isFinite(el.duration) ? el.duration : 0;
      lastApplied = -1;
      schedule();
    };

    el.pause();
    el.addEventListener('loadedmetadata', onMetadata);
    el.addEventListener('durationchange', onMetadata);
    el.addEventListener('seeked', onSeeked);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    if (el.readyState >= HTMLMediaElement.HAVE_METADATA) onMetadata();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      el.removeEventListener('loadedmetadata', onMetadata);
      el.removeEventListener('durationchange', onMetadata);
      el.removeEventListener('seeked', onSeeked);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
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
        .hero-video{position:fixed;inset:0;width:100%;height:100svh;object-fit:cover;object-position:center 4%;z-index:0;pointer-events:none;opacity:.72;contain:strict}
        .hero-veil{position:fixed;inset:0;width:100%;height:100svh;z-index:0;pointer-events:none;background:linear-gradient(180deg,rgba(5,6,11,.36) 0%,rgba(5,6,11,.2) 42%,rgba(5,6,11,.76) 100%)}
        .lp .hero{position:relative;z-index:1}
        @media(max-width:640px){.hero-video{opacity:.66;object-position:52% 10%}.hero-veil{background:linear-gradient(180deg,rgba(5,6,11,.32) 0%,rgba(5,6,11,.26) 48%,rgba(5,6,11,.78) 100%)}}
        @media(prefers-reduced-motion:reduce){.hero-video{display:none}}
      `}</style>
    </>
  );
}
