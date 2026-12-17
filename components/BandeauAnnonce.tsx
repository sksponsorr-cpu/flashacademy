import Link from 'next/link';

type Annonce = { active?: boolean; titre?: string; texte?: string; bouton?: string; lien?: string; debut?: string | null; fin?: string | null; image?: string };
export default function BandeauAnnonce({ annonce }: { annonce: Annonce | null }) {
  if (!annonce?.active || !annonce.titre || !annonce.texte) return null;
  const now = Date.now();
  if (annonce.debut && new Date(annonce.debut).getTime() > now) return null;
  if (annonce.fin && new Date(annonce.fin).getTime() < now) return null;
  return <aside style={{ width:'min(920px,calc(100% - 32px))', margin:'18px auto', padding:14, display:'flex', alignItems:'center', gap:12, borderRadius:16, border:'1px solid rgba(79,140,255,.28)', background:'linear-gradient(110deg,rgba(79,140,255,.16),rgba(139,92,246,.12))' }}>
    {annonce.image ? <img src={annonce.image} alt="" style={{width:64,height:56,objectFit:'cover',borderRadius:10}}/> : <span aria-hidden style={{fontSize:26}}>✦</span>}
    <div style={{flex:1,minWidth:0}}><strong>{annonce.titre}</strong><p style={{margin:'3px 0 0',fontSize:13,color:'var(--muted)',lineHeight:1.4}}>{annonce.texte}</p></div>
    <Link href={annonce.lien || '/offres'} style={{padding:'9px 12px',borderRadius:999,background:'var(--accent)',color:'#fff',fontSize:13,fontWeight:700,whiteSpace:'nowrap'}}>{annonce.bouton || 'Découvrir'} →</Link>
  </aside>;
}
