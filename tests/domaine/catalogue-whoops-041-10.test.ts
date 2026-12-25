/** Whoops de 65 et 75 mm (041-10) : une seule batterie ou hélice par poids, taux continu, montages publiés. */
import { chargerCatalogue } from '@/catalogue/chargeur';
import type { PieceCatalogueDe } from '@/catalogue/schema';

const WHOOPS = chargerCatalogue().pieces.filter((p) => p.classes.some((c) => c === '65mm' || c === '75mm'));

function parCategorie<C extends 'batterie' | 'helice' | 'chassis'>(categorie: C) {
  return WHOOPS.filter((p): p is PieceCatalogueDe<C> => p.categorie === categorie);
}

function piece(id: string) {
  const trouvee = WHOOPS.find((p) => p.id === id);
  if (!trouvee) throw new Error(`Whoop absent du catalogue : ${id}`);
  return trouvee;
}

// Un poids de lot (4, 5 ou 8 batteries) donnerait 20 à 45 Wh/kg ; un S faux, le double ou la moitié.
it('donne le poids d’une seule batterie : 95 à 185 Wh/kg', () => {
  const batteries = parCategorie('batterie');
  expect(batteries.length).toBeGreaterThanOrEqual(58);
  const horsPlage = batteries.flatMap((p) => {
    const { s, capacite_mah } = p.caracteristiques;
    const wh_par_kg = (Number(s) * 3.7 * Number(capacite_mah)) / Number(p.poids_g);
    return wh_par_kg >= 95 && wh_par_kg <= 185 ? [] : [`${p.id} : ${wh_par_kg.toFixed(0)} Wh/kg`];
  });
  expect(horsPlage).toEqual([]);
});

// Pages qui publient les deux taux : le plus bas est le taux continu.
it.each([
  ['batterie-betafpv-bt2-0-1s-300-30c', 30],
  ['batterie-betafpv-bt2-0-1s-550-40c', 40],
  ['batterie-newbeedrone-nitro-nectar-gold-1s-300-40c', 40],
  ['batterie-thefpv-1s-300-30c', 30],
  ['batterie-dogcom-1s-550-150c', 150],
  ['batterie-tattu-2s-hv-300-75c', 75],
])('%s : taux continu de %iC, pas la pointe', (id, c) => {
  expect(piece(id).caracteristiques).toMatchObject({ c });
});

it('donne le poids d’une seule hélice et un diamètre de whoop', () => {
  const horsPlage = parCategorie('helice').filter(
    ({ poids_g, caracteristiques: { diametre_po = 0 } }) => poids_g < 0.1 || poids_g > 0.7 || diametre_po < 1.2 || diametre_po > 1.8,
  );
  expect(horsPlage.map((p) => p.id)).toEqual([]);
});

it.each([
  ['chassis-betafpv-air65-champion', { helice_conseillee_po: 1.22, entraxe_moteur_mm: [6.6, 6.6], entraxes_pile_mm: [[25.5, 25.5]] }],
  ['chassis-betafpv-meteor65-pro-ii', { entraxe_moteur_mm: [6.6, 6.6], entraxes_pile_mm: [[26, 26]] }],
  ['chassis-newbeedrone-cockroach-v2-65-super-durable', {}],
  ['chassis-flywoo-firefly16-1s-nano-baby-v3', { helice_conseillee_po: 1.57, entraxe_moteur_mm: [6.6, 6.6], entraxes_pile_mm: [[25.5, 25.5]] }],
  ['chassis-flywoo-firefly18-1s-nano-baby-v3', { helice_conseillee_po: 1.77, entraxe_moteur_mm: [6.6, 6.6], entraxes_pile_mm: [[25.5, 25.5]] }],
  ['chassis-sub250-nf16', { helice_conseillee_po: 1.57, entraxe_moteur_mm: [6.6, 6.6], entraxes_pile_mm: [[25.5, 25.5]] }],
  ['chassis-iflight-alpha-a75', { helice_conseillee_po: 1.6, entraxes_pile_mm: [[25.5, 25.5]], formats_camera: ['nano'] }],
])('%s : seulement les montages publiés', (id, caracteristiques) => {
  expect(piece(id).caracteristiques).toEqual(caracteristiques);
});
