import Link from 'next/link';

type Annonce = { active?: boolean; titre?: string; texte?: string; bouton?: string; lien?: string; debut?: string | null; fin?: string | null; image?: string };
export default function BandeauAnnonce({ annonce }: { annonce: Annonce | null }) {
  if (!annonce?.active || !annonce.titre || !annonce.texte) return null;
  const now = Date.now();
  if (annonce.debut && new Date(annonce.debut).getTime() > now) return null;
  if (annonce.fin && new Date(annonce.fin).getTime() < now) return null;
  return (
    <aside className="fa-promo" aria-label="Annonce et promotion">
      <div className="fa-promo-art">
        {annonce.image ? <img src={annonce.image} alt="Visuel de l’annonce" /> : <div className="fa-promo-art-fallback"><span>FLASH</span><b>✦</b><small>ACADEMY</small></div>}
        <span className="fa-promo-tag"><i /> À LA UNE</span>
      </div>
      <div className="fa-promo-copy">
        <span className="fa-promo-kicker">ACTUALITÉ · FLASHACADEMY</span>
        <h2>{annonce.titre}</h2><p>{annonce.texte}</p>
        <Link href={annonce.lien || '/offres'} className="fa-promo-action">{annonce.bouton || 'Découvrir'} <span>↗</span></Link>
      </div>
      <div className="fa-promo-progress" aria-hidden="true"><span /></div>
      <style>{`
        .fa-promo{position:relative;isolation:isolate;display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,.92fr);align-items:stretch;gap:0;width:min(1120px,calc(100% - 32px));min-height:230px;margin:22px auto 30px;overflow:hidden;border:1px solid var(--line);border-radius:26px;background:var(--card);box-shadow:0 18px 55px rgba(0,0,0,.10);color:var(--text)}
        .fa-promo-art{position:relative;min-height:230px;overflow:hidden;background:linear-gradient(135deg,#182d68,#586df0 55%,#a05bea)}
        .fa-promo-art:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(5,8,20,.02),rgba(5,8,20,.24));pointer-events:none}
        .fa-promo-art img{display:block;width:100%;height:100%;min-height:230px;position:absolute;inset:0;object-fit:cover;object-position:center;transition:transform 1.2s cubic-bezier(.16,1,.3,1)}
        .fa-promo:hover .fa-promo-art img{transform:scale(1.035)}
        .fa-promo-art-fallback{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;letter-spacing:.18em;font-weight:900;background:radial-gradient(circle at 70% 20%,rgba(255,255,255,.28),transparent 28%),linear-gradient(135deg,#234dbb,#7358e9 70%,#b45eea)}
        .fa-promo-art-fallback span{font-size:clamp(24px,4vw,42px)}.fa-promo-art-fallback b{font-size:50px;line-height:1.1}.fa-promo-art-fallback small{font-size:10px;letter-spacing:.4em}
        .fa-promo-tag{position:absolute;z-index:2;top:16px;left:16px;display:inline-flex;align-items:center;gap:7px;padding:8px 11px;border-radius:99px;background:rgba(8,12,26,.64);backdrop-filter:blur(14px);color:white;font-size:10px;font-weight:850;letter-spacing:.12em}
        .fa-promo-tag i{width:6px;height:6px;border-radius:50%;background:#53dfa1;box-shadow:0 0 10px #53dfa1}
        .fa-promo-copy{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;padding:clamp(22px,4vw,42px)}
        .fa-promo-kicker{font-size:10px;font-weight:850;letter-spacing:.16em;color:var(--accent)}
        .fa-promo-copy h2{margin:11px 0 8px;font-size:clamp(22px,3vw,34px);line-height:1.08;letter-spacing:-.045em;color:var(--text)}
        .fa-promo-copy p{margin:0;color:var(--muted);font-size:14px;line-height:1.6;max-width:440px}
        .fa-promo-action{display:inline-flex;align-items:center;gap:18px;margin-top:20px;padding:11px 17px;border-radius:99px;background:var(--accent);color:#fff;text-decoration:none;font-size:13px;font-weight:750;box-shadow:0 8px 22px color-mix(in srgb,var(--accent) 25%,transparent);transition:transform .25s,box-shadow .25s}
        .fa-promo-action:hover{transform:translateY(-2px);box-shadow:0 12px 28px color-mix(in srgb,var(--accent) 34%,transparent)}
        .fa-promo-progress{position:absolute;left:0;right:0;bottom:0;height:3px;background:color-mix(in srgb,var(--accent) 12%,transparent)}.fa-promo-progress span{display:block;width:38%;height:100%;border-radius:9px;background:linear-gradient(90deg,#4e8dff,#9a68f4);animation:fa-promo-run 7s ease-in-out infinite alternate}
        @keyframes fa-promo-run{from{transform:translateX(0)}to{transform:translateX(160%)}}
        :root[data-theme=light] .fa-promo{background:#fff;border-color:#e5e7ef;box-shadow:0 16px 45px rgba(26,38,74,.08)}
        @media(max-width:680px){.fa-promo{grid-template-columns:1fr;width:calc(100% - 24px);margin:14px auto 22px;border-radius:21px}.fa-promo-art,.fa-promo-art img{min-height:175px;height:175px}.fa-promo-copy{padding:20px 21px 24px}.fa-promo-copy h2{font-size:25px}.fa-promo-copy p{font-size:13px}.fa-promo-action{margin-top:15px}}
        @media(prefers-reduced-motion:reduce){.fa-promo-art img,.fa-promo-action{transition:none}.fa-promo-progress span{animation:none;width:100%}}
      `}</style>
    </aside>
  );
}
