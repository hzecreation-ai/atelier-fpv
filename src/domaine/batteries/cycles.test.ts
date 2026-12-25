import type { Cycle } from '../modele/batterie';
import { annulerDernierCycle, compterCycles, dernierCycle } from './cycles';

function cycle(id: string, date: string, annule: 0 | 1 = 0, batterie_id = 'b1'): Cycle {
  return {
    id,
    batterie_id,
    date,
    quad_id: null,
    duree_vol_s: null,
    tension_repos_mv_par_element: null,
    annule,
  };
}

const LUNDI = '2026-12-21T10:00:00.000Z';
const MARDI = '2026-12-22T10:00:00.000Z';
const MERCREDI = '2026-12-23T10:00:00.000Z';

describe('cycles', () => {
  it.each<[string, Cycle[], number, string | null]>([
    ['aucun cycle', [], 0, null],
    ['un cycle', [cycle('a', LUNDI)], 1, 'a'],
    ['liste non triée', [cycle('b', MARDI), cycle('c', MERCREDI), cycle('a', LUNDI)], 3, 'c'],
    ['dernier déjà annulé', [cycle('a', LUNDI), cycle('b', MARDI, 1)], 1, 'a'],
    ['tous annulés', [cycle('a', LUNDI, 1)], 0, null],
    ['même date : dernier enregistré', [cycle('a', LUNDI), cycle('b', LUNDI)], 2, 'b'],
    ['autre batterie ignorée', [cycle('a', LUNDI), cycle('z', MARDI, 0, 'b2')], 1, 'a'],
    ['date illisible comptée, classée en premier', [cycle('a', LUNDI), cycle('x', '?')], 2, 'a'],
  ])('%s', (_cas, cycles, nombre, idDernier) => {
    expect(compterCycles(cycles, 'b1')).toBe(nombre);
    expect(dernierCycle(cycles, 'b1')?.id ?? null).toBe(idDernier);
  });

  it('annule le dernier sans l’effacer ni modifier la liste reçue', () => {
    const cycles = [cycle('a', LUNDI), cycle('b', MARDI), cycle('z', MERCREDI, 0, 'b2')];
    const apres = annulerDernierCycle(cycles, 'b1');
    expect(apres.map((c) => [c.id, c.annule])).toEqual([['a', 0], ['b', 1], ['z', 0]]);
    expect(cycles[1]?.annule).toBe(0);
  });

  it('annule de proche en proche, puis ne fait plus rien', () => {
    let cycles = [cycle('a', LUNDI), cycle('b', MARDI)];
    const comptes = [1, 2, 3].map(() => {
      cycles = annulerDernierCycle(cycles, 'b1');
      return compterCycles(cycles, 'b1');
    });
    expect(comptes).toEqual([1, 0, 0]);
    expect(cycles).toHaveLength(2);
  });
});
