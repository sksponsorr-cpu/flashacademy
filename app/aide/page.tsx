import Link from 'next/link';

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
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      <p className="muted" style={{ letterSpacing: '.14em', textTransform: 'uppercase', fontSize: 12, fontWeight: 700, color: 'var(--accent)' }}>Aide</p>
      <h1>Questions fréquentes</h1>
      <p className="muted">Les réponses aux questions les plus courantes. Si tu ne trouves pas ce que tu cherches, écris-nous depuis la rubrique Messages.</p>

      <div style={{ display: 'grid', gap: 10, marginTop: 22 }}>
        {QUESTIONS.map(([q, r]) => (
          <details key={q} className="card" style={{ margin: 0 }}>
            <summary style={{ cursor: 'pointer', fontWeight: 600, listStyle: 'none' }}>{q}</summary>
            <p className="muted" style={{ margin: '12px 0 0', lineHeight: 1.6 }}>{r}</p>
          </details>
        ))}
      </div>

      <p className="muted" style={{ marginTop: 28, fontSize: 14 }}>
        Informations légales : <Link href="/mentions-legales">mentions légales</Link> · <Link href="/confidentialite">confidentialité</Link> · <Link href="/cgu">conditions d’utilisation</Link>
      </p>
    </div>
  );
}
