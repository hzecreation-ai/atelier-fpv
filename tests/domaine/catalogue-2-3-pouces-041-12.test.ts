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
] as const;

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
])('%s : tailles annoncées par sa page', (id, classes) => {
  expect(piece(id).classes).toEqual(classes);
});

it('donne le poids d’une seule batterie de 2 à 3 pouces, pas celui du lot : 95 à 185 Wh/kg', () => {
  const batteries = chargerCatalogue().pieces.filter(
    (p): p is PieceCatalogueDe<'batterie'> => p.categorie === 'batterie' && p.classes.some((c) => ['2po', '2.5po', '3po'].includes(c)),
  );
  expect(batteries.length).toBeGreaterThanOrEqual(19);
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

it('Ape 600mW : 5 V seulement, jamais « ok » branché sur la batterie sans régulateur connu', () => {
  for (const { id } of BATTERIES_AJOUTEES) {
    const seul = niveaux(id, 'vtx-darwinfpv-ape-600mw');
    expect([id, Object.values(seul).includes('ok')]).toEqual([id, false]);
  }
});
