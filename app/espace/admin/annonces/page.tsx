import { redirect } from 'next/navigation';
import { session } from '@/lib/session';
import { estAdmin } from '@/lib/access';
import { publierAnnonce } from './actions';

export const dynamic = 'force-dynamic';

export default async function Annonces() {
  const { supabase, profil } = await session();
  if (!estAdmin(profil)) redirect('/espace');
  const { data } = await supabase.from('annonces').select('id, titre, nb_envois, created_at').order('created_at', { ascending: false }).limit(20);

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <h1 style={{ margin: 0 }}>Annonces</h1>
      <form action={async (fd: FormData) => { 'use server'; await publierAnnonce(fd); }} className="card" style={{ display: 'grid', gap: 10 }}>
        <input name="titre" required maxLength={120} placeholder="Titre de l'annonce" />
        <textarea name="message" required maxLength={4000} rows={5} placeholder="Message aux membres" />
        <button className="btn" type="submit" style={{ justifySelf: 'end' }}>Publier et envoyer</button>
      </form>
      <div className="card" style={{ display: 'grid', gap: 8 }}>
        <strong>Dernières annonces</strong>
        {(data || []).length === 0 && <span className="muted">Aucune annonce.</span>}
        {(data || []).map((a: any) => (
          <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
            <span>{a.titre}</span>
            <span className="muted" style={{ fontSize: 13 }}>{a.nb_envois} envoi(s)</span>
          </div>
        ))}
      </div>
    </div>
  );
}
