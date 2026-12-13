'use client';

import { useState } from 'react';
import Link from 'next/link';
import ThemeToggle from '@/components/ThemeToggle';
import Icone from '@/components/Icone';
import { initiale } from '@/lib/access';

type Categorie = { slug: string; nom: string; emoji: string };
type Props = { categories: Categorie[]; acces: boolean; admin: boolean; partenaire: boolean; nom: string; photo: string };

export default function Menu({ categories, acces, admin, partenaire, nom, photo }: Props) {
  const [ouvert, setOuvert] = useState(false);
  const fermer = () => setOuvert(false);

  const lien = (href: string, icone: string, libelle: string, verrouille = false) => (
    <Link key={href + libelle} href={href} onClick={fermer} className="nav-item">
      <span className="ico"><Icone e={icone} /></span>
      {libelle}
      {verrouille && !acces && <span className="lock">🔒</span>}
    </Link>
  );

  return (
    <>
      <div className="bar">
        <button className={`burger ${ouvert ? 'open' : ''}`} onClick={() => setOuvert(!ouvert)} aria-label="Menu">
          <i /><i /><i />
        </button>
        <Link href="/espace" className="logo">Flash<span>Academy</span></Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
          <ThemeToggle />
          <Link href="/espace/profil" aria-label="Mon profil">
            <div className="avatar" style={photo ? { backgroundImage: `url('${photo}')` } : {}}>
              {photo ? '' : initiale(nom)}
            </div>
          </Link>
        </div>
      </div>

      <div className={`overlay ${ouvert ? 'open' : ''}`} onClick={fermer} />

      <nav className={`drawer ${ouvert ? 'open' : ''}`}>

        <h4>Espace formation</h4>
        {categories.map((c) => lien(`/espace/formations/categorie/${c.slug}`, c.emoji, c.nom))}
        {lien('/espace/formations', '🔎', 'Rechercher une niche')}


        <h4>Ressources</h4>
        {lien('/espace/recettes/videos', '🍲', 'Recettes')}

        <h4>Agence Ami</h4>
        {lien('/espace/ami', '🤖', 'Poser une question', true)}
        {admin && lien('/espace/ami/admin', '🧠', 'Consignes Ami')}

        <h4>Abonnement</h4>
        {lien('/espace/offres', '✨', 'Offres')}

        {partenaire && <h4>Espace partenaire</h4>}
        {partenaire && lien('/espace/partenaire', '💼', 'Mon espace partenaire')}
        {!partenaire && lien('/espace/devenir-partenaire', '🚀', 'Devenir partenaire')}

        {admin && <h4>Administration</h4>}
        {admin && lien('/espace/admin', '🛠️', 'Bureau administrateur')}
        {admin && lien('/espace/admin/partenaires', '📋', 'Demandes partenaires')}
        {admin && lien('/espace/admin/commissions', '💰', 'Clôture des revenus')}
        {admin && lien('/espace/admin/support', '💬', 'Messages du support')}
        {admin && lien('/espace/admin/retraits', '💸', 'Retraits à traiter')}

        <h4>Compte</h4>
        {lien('/espace/progression', '📈', 'Ma progression')}
        {partenaire && lien('/espace/formateur/statistiques', '📊', 'Mes statistiques formateur')}
        {partenaire && lien('/espace/partenaire/retraits', '💸', 'Retirer mes gains')}
        {lien('/aide', '❔', 'Aide et FAQ')}
        <Link href="/espace/support" onClick={fermer} className="support-carte" aria-label="Contacter le support">
          <span className="support-ico" aria-hidden>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" /></svg>
          </span>
          <span>
            <strong>Contacter le support</strong>
            <small>Une question ? Nous répondons rapidement.</small>
          </span>
          <span className="support-fleche" aria-hidden>›</span>
        </Link>
        <a href="/deconnexion" className="nav-item">
          <span className="ico"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></svg></span>Se déconnecter
        </a>
      </nav>
    </>
  );
}
