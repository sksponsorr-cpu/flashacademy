import Link from 'next/link';
import { session } from '@/lib/session';
import { peutAcceder } from '@/lib/access';
import { payerOffre } from '../paiement/actions';
import OffresFlow from '@/components/OffresFlow';
import { PAYS } from '@/lib/devises';
import { REGLES } from '@/lib/finance/regles-commissions';

export const dynamic = 'force-dynamic';

export default async function Offres({ searchParams }: { searchParams: { erreur?: string } }) {
  const { supabase, profil } = await session();
  const acces = peutAcceder(profil);
  const pctFormateurs = Math.round(REGLES.partFormateurs * 100);
  const pctPlateforme = Math.round(REGLES.partPlateforme * 100);

  const { data: offres } = await supabase
    .from('offers')
    .select('id,name,price,per,feat,best')
    .order('price');

  const blocPartenariat = (
    <section className="of-partner" aria-label="Programme Partenariat">
      <div className="of-partner-head">
        <span className="of-eyebrow">Partenariat formateurs &amp; créateurs</span>
        <h2>Construisez et gagnez en pourcentage</h2>
        <p>
          Les revenus des <strong>formations</strong> — et des <strong>recettes</strong> dès leur lancement —
          suivent une répartition transparente et identique pour tous les partenaires.
        </p>
      </div>

      <div className="of-split">
        <div className="of-split-card accent">
          <span>Enveloppe partenaires</span>
          <strong>{pctFormateurs} %</strong>
          <small>Partagée selon l’impact réel : visionnages terminés, avis et j’aime des abonnés actifs.</small>
        </div>
        <div className="of-split-card">
          <span>Plateforme FlashAcademy</span>
          <strong>{pctPlateforme} %</strong>
          <small>Hébergement, paiements, protection des contenus, support et développement.</small>
        </div>
      </div>

      <div className="of-partner-foot">
        <div className="of-criteria">
          <span>Visionnages validés (poids {REGLES.poids.visionnages})</span>
          <span>Avis vérifiés (poids {REGLES.poids.avis})</span>
          <span>J’aime uniques (poids {REGLES.poids.likes})</span>
        </div>
        <Link href="/espace/devenir-partenaire" className="of-cta-partner">
          Devenir partenaire →
        </Link>
      </div>

      <style>{`
        .of-partner{max-width:980px;margin:28px auto 0;padding:clamp(22px,4vw,32px);border-radius:26px;border:1px solid var(--line);background:radial-gradient(600px 260px at 90% 0%,color-mix(in srgb,var(--accent2) 18%,transparent),transparent 65%),var(--card);display:grid;gap:20px}
        .of-eyebrow{display:inline-block;font-size:11px;font-weight:750;letter-spacing:.08em;text-transform:uppercase;color:var(--accent);margin-bottom:6px}
        .of-partner-head h2{margin:0 0 6px;font-size:clamp(22px,3.2vw,28px);letter-spacing:-.035em}
        .of-partner-head p{margin:0;color:var(--muted);font-size:14.5px;line-height:1.55;max-width:660px}
        .of-split{display:grid;gap:12px;grid-template-columns:repeat(2,minmax(0,1fr))}
        .of-split-card{padding:18px 20px;border-radius:20px;border:1px solid var(--line);background:color-mix(in srgb,var(--text) 4%,transparent);display:grid;gap:4px}
        .of-split-card.accent{border-color:color-mix(in srgb,var(--accent) 42%,transparent);background:color-mix(in srgb,var(--accent) 10%,transparent)}
        .of-split-card span{font-size:12px;font-weight:650;color:var(--muted)}
        .of-split-card strong{font-size:clamp(28px,5vw,38px);font-weight:800;letter-spacing:-.04em;line-height:1.05}
        .of-split-card small{font-size:12.5px;color:var(--muted);line-height:1.45}
        .of-partner-foot{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;padding-top:4px;border-top:1px solid var(--line)}
        .of-criteria{display:flex;flex-wrap:wrap;gap:8px;padding-top:10px}
        .of-criteria span{font-size:12px;font-weight:600;padding:5px 11px;border-radius:999px;background:color-mix(in srgb,var(--text) 6%,transparent);border:1px solid var(--line)}
        .of-cta-partner{margin-top:10px;display:inline-flex;align-items:center;padding:11px 20px;border-radius:999px;background:var(--text);color:var(--bg);font-size:13.5px;font-weight:700;text-decoration:none;white-space:nowrap}
        @media(max-width:640px){.of-split{grid-template-columns:1fr}}
      `}</style>
    </section>
  );

  if (acces) {
    return (
      <div style={{ maxWidth: 980, margin: '12px auto 0', display: 'grid', gap: 18 }}>
        <div
          style={{
            padding: '26px 24px',
            borderRadius: 24,
            border: '1px solid var(--line)',
            background: 'var(--card)',
            textAlign: 'center',
          }}
        >
          <span style={{ display: 'inline-block', padding: '4px 10px', borderRadius: 999, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', background: 'rgba(48,209,88,0.16)', color: '#30d158' }}>
            Accès actif
          </span>
          <h1 style={{ margin: '10px 0 6px' }}>Votre espace est débloqué</h1>
          <p className="muted" style={{ margin: '0 auto 16px', maxWidth: 500 }}>
            Vous avez accès à toutes les formations, aux lives et aux ressources téléchargeables.
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/espace/formations" className="btn">Explorer les formations</Link>
            <Link href="/espace/live" className="btn ghost">Voir les Lives</Link>
          </div>
        </div>
        {blocPartenariat}
      </div>
    );
  }

  return (
    <div>
      <OffresFlow
        offres={(offres || []) as any}
        pays={PAYS}
        payer={payerOffre}
        erreur={searchParams.erreur}
      />
      {blocPartenariat}
    </div>
  );
}
