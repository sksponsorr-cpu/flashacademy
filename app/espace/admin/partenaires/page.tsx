import { redirect } from 'next/navigation';
import { session } from '@/lib/session';
import { estAdmin } from '@/lib/access';
import { decider } from '@/app/espace/devenir-partenaire/actions';

export const dynamic = 'force-dynamic';

const MOTIFS = ['Vidéo 1 illisible', 'Chiffres non visibles', 'Date absente ou ancienne', 'Revenus insuffisants', 'Âge non conforme'];

export default async function DemandesPartenaires() {
  const { supabase, profil } = await session();
  if (!estAdmin(profil)) redirect('/espace');

  const { data: demandes } = await supabase
    .from('demandes_partenaire')
    .select('id, niche, types, naissance, plateformes, revenus, video_camera, video_ecran, date_preuve, statut, motif, created_at, profiles(name)')
    .order('created_at', { ascending: false });

  // Liens temporaires (1 heure) vers les vidéos privées.
  const liste = await Promise.all(
    (demandes || []).map(async (d: any) => {
      const [cam, ecr] = await Promise.all([
        supabase.storage.from('preuves').createSignedUrl(d.video_camera, 3600),
        supabase.storage.from('preuves').createSignedUrl(d.video_ecran, 3600),
      ]);
      return { ...d, urlCamera: cam.data?.signedUrl, urlEcran: ecr.data?.signedUrl };
    })
  );

  const attente = liste.filter((d) => d.statut === 'attente');
  const traitees = liste.filter((d) => d.statut !== 'attente');

  return (
    <>
      <h1>Demandes partenaires</h1>
      <p className="muted">Vérifie les deux vidéos, puis valide ou refuse. Valider donne le rôle partenaire.</p>

      <h2 style={{ marginTop: 24 }}>À traiter ({attente.length})</h2>
      {attente.length === 0 && <p className="muted">Aucune demande en attente.</p>}
      {attente.map((d) => (
        <div key={d.id} className="card" style={{ marginTop: 14 }}>
          <strong>{(d as any).profiles?.name || 'Membre'}</strong>
          <div className="muted" style={{ marginTop: 4 }}>
            {d.niche} · {d.types.join(', ')} · {d.plateformes.join(', ')} · {d.revenus}
          </div>
          <div className="muted">Né(e) le {d.naissance} · Date de la preuve : {d.date_preuve}</div>

          <div style={{ display: 'grid', gap: 12, marginTop: 14, gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))' }}>
            <div>
              <strong style={{ fontSize: 14 }}>Vidéo 1 · toi avec tes revenus</strong>
              {d.urlCamera ? <video src={d.urlCamera} controls playsInline style={{ width: '100%', marginTop: 6, borderRadius: 12 }} /> : <p className="muted">Vidéo indisponible</p>}
            </div>
            <div>
              <strong style={{ fontSize: 14 }}>Vidéo 2 · enregistrement d’écran</strong>
              {d.urlEcran ? <video src={d.urlEcran} controls playsInline style={{ width: '100%', marginTop: 6, borderRadius: 12 }} /> : <p className="muted">Vidéo indisponible</p>}
            </div>
          </div>

          <form action={decider} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16, alignItems: 'center' }}>
            <input type="hidden" name="id" value={d.id} />
            <button className="btn btn-primary" name="decision" value="ok" type="submit">Valider</button>
            <select name="motif" defaultValue="" style={{ padding: 10, borderRadius: 10 }}>
              <option value="">Motif de refus</option>
              {MOTIFS.map((m) => <option key={m}>{m}</option>)}
            </select>
            <button className="btn" name="decision" value="ko" type="submit">Refuser</button>
          </form>
        </div>
      ))}

      <h2 style={{ marginTop: 32 }}>Traitées ({traitees.length})</h2>
      {traitees.map((d) => (
        <div key={d.id} className="card" style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', gap: 12 }}>
          <span>{(d as any).profiles?.name || 'Membre'} · {d.niche}</span>
          <span>{d.statut === 'ok' ? 'Validée' : `Refusée${d.motif ? ' : ' + d.motif : ''}`}</span>
        </div>
      ))}
    </>
  );
}
