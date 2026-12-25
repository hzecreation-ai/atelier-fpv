import { formaterGrammes, formaterRapport, lireNombre } from './nombres';

describe('lireNombre', () => {
  it.each([
    ['3,7', 3.7],
    ['3.7', 3.7],
    [' 1 250 ', 1250],
    ['1\u202F250,5', 1250.5],
    ['3,', 3],
    [',5', 0.5],
    ['0', 0],
  ])('« %s » → %d', (saisie, attendu) => expect(lireNombre(saisie)).toBe(attendu));

  it.each(['', ' ', ',', '3,7,1', '3.7,1', '-2', 'abc', '3e5', 'Infinity'])('« %s » n’est pas un nombre', (saisie) =>
    expect(lireNombre(saisie)).toBeNull(),
  );
});

it('format français : espace fine pour les milliers, virgule décimale', () => {
  expect(formaterGrammes(1250)).toBe('1\u202F250\u00A0g');
  expect(formaterRapport(7.4)).toBe('7,4:1');
  expect(formaterRapport(7)).toBe('7,0:1');
});
