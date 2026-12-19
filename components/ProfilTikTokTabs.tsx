'use client';

import { useState, type ReactNode } from 'react';

type Tab = 'videos' | 'publications' | 'gestion';

export default function ProfilTikTokTabs({
  grilleVideos,
  publications,
  gestion,
  peutGerer,
  nbVideos,
  nbPublications,
}: {
  grilleVideos: ReactNode;
  publications: ReactNode;
  gestion?: ReactNode;
  peutGerer: boolean;
  nbVideos: number;
  nbPublications: number;
}) {
  const [onglet, setOnglet] = useState<Tab>('videos');

  return (
    <div className="tk-tabs-wrap">
      <div className="tk-tabs" role="tablist" aria-label="Contenus du profil">
        <button
          type="button"
          role="tab"
          aria-selected={onglet === 'videos'}
          className={onglet === 'videos' ? 'on' : ''}
          onClick={() => setOnglet('videos')}
          title="Vidéos et recettes"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="14" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
          </svg>
          <span>{nbVideos}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={onglet === 'publications'}
          className={onglet === 'publications' ? 'on' : ''}
          onClick={() => setOnglet('publications')}
          title="Publications"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="8" y1="13" x2="16" y2="13" />
            <line x1="8" y1="17" x2="13" y2="17" />
          </svg>
          <span>{nbPublications}</span>
        </button>

        {peutGerer && gestion && (
          <button
            type="button"
            role="tab"
            aria-selected={onglet === 'gestion'}
            className={onglet === 'gestion' ? 'on' : ''}
            onClick={() => setOnglet('gestion')}
            title="Gérer les recettes"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </button>
        )}
      </div>

      <div className="tk-panel">
        {onglet === 'videos' && grilleVideos}
        {onglet === 'publications' && publications}
        {onglet === 'gestion' && peutGerer && gestion}
      </div>
    </div>
  );
}
