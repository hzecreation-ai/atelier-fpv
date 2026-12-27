/** Batteries et VTX de 2 à 3 pouces (041-12) : tailles écrites sur la page, poids d'une seule batterie, jamais de faux « ok ». */
import { chargerCatalogue } from '@/catalogue/chargeur';
import type { PieceCatalogueDe } from '@/catalogue/schema';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { LigneBuild } from '@/domaine/modele/build';

function piece(id: string) {
  const trouvee = chargerCatalogue().pieceParId(id);
  if (!trouvee) throw new Error(`Pièce absente du catalogue : ${id}`);
  return trouvee;
}

function niveaux(...ids: string[]) {
  const lignes = ids.map((id) => ({ role: piece(id).categorie, quantite: 1, piece: piece(id) }) as LigneBuild);
  const controles = controlerCompatibilite({ id: 'petit', nom: 'petit', lignes });
  return Object.fromEntries(controles.map((c) => [c.controle, c.niveau]));
}

// Valeurs relues sur les pages : poids, éléments, capacité, taux continu, tailles.
const AJOUTS = [
  ['batterie-cnhl-ministar-4s-650-150c', 80, 4, 650, 150, ['2po', '2.5po']],
  ['batterie-cnhl-ministar-4s-650-70c', 87, 4, 650, 70, ['2po', '2.5po']],
  ['batterie-cnhl-pizza-4s-600-120c', 75, 4, 600, 120, ['2po', '2.5po']],
  ['batterie-cnhl-ministar-4s-lihv-550-70c', 58, 4, 550, 70, ['75mm', '2po', '2.5po']],
  ['batterie-geprc-4s-lihv-530-90c', 51.2, 4, 530, 90, ['2po', '2.5po', '3po']],
  ['batterie-geprc-4s-lihv-660-90c', 64.1, 4, 660, 90, ['2po', '2.5po', '3po']],
  ['batterie-gnb-4s-lihv-720-100c', 72, 4, 720, 100, ['2po', '2.5po', '3po']],
  ['batterie-tattu-2s-hv-650-95c', 33, 2, 650, 95, ['2po', '2.5po', '3po']],
  ['batterie-tattu-2s-hv-750-95c', 37, 2, 750, 95, ['2po', '2.5po', '3po']],
  ['batterie-tattu-4s-hv-450-95c', 49, 4, 450, 95, ['2po', '2.5po', '3po']],
  ['batterie-thefpv-4s-850-120c', 110, 4, 850, 120, ['3po']],
  ['batterie-cnhl-ministar-4s-450-150c', 50, 4, 450, 150, ['2po', '2.5po']],
  ['batterie-cnhl-ministar-4s-450-70c', 62, 4, 450, 70, ['2po', '2.5po']],
  ['batterie-cnhl-ministar-4s-lihv-450-70c', 59, 4, 450, 70, ['2po', '2.5po']],
  ['batterie-cnhl-ministar-4s-lihv-550-150c', 58, 4, 550, 150, ['2po', '2.5po']],
  ['batterie-tattu-4s-450-75c', 55, 4, 450, 75, ['2po', '2.5po']],
  ['batterie-tattu-4s-450-75c-long', 58, 4, 450, 75, ['2po', '2.5po']],
  ['batterie-tbs-graphene-4s-380-80c', 42, 4, 380, 80, ['2po', '2.5po']],
  ['batterie-betafpv-lava-4s-lihv-550-75c', 56.5, 4, 550, 75, ['2po', '2.5po']],
  ['batterie-betafpv-4s-750-95c', 81.74, 4, 750, 95, ['2.5po', '3po']],
  ['batterie-betafpv-lava-bt3-0-2s-lihv-550-75c', 29, 2, 550, 75, ['2po', '2.5po', '3po']],
  ['batterie-cnhl-ministar-hv-2s-550-70c', 35, 2, 550, 70, ['2po', '2.5po', '3po']],
  ['batterie-auline-2s-500-80c', 35.3, 2, 500, 80, ['2po', '2.5po', '3po']],
  ['batterie-flywoo-explorer-2s-hv-550-80c', 26.5, 2, 550, 80, ['2po', '2.5po', '3po']],
] as const;

