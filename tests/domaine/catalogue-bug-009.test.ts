/** BUG-009 : valeurs corrigées d'après la page du fabricant, pièces retirées faute de poids sûr, marques. */
import { chargerCatalogue } from '@/catalogue/chargeur';

const catalogue = chargerCatalogue();

it('Rush Tank Solo : poids du fabricant, annoncé sans câble', () => {
  expect(catalogue.pieceParId('vtx-rush-tank-solo-1-6w')).toMatchObject({
    poids_g: 12,
    source: { type: 'fabricant', reserves: ['poids_sans_cable'] },
  });
});

it('HDZero Whoop Lite : poids avec ses fils, entraxe et tension du fabricant', () => {
  expect(catalogue.pieceParId('vtx-hdzero-whoop-lite')).toMatchObject({
    poids_g: 4.9,
    caracteristiques: { s_min: 1, s_max: 3, tension_min_v: 3, tension_max_v: 12.6, entraxe_mm: [25.5, 25.5] },
    source: { type: 'fabricant' },
  });
});

it.each([
  ['chassis-axisflying-manta-5', 'Manta 5'],
  ['chassis-speedybee-master-5-v2', 'Master 5 V2'],
])('%s : plus proposé, mais toujours lisible par un ancien build', (id, nom) => {
  expect(catalogue.pieceParId(id)).toMatchObject({ id, nom, retiree: true });
  expect(catalogue.rechercher(nom, { categorie: 'chassis' }).map((piece) => piece.id)).not.toContain(id);
});

it('Master 5 V2 : n’affirme plus que le poids est sans TPU', () => {
  expect(catalogue.pieceParId('chassis-speedybee-master-5-v2')?.source.reserves).toEqual(['poids_approche']);
});

it('une même marque s’écrit d’une seule façon dans tout le catalogue', () => {
  const ecritures = new Map<string, Set<string>>();
  for (const { marque = '' } of catalogue.pieces) {
    const cle = marque.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '');
    ecritures.set(cle, (ecritures.get(cle) ?? new Set()).add(marque));
  }
  expect([...ecritures.values()].filter((formes) => formes.size > 1).map((formes) => [...formes])).toEqual([]);
});
