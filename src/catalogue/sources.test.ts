import { FICHIERS_CATALOGUE, chargerCatalogue, creerCatalogue } from './chargeur';
import { fichierFictif, pieceMinimale } from './pieces-de-test';
import { compterParSource } from './sources';

const DATE = '2026-12-01';
const piece = (id: string, type: string, autres: object = {}) =>
  pieceMinimale('moteur', { id, source: { type, verifie_le: DATE, ...(type !== 'mesure_porteur' && { url: 'https://exemple.test/x' }) }, ...autres });

it('catalogue réel : la somme par source est le total, et chaque compte est celui des fichiers', () => {
  const { total, ...sources } = compterParSource(chargerCatalogue());
  expect(Object.values(sources).reduce((a, b) => a + b)).toBe(total);
  // Compté à part, dans les fichiers bruts.
  const brutes = Object.values(FICHIERS_CATALOGUE as Record<string, { pieces: { retiree?: boolean; source: { type: string } }[] }>)
    .flatMap(({ pieces }) => pieces)
    .filter(({ retiree }) => !retiree);
  expect(total).toBe(brutes.length);
  for (const [type, nombre] of Object.entries(sources)) {
    expect([type, nombre]).toEqual([type, brutes.filter(({ source }) => source.type === type).length]);
  }
});

it('le total est ce que montre l’écran du catalogue', () => {
  expect(compterParSource(chargerCatalogue()).total).toBe(chargerCatalogue().rechercher('').length);
});

it('pièce mesurée comptée, pièce retirée non', () => {
  const catalogue = creerCatalogue([
    fichierFictif([
      piece('a', 'fabricant'), piece('b', 'fabricant'), piece('c', 'boutique'), piece('d', 'mesure_porteur'),
      piece('e', 'boutique', { retiree: true }),
    ]),
  ]);
  expect(compterParSource(catalogue)).toEqual({ fabricant: 2, boutique: 1, mesure_porteur: 1, total: 4 });
});
