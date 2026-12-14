import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import Reveal from '@/components/Reveal';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Le fondateur', description: 'Qui accompagne Flash Academy, et comment.' };

// Page dédiée au fondateur : photo, nom et présentation complète.
export default async function Fondateur() {
  const supabase = createClient();
  const { data: reg } = await supabase.from('settings').select('value').eq('key', 'accueil').maybeSingle();
  const saisi: any = reg?.value || {};

  if (!saisi.fondateur_nom && !saisi.fondateur) {
    return <div className="container" style={{ padding: '120px 20px', textAlign: 'center' }}><p className="vide">Présentation bientôt disponible.</p></div>;
  }

  return (
    <div className="container" style={{ padding: '110px 20px 80px', display: 'grid', gap: 28, justifyItems: 'center', textAlign: 'center' }}>
      {saisi.fondateur_photo && (
        <Reveal>
          <img src={saisi.fondateur_photo} alt={saisi.fondateur_nom || 'Fondateur'} style={{ width: 'min(320px,70vw)', borderRadius: 24, objectFit: 'cover', aspectRatio: '4 / 5' }} />
        </Reveal>
      )}
      <Reveal delai={120}>
        <small style={{ letterSpacing: '.16em', textTransform: 'uppercase', color: '#4f8cff', fontWeight: 700 }}>Le fondateur</small>
        {saisi.fondateur_nom && <h1 style={{ fontSize: 'clamp(28px,5vw,44px)', margin: '10px 0 14px', letterSpacing: '-.02em' }}>{saisi.fondateur_nom}</h1>}
        {saisi.fondateur && <p style={{ maxWidth: 680, margin: '0 auto', whiteSpace: 'pre-line', lineHeight: 1.7, color: '#9aa1b5' }}>{saisi.fondateur}</p>}
      </Reveal>
      <Reveal delai={240}>
        <Link className="btn btn-main" href="/offres">Voir les offres →</Link>
      </Reveal>
    </div>
  );
}
