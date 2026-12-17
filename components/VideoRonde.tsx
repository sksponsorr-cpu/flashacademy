'use client';

// Vidéo de présentation dans un cadre rond, avec un bouton « lecture » au centre.
import { useRef, useState } from 'react';

export default function VideoRonde({ url }: { url: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [joue, setJoue] = useState(false);

  const lancer = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) { v.play(); setJoue(true); } else { v.pause(); setJoue(false); }
  };

  return (
    <div style={{ display: 'grid', justifyItems: 'center', gap: 18 }}>
      <button
        type="button"
        onClick={lancer}
        aria-label={joue ? 'Mettre en pause' : 'Lire la vidéo de présentation'}
        style={{ position: 'relative', width: 'min(680px, 100%)', aspectRatio: '16 / 9', borderRadius: 18, overflow: 'hidden', border: '1px solid rgba(79,140,255,.35)', padding: 0, background: '#0b0d16', cursor: 'pointer', boxShadow: '0 30px 80px rgba(29,59,255,.25)' }}
      >
        <video ref={video} src={url} playsInline preload="metadata" onEnded={() => setJoue(false)} style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#05060b', display: 'block' }} />
        <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: joue ? 'transparent' : 'rgba(5,6,11,.35)', transition: 'background .4s' }}>
          <span style={{ width: 74, height: 74, borderRadius: '50%', background: 'rgba(255,255,255,.92)', display: joue ? 'none' : 'grid', placeItems: 'center', boxShadow: '0 10px 30px rgba(0,0,0,.35)' }}>
            <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="#05060b" /></svg>
          </span>
        </span>
      </button>
      <p style={{ margin: 0, color: '#9aa1b5', fontSize: 14 }}>Découvre la méthode en 2 minutes.</p>
    </div>
  );
}
