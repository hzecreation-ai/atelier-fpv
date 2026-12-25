import { buildAvecPiece, buildComplet, buildSans, helice, moteur, tableau } from '../../../tests/jeux/builds';
import type { BuildResolu } from '../modele/build';
import type { PointPoussee } from '../modele/piece';

import { courantStationnaire } from './courant';

type Mesure = [gaz_pct: number, poussee_g: unknown, courant_a: unknown];

/** Build d'exemple (530,5 g, soit 132,625 g par moteur) avec les mesures données. */
function avecMesures(mesures: Mesure[], modifs: Partial<BuildResolu> = {}): BuildResolu {
  const points = mesures.map(([gaz_pct, poussee_g, courant_a]) => ({ gaz_pct, poussee_g, courant_a }) as PointPoussee);
  return { ...buildAvecPiece('moteur', moteur([{ ...tableau(5.1, 3.6, 3, 6, 1650), points }])), ...modifs };
}

const COURANT_ILLISIBLE = [{ role: 'moteur', donnee: 'courant_a', nom: 'Moteur 2207' }];

describe('courantStationnaire', () => {
  it.each<[string, Mesure[], number, string]>([
    // 2 + (132,625 − 100) ÷ 100 × (5 − 2) = 2,97875
    ['entre deux mesures', [[10, 100, 2], [20, 200, 5], [100, 1650, 40]], 2.97875, 'exacte'],
    ['exactement sur une mesure', [[10, 100, 2], [20, 132.625, 3.1], [100, 1650, 40]], 3.1, 'exacte'],
    ['exactement sur la première', [[20, 132.625, 3.1], [100, 1650, 40]], 3.1, 'exacte'],
    ['exactement sur la dernière', [[50, 100, 2], [100, 132.625, 3.1]], 3.1, 'exacte'],
    // 132,625 ÷ 265,25 = la moitié de 6 A
    ['sous la première mesure', [[30, 265.25, 6], [100, 1650, 40]], 3, 'approchee'],
    ['mesure à 0 % de gaz : comme sans elle', [[0, 0, 0], [30, 265.25, 6], [100, 1650, 40]], 3, 'approchee'],
    ['mesures en désordre', [[100, 1650, 40], [20, 200, 5], [10, 100, 2]], 2.97875, 'exacte'],
    ['mesure en double', [[10, 100, 2], [10, 100, 2], [20, 200, 5], [100, 1650, 40]], 2.97875, 'exacte'],
    // Courant le plus fort retenu (5 A), dans les deux ordres.
    ['même poussée, deux courants', [[10, 100, 2], [20, 200, 4], [21, 200, 5], [100, 1650, 40]], 2.97875, 'exacte'],
    ['même poussée, ordre inverse', [[10, 100, 2], [20, 200, 5], [21, 200, 4], [100, 1650, 40]], 2.97875, 'exacte'],
  ])('%s', (_cas, mesures, valeur, qualite) => {
    const courant = courantStationnaire(avecMesures(mesures));
    expect(courant).toMatchObject({ qualite, manquants: [] });
    expect(courant.valeur).toBeCloseTo(valeur, 6);
    expect(courant.alerte).toBeUndefined();
  });

  it('dit si le point est sous le tableau', () => {
    expect(courantStationnaire(avecMesures([[30, 265.25, 6], [100, 1650, 40]])).explication).toEqual({
      cle: 'cal.courant.sous_tableau',
      parametres: { nombre: 4, courant_a: 3, poussee_g: 132.625, premier_g: 265.25 },
    });
    expect(courantStationnaire(avecMesures([[10, 100, 2], [100, 1650, 40]])).explication.cle).toBe('cal.courant.interpole');
  });

  it('tableau approché : qualité « approchee » et dimension inconnue citée', () => {
    const autrePas = { ...tableau(5.1, 4, 3, 6, 1650), points: [{ gaz_pct: 10, poussee_g: 100, courant_a: 2 }, { gaz_pct: 100, poussee_g: 1650, courant_a: 40 }] };
    expect(courantStationnaire(buildAvecPiece('moteur', moteur([autrePas]))).qualite).toBe('approchee');
    expect(courantStationnaire(buildAvecPiece('helice', helice(5.1, 3.6))).manquants).toMatchObject([{ role: 'helice', donnee: 'pales' }]);
  });

  describe('trop lourd pour voler', () => {
    const attendu = { qualite: 'manquante', manquants: [], alerte: 'ne_vole_pas', explication: { cle: 'cal.courant.ne_vole_pas' } };

    it.each<[string, BuildResolu]>([
      ['poussée du tableau', avecMesures([[50, 60, 2], [100, 132.6, 5]])],
      ['poussée saisie, malgré un tableau suffisant', buildComplet({ poussee_saisie_g: 132.6 })],
      ['plein gaz mesuré deux fois : la plus faible', avecMesures([[50, 60, 2], [100, 140, 6], [100, 130, 5]])],
    ])('%s', (_cas, build) => {
      const courant = courantStationnaire(build);
      expect(courant).toMatchObject(attendu);
      expect(courant.valeur).toBeUndefined();
    });

    it('poussée égale au poids : pas d’alerte', () => {
      expect(courantStationnaire(buildComplet({ poussee_saisie_g: 132.625 })).alerte).toBeUndefined();
    });
  });

  it('poussée saisie suffisante mais tableau trop court : au-delà du tableau, sans alerte ni donnée à citer', () => {
    const courant = courantStationnaire(avecMesures([[50, 60, 2], [100, 120, 5]], { poussee_saisie_g: 1650 }));
    expect(courant).toMatchObject({
      qualite: 'manquante', manquants: [], lecture: 'au_dela_tableau',
      explication: { cle: 'cal.temps_vol.au_dela_tableau', parametres: { poussee_g: 132.625, dernier_g: 120 } },
    });
    expect(courant.valeur).toBeUndefined();
    expect(courant.alerte).toBeUndefined();
  });

  it.each([undefined, null, NaN, Infinity, 0, -5, '5'])('mesure de courant « %s » : ignorée, « approchee »', (absurde) => {
    // Sans la mesure à 150 g, il reste 100 g et 200 g.
    const courant = courantStationnaire(avecMesures([[10, 100, 2], [15, 150, absurde], [20, 200, 5], [100, 1650, 40]]));
    expect(courant.qualite).toBe('approchee');
    expect(courant.valeur).toBeCloseTo(2.97875, 6);
  });

  it.each<[string, Mesure[]]>([
    ['une seule mesure', [[100, 1650, 40]]],
    ['une seule mesure, en double', [[100, 1650, 40], [100, 1650, 40]]],
    ['aucun courant lisible', [[50, 600, NaN], [100, 1650, undefined]]],
    ['courant qui baisse quand la poussée monte', [[10, 100, 20], [20, 200, 5], [100, 1650, 40]]],
    ['courant illisible au-dessus du point cherché', [[5, 50, 1], [10, 100, 2], [100, 1650, NaN]]],
  ])('tableau inutilisable, %s : manquante', (_cas, mesures) => {
    const courant = courantStationnaire(avecMesures(mesures));
    expect(courant).toMatchObject({ qualite: 'manquante', manquants: COURANT_ILLISIBLE });
    expect(courant.valeur).toBeUndefined();
  });

  it('données absentes : citées, sans valeur', () => {
    expect(courantStationnaire(buildAvecPiece('moteur', moteur())).manquants).toEqual([{ role: 'moteur', donnee: 'poussee', nom: 'Moteur 2207' }]);
    expect(courantStationnaire(buildAvecPiece('vtx', { poids_g: 0 })).manquants).toEqual([{ role: 'vtx', donnee: 'poids_g', nom: 'VTX' }]);
    // Diamètre inconnu : aucun tableau ne peut être choisi, même avec une poussée saisie.
    const sansDiametre = { ...buildAvecPiece('helice', helice(undefined, 3.6, 3)), poussee_saisie_g: 1650 };
    expect(courantStationnaire(sansDiametre)).toMatchObject({ qualite: 'manquante', manquants: [{ role: 'helice', donnee: 'diametre_po' }] });
    expect(courantStationnaire(buildSans('moteur')).manquants).toEqual([{ role: 'moteur', donnee: 'piece' }]);
  });
});
