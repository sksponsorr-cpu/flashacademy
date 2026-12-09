import { notFound, redirect } from 'next/navigation';
import { session } from '@/lib/session';
import ImprimerBouton from '@/components/ImprimerBouton';

export const dynamic = 'force-dynamic';

export default async function Certificat({ params }: { params: { id: string } }) {
  const { supabase, user, profil } = await session();
  if (!user) redirect('/connexion');

  const { data: cours } = await supabase.from('courses').select('id, title').eq('id', params.id).maybeSingle();
  if (!cours) notFound();

  const { data: modules } = await supabase.from('modules').select('id').eq('course_id', params.id);
  const ids = (modules || []).map((m: any) => m.id);
  const { data: faits } = await supabase.from('progress').select('module_id').eq('user_id', user.id).in('module_id', ids.length ? ids : [0]);

  const termine = ids.length > 0 && (faits || []).length >= ids.length;

  if (!termine) {
    return (
      <div className="card" style={{ maxWidth: 640, margin: '0 auto' }}>
        <h1 style={{ fontSize: 24 }}>Certificat non disponible</h1>
        <p className="muted">Termine tous les modules de « {cours.title} » pour obtenir ton certificat.</p>
      </div>
    );
  }

  const date = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <div style={{ maxWidth: 820, margin: '0 auto' }}>
      <div className="no-print" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 14 }}>
        <ImprimerBouton />
      </div>
      <div className="certificat" style={{ background: '#fff', color: '#111', borderRadius: 18, padding: '56px 48px', textAlign: 'center', border: '10px solid #1d3bff', outline: '1px solid #1d3bff', outlineOffset: -24 }}>
        <p style={{ letterSpacing: '.3em', textTransform: 'uppercase', fontSize: 13, color: '#1d3bff', margin: 0 }}>Flash Academy</p>
        <h2 style={{ fontSize: 34, margin: '18px 0 8px', color: '#111' }}>Certificat de réussite</h2>
        <p style={{ margin: '28px 0 6px', fontSize: 16 }}>Ce certificat est attribué à</p>
        <p style={{ fontSize: 30, fontWeight: 700, margin: '4px 0 22px' }}>{profil?.name || 'Membre'}</p>
        <p style={{ fontSize: 16, margin: 0 }}>pour avoir terminé la formation</p>
        <p style={{ fontSize: 22, fontWeight: 700, margin: '8px 0 28px' }}>{cours.title}</p>
        <p style={{ fontSize: 14, color: '#555', margin: 0 }}>Délivré le {date}</p>
      </div>
      <style>{`@media print{.no-print{display:none!important}body{background:#fff}.certificat{border-width:10px}}`}</style>
    </div>
  );
}
