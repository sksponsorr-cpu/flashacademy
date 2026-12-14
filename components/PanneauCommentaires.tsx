'use client';

import { useEffect, type ReactNode } from 'react';

// Feuille de commentaires façon TikTok, en verre dépoli.
// Elle s'ouvre par-dessus la page, se ferme avec la croix, le fond ou la touche Échap.
export default function PanneauCommentaires({
  total,
  onClose,
  children,
  saisie,
}: {
  total: number;
  onClose: () => void;
  children: ReactNode;
  saisie?: ReactNode;
}) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const touche = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', touche);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', touche);
    };
  }, [onClose]);

  return (
    <div className="pc-fond" onClick={onClose} role="presentation">
      <style>{`
        .pc-fond{position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.35);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);display:flex;align-items:flex-end;justify-content:center;animation:pc-fade .2s ease}
        .pc-feuille{position:relative;width:100%;max-width:640px;height:72vh;display:flex;flex-direction:column;border-radius:26px 26px 0 0;background:color-mix(in srgb,var(--card,#fff) 62%,transparent);backdrop-filter:blur(26px) saturate(170%);-webkit-backdrop-filter:blur(26px) saturate(170%);border:1px solid color-mix(in srgb,var(--line,#ddd) 70%,transparent);border-bottom:0;box-shadow:0 -18px 50px rgba(0,0,0,.25);color:var(--text,#111);animation:pc-monte .3s cubic-bezier(.22,1,.36,1);overflow:hidden}
        .pc-tete{display:flex;align-items:center;justify-content:center;position:relative;padding:14px 56px;border-bottom:1px solid color-mix(in srgb,var(--line,#ddd) 60%,transparent);font-weight:700;font-size:15px}
        .pc-close{position:absolute;right:14px;top:50%;transform:translateY(-50%);width:34px;height:34px;border-radius:50%;border:0;background:color-mix(in srgb,var(--text,#111) 10%,transparent);color:var(--text,#111);font-size:18px;cursor:pointer;display:grid;place-items:center}
        .pc-liste{flex:1;overflow-y:auto;padding:16px 18px 8px;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
        .pc-saisie{border-top:1px solid color-mix(in srgb,var(--line,#ddd) 60%,transparent);padding:10px 14px calc(10px + env(safe-area-inset-bottom,0px));background:color-mix(in srgb,var(--card,#fff) 70%,transparent)}
        @keyframes pc-fade{from{opacity:0}to{opacity:1}}
        @keyframes pc-monte{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}
      `}</style>
      <div className="pc-feuille" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Commentaires">
        <div className="pc-tete">
          <span>{total} commentaire{total > 1 ? 's' : ''}</span>
          <button type="button" className="pc-close" onClick={onClose} aria-label="Fermer">✕</button>
        </div>
        <div className="pc-liste">{children}</div>
        {saisie && <div className="pc-saisie">{saisie}</div>}
      </div>
    </div>
  );
}
