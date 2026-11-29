'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import ThemeToggle from '@/components/ThemeToggle';
import { supabaseNavigateur } from '@/lib/supabase/navigateur';

// Le lien de l'email arrive avec un code (?code=) ou des jetons dans le # de l'adresse.
// Cette page lit l'un ou l'autre dans le navigateur, ouvre la session, puis enregistre le mot de passe.
export default function NouveauMotDePasse() {
  const router = useRouter();
  const [etat, setEtat] = useState<'verification' | 'pret' | 'expire'>('verification');
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    const sb = supabaseNavigateur();
    let fini = false;
    const finir = (ok: boolean) => {
      if (fini) return;
      fini = true;
      // On retire le code ou les jetons de l'adresse.
      window.history.replaceState(null, '', window.location.pathname);
      setEtat(ok ? 'pret' : 'expire');
    };

    // Supabase lit les jetons du lien et déclenche cet événement quand la session est ouverte.
    const { data: abonnement } = sb.auth.onAuthStateChange((_event, session) => {
      if (session) finir(true);
    });

    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    if (code) {
      sb.auth.exchangeCodeForSession(code).then(({ error }) => {
        if (error) finir(false);
        else finir(true);
      });
    } else {
      sb.auth.getSession().then(({ data }) => {
        if (data.session) finir(true);
      });
    }

    // Si rien ne se passe, on affiche le message au lieu de rester bloqué.
    const delai = setTimeout(() => finir(false), 8000);
    return () => {
      abonnement.subscription.unsubscribe();
      clearTimeout(delai);
    };
  }, []);

  async function enregistrer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const motdepasse = String(new FormData(e.currentTarget).get('motdepasse') || '');
    if (motdepasse.length < 8) {
      setErreur('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    setEnvoi(true);
    setErreur('');
    const { error } = await supabaseNavigateur().auth.updateUser({ password: motdepasse });
    if (error) {
      setEnvoi(false);
      setErreur('Impossible d’enregistrer le mot de passe. Refaites une demande de réinitialisation.');
      return;
    }
    router.replace('/espace');
  }

  return (
    <>
      <div className="bar">
        <Link href="/" className="logo">Flash<span>Academy</span></Link>
        <ThemeToggle />
      </div>
      <main className="auth">
        <div className="auth-head rv">
          <h1>Nouveau mot de passe</h1>
          {etat === 'verification' && <p className="muted">Vérification du lien…</p>}
          {etat === 'pret' && <p className="muted">Choisissez un mot de passe d’au moins 8 caractères.</p>}
        </div>

        {etat === 'expire' && (
          <div className="msg erreur rv">
            Ce lien a expiré ou a déjà été utilisé. <Link href="/connexion/mot-de-passe-oublie">Demander un nouveau lien</Link>
          </div>
        )}

        {erreur && <div className="msg erreur rv">{erreur}</div>}

        {etat === 'pret' && (
          <div className="card auth-card rv">
            <form onSubmit={enregistrer}>
              <label>Nouveau mot de passe</label>
              <input name="motdepasse" type="password" required minLength={8} autoComplete="new-password" />
              <button className="btn block cta" type="submit" disabled={envoi}>
                {envoi ? 'Enregistrement…' : 'Enregistrer'}
              </button>
            </form>
          </div>
        )}
      </main>
    </>
  );
}
