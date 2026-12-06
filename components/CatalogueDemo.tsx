'use client';

import { useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import '@/app/demo-apprenant.css';
import { basculerFavori } from '@/app/espace/favoris-actions';

export type CoursCatalogue = {
  id: number;
  title: string;
  cat: string;          // catégorie réelle (categories.nom)
  niche: string;        // niche réelle (niches.nom)
  teacher: string;      // nom du formateur (profiles.name)
  level: string;
  modules: number;
  minutes: number;      // somme des durées des modules, si connue
  pct: number;          // progression de la personne connectée, 0 à 100
  fav: boolean;
  created: number;      // date de création (ms), pour le tri « Récemment ajoutées »
  apprenants: number;   // nombre d'apprenants distincts (fonction serveur, sans identité)
  desc: string;
};

const coverClass = (id: number) => (id % 4 === 2 ? 'c2' : id % 4 === 3 ? 'c3' : id % 4 === 0 ? 'c4' : '');

export default function CatalogueDemo({ courses, categories }: { courses: CoursCatalogue[]; categories: string[] }) {
  const [q, setQ] = useState('');
  const [tri, setTri] = useState<'pop' | 'az' | 'new'>('pop');
  const [cat, setCat] = useState('Toutes');
  const [favs, setFavs] = useState<Record<number, boolean>>(
    Object.fromEntries(courses.map((c) => [c.id, c.fav]))
  );
  const [, startTransition] = useTransition();

  const liste = useMemo(() => {
    const k = q.trim().toLowerCase();
    const arr = courses.filter(
      (c) =>
        (cat === 'Toutes' || c.cat === cat) &&
        (`${c.title} ${c.desc} ${c.teacher} ${c.cat} ${c.niche}`).toLowerCase().includes(k)
    );
    if (tri === 'pop') arr.sort((a, b) => b.apprenants - a.apprenants);
    if (tri === 'az') arr.sort((a, b) => a.title.localeCompare(b.title, 'fr'));
    if (tri === 'new') arr.sort((a, b) => b.created - a.created);
    return arr;
  }, [courses, q, tri, cat]);

  const toggleFav = (id: number) => {
    const suivant = !favs[id];
    setFavs((f) => ({ ...f, [id]: suivant }));
    startTransition(async () => {
      const fd = new FormData();
      fd.set('course_id', String(id));
      try {
        await basculerFavori(fd);
      } catch {
        setFavs((f) => ({ ...f, [id]: !suivant })); // retour arrière si l'enregistrement échoue
      }
    });
  };

  return (
    <div className="fa-demo">
      <div className="pagehead">
        <div>
          <div className="eyebrow">Apprenez à votre rythme</div>
          <h1>Explorez votre potentiel.</h1>
          <div className="muted">Toutes vos formations, dans un seul espace.</div>
        </div>
        <span className="muted">Abonnement actif</span>
      </div>

      <div className="searchrow">
        <input
          className="field search"
          placeholder="⌕  Rechercher une formation, un sujet…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select className="field" value={tri} onChange={(e) => setTri(e.target.value as 'pop' | 'az' | 'new')}>
          <option value="pop">Les plus populaires</option>
          <option value="new">Récemment ajoutées</option>
          <option value="az">Nom : A à Z</option>
        </select>
      </div>

      <div className="chips">
        {['Toutes', ...categories].map((c) => (
          <button key={c} className={`chip ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>
            {c}
          </button>
        ))}
      </div>

      <div className="grid">
        {liste.map((c) => (
          <article key={c.id} className="course">
            <div className={`cover ${coverClass(c.id)}`}>
              <span className="tag">{c.cat}</span>
            </div>
            <div className="coursebody">
              <div className="muted" style={{ fontSize: 11 }}>{c.teacher}</div>
              <h3>{c.title}</h3>
              <p>{c.desc}</p>
              <div className="meta">
                <span>▤ {c.modules} modules</span>
                <span>◷ {c.minutes ? `${Math.max(1, Math.round(c.minutes / 60))} h` : '—'}</span>
                <span>{c.pct} %</span>
              </div>
              <div className="courseactions">
                <Link className="btn primary" href={`/espace/formations/${c.id}`}>Voir la formation</Link>
                <button className="btn" onClick={() => toggleFav(c.id)} aria-pressed={!!favs[c.id]} aria-label="Favori">
                  {favs[c.id] ? '♥' : '♡'}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      {liste.length === 0 && <div className="empty" style={{ marginTop: 16 }}>Aucune formation ne correspond à votre recherche.</div>}
    </div>
  );
}
