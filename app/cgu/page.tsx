import Link from 'next/link';

export const metadata = { title: 'Conditions générales d’utilisation' };

export default function Page() {
  return (
    <article style={{ maxWidth: 760, margin: '0 auto', lineHeight: 1.7 }}>
      <p className="muted" style={{ fontSize: 13 }}><Link href="/aide">‹ Aide</Link></p>
      <h1>Conditions générales d’utilisation</h1>
      <p className="muted">Dernière mise à jour : à compléter.</p>
      <div className="card" style={{ borderColor: 'var(--warn, #d97706)' }}>
        <strong>Document à compléter avant la mise en ligne.</strong>
        <p className="muted" style={{ margin: '8px 0 0' }}>Les informations entre crochets doivent être remplacées par les données réelles de la société et validées par un professionnel du droit.</p>
      </div>
    </article>
  );
}
