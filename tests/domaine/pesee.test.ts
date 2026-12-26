/** Écart de la pesée et « pesé avec la batterie ? » (ticket 021), sur les poids de la maquette : 494,2 et 697,2 g. */
import { ecartPesee, semblePeseAvecBatterie } from '@/domaine/calcul/pesee';
import type { PoidsTotal } from '@/domaine/calcul/poids';

const estimation = (valeur?: number) =>
  ({ valeur, qualite: valeur === undefined ? 'manquante' : 'exacte', manquants: [], explication: { cle: '', parametres: {} } }) as const;
const poids = (sans?: number, avec?: number): PoidsTotal => ({
  sansBatterie: estimation(sans),
  avecBatterie: estimation(avec),
  rolesNonComptes: [],
});

it.each([
  [512, 494.2, 17.8],
  [480, 494.2, -14.2],
  [494.2, 494.2, 0],
  // Écrits « 494,2 » tous les deux : pas d'écart de 0,1.
  [494.24, 494.16, 0],
  // Écrits « 512 » et « 494,3 ».
  [512, 494.25, 17.7],
  [0.3, 0.1, 0.2],
])('pesé %s, calculé %s : %s', (pese, calcule, ecart) => {
  expect(ecartPesee(pese, calcule)).toBe(ecart);
});

it.each([
  [595, false],
  [595.7, false],
  [595.8, true],
  [596, true],
  [697.2, true],
  [715, true],
  [798, true],
  [798.6, true],
  [798.7, false],
  [799, false],
])('batterie de 203 g, %s g saisis : %s', (saisie, attendu) => {
  expect(semblePeseAvecBatterie(saisie, poids(494.2, 697.2))).toBe(attendu);
});

it('batterie de moins de 50 g, ou absente : jamais ; 50 g : oui', () => {
  expect(semblePeseAvecBatterie(543.2, poids(494.2, 543.2))).toBe(false);
  expect(semblePeseAvecBatterie(544.2, poids(494.2, 544.2))).toBe(true);
  expect(semblePeseAvecBatterie(494.2, poids(494.2))).toBe(false);
  expect(semblePeseAvecBatterie(494.2, poids())).toBe(false);
});