// Décision du PO : sans taille écrite, la batterie voisine qui fonde le classement est nommée.
it('nomme la batterie voisine des 16 batteries sans taille annoncée', () => {
  const sansTaille = chargerCatalogue().pieces.filter((p) => p.categorie === 'batterie' && !p.classes.includes('7po') && p.source.remarque?.includes('Aucune taille annoncée'));
  const tattu = ['batterie-tattu-2s-hv-650-95c', 'batterie-tattu-2s-hv-750-95c', 'batterie-tattu-4s-hv-450-95c'];
  const voisines = AJOUTS.slice(11).map(([id]) => id);
  expect(sansTaille.map((p) => p.id).sort()).toEqual([...tattu, ...voisines].sort());
  for (const { id, source } of sansTaille) {
    expect([id, source.remarque]).toEqual([id, expect.stringMatching(/classée comme (la|les) (CNHL|Tattu|GEPRC) .*\d mAh/)]);
  }
});

it.each(AJOUTS)('%s : valeurs publiées', (id, poids_g, s, capacite_mah, c, classes) => {
  expect(piece(id)).toMatchObject({ poids_g, classes, caracteristiques: { s, capacite_mah, c } });
});

it.each([
  ['batterie-cnhl-ministar-4s-850-150c-xt30', ['2.5po']],
  ['batterie-cnhl-lightning-4s-lihv-750-120c', ['2.5po', '3po']],
  ['batterie-gnb-4s-930-120c', ['2.5po', '3po', '3.5po']],
  ['batterie-gnb-4s-lihv-850-120c', ['2.5po', '3po', '3.5po']],
  ['batterie-tattu-r-line-v5-4s-850-150c', ['5po', '3.5po', '3po']],
  ['batterie-boslipo-p7-4s-850-95c', ['3po', '3.5po']],
  ['fc-geprc-taker-f405-20a-elrs', ['75mm', '2po']],
  ['vtx-darwinfpv-ape-600mw', ['2po', '2.5po', '3po']],
  ['vtx-dji-o4-air-unit-pro', ['5po', '3.5po', '3po']],
  // Tableau de sa page : « 3-5 inch » est la colonne du M02, « 65-85mm » celle du M03.
  ['vtx-betafpv-a03-400mw', ['3.5po']],
  // « 2-inch and smaller » décrit la version de 13 g, pas la Pro de 19 g.
  ['vtx-flywoo-o4-wide-air-unit-pro', ['5po', '3.5po']],
  ['vtx-dji-o4-wide-air-unit', ['75mm', '2po']],
  ['batterie-tattu-r-line-2s-550-95c', ['75mm', '2po', '2.5po', '3po']],
  ['batterie-tattu-r-line-2s-hv-550-95c', ['75mm', '2po', '2.5po', '3po']],
  ['batterie-betafpv-4s-850-75c', ['5po', '3.5po', '3po']],
  ['batterie-boslipo-p7-6s-650-95c', ['5po', '3.5po', '3po']],
  ['batterie-geprc-6s-lihv-1550-60c', ['5po', '3.5po', '3po']],
  ['batterie-geprc-4s-720-100c-lihv', ['3.5po', '2po', '2.5po', '3po']],
  ['batterie-geprc-4s-1100-110c-lihv', ['5po', '3.5po', '3po']],
  ['batterie-geprc-6s-1100-60c-lihv', ['5po', '3.5po', '3po']],
  ['batterie-tattu-r-line-4s-750-95c', ['3.5po', '3po']],
  ['batterie-tattu-r-line-v5-6s-1050-150c', ['5po', '3.5po', '3po']],
  ['batterie-tattu-r-line-v5-6s-850-150c', ['5po', '3.5po', '3po']],
  // Sa page décrit une « 850mAh 3S » : texte recopié, pas de taille pour elle.
  ['batterie-tattu-r-line-v5-4s-1300-150c', ['5po']],
  ['batterie-cnhl-black-4s-1100-100c', ['3.5po', '2.5po']],
  ['batterie-cnhl-black-v2-4s-1100-130c', ['3.5po', '2.5po']],
  ['esc-speedybee-bls-35a-mini-v2-4-en-1', ['5po', '3.5po', '2po', '2.5po', '3po']],
  ['esc-speedybee-blheli-s-35a-mini-4-en-1', ['5po', '3.5po', '2po', '2.5po', '3po']],
  ['fc-speedybee-f405-mini', ['5po', '3.5po', '2po', '2.5po', '3po']],
  ['fc-speedybee-f7-mini', ['5po', '3.5po', '2po', '2.5po', '3po']],
  ['recepteur-betafpv-superx-mono', ['5po', '3.5po', '2po', '2.5po', '3po']],
  ['chassis-speedybee-master3x', ['3.5po', '3po']],
  ['chassis-rvs-smolyeet35-v2', ['3.5po', '3po']],
])('%s : tailles annoncées par sa page', (id, classes) => {
  expect(piece(id).classes).toEqual(classes);
});

