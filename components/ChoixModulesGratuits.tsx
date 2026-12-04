// Choix du nombre de modules gratuits d'une formation (0 = tout est payant).
export const MODULES_GRATUITS_MAX = 10;

export function libelleModulesGratuits(n: number) {
  if (n === 0) return 'Aucun (tous les modules sont payants)';
  return `${n} module${n > 1 ? 's' : ''} gratuit${n > 1 ? 's' : ''}`;
}

export default function ChoixModulesGratuits({ defaut = 1 }: { defaut?: number }) {
  return (
    <>
      <label>Modules gratuits</label>
      <select name="modules_gratuits" defaultValue={defaut}>
        {Array.from({ length: MODULES_GRATUITS_MAX + 1 }, (_, n) => (
          <option key={n} value={n}>{libelleModulesGratuits(n)}</option>
        ))}
      </select>
    </>
  );
}
