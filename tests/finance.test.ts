import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { calculerCommissions, revenuNet, calculerScoresFormations } from '../lib/finance/commissions';
import { accesActif, dateFin } from '../lib/finance/acces';
import { filtrerVisionnages } from '../lib/finance/antifraude';

const P = { temps: 40, uniques: 25, completion: 20, likes: 5, avis: 10 };
const R = { flashacademy: 60, formateurs: 40 };
const stat = (id: number, f: string, o: Partial<any> = {}) => ({
  formationId: id, formateurId: f, tempsValideSec: 0, apprenantsUniques: 0,
  tauxCompletion: 0, likes: 0, nbAvis: 0, noteMoyenne: 0, ...o,
});

test('la répartition 60/40 est respectée', () => {
  const r = calculerCommissions({ revenuNet: 100000, repartition: R, ponderations: P, stats: [stat(1, 'a', { tempsValideSec: 10 })] });
  assert.equal(r.partFlashacademy, 60000);
  assert.equal(r.enveloppeFormateurs, 40000);
});

test('la somme des commissions ne dépasse jamais l\'enveloppe', () => {
  const stats = [
    stat(1, 'a', { tempsValideSec: 333, apprenantsUniques: 7, tauxCompletion: 0.31, likes: 3, nbAvis: 2, noteMoyenne: 4.2 }),
    stat(2, 'b', { tempsValideSec: 901, apprenantsUniques: 3, tauxCompletion: 0.8, likes: 1, nbAvis: 5, noteMoyenne: 3.1 }),
    stat(3, 'c', { tempsValideSec: 17, apprenantsUniques: 11, tauxCompletion: 0.5 }),
  ];
  for (const net of [1, 999, 12345, 1000003]) {
    const r = calculerCommissions({ revenuNet: net, repartition: R, ponderations: P, stats });
    const somme = r.lignes.reduce((a, l) => a + l.montant, 0);
    assert.ok(somme <= r.enveloppeFormateurs, `dépassement pour ${net}`);
    assert.equal(somme + r.reste, r.enveloppeFormateurs);
  }
});

test('calcul reproductible : même entrée, même résultat', () => {
  const stats = [stat(1, 'a', { tempsValideSec: 5 }), stat(2, 'b', { tempsValideSec: 9 })];
  const x = calculerCommissions({ revenuNet: 50000, repartition: R, ponderations: P, stats });
  const y = calculerCommissions({ revenuNet: 50000, repartition: R, ponderations: P, stats });
  assert.deepEqual(x, y);
});

test('un formateur sans activité ne reçoit rien', () => {
  const r = calculerCommissions({ revenuNet: 50000, repartition: R, ponderations: P, stats: [stat(1, 'a'), stat(2, 'b', { tempsValideSec: 4 })] });
  assert.equal(r.lignes.length, 1);
  assert.equal(r.lignes[0].formateurId, 'b');
});

test('pondérations et répartitions invalides sont rejetées', () => {
  assert.throws(() => calculerScoresFormations([], { ...P, temps: 50 }));
  assert.throws(() => calculerCommissions({ revenuNet: 1, repartition: { flashacademy: 50, formateurs: 40 }, ponderations: P, stats: [] }));
});

test('revenu net : frais, remboursements et ajustements, jamais négatif', () => {
  assert.equal(revenuNet({ encaisse: 1000, frais: 100, remboursements: 200, ajustements: 50 }), 750);
  assert.equal(revenuNet({ encaisse: 100, frais: 500, remboursements: 0, ajustements: 0 }), 0);
});

test('abonnement : accès selon les dates, suspension et annulation', () => {
  const debut = new Date('2026-01-01T00:00:00Z');
  const a = { debut, fin: dateFin(debut, 'mensuel') };
  assert.equal(accesActif(a, new Date('2026-01-15T00:00:00Z')), true);
  assert.equal(accesActif(a, new Date('2026-02-02T00:00:00Z')), false);
  assert.equal(accesActif({ ...a, suspendu: true }, new Date('2026-01-15T00:00:00Z')), false);
  assert.equal(accesActif(null, new Date()), false);
  assert.equal(dateFin(debut, 'annuel').getUTCFullYear(), 2027);
});

test('anti-fraude : doublons, durées impossibles et sessions excessives écartés', () => {
  const t0 = Date.UTC(2026, 0, 10, 10);
  const base = { userId: 'u', formationId: 1, moduleId: 1, dureeVideoSec: 600 };
  const { retenus, exclus } = filtrerVisionnages([
    { ...base, horodatage: t0, secondesRegardees: 300 },
    { ...base, horodatage: t0 + 60_000, secondesRegardees: 300 },          // doublon
    { ...base, horodatage: t0 + 3_600_000, secondesRegardees: 100000 },    // impossible
    { ...base, horodatage: t0 + 7_200_000, secondesRegardees: 0.1 },       // simple ouverture
    { ...base, horodatage: t0 + 7_200_000 + 1, moduleId: 2, secondesRegardees: 200 },
  ]);
  assert.equal(retenus.length, 2);
  assert.equal(exclus, 3);
  assert.ok(retenus.every((r) => r.secondesRegardees <= r.dureeVideoSec));
});
