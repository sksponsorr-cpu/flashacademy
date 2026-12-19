'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LIENS = [
  { href: '/formations', label: 'Formations' },
  { href: '/offres', label: 'Offres' },
  { href: '/aide', label: 'Aide' },
  { href: '/connexion', label: 'Connexion' },
];

/**
 * Barre de navigation publique style Apple :
 * verre dépoli, centrée, responsive avec menu mobile fluide.
 */
export default function NavPublique() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [ouvert, setOuvert] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOuvert(false);
  }, [pathname]);

  return (
    <>
      <nav className={`fa-pub-nav ${scrolled || ouvert ? 'scrolled' : ''}`} aria-label="Navigation principale">
        <div className="fa-pub-nav-in">
          <Link className="fa-pub-logo" href="/">
            <img src="/logo-512.png" alt="" width={32} height={32} />
            <span>Flash Academy</span>
          </Link>

          <div className="fa-pub-links">
            {LIENS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={pathname === l.href ? 'active' : undefined}
              >
                {l.label}
              </Link>
            ))}
          </div>

          <div className="fa-pub-actions">
            <Link className="fa-pub-cta" href="/connexion?onglet=inscription">
              Rejoindre
            </Link>
            <button
              type="button"
              className={`fa-pub-burger ${ouvert ? 'open' : ''}`}
              onClick={() => setOuvert((v) => !v)}
              aria-label={ouvert ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={ouvert}
            >
              <i />
              <i />
            </button>
          </div>
        </div>

        <div className={`fa-pub-mobile ${ouvert ? 'open' : ''}`}>
          {LIENS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={pathname === l.href ? 'active' : undefined}
              onClick={() => setOuvert(false)}
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/connexion?onglet=inscription"
            className="fa-pub-mobile-cta"
            onClick={() => setOuvert(false)}
          >
            Commencer maintenant →
          </Link>
        </div>
      </nav>

      <style>{`
        .fa-pub-nav {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 60;
          border-bottom: 1px solid transparent;
          transition: background .35s cubic-bezier(.22,1,.36,1), border-color .35s, backdrop-filter .35s;
        }
        .fa-pub-nav.scrolled {
          background: rgba(5, 6, 11, .76);
          -webkit-backdrop-filter: saturate(180%) blur(22px);
          backdrop-filter: saturate(180%) blur(22px);
          border-color: rgba(255, 255, 255, .09);
        }
        .fa-pub-nav-in {
          width: min(1180px, calc(100% - 32px));
          margin: 0 auto;
          height: 64px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
        }
        .fa-pub-logo {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          font-weight: 800;
          font-size: 18px;
          letter-spacing: -.03em;
          color: #f4f5f8;
          text-decoration: none;
          flex-shrink: 0;
        }
        .fa-pub-logo img {
          border-radius: 10px;
          object-fit: cover;
        }
        .fa-pub-links {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .fa-pub-links a {
          color: #b4bacb;
          text-decoration: none;
          font-size: 14px;
          font-weight: 500;
          padding: 7px 14px;
          border-radius: 999px;
          transition: color .25s, background .25s;
        }
        .fa-pub-links a:hover,
        .fa-pub-links a.active {
          color: #ffffff;
          background: rgba(255, 255, 255, .08);
        }
        .fa-pub-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .fa-pub-cta {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 9px 18px;
          border-radius: 999px;
          font-size: 14px;
          font-weight: 600;
          color: #fff;
          text-decoration: none;
          background: linear-gradient(135deg, #4f8cff, #3b7bff);
          box-shadow: 0 8px 24px rgba(79, 140, 255, .35);
          transition: transform .25s cubic-bezier(.22,1,.36,1), box-shadow .25s;
          white-space: nowrap;
        }
        .fa-pub-cta:hover {
          transform: translateY(-1px);
          box-shadow: 0 12px 32px rgba(79, 140, 255, .5);
        }
        .fa-pub-burger {
          display: none;
          width: 38px;
          height: 38px;
          border-radius: 999px;
          border: 1px solid rgba(255, 255, 255, .12);
          background: rgba(255, 255, 255, .06);
          cursor: pointer;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 5px;
          padding: 0;
        }
        .fa-pub-burger i {
          display: block;
          width: 16px;
          height: 1.8px;
          border-radius: 2px;
          background: #f4f5f8;
          transition: transform .3s cubic-bezier(.22,1,.36,1);
        }
        .fa-pub-burger.open i:nth-child(1) {
          transform: translateY(3.4px) rotate(45deg);
        }
        .fa-pub-burger.open i:nth-child(2) {
          transform: translateY(-3.4px) rotate(-45deg);
        }
        .fa-pub-mobile {
          display: none;
          flex-direction: column;
          gap: 4px;
          padding: 0 16px;
          max-height: 0;
          overflow: hidden;
          transition: max-height .35s cubic-bezier(.22,1,.36,1), padding .35s;
        }
        .fa-pub-mobile.open {
          max-height: 360px;
          padding: 8px 16px 20px;
          border-top: 1px solid rgba(255, 255, 255, .08);
        }
        .fa-pub-mobile a {
          color: #d6dae6;
          text-decoration: none;
          font-size: 16px;
          font-weight: 500;
          padding: 11px 14px;
          border-radius: 14px;
          transition: background .2s, color .2s;
        }
        .fa-pub-mobile a:hover,
        .fa-pub-mobile a.active {
          background: rgba(255, 255, 255, .07);
          color: #fff;
        }
        .fa-pub-mobile-cta {
          margin-top: 6px;
          text-align: center;
          background: linear-gradient(135deg, #4f8cff, #3b7bff) !important;
          color: #fff !important;
          font-weight: 600 !important;
        }
        @media (max-width: 860px) {
          .fa-pub-links { display: none; }
          .fa-pub-burger { display: flex; }
          .fa-pub-mobile { display: flex; }
          .fa-pub-cta { padding: 8px 14px; font-size: 13px; }
        }
      `}</style>
    </>
  );
}
