import Link from 'next/link';
import NavPublique from '@/components/NavPublique';
import { createClient } from '@/lib/supabase/server';
import { avantagesAffiches } from '@/lib/offres-avantages';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Offres', description: 'Les formules Flash Academy : accès aux formations, communauté et accompagnement, avec un paiement unique par période.' };

const fcfa = (n: number) => `${Math.round(n).toLocaleString('fr-FR')} FCFA`;

// Page publique des offres. Le choix et le paiement se font après connexion.
export default async function Offres() {
  const supabase = createClient();
  const { data: offres } = await supabase.from('offers').select('id, name, price, per, feat, best').order('price');

  return (
    <div className="lp" style={{ background: '#05060b', color: '#f4f5f8', minHeight: '100vh', margin: 0, padding: 'clamp(92px,11vw,120px) clamp(16px,5vw,48px) 80px' }}>
      <NavPublique />
      <div style={{ maxWidth: 1080, margin: '0 auto', textAlign: 'center' }}>
        <p style={{ letterSpacing: '.16em', textTransform: 'uppercase', fontSize: 12, fontWeight: 700, color: '#4f8cff', margin: 0 }}>Offres</p>
        <h1 style={{ fontSize: 'clamp(30px,5vw,46px)', letterSpacing: '-.02em', margin: '10px 0 12px' }}>Une formule pour chaque étape.</h1>
        <p style={{ color: '#9aa1b5', margin: '0 auto 40px', maxWidth: 560, lineHeight: 1.6 }}>Un paiement, un accès immédiat après confirmation.</p>

        {(offres || []).length === 0 && <p style={{ color: '#9aa1b5' }}>Aucune offre disponible pour le moment.</p>}

        <div style={{ display: 'grid', gap: 22, gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', textAlign: 'left' }}>
          {(offres || []).map((o: any) => (
            <div key={o.id} style={{ position: 'relative', background: '#0f1220', border: `1px solid ${o.best ? 'rgba(79,140,255,.6)' : 'rgba(255,255,255,.08)'}`, borderRadius: 24, padding: '30px 26px 26px', display: 'flex', flexDirection: 'column', boxShadow: o.best ? '0 24px 60px rgba(29,59,255,.22)' : 'none' }}>
              {o.best && <span style={{ position: 'absolute', top: -13, left: 26, background: 'linear-gradient(135deg,#1d3bff,#8b5cf6)', color: '#fff', fontSize: 12, fontWeight: 700, padding: '6px 14px', borderRadius: 999 }}>Le plus choisi</span>}
              <h2 style={{ fontSize: 22, margin: 0 }}>{o.name}</h2>
              <div style={{ marginTop: 14, fontSize: 34, fontWeight: 750, letterSpacing: '-.02em' }}>{fcfa(o.price)}</div>
              <div style={{ color: '#9aa1b5', fontSize: 14 }}>{o.per}</div>
              <ul style={{ listStyle: 'none', padding: 0, margin: '22px 0 26px', display: 'grid', gap: 12, flex: 1 }}>
                {avantagesAffiches(o.feat, o.name, o.per).map((f: string) => (
                  <li key={f} style={{ display: 'flex', gap: 10, fontSize: 15, lineHeight: 1.5 }}>
                    <span style={{ color: '#30d158', fontWeight: 800 }}>✓</span>{f}
                  </li>
                ))}
              </ul>
              <Link href="/connexion?onglet=inscription&next=/espace/offres" style={{ display: 'block', textAlign: 'center', padding: '15px 20px', borderRadius: 999, fontWeight: 700, color: '#fff', textDecoration: 'none', background: o.best ? 'linear-gradient(135deg,#1d3bff,#3b7bff)' : 'rgba(255,255,255,.07)' }}>
                Choisir cette offre
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
