'use client';

// Fil vertical : une recette par écran, défilement fluide, lecture au toucher.
type Item = { id: number; titre: string; description: string | null; type: string; url: string | null; auteur: string };

export default function FilRecettes({ items }: { items: Item[] }) {
  if (items.length === 0) return <p className="muted">Aucune recette pour le moment.</p>;
  return (
    <div style={{ height: 'calc(100svh - 150px)', minHeight: 520, overflowY: 'auto', scrollSnapType: 'y mandatory', borderRadius: 24, scrollbarWidth: 'none' }}>
      {items.map((r) => (
        <article key={r.id} style={{ position: 'relative', height: '100%', minHeight: 520, scrollSnapAlign: 'start', borderRadius: 24, overflow: 'hidden', background: '#05060b', marginBottom: 12 }}>
          {r.type === 'video' && r.url && (
            <video src={r.url} playsInline loop controls preload="metadata" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          )}
          {r.type === 'pdf' && r.url && (
            <div style={{ display: 'grid', placeItems: 'center', height: '100%' }}>
              <a href={r.url} target="_blank" rel="noopener noreferrer" style={{ color: '#fff', fontWeight: 700, padding: '14px 22px', borderRadius: 999, background: 'linear-gradient(135deg,#4f8cff,#8b5cf6)', textDecoration: 'none' }}>Ouvrir le PDF</a>
            </div>
          )}
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '40px 18px 20px', background: 'linear-gradient(transparent,rgba(0,0,0,.78))', color: '#fff', pointerEvents: 'none' }}>
            <strong style={{ display: 'block', fontSize: 18 }}>{r.titre}</strong>
            <span style={{ fontSize: 14, opacity: .85 }}>{r.auteur}</span>
            {r.description && <p style={{ margin: '6px 0 0', fontSize: 14, opacity: .9 }}>{r.description}</p>}
          </div>
        </article>
      ))}
    </div>
  );
}
