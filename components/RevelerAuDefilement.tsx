'use client';

// Animations au défilement : chaque bloc de l'accueil apparaît en douceur quand il entre à l'écran.
import { useEffect } from 'react';

export default function RevelerAuDefilement() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const blocs = document.querySelectorAll<HTMLElement>('.lp section > *:not(:has(video)), .lp section .card:not(:has(video))');
    blocs.forEach((b) => b.classList.add('reveal'));
    const obs = new IntersectionObserver((entrees) => {
      entrees.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); obs.unobserve(e.target); } });
    }, { threshold: 0.12 });
    blocs.forEach((b) => obs.observe(b));
    return () => obs.disconnect();
  }, []);
  return null;
}