it('donne le poids d’une seule batterie de 2 à 3 pouces, pas celui du lot : 95 à 185 Wh/kg', () => {
  const batteries = chargerCatalogue().pieces.filter(
    (p): p is PieceCatalogueDe<'batterie'> => p.categorie === 'batterie' && p.classes.some((c) => ['2po', '2.5po', '3po'].includes(c)),
  );
  expect(batteries.length).toBeGreaterThanOrEqual(43);
  const horsPlage = batteries.filter((p) => {
    const { s, capacite_mah } = p.caracteristiques;
    const wh_par_kg = (Number(s) * 3.7 * Number(capacite_mah)) / p.poids_g;
    return !(wh_par_kg >= 95 && wh_par_kg <= 185);
  });
  expect(horsPlage.map((p) => p.id)).toEqual([]);
});

const BATTERIES_AJOUTEES = AJOUTS.map(([id, , s]) => ({ id, s }));

it.each(BATTERIES_AJOUTEES)('$id : « ok » en éléments seulement avec un moteur annoncé pour ce nombre de S', ({ id, s }) => {
  const moteurs = chargerCatalogue().pieces.filter(
    (p): p is PieceCatalogueDe<'moteur'> => p.categorie === 'moteur' && p.classes.some((c) => ['2po', '2.5po', '3po'].includes(c)),
  );
  const accords = moteurs.filter((m) => niveaux(id, m.id, 'fc-geprc-taker-f405-20a-elrs', 'vtx-flywoo-goku-hm850').elements === 'ok');
  expect(accords.length).toBeGreaterThan(0);
  const attendus = moteurs.filter(({ caracteristiques: { s_min = 0, s_max = 0 } }) => s_min <= s && s <= s_max);
  expect(accords.map((m) => m.id)).toEqual(attendus.map((m) => m.id));
});

it.each(BATTERIES_AJOUTEES)('$id : KV et décharge jamais « ok » sans hélice', ({ id }) => {
  const { kv, decharge } = niveaux(id, 'moteur-sub250-1404-4500kv');
  expect([kv, decharge]).not.toContain('ok');
});

// Un moteur annoncé pour ce nombre de S : sans lui, rien ne serait jamais « ok » et le test ne prouverait rien.
it.each(BATTERIES_AJOUTEES)('$id : alerte avec l’Ape 600mW, qui accepte 5 V seulement', ({ id }) => {
  const moteur = 'moteur-sub250-1404-4500kv';
  expect(niveaux(id, moteur, 'vtx-darwinfpv-ape-600mw').elements).not.toBe('ok');
  expect(niveaux(id, 'vtx-darwinfpv-ape-600mw').elements).toBe('orange');
});

it('filtre 2 pouces : O4 Wide et Tattu 2S présents, O4 Wide Pro et A03 absents', () => {
  const ids = (['batterie', 'vtx'] as const).flatMap((categorie) =>
    chargerCatalogue().rechercher('', { categorie, classe: '2po' }).map((p) => p.id),
  );
  expect(ids).toEqual(expect.arrayContaining([
    'vtx-dji-o4-wide-air-unit', 'batterie-tattu-r-line-2s-550-95c', 'batterie-tattu-r-line-2s-hv-550-95c',
    'batterie-tattu-2s-hv-650-95c', 'batterie-tattu-2s-hv-750-95c',
  ]));
  expect(ids).not.toContain('vtx-flywoo-o4-wide-air-unit-pro');
  expect(ids).not.toContain('vtx-betafpv-a03-400mw');
});
