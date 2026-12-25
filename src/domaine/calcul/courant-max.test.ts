import { buildCompatible } from '../../../tests/jeux/compatibilite';

import { courantMaxMoteur } from './courant-max';

const HELICE = { diametre_po: 5.1, pas_po: 3.6, pales: 3 };
const essai = (modifs: object = {}, ...courants: unknown[]) => ({
  helice: HELICE, s: 6, points: courants.map((courant_a) => ({ gaz_pct: 100, poussee_g: 1500, courant_a })), ...modifs,
});
const courant = (poussee: unknown, autres: object = {}) => courantMaxMoteur(buildCompatible({ moteur: { poussee }, ...autres }));

const FICHE = { courant_a: 45, source: 'fiche' };

describe('courantMaxMoteur', () => {
  it('lit le courant à plein gaz du tableau, avec l’hélice et la tension du build', () => {
    expect(courant([essai({}, 38)])).toEqual({ courant_a: 38, source: 'tableau' });
  });

  it('plusieurs mesures à plein gaz : la plus élevée, par prudence', () => {
    expect(courant([essai({}, 38, 41), essai({}, 39)])).toEqual({ courant_a: 41, source: 'tableau' });
  });

  it.each<[string, unknown]>([
    ['pas de tableau', undefined],
    ['tableaux illisibles', 'aucun'],
    ['tableau null', [null]],
    ['autre nombre d’éléments', [essai({ s: 4 }, 38)]],
    ['autre diamètre', [essai({ helice: { ...HELICE, diametre_po: 5 } }, 38)]],
    ['autre pas', [essai({ helice: { ...HELICE, pas_po: 3.5 } }, 38)]],
    ['autre nombre de pales', [essai({ helice: { ...HELICE, pales: 2 } }, 38)]],
    ['hélice absente', [essai({ helice: undefined }, 38)]],
    ['sans mesure à plein gaz', [essai({ points: [{ gaz_pct: 90, poussee_g: 1200, courant_a: 30 }] })]],
    ['points illisibles', [essai({ points: 'abîmé' })]],
    ['point null', [essai({ points: [null] })]],
    ['courant illisible', [essai({}, 38, Number.NaN)]],
    ['courant négatif', [essai({}, -38)]],
  ])('%s : courant de la fiche', (_cas, poussee) => {
    expect(courant(poussee)).toEqual(FICHE);
  });

  describe('tableau sans plein gaz lisible : un minimum, s’il dépasse la fiche (45 A)', () => {
    const points = (...liste: [unknown, unknown][]) => essai({ points: liste.map(([gaz_pct, courant_a]) => ({ gaz_pct, poussee_g: 900, courant_a })) });

    it.each<[string, unknown[], unknown, object | undefined]>([
      ['au-dessus de la fiche', [points([80, 40], [90, 50])], 45, { courant_a: 50, source: 'tableau_partiel' }],
      ['égale à la fiche', [points([90, 45])], 45, FICHE],
      ['sans fiche', [points([90, 20])], undefined, { courant_a: 20, source: 'tableau_partiel' }],
      ['plein gaz illisible', [points([90, 50], [100, Number.NaN])], 45, { courant_a: 50, source: 'tableau_partiel' }],
      ['une mesure illisible sur deux', [points([80, null], [90, 50])], 45, { courant_a: 50, source: 'tableau_partiel' }],
      ['aucune mesure lisible, sans fiche', [points([90, -50])], undefined, undefined],
      ['plein gaz dans le même tableau', [points([90, 50], [100, 48])], 45, { courant_a: 48, source: 'tableau' }],
      ['plein gaz plus élevé dans un autre tableau', [points([90, 50]), essai({}, 52)], 45, { courant_a: 52, source: 'tableau' }],
      ['plein gaz plus faible dans un autre tableau', [points([90, 50]), essai({}, 48)], 45, { courant_a: 50, source: 'tableau_partiel' }],
      ['autre S', [{ ...points([90, 50]), s: 4 }], 45, FICHE],
    ])('%s', (_cas, poussee, courant_max_a, attendu) => {
      expect(courantMaxMoteur(buildCompatible({ moteur: { poussee, courant_max_a } }))).toEqual(attendu);
    });
  });

  it('hélice ou batterie incomplète : courant de la fiche', () => {
    expect(courant([essai({}, 38)], { helice: { pales: undefined } })).toEqual(FICHE);
    expect(courant([essai({}, 38)], { batterie: null })).toEqual(FICHE);
    expect(courant([essai({ s: undefined }, 38)], { batterie: { s: undefined } })).toEqual(FICHE);
  });

  it('rien de connu : indéfini', () => {
    expect(courantMaxMoteur(buildCompatible({ moteur: null }))).toBeUndefined();
  });
});
