import { couperAuMilieu, estCoupe } from './numero';

/** Titre de la fiche à 320 de large, police × 2. */
const PLACE = 5;

it.each(['B-07', 'B-12', 'É-01'])('« %s » : entier', (numero) => {
  expect(couperAuMilieu(numero, PLACE)).toBe(numero);
  expect(estCoupe(numero, PLACE)).toBe(false);
});

it.each([
  ['Grande batterie longue distance 01', /^Gr?.*….*01$/],
  ['Batterie 123456', /^B.*…\s?123456$/],
  ['0123456789012345', /^01.*…\d*45$/],
])('« %s » : début et fin gardés', (numero, attendu) => {
  expect(couperAuMilieu(numero, PLACE + 1)).toMatch(attendu);
  expect(estCoupe(numero, PLACE + 1)).toBe(true);
});

it('une série de 20 : 20 textes différents', () => {
  const serie = Array.from({ length: 20 }, (_, i) => `Grande batterie ${String(i + 1).padStart(2, '0')}`);
  expect(new Set(serie.map((numero) => couperAuMilieu(numero, PLACE))).size).toBe(20);
});

it('espaces en trop : rien n’est retiré qui compte', () => {
  expect(estCoupe('B  7 ', PLACE)).toBe(false);
});
