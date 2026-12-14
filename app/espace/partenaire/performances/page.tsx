import { redirect } from 'next/navigation';
import { session } from '@/lib/session';
import { estPartenaire } from '@/lib/access';
import { chargerStats, type Periode } from '@/lib/formateur/stats';
import { BarreTitre } from '@/components/dashboard/Dashboard';

export const dynamic = 'force-dynamic';

const PERIODES: Periode[] = [7, 30, 90];

// Performances : un tableau par formation, classé par minutes regardées.
export default async function Performances({ searchParams }: { searchParams: { p?: string } }) {
  const { profil } = await session();
  if (!estPartenaire(profil)) redirect('/espace');

  const p = Number(searchParams.p);
  const periode: Periode = (PERIODES as number[]).includes(p) ? (p as Periode) : 30;
  const s = await chargerStats(profil.id, periode);
  const classees = [...s.parCours].sort((a, b) => b.minutes - a.minutes);

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <BarreTitre titre="Performances" sous={`${periode} derniers jours`} retour="/espace/partenaire" />

      <div style={{ display: 'flex', gap: 8 }}>
        {PERIODES.map((n) => (
          <a key={n} href={`/espace/partenaire/performances?p=${n}`} className={`btn sm ${n === periode ? '' : 'ghost'}`} style={{ textDecoration: 'none' }}>
            {n} j
          </a>
        ))}
      </div>

      {classees.length === 0 && <p className="muted">Publiez une formation pour voir ses performances ici.</p>}

      {classees.length > 0 && (
        <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr className="muted" style={{ textAlign: 'left' }}>
                <th style={{ padding: 12 }}>Formation</th>
                <th style={{ padding: 12 }}>Min.</th>
                <th style={{ padding: 12 }}>★</th>
                <th style={{ padding: 12 }}>♡</th>
                <th style={{ padding: 12 }}>Avis</th>
                <th style={{ padding: 12 }}>Note</th>
              </tr>
            </thead>
            <tbody>
              {classees.map((c) => (
                <tr key={c.id} style={{ borderTop: '1px solid var(--line)' }}>
                  <td style={{ padding: 12, wordBreak: 'break-word', minWidth: 160 }}>{c.titre}</td>
                  <td style={{ padding: 12 }}>{c.minutes}</td>
                  <td style={{ padding: 12 }}>{c.favoris}</td>
                  <td style={{ padding: 12 }}>{c.likes}</td>
                  <td style={{ padding: 12 }}>{c.avis}</td>
                  <td style={{ padding: 12 }}>{c.note ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
