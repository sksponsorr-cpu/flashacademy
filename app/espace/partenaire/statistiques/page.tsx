import Link from 'next/link';
import { redirect } from 'next/navigation';
import { session } from '@/lib/session';
import { estPartenaire } from '@/lib/access';
import { chargerStats, type Periode } from '@/lib/formateur/stats';
import { TuilesDefilantes, GraphiqueLigne, BarreTitre } from '@/components/dashboard/Dashboard';

export const dynamic = 'force-dynamic';

const PERIODES: Periode[] = [7, 30, 90];

export default async function Statistiques({ searchParams }: { searchParams: { p?: string } }) {
  const { profil } = await session();
  if (!estPartenaire(profil)) redirect('/espace');

  const p = Number(searchParams.p);
  const periode: Periode = (PERIODES as number[]).includes(p) ? (p as Periode) : 7;
  const s = await chargerStats(profil.id, periode);

  const libelles = [s.parJour[0], s.parJour[Math.floor(s.parJour.length / 2)], s.parJour[s.parJour.length - 1]]
    .filter(Boolean)
    .map((j) => new Date(j.jour).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }));

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <BarreTitre titre="Statistiques" sous={`${periode} derniers jours`} retour="/espace/partenaire" />

      <div style={{ display: 'flex', gap: 8 }}>
        {PERIODES.map((n) => (
          <Link
            key={n}
            href={`/espace/partenaire/statistiques?p=${n}`}
            className={`btn sm ${n === periode ? '' : 'ghost'}`}
            style={{ textDecoration: 'none' }}
          >
            {n} j
          </Link>
        ))}
      </div>

      <TuilesDefilantes items={[
        { libelle: 'Minutes regardées', valeur: String(s.totaux.minutes), icone: '👁', actif: true },
        { libelle: 'Abonnés gagnés', valeur: String(s.totaux.abonnes), icone: '👥' },
        { libelle: 'Favoris', valeur: String(s.totaux.favoris), icone: '★' },
        { libelle: 'J’aime', valeur: String(s.totaux.likes), icone: '♡' },
        { libelle: 'Note moyenne', valeur: s.totaux.note ? `${s.totaux.note} / 5` : '—', icone: '⭐' },
      ]} />

      <section className="card" style={{ padding: 18 }}>
        <div style={{ fontWeight: 700, marginBottom: 8 }}>Minutes regardées par jour</div>
        {s.totaux.minutes === 0 && (
          <p className="muted" style={{ margin: '0 0 10px', fontSize: 14 }}>Aucune minute regardée sur cette période.</p>
        )}
        <GraphiqueLigne valeurs={s.parJour.map((j) => j.minutes)} libelles={libelles} />
      </section>

      <section style={{ display: 'grid', gap: 10 }}>
        <div style={{ fontWeight: 700, fontSize: 18 }}>Par formation</div>
        {s.parCours.length === 0 && <p className="muted">Publiez une formation pour voir ses statistiques ici.</p>}
        {s.parCours.map((c) => (
          <div key={c.id} className="card" style={{ display: 'grid', gap: 6 }}>
            <strong style={{ wordBreak: 'break-word' }}>{c.titre}</strong>
            <span className="muted" style={{ fontSize: 13 }}>
              {c.minutes} min · ★ {c.favoris} favori(s) · ♡ {c.likes} · {c.avis} avis{c.note ? ` · ${c.note} / 5` : ''}
            </span>
          </div>
        ))}
      </section>
    </div>
  );
}
