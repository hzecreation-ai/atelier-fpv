import { estVisible, VISIBLE_EN_VERSION_DIFFUSEE, type Fonction } from './fonctions';

const fonctions = Object.keys(VISIBLE_EN_VERSION_DIFFUSEE) as Fonction[];

describe('fonctions cachées (ADR 0010)', () => {
  it.each(fonctions)('« %s » est visible en mode développement', (fonction) => {
    expect(estVisible(fonction, true)).toBe(true);
  });

  it.each(fonctions)('« %s » suit son interrupteur dans une version diffusée', (fonction) => {
    expect(estVisible(fonction, false)).toBe(VISIBLE_EN_VERSION_DIFFUSEE[fonction]);
  });

  it('montre le calculateur (019), l’atelier (023) et les batteries (030) ; la sauvegarde reste cachée', () => {
    expect(fonctions.filter((f) => estVisible(f, false))).toEqual(['calculateur', 'atelier', 'batteries']);
  });
});
