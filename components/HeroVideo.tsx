'use client';
import { useEffect, useRef } from 'react';
// Vidéo d'ambiance visible, sans voile opaque ni pilotage saccadé au défilement.
export default function HeroVideo() {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.pause(); return; }
    el.play().catch(() => undefined);
  }, []);
  return <><video ref={video} className="hero-video" src="/hero.mp4" muted autoPlay loop playsInline preload="auto" aria-hidden="true" />
    <div className="hero-veil" aria-hidden="true" />
    <style>{`.hero-video{position:fixed;inset:0;width:100%;height:100svh;object-fit:cover;object-position:center 32%;z-index:0;pointer-events:none;opacity:.58;filter:saturate(.9) contrast(1.04)}.hero-veil{position:fixed;inset:0;width:100%;height:100svh;z-index:0;pointer-events:none;background:linear-gradient(180deg,rgba(5,6,11,.18),rgba(5,6,11,.34) 48%,rgba(5,6,11,.76))}.lp .hero{position:relative;z-index:1}@media(max-width:640px){.hero-video{opacity:.52;object-position:54% center}.hero-veil{background:linear-gradient(180deg,rgba(5,6,11,.22),rgba(5,6,11,.4) 52%,rgba(5,6,11,.82))}}@media(prefers-reduced-motion:reduce){.hero-video{opacity:.42}}`}</style>
  </>;
}