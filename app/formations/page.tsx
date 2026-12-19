import Link from 'next/link';
import NavPublique from '@/components/NavPublique';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Catalogue des formations', description: 'Toutes les formations Flash Academy : créer, monétiser et vendre en ligne, pas à pas.' };

// Catalogue public : visible sans connexion. Seules les miniatures et les informations de base sont affichées.
export default async function Catalogue() {
  const supabase = createClient();
  const [{ data: cours }, { data: modules }] = await Promise.all([
    supabase.from('courses').select('id, title, level, emoji, thumb').eq('statut', 'published').order('id'),
    supabase.from('modules').select('id, course_id'),
  ]);

  const nombre = (id: any) => (modules || []).filter((m: any) => String(m.course_id) === String(id)).length;

  return (
    <div className="lp" style={{ background: '#05060b', color: '#f4f5f8', minHeight: '100vh', margin: 0, padding: 'clamp(92px,11vw,120px) clamp(16px,5vw,48px) 80px' }}>
      <NavPublique />
      <div style={{ maxWidth: 1080, margin: '0 auto' }}>
        <p style={{ letterSpacing: '.16em', textTransform: 'uppercase', fontSize: 12, fontWeight: 700, color: '#4f8cff', margin: 0 }}>Catalogue</p>
        <h1 style={{ fontSize: 'clamp(30px,5vw,44px)', letterSpacing: '-.02em', margin: '10px 0 10px' }}>Toutes les formations</h1>
        <p style={{ color: '#9aa1b5', margin: '0 0 32px', maxWidth: 620, lineHeight: 1.6 }}>Choisis une formation pour découvrir son programme. Les premiers modules sont accessibles gratuitement après inscription.</p>

        {(cours || []).length === 0 && <p style={{ color: '#9aa1b5' }}>Les formations arrivent très bientôt.</p>}

        <div style={{ display: 'grid', gap: 22, gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))' }}>
          {(cours || []).map((c: any) => (
            <Link key={c.id} href={`/espace/formations/${c.id}`} style={{ display: 'block', color: 'inherit', textDecoration: 'none', background: '#0f1220', border: '1px solid rgba(255,255,255,.08)', borderRadius: 22, overflow: 'hidden', transition: 'transform .45s cubic-bezier(.22,1,.36,1), box-shadow .45s' }}>
              <div style={{ aspectRatio: '16 / 9', background: 'linear-gradient(135deg,#1d3bff,#8b5cf6)', display: 'grid', placeItems: 'center', overflow: 'hidden' }}>
                {c.thumb ? (
                  <img src={c.thumb} alt={c.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} loading="lazy" />
                ) : (
                  <span style={{ fontSize: 44 }} aria-hidden>{c.emoji || '🎓'}</span>
                )}
              </div>
              <div style={{ padding: '18px 20px 22px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 13, color: '#9aa1b5', marginBottom: 8 }}>
                  <span>{c.level || 'Tous niveaux'}</span>
                  <span>{nombre(c.id)} modules</span>
                </div>
                <h2 style={{ fontSize: 19, lineHeight: 1.25, margin: 0, letterSpacing: '-.01em' }}>{c.title}</h2>
                <span style={{ display: 'inline-block', marginTop: 14, color: '#4f8cff', fontWeight: 600, fontSize: 14 }}>Voir la formation →</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
