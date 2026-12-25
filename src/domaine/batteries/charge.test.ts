import type { Cycle, EvenementBatterie } from '../modele/batterie';
import { chargeeDepuis, dateNouvelleAction } from './charge';
import { annulerDernierCycle } from './cycles';

const heure = (h: number) => `2026-12-21T${String(h).padStart(2, '0')}:00:00.000Z`;

function evenement(
  type: EvenementBatterie['type'],
  date: string,
  batterie_id = 'b1',
): EvenementBatterie {
  return { id: `${type}-${date}`, batterie_id, date, type, valeur: null };
}

function cycle(date: string, annule: 0 | 1 = 0, batterie_id = 'b1'): Cycle {
  return {
    id: `cycle-${date}`,
    batterie_id,
    date,
    quad_id: null,
    duree_vol_s: null,
    tension_repos_mv_par_element: null,
    annule,
  };
}

/** Rejoue des actions, une par heure à partir de 8 h, et rend `chargee_depuis` à la fin. */
function rejouer(actions: ('chargee' | 'stockage' | '+1' | '-1')[]): string | null {
  const evenements: EvenementBatterie[] = [];
  let cycles: Cycle[] = [];
  actions.forEach((action, i) => {
    if (action === '+1') cycles.push(cycle(heure(8 + i)));
    else if (action === '-1') cycles = annulerDernierCycle(cycles, 'b1');
    else evenements.push(evenement(action, heure(8 + i)));
  });
  return chargeeDepuis(evenements, cycles, 'b1');
}

describe('dateNouvelleAction', () => {
  const MAINTENANT = heure(12);
  const APRES_15H = '2026-12-21T15:00:00.001Z';

  it.each<[string, EvenementBatterie[], Cycle[], string]>([
    ['aucune action', [], [], MAINTENANT],
    ['actions passées', [evenement('chargee', heure(8))], [cycle(heure(9))], MAINTENANT],
    ['même milliseconde', [evenement('chargee', MAINTENANT)], [], '2026-12-21T12:00:00.001Z'],
    ['marquage plus tardif', [evenement('stockage', heure(15))], [cycle(heure(14))], APRES_15H],
    ['cycle plus tardif, liste en désordre', [], [cycle(heure(15)), cycle(heure(13))], APRES_15H],
    ['cycle annulé : ne compte pas', [], [cycle(heure(15), 1)], MAINTENANT],
    ['changement d’état : ne compte pas', [evenement('etat', heure(15))], [], MAINTENANT],
    ['autre batterie', [evenement('chargee', heure(15), 'b2')], [cycle(heure(15), 0, 'b2')], MAINTENANT],
    ['date illisible ignorée', [evenement('chargee', 'hier')], [cycle('')], MAINTENANT],
    ['autre fuseau : instants comparés', [evenement('chargee', '2026-12-21T13:30:00+02:00')], [], MAINTENANT],
  ])('%s', (_cas, evenements, cycles, attendu) => {
    expect(dateNouvelleAction(evenements, cycles, 'b1', MAINTENANT)).toBe(attendu);
  });
});

describe('chargeeDepuis', () => {
  it.each<[Parameters<typeof rejouer>[0], string | null]>([
    [[], null],
    [['+1'], null],
    [['chargee'], heure(8)],
    [['chargee', 'stockage'], null],
    [['stockage', 'chargee'], heure(9)],
    [['chargee', '+1'], null],
    [['chargee', '+1', '-1'], heure(8)],
    [['chargee', '+1', 'chargee', '-1'], heure(10)],
    [['chargee', '+1', 'stockage', '-1'], null],
    [['chargee', '+1', '+1', '-1'], null],
    [['chargee', '+1', '+1', '-1', '-1'], heure(8)],
    [['+1', 'chargee', '-1'], heure(9)],
  ])('%j → %s', (actions, attendu) => {
    expect(rejouer(actions)).toBe(attendu);
  });

  it.each<[string, EvenementBatterie[], Cycle[], string | null]>([
    ['cycle à la même date que la charge : reste chargée', [evenement('chargee', heure(8))], [cycle(heure(8))], heure(8)],
    ['marquages à la même date : le dernier enregistré', [evenement('chargee', heure(8)), evenement('stockage', heure(8))], [], null],
    ['événements non triés', [evenement('chargee', heure(9)), evenement('stockage', heure(8))], [], heure(9)],
    ['changement d’état ignoré', [evenement('chargee', heure(8)), evenement('etat', heure(9))], [], heure(8)],
    ['autre batterie ignorée', [evenement('chargee', heure(8)), evenement('stockage', heure(9), 'b2')], [cycle(heure(9), 0, 'b2')], heure(8)],
    ['dates illisibles ignorées', [evenement('chargee', heure(8)), evenement('stockage', '?')], [cycle('?')], heure(8)],
  ])('%s', (_cas, evenements, cycles, attendu) => {
    expect(chargeeDepuis(evenements, cycles, 'b1')).toBe(attendu);
  });
});

describe('chargeeDepuis : suites longues (revue + QA)', () => {
  it.each<[Parameters<typeof rejouer>[0], string | null]>([
    [['chargee', '+1', '-1', '-1', 'stockage'], null],
    [['+1', '+1', 'chargee', '+1', '-1', '-1', '-1', '-1'], heure(10)],
    [['chargee', '-1', '+1'], null],
    [['chargee', 'chargee', '+1', '-1'], heure(9)],
    [['chargee', '+1', 'chargee', '+1', '-1', '-1'], heure(10)],
  ])('%j → %s', (actions, attendu) => {
    expect(rejouer(actions)).toBe(attendu);
  });

  it('suit un simple compteur « cycles depuis le dernier marquage » sur toutes les suites de 7 actions', () => {
    const ACTIONS = ['chargee', 'stockage', '+1', '-1'] as const;
    for (let n = 0; n < 4 ** 7; n += 1) {
      const actions = Array.from({ length: 7 }, (_, i) => ACTIONS[Math.floor(n / 4 ** i) % 4]!);
      let marque: string | null = null;
      let cyclesDepuis = 0;
      actions.forEach((action, i) => {
        if (action === '+1') cyclesDepuis += 1;
        else if (action === '-1') cyclesDepuis = Math.max(0, cyclesDepuis - 1);
        else {
          marque = action === 'chargee' ? heure(8 + i) : null;
          cyclesDepuis = 0;
        }
      });
      const obtenu = rejouer(actions);
      if (obtenu !== (cyclesDepuis === 0 ? marque : null)) {
        throw new Error(`${actions.join(' ')} → ${obtenu}`);
      }
    }
  });
});
