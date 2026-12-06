'use client';

import { useState, useTransition } from 'react';
import { sauverNoteModule } from '@/app/espace/notes-actions';

// Notes personnelles pour le module affiché. Enregistrement explicite par bouton.
export default function NotesModule({ moduleId, initial }: { moduleId: number; initial: string }) {
  const [texte, setTexte] = useState(initial);
  const [enregistre, setEnregistre] = useState(false);
  const [erreur, setErreur] = useState('');
  const [enCours, startTransition] = useTransition();

  const enregistrer = (valeur: string) =>
    startTransition(async () => {
      setErreur('');
      setEnregistre(false);
      try {
        const fd = new FormData();
        fd.set('module_id', String(moduleId));
        fd.set('contenu', valeur);
        await sauverNoteModule(fd);
        setEnregistre(true);
      } catch (e: any) {
        setErreur(e?.message || 'Enregistrement impossible.');
      }
    });

  return (
    <div className="yt-ressources" style={{ marginTop: 16 }}>
      <h3>Mes notes</h3>
      <textarea
        value={texte}
        onChange={(e) => { setTexte(e.target.value); setEnregistre(false); }}
        maxLength={5000}
        placeholder="Écrivez vos idées, rappels et questions pour ce module…"
        style={{ width: '100%', minHeight: 110, marginTop: 8 }}
        aria-label="Notes personnelles"
      />
      <div className="row" style={{ marginTop: 8, gap: 8 }}>
        <button className="btn sm" type="button" disabled={enCours} onClick={() => enregistrer(texte)}>
          {enCours ? 'Enregistrement…' : 'Enregistrer mes notes'}
        </button>
        <button className="btn ghost sm" type="button" disabled={enCours || !texte} onClick={() => { setTexte(''); enregistrer(''); }}>
          Effacer
        </button>
        {enregistre && <span className="muted">✓ Notes enregistrées</span>}
        {erreur && <span className="muted" style={{ color: 'var(--red)' }}>{erreur}</span>}
      </div>
    </div>
  );
}
