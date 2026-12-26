import { numeroInsecable, sansLiant } from './textes';

const LIANT = '\u2060';

it.each([
  ['B-07', `B${LIANT}-${LIANT}07`],
  ['A-B-1', `A${LIANT}-${LIANT}B${LIANT}-${LIANT}1`],
  ['Rouge-1234', `Rouge${LIANT}-${LIANT}1234`], // 10 signes
])('« %s » : ne se coupe plus au trait d’union', (numero, attendu) => {
  expect(numeroInsecable(numero)).toBe(attendu);
  expect(sansLiant(attendu)).toBe(numero);
});

it.each(['Rouge-12345', 'Grande batterie-01', 'B07', ''])('« %s » : inchangé (plus de 10 signes, ou sans trait d’union)', (numero) => {
  expect(numeroInsecable(numero)).toBe(numero);
});

it('un emoji compte pour un signe', () => {
  expect(numeroInsecable('🔋🔋🔋🔋🔋🔋-07')).toContain(LIANT);
});
