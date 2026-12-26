import { arrondirDixieme, formaterDate, formaterDixieme, formaterGrammes, insecable, lireNombre } from './nombres';

it('arrondi lu = arrondi écrit, même sur un demi-dixième (173,35)', () => {
  expect(arrondirDixieme(173.35)).toBe(173.4);
  for (let i = 0; i < 20_000; i += 1) {
    const valeur = i / 20;
    expect(lireNombre(formaterDixieme(valeur))).toBe(arrondirDixieme(valeur));
  }
});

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
});

it('un nombre ne se sépare pas de ce qui le suit', () => {
  expect(insecable('whoop 65 mm · 5 pouces')).toBe('whoop 65\u00A0mm · 5\u00A0pouces');
  expect(insecable('30,5 × 30,5 mm')).toBe('30,5\u00A0×\u00A030,5\u00A0mm');
  expect(formaterDate('2026-12-25')).toBe('25\u00A0décembre 2026');
});
