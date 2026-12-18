'use client';
import { useEffect, useRef } from 'react';

// La séquence vidéo avance ou recule selon la position de défilement.
export default function HeroVideo() {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = video.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!el.duration || !Number.isFinite(el.duration)) return;
        const distance = Math.max(1, Math.min(1050, window.innerHeight * 1.15));
        const progress = Math.max(0, Math.min(1, window.scrollY / distance));
        const target = progress * Math.max(0, el.duration - 0.08);
        if (Math.abs(el.currentTime - target) > 0.035) {
          try { el.currentTime = target; } catch { /* métadonnées en cours de chargement */ }
        }
      });
    };
    el.pause();
    el.addEventListener('loadedmetadata', update);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('loadedmetadata', update);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  return <><video ref={video} className="hero-video" src="/hero.mp4" muted playsInline preload="auto" aria-hidden="true" />
    <div className="hero-veil" aria-hidden="true" />
    <style>{`.hero-video{position:fixed;inset:0;width:100%;height:100svh;object-fit:cover;object-position:center 32%;z-index:0;pointer-events:none;opacity:.72;filter:saturate(.98) contrast(1.06)}.hero-veil{position:fixed;inset:0;width:100%;height:100svh;z-index:0;pointer-events:none;background:linear-gradient(180deg,rgba(5,6,11,.08),rgba(5,6,11,.18) 48%,rgba(5,6,11,.66))}.lp .hero{position:relative;z-index:1}@media(max-width:640px){.hero-video{opacity:.68;object-position:54% center}.hero-veil{background:linear-gradient(180deg,rgba(5,6,11,.12),rgba(5,6,11,.25) 52%,rgba(5,6,11,.72))}}@media(prefers-reduced-motion:reduce){.hero-video{opacity:.5}}`}</style>
  </>;
}
