import Link from 'next/link';

export const metadata = { title: 'Mentions légales' };

export default function Page() {
  return (
    <article style={{ maxWidth: 760, margin: '0 auto', lineHeight: 1.7 }}>
      <p className="muted" style={{ fontSize: 13 }}><Link href="/aide">‹ Aide</Link></p>
      <h1>Mentions légales</h1>
    </article>
  );
}
