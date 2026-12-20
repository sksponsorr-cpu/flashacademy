import { redirect } from 'next/navigation';
import { session } from '@/lib/session';
import { estAdmin } from '@/lib/access';
import { basculerReglage, inviterPartenaire } from './actions';

export const dynamic = 'force-dynamic';

export default async function Interrupteurs() {
  const { supabase, profil } = await session();
  if (!estAdmin(profil)) redirect('/espace');
  const { data } = await supabase.from('reglages_emails').select('cle, actif, libelle').order('cle');

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <h1 style={{ margin: 0 }}>E-mails et sécurité</h1>
      <p className="muted" style={{ margin: 0 }}>Chaque interrupteur est désactivé tant que tu ne l'actives pas. Rien n'est envoyé sans ton accord.</p>
      {(data || []).map((r: any) => (
        <form key={r.cle} action={basculerReglage} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <input type="hidden" name="cle" value={r.cle} />
          <input type="hidden" name="actif" value={String(r.actif)} />
          <span>{r.libelle}</span>
          <button className={r.actif ? 'btn' : 'btn ghost'} type="submit">{r.actif ? 'Activé' : 'Désactivé'}</button>
        </form>
      ))}
      <form action={inviterPartenaire} className="card" style={{ display: 'grid', gap: 10 }}>
        <strong>Inviter un partenaire</strong>
        <input name="adresse" type="email" required placeholder="adresse e-mail du futur partenaire" />
        <button className="btn" type="submit" style={{ justifySelf: 'end' }}>Envoyer l'invitation</button>
      </form>
    </div>
  );
}
