/** Whoops de 65 et 75 mm (041-10) : une seule batterie ou hélice par poids, taux continu, montages publiés. */
import { chargerCatalogue } from '@/catalogue/chargeur';
import type { PieceCatalogueDe } from '@/catalogue/schema';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { LigneBuild } from '@/domaine/modele/build';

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
  ['batterie-dogcom-1s-300-75c', 75],
  ['batterie-dogcom-1s-320-75c', 75],
  ['batterie-cnhl-pizza-1s-350-75c', 75],
  ['batterie-cnhl-ministar-1s-450-70c', 70],
  ['batterie-cnhl-ministar-hv-2s-450-70c', 70],
  ['batterie-betafpv-2s-300-45c', 45],
  ['batterie-thefpv-2s-hv-ph2-0-350-70c', 70],
  ['batterie-happymodel-1s-300-30c', 30],
  ['batterie-gnb-hv-2s-380-90c', 90],
  ['batterie-gnb-hv-2s-450-80c', 80],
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

function niveauKv(...ids: string[]) {
  const lignes = ids.map((id) => ({ role: piece(id).categorie, quantite: 1, piece: piece(id) }) as LigneBuild);
  return controlerCompatibilite({ id: 'whoop', nom: 'whoop', lignes }).find((c) => c.controle === 'kv')?.niveau;
}

// 35 mm écrit « 1.4 inch » : arrondi à 36 mm, donc jugé comme une 40 mm.
it.failing.each([
  ['batterie-dogcom-1s-300-75c', 'moteur-betafpv-0702-ii-30000kv', 'ok'],
  ['batterie-tattu-2s-hv-300-75c', 'moteur-rcinpower-gts-v3-1002-14000kv', 'non_verifie'],
])('BUG-016, hélice de 35 mm avec %s et %s : %s', (batterie, moteur, attendu) => {
  expect(niveauKv(moteur, 'helice-hqprop-ultralight-whoop-1-4x1-1x3', batterie)).toBe(attendu);
});

it('hélice de 31 mm, moteur de 30000KV en 1S : dans le repère', () => {
  expect(niveauKv('moteur-betafpv-0702-ii-30000kv', 'helice-hqprop-ultralight-whoop-1-2x1x3', 'batterie-dogcom-1s-300-75c')).toBe('ok');
});
