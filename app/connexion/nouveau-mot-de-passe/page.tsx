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
    const params = new URLSearchParams(window.location.search);
    const jetons = new URLSearchParams(window.location.hash.slice(1));
    const code = params.get('code');
    const accessToken = jetons.get('access_token');
    const refreshToken = jetons.get('refresh_token');

    (async () => {
      let ok = false;
      if (code) {
        const { error } = await sb.auth.exchangeCodeForSession(code);
        ok = !error;
      } else if (accessToken && refreshToken) {
        const { error } = await sb.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
        ok = !error;
      } else {
        const { data } = await sb.auth.getSession();
        ok = !!data.session;
      }
      // On retire le code ou les jetons de l'adresse, pour ne pas les garder dans l'historique.
      window.history.replaceState(null, '', window.location.pathname);
      setEtat(ok ? 'pret' : 'expire');
    })();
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
