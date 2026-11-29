import Link from 'next/link';
import Certifie from '@/components/Certifie';

// Photo, nom et badge du formateur. Un clic ouvre son profil.
export default function FormateurLigne({
  id,
  nom,
  photo,
  role,
  certifie,
}: {
  id: string;
  nom?: string | null;
  photo?: string | null;
  role?: string | null;
  certifie?: boolean | null;
}) {
  const initiale = (nom || '?').charAt(0).toUpperCase();
  return (
    <Link
      href={`/espace/membres/${id}`}
      style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'inherit' }}
    >
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photo}
          alt={nom || 'Formateur'}
          loading="lazy"
          decoding="async"
          style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover' }}
        />
      ) : (
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            background: 'linear-gradient(135deg,var(--accent),var(--accent2))',
            color: '#fff',
            display: 'grid',
            placeItems: 'center',
            fontWeight: 700,
          }}
        >
          {initiale}
        </div>
      )}
      <div>
        <div style={{ fontWeight: 700 }}>
          {nom || 'Formateur'}
          <Certifie certifie={certifie} role={role} />
        </div>
        <div className="muted" style={{ fontSize: 13 }}>Voir le profil</div>
      </div>
    </Link>
  );
}
