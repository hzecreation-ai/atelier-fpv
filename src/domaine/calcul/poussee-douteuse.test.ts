import { buildAvecPiece, buildComplet, buildSans, moteur, tableau } from '../../../tests/jeux/builds';

import { estPousseeDouteuse } from './poussee-douteuse';

/** Build d'exemple de 410 g hors châssis. */
const auPoids = (poids_g: number, tableaux: Parameters<typeof moteur>[0] = []) => {
  const { lignes } = buildAvecPiece('chassis', { poids_g: poids_g - 410 });
  return buildComplet({ lignes: lignes.map((l) => (l.role === 'moteur' ? { ...l, piece: moteur(tableaux) } : l)) });
};

describe('poussée saisie peu plausible', () => {
  it('avec un tableau : au-delà du double seulement, quel que soit le poids', () => {
    const build = auPoids(700, [tableau(5.1, 3.6, 3, 6, 1685)]);
    expect([3370, 3371].map((g) => estPousseeDouteuse(build, g))).toEqual([false, true]);
    expect(estPousseeDouteuse(auPoids(450, [tableau(5.1, 3.6, 3, 6, 1685)]), 3370)).toBe(false);
  });

  it('sans tableau : au-delà de 15:1', () => {
    expect([2625, 2626].map((g) => estPousseeDouteuse(auPoids(700), g))).toEqual([false, true]);
  });

  it('sans tableau : au-delà de 4 000 g, même pour un quad lourd ou de poids inconnu', () => {
    for (const build of [auPoids(5000), buildSans('chassis', 'helice', 'batterie')]) {
      expect([4000, 4001].map((g) => estPousseeDouteuse(build, g))).toEqual([false, true]);
    }
  });

  it('la valeur déjà saisie ne sert pas de repère', () => {
    const build = { ...auPoids(700), poussee_saisie_g: 9000 };
    expect(estPousseeDouteuse(build, 2626)).toBe(true);
  });
});
