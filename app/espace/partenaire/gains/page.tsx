import { redirect } from 'next/navigation';
import { session } from '@/lib/session';
import { estPartenaire } from '@/lib/access';
import CopierLien from '@/components/espace/CopierLien';
import FormulaireLien from '@/components/espace/FormulaireLien';

export const dynamic = 'force-dynamic';

// Mes gains affiliés : même disposition que la référence (solde, clics, inscrits, validations, liens).
// Montant fixe : 10 % par validation, en dollars.
export default async function MesGains() {
  const { supabase, user, profil } = await session();
  if (!user) redirect('/connexion');
  if (!estPartenaire(profil)) redirect('/espace');

  const { data: liens } = await supabase.from('affiliation_liens').select('id, nom, slug').eq('formateur_id', user.id).order('created_at', { ascending: false });
  const ids = (liens || []).map((l: any) => l.id);
  const { data: clics } = ids.length ? await supabase.from('affiliation_clics').select('lien_id').in('lien_id', ids) : { data: [] as any[] };
  const { data: inscrits } = ids.length ? await supabase.from('affiliation_inscrits').select('lien_id, valide, montant_usd, created_at').in('lien_id', ids) : { data: [] as any[] };
  const derniers = (inscrits || []).filter((i: any) => i.valide).sort((a: any, b: any) => (a.created_at < b.created_at ? 1 : -1)).slice(0, 10);

  const totalClics = (clics || []).length;
  const totalInscrits = (inscrits || []).length;
  const validations = (inscrits || []).filter((i: any) => i.valide);
  const aRecevoir = validations.reduce((s: number, i: any) => s + Number(i.montant_usd || 0), 0);
  const base = typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_SITE_URL || '' : '';
  const dollars = (n: number) => `${n.toFixed(2)} $`;

  return (
    <div style={{ display: 'grid', gap: 16, maxWidth: 680, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: 26 }}>Mes gains</h1>
      </div>

      <div style={{ borderRadius: 24, padding: 22, background: 'linear-gradient(135deg,#fde2e2,#f7c9c9)', border: '1px solid #f3a9a9', color: '#7a1d1d' }}>
        <small style={{ fontWeight: 600 }}>{profil.name} · Influenceur</small>
        <p style={{ margin: '12px 0 0', fontSize: 14 }}>À recevoir</p>
        <strong style={{ display: 'block', fontSize: 40, letterSpacing: '-.02em', color: '#c0262d' }}>{dollars(aRecevoir)}</strong>
        <div style={{ display: 'flex', gap: 28, marginTop: 14, color: '#333' }}>
          <div><small>Gagné au total</small><strong style={{ display: 'block' }}>{dollars(aRecevoir)}</strong></div>
          <div><small>Déjà reçu</small><strong style={{ display: 'block' }}>0.00 $</strong></div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, background: '#fff', color: '#111', borderRadius: 20, padding: 18, textAlign: 'center' }}>
        <div><small style={{ color: '#666' }}>Clics</small><strong style={{ display: 'block', fontSize: 22 }}>{totalClics}</strong></div>
        <div><small style={{ color: '#666' }}>Inscrits</small><strong style={{ display: 'block', fontSize: 22 }}>{totalInscrits}</strong></div>
        <div><small style={{ color: '#666' }}>Validations</small><strong style={{ display: 'block', fontSize: 22 }}>{validations.length}</strong></div>
      </div>

      <p style={{ color: '#555', fontSize: 14, margin: 0 }}>Tu gagnes 10 % fixe à chaque validation : une personne inscrite après avoir cliqué sur ton lien, et qui a payé une offre.</p>

      <div style={{ display: 'grid', gap: 10 }}>
        <strong>Mes liens</strong>
        {(liens || []).length === 0 && <p style={{ color: '#666' }}>Crée ton premier lien de parrainage.</p>}
        {(liens || []).map((l: any) => {
          const url = `${base}/r/${l.slug}`;
          const lienClics = (clics || []).filter((c: any) => c.lien_id === l.id).length;
          const lienInscrits = (inscrits || []).filter((i: any) => i.lien_id === l.id).length;
          return (
            <div key={l.id} style={{ background: '#fff', color: '#111', borderRadius: 20, padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ minWidth: 0 }}>
                <strong>{l.nom}</strong>
                <div style={{ fontFamily: 'monospace', color: '#555', fontSize: 13, wordBreak: 'break-all' }}>/r/{l.slug}</div>
                <small style={{ color: '#777' }}>{lienClics} clics · {lienInscrits} inscrits</small>
              </div>
              <CopierLien url={url} />
            </div>
          );
        })}
      </div>

      <div style={{ display: 'grid', gap: 10 }}>
        <strong>Derniers gains</strong>
        {derniers.length === 0 && <p style={{ color: '#666', margin: 0 }}>Aucun gain pour le moment.</p>}
        {derniers.map((g: any, i: number) => (
          <div key={i} style={{ background: '#fff', color: '#111', borderRadius: 16, padding: '12px 16px', display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#666' }}>{new Date(g.created_at).toLocaleDateString('fr-FR')} · inscrit validé</span>
            <strong style={{ color: '#1a8f3a' }}>+{dollars(Number(g.montant_usd || 0))}</strong>
          </div>
        ))}
      </div>

      <FormulaireLien />
    </div>
  );
}
