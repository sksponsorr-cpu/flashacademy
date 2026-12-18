'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

type Annonce = {
  active?: boolean;
  titre?: string;
  texte?: string;
  bouton?: string;
  lien?: string;
  debut?: string | null;
  fin?: string | null;
  image?: string;
};
type Props = { annonce: (Annonce & { annonces?: Annonce[] }) | null };

function estVisible(item: Annonce, now: number) {
  if (!item.active || !item.titre || !item.texte) return false;
  if (item.debut && new Date(item.debut).getTime() > now) return false;
  if (item.fin && new Date(item.fin).getTime() < now) return false;
  return true;
}

export default function BandeauAnnonce({ annonce }: Props) {
  const slides = useMemo(() => {
    if (!annonce) return [];
    const candidats = Array.isArray(annonce.annonces) ? annonce.annonces : [annonce];
    const now = Date.now();
    return candidats.filter((item) => estVisible(item, now));
  }, [annonce]);

  const [active, setActive] = useState(0);
  const [pause, setPause] = useState(false);

  useEffect(() => {
    setActive(0);
  }, [slides.length]);

  useEffect(() => {
    if (pause || slides.length < 2) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [pause, slides.length]);

  if (!slides.length) return null;
  const item = slides[active] || slides[0];

  const aller = (index: number) => setActive((index + slides.length) % slides.length);

  return (
    <section
      className="fa-ad-carousel"
      aria-label="Annonces et offres FlashAcademy"
      onMouseEnter={() => setPause(true)}
      onMouseLeave={() => setPause(false)}
      onFocus={() => setPause(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPause(false);
      }}
    >
      <div className="fa-ad-card" key={active}>
        <div className="fa-ad-copy">
          <span className="fa-ad-kicker"><i /> OFFRE À LA UNE <b>·</b> FLASHACADEMY</span>
          <h2>{item.titre}</h2>
          <p>{item.texte}</p>
          <Link className="fa-ad-cta" href={item.lien || '/offres'}>
            {item.bouton || 'Découvrir'} <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <div className="fa-ad-visual">
          {item.image ? (
            <img src={item.image} alt="" loading={active === 0 ? 'eager' : 'lazy'} />
          ) : (
            <div className="fa-ad-art-fallback" aria-hidden="true">
              <span>FLASH</span><b>✦</b><small>ACADEMY</small>
            </div>
          )}
          <span className="fa-ad-number">{String(active + 1).padStart(2, '0')}</span>
        </div>
      </div>

      {slides.length > 1 && (
        <div className="fa-ad-controls" aria-label="Navigation des annonces">
          <span className="fa-ad-count">{String(active + 1).padStart(2, '0')} <i>/</i> {String(slides.length).padStart(2, '0')}</span>
          <div className="fa-ad-dots">
            {slides.map((slide, index) => (
              <button
                key={`${slide.titre}-${index}`}
                type="button"
                className={index === active ? 'is-active' : ''}
                aria-label={`Afficher l'annonce ${index + 1}`}
                aria-current={index === active ? 'true' : undefined}
                onClick={() => aller(index)}
              />
            ))}
          </div>
          <div className="fa-ad-arrows">
            <button type="button" aria-label="Annonce précédente" onClick={() => aller(active - 1)}>←</button>
            <button type="button" aria-label="Annonce suivante" onClick={() => aller(active + 1)}>→</button>
          </div>
        </div>
      )}

      <style>{`
        .fa-ad-carousel{width:min(1180px,calc(100% - 40px));margin:24px auto 30px;color:#171717}
        .fa-ad-card{position:relative;isolation:isolate;display:grid;grid-template-columns:minmax(0,1.02fr) minmax(280px,.98fr);min-height:300px;overflow:hidden;border-radius:30px;background:linear-gradient(112deg,#fff1e4 0%,#ffe3d0 58%,#ffd4b7 100%);box-shadow:0 22px 60px rgba(23,20,18,.12);animation:fa-ad-enter .55s cubic-bezier(.16,1,.3,1) both}
        @keyframes fa-ad-enter{from{opacity:.5;transform:translateY(7px)}to{opacity:1;transform:none}}
        .fa-ad-copy{position:relative;z-index:2;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;padding:clamp(26px,5vw,58px)}
        .fa-ad-kicker{display:flex;align-items:center;gap:8px;color:#8c5b3c;font-size:10px;font-weight:850;letter-spacing:.16em}
        .fa-ad-kicker i{width:7px;height:7px;border-radius:50%;background:#f28a28;box-shadow:0 0 0 4px rgba(242,138,40,.14)}
        .fa-ad-kicker b{opacity:.5}
        .fa-ad-copy h2{max-width:570px;margin:18px 0 10px;color:#171717;font-size:clamp(28px,4vw,48px);font-weight:850;line-height:1.02;letter-spacing:-.055em}
        .fa-ad-copy p{max-width:490px;margin:0;color:#66564c;font-size:clamp(14px,1.5vw,17px);line-height:1.6}
        .fa-ad-cta{display:inline-flex;align-items:center;gap:24px;margin-top:24px;padding:14px 21px;border-radius:15px;background:#f39a00;color:#17120a!important;text-decoration:none;font-size:14px;font-weight:850;box-shadow:0 9px 22px rgba(194,111,0,.2);transition:transform .2s,box-shadow .2s}
        .fa-ad-cta:hover{transform:translateY(-2px);box-shadow:0 14px 28px rgba(194,111,0,.27)}
        .fa-ad-visual{position:relative;display:grid;place-items:center;min-height:300px;padding:22px;overflow:hidden}
        .fa-ad-visual:before{content:"";position:absolute;width:360px;height:360px;border-radius:50%;background:rgba(255,255,255,.38);filter:blur(1px)}
        .fa-ad-visual img{position:relative;z-index:1;display:block;width:min(100%,460px);height:250px;object-fit:contain;filter:drop-shadow(0 22px 24px rgba(79,49,29,.18));animation:fa-ad-product .7s cubic-bezier(.16,1,.3,1) both}
        @keyframes fa-ad-product{from{opacity:0;transform:translateY(12px) scale(.96)}to{opacity:1;transform:none}}
        .fa-ad-art-fallback{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:center;width:220px;height:220px;border-radius:36px;color:#fff;letter-spacing:.16em;font-weight:900;background:linear-gradient(145deg,#3158c8,#8261ec 72%,#b56be9);box-shadow:0 25px 45px rgba(49,54,130,.22);transform:rotate(-5deg)}
        .fa-ad-art-fallback span{font-size:32px}.fa-ad-art-fallback b{font-size:54px;line-height:1}.fa-ad-art-fallback small{font-size:10px;letter-spacing:.4em}
        .fa-ad-number{position:absolute;right:24px;bottom:18px;color:rgba(102,67,44,.28);font-size:13px;font-weight:900;letter-spacing:.14em}
        .fa-ad-controls{display:flex;align-items:center;gap:18px;padding:13px 4px 0}
        .fa-ad-count{color:var(--muted);font-size:11px;font-weight:800;letter-spacing:.12em}.fa-ad-count i{font-style:normal;opacity:.5;margin:0 5px}
        .fa-ad-dots{display:flex;align-items:center;gap:7px;flex:1}
        .fa-ad-dots button{width:7px;height:7px;padding:0;border:0;border-radius:20px;background:var(--muted);opacity:.35;cursor:pointer;transition:width .25s,opacity .25s,background .25s}
        .fa-ad-dots button.is-active{width:27px;opacity:1;background:var(--accent)}
        .fa-ad-arrows{display:flex;gap:7px}.fa-ad-arrows button{width:34px;height:34px;border:1px solid var(--line);border-radius:50%;background:var(--card);color:var(--text);font-size:16px;cursor:pointer}
        @media(max-width:700px){.fa-ad-carousel{width:calc(100% - 24px);margin:15px auto 22px}.fa-ad-card{grid-template-columns:1fr;min-height:0;border-radius:23px}.fa-ad-copy{padding:25px 22px 8px}.fa-ad-copy h2{font-size:clamp(27px,8vw,36px);margin:14px 0 8px}.fa-ad-copy p{font-size:14px}.fa-ad-cta{margin-top:17px;padding:12px 17px}.fa-ad-visual{min-height:185px;padding:5px 18px 18px}.fa-ad-visual:before{width:220px;height:220px}.fa-ad-visual img{height:180px}.fa-ad-art-fallback{width:150px;height:150px;border-radius:26px}.fa-ad-art-fallback span{font-size:24px}.fa-ad-art-fallback b{font-size:40px}.fa-ad-number{right:16px;bottom:12px}}
        @media(prefers-reduced-motion:reduce){.fa-ad-card,.fa-ad-visual img{animation:none}.fa-ad-cta,.fa-ad-dots button{transition:none}}
      `}</style>
    </section>
  );
}
