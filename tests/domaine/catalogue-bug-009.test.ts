/** BUG-009 : valeurs corrigées d'après la page du fabricant, châssis tranchés par le PO, marques. */
import { chargerCatalogue } from '@/catalogue/chargeur';

const catalogue = chargerCatalogue();

it('Rush Tank Solo : poids du fabricant, annoncé sans câble', () => {
  expect(catalogue.pieceParId('vtx-rush-tank-solo-1-6w')).toMatchObject({
    poids_g: 12,
    source: { type: 'fabricant', reserves: ['poids_sans_cable'] },
  });
});

it('HDZero Whoop Lite : poids avec ses fils ; entraxe et tension absents, publiés seulement pour le V2', () => {
  const piece = catalogue.pieceParId('vtx-hdzero-whoop-lite');
  expect(piece).toMatchObject({ poids_g: 4.9, source: { type: 'fabricant' } });
  // Égalité stricte : ni `entraxe_mm`, ni `tension_min_v`, ni `tension_max_v`.
  expect(piece?.caracteristiques).toStrictEqual({ s_min: 1, s_max: 3 });
});

it.each([
  ['chassis-axisflying-manta-5', 'Manta 5', 175, ['poids_avec_tpu', 'poids_approche']],
  ['chassis-speedybee-master-5-v2', 'Master 5 V2', 140, ['poids_approche']],
])('%s : toujours proposé, avec le poids et les réserves fixés par le PO', (id, nom, poids_g, reserves) => {
  const piece = catalogue.pieceParId(id);
  expect(piece).toMatchObject({ nom, poids_g, caracteristiques: { entraxe_moteur_mm: [16, 16] } });
  expect(piece?.source.reserves).toEqual(reserves);
  expect(piece).not.toHaveProperty('retiree');
  expect(catalogue.rechercher(nom, { categorie: 'chassis' }).map((trouvee) => trouvee.id)).toContain(id);
});

it('une même marque s’écrit d’une seule façon dans tout le catalogue', () => {
  const ecritures = new Map<string, Set<string>>();
  for (const { marque = '' } of catalogue.pieces) {
    const cle = marque.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '');
    ecritures.set(cle, (ecritures.get(cle) ?? new Set()).add(marque));
  }
  expect([...ecritures.values()].filter((formes) => formes.size > 1).map((formes) => [...formes])).toEqual([]);
});
