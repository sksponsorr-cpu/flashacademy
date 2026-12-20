import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { verifierCodeConnexion, renvoyerCodeConnexion } from './actions';

export const dynamic = 'force-dynamic';

const messages: Record<string, string> = {
  faux: 'Code incorrect. Vérifie et réessaie.',
  expire: 'Ce code a expiré. Demande-en un nouveau.',
  bloque: 'Trop d\'essais. Demande un nouveau code.',
};

export default async function VerifierCode({ searchParams }: { searchParams: { erreur?: string; renvoye?: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/connexion');
  const { data: profil } = await supabase.from('profiles').select('code_verifie').eq('id', user.id).maybeSingle();
  if (profil?.code_verifie !== false) redirect('/espace');

  return (
    <main style={{ maxWidth: 420, margin: '60px auto', padding: 20, display: 'grid', gap: 16 }}>
      <h1 style={{ margin: 0 }}>Code de vérification</h1>
      <p className="muted" style={{ margin: 0 }}>Nous avons envoyé un code à 6 chiffres à ton adresse e-mail. Il est valable 10 minutes.</p>
      {searchParams.erreur && <p style={{ color: '#f87171', margin: 0 }}>{messages[searchParams.erreur] || 'Erreur.'}</p>}
      {searchParams.renvoye && <p style={{ color: '#4ade80', margin: 0 }}>Un nouveau code vient d'être envoyé.</p>}
      <form action={verifierCodeConnexion} style={{ display: 'grid', gap: 10 }}>
        <input name="code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required placeholder="000000" autoComplete="one-time-code" style={{ letterSpacing: 6, textAlign: 'center', fontSize: 22 }} />
        <button className="btn" type="submit">Valider</button>
      </form>
      <form action={renvoyerCodeConnexion}>
        <button className="btn ghost" type="submit" style={{ width: '100%' }}>Renvoyer un code</button>
      </form>
    </main>
  );
}
