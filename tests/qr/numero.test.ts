/**
 * @jest-environment node
 *
 * Texte imprimé sous un QR code (ticket 025, réponse 3 du PO) : la fin d'un numéro long n'est jamais perdue.
 */
import { tailleNumero, texteImprime, textesEnDouble } from '@/qr/numero';

const chiffres_mm = (numero: string) => tailleNumero(texteImprime(numero)) * 0.71;

it.each(['B-01', 'Longue-12', 'É-01', '🔋 12', '<b>&"'])('%s : inchangé, sans « … »', (numero) => {
  expect(texteImprime(numero)).toBe(numero);
});

it('réduit de 3 à 2 mm avant de couper', () => {
  expect(chiffres_mm('B-08')).toBeCloseTo(3);
  expect(chiffres_mm('Longue-08')).toBeGreaterThan(2);
  expect(chiffres_mm('Longue-08')).toBeLessThan(3);
  expect(chiffres_mm('Batterie du gros quad numéro 14')).toBeGreaterThanOrEqual(2 - 1e-9);
});

it('« CNHL MiniStar 08 » et « 09 » : deux textes, leur début et leurs chiffres', () => {
  const [a, b] = ['CNHL MiniStar 08', 'CNHL MiniStar 09'].map(texteImprime);
  expect(a).toMatch(/^CN.*….*08$/);
  expect(b).toMatch(/^CN.*….*09$/);
});

it.each(['Batterie longue distance ', 'WWWWWWWWWWWW', '0123456789012345-'])('série de 20 en « %s » : 20 textes différents', (debut) => {
  const serie = Array.from({ length: 20 }, (_, i) => `${debut}${String(i + 1).padStart(2, '0')}`);
  expect(new Set(serie.map(texteImprime)).size).toBe(20);
  expect(textesEnDouble(serie.map((numero) => ({ numero })))).toEqual([]);
});

it('tous les chiffres de la fin restent tant qu’ils tiennent', () => {
  expect(texteImprime('Batterie 1234567')).toMatch(/^B.*…\s?1234567$/);
});

it('les lettres larges comptent pour leur vraie largeur : le texte tient sans être coupé à l’impression', () => {
  expect(texteImprime('m'.repeat(10))).toBe('mm…mmm');
  expect(texteImprime('w'.repeat(10))).toBe('ww…www');
});

it('seulement des chiffres, trop longs : « … » au milieu, les deux bouts restent', () => {
  const texte = texteImprime('0123456789012345');
  expect(texte).toMatch(/^\d+…\d+$/);
  const [debut, fin] = texte.split('…');
  expect('0123456789012345'.startsWith(debut) && '0123456789012345'.endsWith(fin)).toBe(true);
  expect(Math.abs(debut.length - fin.length)).toBeLessThanOrEqual(1);
});

it.each([
  ['accents séparés', 'e\u0323\u0301', 40],
  ['famille', '👨‍👩‍👧', 9],
  ['teinte', '👍🏽', 9],
  ['drapeau', '🇫🇷', 9],
  ['touche', '1️⃣', 20],
])('signe composé jamais coupé en deux : %s', (_, signe, nombre) => {
  const texte = texteImprime(signe.repeat(nombre));
  expect(texte).toContain('…');
  const compose = signe.normalize('NFC');
  for (const bout of texte.split('…')) expect(bout.split(compose).join('')).toBe('');
});

it('espaces en trop et signes invisibles : retirés, comme à l’impression', () => {
  expect(texteImprime('  B \n 1\u200B\u202E ')).toBe('B 1');
});

it('textes en double : chacun une fois, même si les numéros diffèrent', () => {
  const liste = ['B-01', 'Rouge 1 longue distance', 'B-01', 'B-02', 'Rouge 2 longue distance', 'B-01 ', 'B-1'].map((numero) => ({ numero }));
  expect(textesEnDouble(liste)).toEqual(['B-01', texteImprime('Rouge 1 longue distance')]);
});

it('emojis et touches comptés à leur vraie largeur : la ligne tient sans la coupure de secours', () => {
  expect(texteImprime(`${'1️⃣'.repeat(8)} 07`)).toMatch(/^(1️⃣)+…(1️⃣)* 07$/);
  expect(texteImprime(`${'🔋'.repeat(6)} 01`)).toBe('🔋…🔋 01');
});

it('césure invisible : même texte imprimé, donc signalé', () => {
  expect(textesEnDouble([{ numero: 'B-01' }, { numero: 'B\u00AD-01' }])).toEqual(['B-01']);
});

it('des numéros qui ne diffèrent qu’au milieu : signalés ; par la casse ou le dernier chiffre : non', () => {
  const doubles = (...numeros: string[]) => textesEnDouble(numeros.map((numero) => ({ numero })));
  expect(doubles('Tattu R-Line 01 6S 1300', 'Tattu R-Line 02 6S 1300')).toHaveLength(1);
  expect(doubles('12345678901234567890', '12345678991234567890')).toHaveLength(1);
  expect(doubles('B-01', 'b-01', 'B-02', '12345678901234567890', '12345678901234567891')).toEqual([]);
});
