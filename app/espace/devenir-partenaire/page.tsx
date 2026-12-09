import { redirect } from 'next/navigation';
import { session } from '@/lib/session';
import { estPartenaire } from '@/lib/access';
import DevenirPartenaire from '@/components/parcours/DevenirPartenaire';

export const dynamic = 'force-dynamic';

export default async function DevenirPartenairePage() {
  const { supabase, user, profil } = await session();
  if (!user) redirect('/connexion');
  if (estPartenaire(profil)) redirect('/espace/partenaire');

  const { data: derniere } = await supabase
    .from('demandes_partenaire')
    .select('statut, motif, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (derniere?.statut === 'attente') {
    return (
      <div className="card" style={{ maxWidth: 680, margin: '0 auto' }}>
        <h1>Demande en cours</h1>
        <p className="muted">Ta demande est en cours de vérification. Tu recevras une réponse dans les 48 heures.</p>
      </div>
    );
  }

  return (
    <>
      {derniere?.statut === 'ko' && (
        <div className="card" style={{ maxWidth: 680, margin: '0 auto 16px', borderColor: '#ff5f57' }}>
          <strong>Ta dernière demande a été refusée.</strong>
          <p className="muted">Motif : {derniere.motif}. Tu peux corriger tes vidéos et renvoyer une demande.</p>
        </div>
      )}
      <DevenirPartenaire userId={user.id} />
    </>
  );
}
