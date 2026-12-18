'use client';

import { useEffect, useRef } from 'react';

/**
 * Scrubbing réactif : chaque frame applique la dernière position du scroll.
 * fastSeek évite les décodages exacts et les anciennes demandes qui s'empilent
 * sur les navigateurs mobiles, notamment Safari/Chrome Android.
 */
export default function HeroVideo() {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = video.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    let timer = 0;
    let duration = 0;
    let lastSeekAt = 0;
    let lastTarget = -1;
    let disposed = false;

    const targetTime = () => {
      const distance = Math.max(760, Math.min(1180, window.innerHeight * 1.05));
      const progress = Math.max(0, Math.min(1, window.scrollY / distance));
      return progress * Math.max(0, duration - 0.08);
    };

    const applyLatest = () => {
      if (disposed || !duration) return;
      const now = performance.now();
      const wait = Math.max(0, 28 - (now - lastSeekAt));
      if (wait > 0) {
        window.clearTimeout(timer);
        timer = window.setTimeout(applyLatest, wait);
        return;
      }

      const target = targetTime();
      if (Math.abs(target - lastTarget) < 0.045) return;
      lastTarget = target;
      lastSeekAt = now;

      try {
        if (typeof el.fastSeek === 'function') el.fastSeek(target);
        else el.currentTime = target;
      } catch {
        // Le navigateur peut refuser une recherche pendant le chargement initial.
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(applyLatest);
    };

    const onMetadata = () => {
      duration = Number.isFinite(el.duration) ? el.duration : 0;
      onScroll();
    };

    el.pause();
    el.addEventListener('loadedmetadata', onMetadata);
    el.addEventListener('durationchange', onMetadata);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    if (el.readyState >= HTMLMediaElement.HAVE_METADATA) onMetadata();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      el.removeEventListener('loadedmetadata', onMetadata);
      el.removeEventListener('durationchange', onMetadata);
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
        tabIndex={-1}
      />
      <div className="hero-veil" aria-hidden="true" />
      <style>{`
        .hero-video{position:fixed;inset:0;width:100%;height:100svh;object-fit:cover;object-position:center 32%;z-index:0;pointer-events:none;opacity:.72;filter:saturate(.98) contrast(1.04);contain:strict}
        .hero-veil{position:fixed;inset:0;width:100%;height:100svh;z-index:0;pointer-events:none;background:linear-gradient(180deg,rgba(5,6,11,.08),rgba(5,6,11,.2) 48%,rgba(5,6,11,.68))}
        .lp .hero{position:relative;z-index:1}
        @media(max-width:640px){.hero-video{opacity:.66;object-position:54% center}.hero-veil{background:linear-gradient(180deg,rgba(5,6,11,.12),rgba(5,6,11,.28) 52%,rgba(5,6,11,.74))}}
        @media(prefers-reduced-motion:reduce){.hero-video{display:none}}
      `}</style>
    </>
  );
}
