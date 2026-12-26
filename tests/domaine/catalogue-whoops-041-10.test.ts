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

it('BUG-017 : chaque châssis de whoop accepte l’hélice de sa taille, écrite des deux façons', () => {
  const ECRITURES = [[1.2, 1.22], [1.38, 1.4], [1.57, 1.6], [1.77, 1.8]];
  const helices = WHOOPS.filter((p): p is PieceCatalogueDe<'helice'> => p.categorie === 'helice');
  const chassis = WHOOPS.filter((p): p is PieceCatalogueDe<'chassis'> => p.categorie === 'chassis').flatMap((p) => {
    const { helice_max_po, helice_conseillee_po } = p.caracteristiques;
    const taille = helice_max_po ?? helice_conseillee_po;
    return taille ? [{ id: p.id, ecritures: ECRITURES.find((e) => e.includes(taille)) ?? [] }] : [];
  });
  expect(chassis).toHaveLength(15);
  for (const { id, ecritures } of chassis) {
    for (const diametre of ecritures) {
      const helice = helices.find((h) => h.caracteristiques.diametre_po === diametre);
      expect([id, diametre, helice && niveaux(id, helice.id).helice]).toEqual([id, diametre, 'ok']);
    }
    expect([id, ecritures.length]).toEqual([id, 2]);
  }
});

function niveaux(...ids: string[]) {
  const lignes = ids.map((id) => ({ role: piece(id).categorie, quantite: 1, piece: piece(id) }) as LigneBuild);
  const controles = controlerCompatibilite({ id: 'whoop', nom: 'whoop', lignes });
  return Object.fromEntries(controles.map((c) => [c.controle, c.niveau]));
}

const niveauKv = (...ids: string[]) => niveaux(...ids).kv;

// 35 mm écrit « 1.4 inch » : 35,56 mm, à lire 35 mm et non 36.
it.each([
  // « ok » au BUG-016, corrigé au BUG-018 : au-dessus du repère des 40 mm, celui des 31 mm ne suffit pas.
  ['batterie-dogcom-1s-300-75c', 'moteur-betafpv-0702-ii-30000kv', 'non_verifie'],
  ['batterie-dogcom-1s-300-75c', 'moteur-betafpv-0702-freestyle-2026-25000kv', 'ok'],
  ['batterie-dogcom-1s-300-75c', 'moteur-betafpv-0702-champion-2026-36000kv', 'orange'],
  ['batterie-tattu-2s-hv-300-75c', 'moteur-rcinpower-gts-v3-1002-14000kv', 'non_verifie'],
])('BUG-016, hélice de 35 mm avec %s et %s : %s', (batterie, moteur, attendu) => {
  expect(niveauKv(moteur, 'helice-hqprop-ultralight-whoop-1-4x1-1x3', batterie)).toBe(attendu);
});

// 45 mm écrit « 1.8 inch » : 45,72 mm. Alertes du repère des 40 mm, sans jamais « ok » (BUG-018).
it.each([
  ['batterie-dogcom-1s-300-75c', 'moteur-betafpv-1102-freestyle-2026-21000kv', 'non_verifie'],
  ...['moteur-vci-0702-pro-db-23000kv', 'moteur-betafpv-0702-freestyle-2026-25000kv', 'moteur-t-motor-m0703-19000kv', 'moteur-happymodel-ex0802-19000kv']
    .map((moteur) => ['batterie-dogcom-1s-300-75c', moteur, 'non_verifie']),
  ['batterie-dogcom-1s-300-75c', 'moteur-betafpv-0702-ii-30000kv', 'orange'],
  ['batterie-dogcom-1s-300-75c', 'moteur-betafpv-0702-champion-2026-36000kv', 'rouge'],
  ['batterie-tattu-2s-hv-300-75c', 'moteur-rcinpower-gts-v3-1002-14000kv', 'non_verifie'],
  ['batterie-tattu-2s-hv-300-75c', 'moteur-rcinpower-gts-v3-1003-10000kv', 'non_verifie'],
  ['batterie-tattu-2s-hv-300-75c', 'moteur-t-motor-m1002-18000kv', 'rouge'],
])('BUG-016, hélice de 45 mm avec %s et %s : %s', (batterie, moteur, attendu) => {
  expect(niveauKv(moteur, 'helice-hqprop-ultralight-whoop-1-8x1-1x3', batterie)).toBe(attendu);
});

it.each([
  ['moteur-vci-0702-pro-db-23000kv', 'non_verifie'],
  ['moteur-t-motor-m0703-19000kv', 'non_verifie'],
  ['moteur-happymodel-ex0802-19000kv', 'ok'],
])('BUG-018, hélice de 40 mm en 1S avec %s : %s', (moteur, attendu) => {
  expect(niveauKv(moteur, 'helice-hqprop-ultralight-whoop-40mm-x3', 'batterie-dogcom-1s-300-75c')).toBe(attendu);
});

it('BUG-018 : chaque moteur 06xx ou 07xx du catalogue a sa taille, sans laquelle le contrôle KV ne le reconnaît pas', () => {
  const moteurs = WHOOPS.filter((p): p is PieceCatalogueDe<'moteur'> => p.categorie === 'moteur');
  expect(moteurs.filter((m) => !m.caracteristiques.taille).map((m) => m.id)).toEqual([]);
});

it.each(['moteur-newbeedrone-flow-0702-29000kv', 'moteur-newbeedrone-flow-0802-27000kv'])(
  'BUG-018, %s, sans nombre de S publié : orange en 2S avec une 31 ou une 35 mm, écrites des deux façons',
  (moteur) => {
    const helices = WHOOPS.filter((p): p is PieceCatalogueDe<'helice'> => p.categorie === 'helice')
      .filter((h) => [1.2, 1.22, 1.38, 1.4].includes(h.caracteristiques.diametre_po ?? 0));
    expect(new Set(helices.map((h) => h.caracteristiques.diametre_po)).size).toBe(4);
    for (const { id } of helices) {
      expect([id, niveauKv(moteur, id, 'batterie-tattu-2s-hv-300-75c')]).toEqual([id, 'orange']);
    }
  },
);

it('hélice de 35 mm en 2S, jamais « ok » : un moteur annoncé 1S reste en rouge au contrôle des éléments', () => {
  const moteurs = WHOOPS.filter((p): p is PieceCatalogueDe<'moteur'> => p.categorie === 'moteur' && p.caracteristiques.s_max === 1);
  expect(moteurs.length).toBeGreaterThan(20);
  for (const { id, caracteristiques } of moteurs) {
    const { kv, elements } = niveaux(id, 'helice-gemfan-35mm-3', 'batterie-tattu-2s-hv-300-75c');
    expect([id, kv, elements]).toEqual([id, (caracteristiques.kv ?? 0) > 17500 ? 'orange' : 'non_verifie', 'rouge']);
  }
});

it('hélice de 31 mm, moteur de 30000KV en 1S : dans le repère', () => {
  expect(niveauKv('moteur-betafpv-0702-ii-30000kv', 'helice-hqprop-ultralight-whoop-1-2x1x3', 'batterie-dogcom-1s-300-75c')).toBe('ok');
});
