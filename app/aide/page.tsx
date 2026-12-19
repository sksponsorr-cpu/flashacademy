import Link from 'next/link';
import NavPublique from '@/components/NavPublique';

export const metadata = { title: 'Aide et questions fréquentes' };

const QUESTIONS = [
  ['Comment accéder à une formation ?', 'Connecte-toi, puis ouvre la formation depuis la rubrique Formations. Les premiers modules sont gratuits ; les autres sont réservés aux abonnés.'],
  ['Comment marquer un module comme terminé ?', 'Ouvre le module et clique sur « Marquer comme terminé ». Ta progression se met à jour dans « Ma progression ».'],
  ['Comment obtenir mon certificat ?', 'Termine tous les modules d’une formation. Le certificat apparaît alors dans « Ma progression », où tu peux le télécharger en PDF.'],
  ['Comment modifier ou supprimer un commentaire ?', 'Sous ton commentaire, clique sur les trois points « ⋯ », puis choisis Modifier ou Supprimer.'],
  ['Comment devenir partenaire ?', 'Ouvre « Devenir partenaire » dans le menu et suis les étapes : profil, niche, deux vidéos de preuve. L’équipe valide ta demande sous 48 heures.'],
  ['Comment fonctionnent les abonnements ?', 'Les offres sont affichées dans la rubrique Offres, avec leur prix et leurs avantages. Le paiement donne accès immédiatement après confirmation.'],
  ['Je n’arrive pas à me connecter, que faire ?', 'Vérifie ton adresse e-mail et ton mot de passe. Si tu l’as oublié, utilise « Mot de passe oublié » sur la page de connexion.'],
  ['Comment supprimer mon compte ?', 'Écris à l’équipe depuis la rubrique Messages : la demande sera traitée dans les meilleurs délais.'],
];

export default function Aide() {
  return (
    <div style={{ minHeight: '100vh', padding: 'clamp(92px,11vw,116px) clamp(16px,4vw,32px) 80px' }}>
      <NavPublique />
      <div style={{ maxWidth: 720, margin: '0 auto', display: 'grid', gap: 14 }}>
      <style>{`
        .faq-q { background: rgba(20,24,38,.55); border: 1px solid rgba(255,255,255,.10); border-radius: 14px; padding: 0; overflow: hidden; backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px); }
        .faq-q summary { cursor: pointer; list-style: none; padding: 14px 16px; font-size: 15px; line-height: 1.4; font-weight: 600; display: flex; justify-content: space-between; align-items: center; gap: 14px; }
        .faq-q summary::-webkit-details-marker { display: none; }
        .faq-q summary::after { content: '+'; font-size: 20px; line-height: 1; color: var(--accent); transition: transform .35s cubic-bezier(.22,1,.36,1); }
        .faq-q[open] summary::after { transform: rotate(45deg); }
        .faq-q p { margin: 0; padding: 0 16px 14px; font-size: 14px; line-height: 1.55; color: var(--muted); }
      `}</style>
      <div>
        <p style={{ letterSpacing: '.14em', textTransform: 'uppercase', fontSize: 12, fontWeight: 700, color: 'var(--accent)', margin: 0 }}>Aide</p>
        <h1 style={{ margin: '6px 0 8px' }}>Questions fréquentes</h1>
        <p className="muted" style={{ margin: 0 }}>Les réponses aux questions les plus courantes. Si tu ne trouves pas ta réponse, écris au support.</p>
      </div>

      <div style={{ display: 'grid', gap: 8 }}>
        {QUESTIONS.map(([q, r]) => (
          <details key={q} className="faq-q">
            <summary>{q}</summary>
            <p>{r}</p>
          </details>
        ))}
      </div>

      <Link href="/espace/support" className="card lift" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'inherit', textDecoration: 'none' }}>
        <span><strong>Écrire au support</strong><br /><small className="muted">Une question qui n’est pas dans la liste ? Réponse sous 48 heures.</small></span>
        <span style={{ fontSize: 22, color: 'var(--accent)' }}>›</span>
      </Link>

      <p className="muted" style={{ fontSize: 14, margin: 0 }}>
        Informations légales : <Link href="/mentions-legales">mentions légales</Link> · <Link href="/confidentialite">confidentialité</Link> · <Link href="/cgu">conditions d’utilisation</Link>
      </p>
      </div>
    </div>
  );
}
