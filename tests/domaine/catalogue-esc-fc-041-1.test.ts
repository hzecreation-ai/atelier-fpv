/** Lot 041-1 : ESC et cartes de vol comparés au relevé de la QA, puis essayés dans les contrôles. */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';

function piece(id: string) {
  const trouvee = chargerCatalogue().pieceParId(id);
  if (!trouvee) {
    throw new Error(`Pièce absente du catalogue : ${id}`);
  }
  return trouvee;
}

function niveaux(...ids: string[]) {
  // La catégorie de la pièce est son rôle ; TypeScript ne relie pas les deux unions.
  const lignes = ids.map((id) => ({ role: piece(id).categorie, quantite: 1, piece: piece(id) }) as LigneBuild);
  const build: BuildResolu = { id: 'lot', nom: '041-1', lignes };
  return Object.fromEntries(controlerCompatibilite(build).map((r) => [r.controle, r.niveau]));
}

// Relevé sur les pages des fabricants, sans partir de la saisie : poids, courant continu par moteur, S, entraxe.
const RELEVE_ESC: [string, number, number, number, number, number][] = [
  ['esc-tbs-lucid-6s-60a-4-en-1', 13.81, 60, 3, 6, 30.5],
  ['esc-tbs-lucid-8s-60a-4-en-1', 17.58, 60, 3, 8, 30.5],
  ['esc-flycolor-trinx-g20-60a-4-en-1', 14.4, 60, 3, 6, 20],
  ['esc-hobbywing-xrotor-g2-65a-4-en-1', 15, 65, 3, 6, 30.5],
  ['esc-jhemcu-em-40a-4-en-1', 5.2, 40, 2, 6, 20],
  ['esc-jhemcu-ruibet-45a-4-en-1', 14.5, 45, 3, 6, 30.5],
  ['esc-jhemcu-ruibet-55a-4-en-1', 14.5, 55, 3, 6, 30.5],
  ['esc-axisflying-argus-pro-65a-4-en-1', 32, 65, 3, 6, 30.5],
  ['esc-axisflying-argus-eco-55a-4-en-1', 13.5, 55, 4, 6, 30.5],
  ['esc-foxeer-reaper-f4-mini-45a-4-en-1', 10, 45, 3, 6, 20],
  ['esc-foxeer-reaper-f4-mini-60a-4-en-1', 13.5, 60, 3, 8, 20],
  ['esc-foxeer-reaper-f4-slim-mini-60a-4-en-1', 13, 60, 3, 8, 20],
  ['esc-foxeer-reaper-55a-8s-4-en-1', 14.6, 55, 3, 8, 30.5],
  ['esc-hakrc-blheli-32-3220-65a-4-en-1', 11, 65, 2, 8, 20],
  ['esc-hakrc-blheli-32-65a-4-en-1', 14, 65, 2, 6, 30.5],
  ['esc-hakrc-blheli-32-mini-40a-4-en-1', 6.1, 40, 2, 6, 20],
  ['esc-hakrc-bls-35a-4-en-1', 6.1, 35, 2, 6, 20],
];

it.each(RELEVE_ESC)('%s : valeurs de la page source', (id, poids_g, courant_continu_a, s_min, s_max, entraxe) => {
  expect(piece(id)).toMatchObject({
    categorie: 'esc', poids_g, caracteristiques: { courant_continu_a, s_min, s_max, entraxe_mm: [entraxe, entraxe] },
  });
});

it('esc-iflight-borg-60r-4-en-1 : valeurs de la page source, courant seulement annoncé (« Max. Continuous Current », 072)', () => {
  expect(piece('esc-iflight-borg-60r-4-en-1')).toMatchObject({
    categorie: 'esc', poids_g: 14.5, caracteristiques: { courant_annonce_a: 60, s_min: 4, s_max: 8, entraxe_mm: [20, 20] },
  });
});

const RELEVE_FC: [string, number, number, number, number][] = [
  ['fc-axisflying-argus-eco-f405', 7, 4, 8, 30.5],
  ['fc-foxeer-f405-v2-plug', 8.4, 4, 8, 30.5],
  ['fc-hakrc-mini-f4-pile-65a', 6, 2, 6, 20],
  ['fc-tbs-lucid-fc-pro', 4.51, 3, 6, 20],
  ['fc-tbs-lucid-fc-freestyle', 4.51, 3, 6, 20],
];

it.each(RELEVE_FC)('%s : valeurs de la page source, sans ESC intégré', (id, poids_g, s_min, s_max, entraxe) => {
  const fc = piece(id);
  expect(fc).toMatchObject({ categorie: 'fc', poids_g, caracteristiques: { s_min, s_max, entraxe_mm: [entraxe, entraxe] } });
  // Un poids par carte : l'ESC de la pile est une autre pièce, sinon son poids compterait deux fois.
  expect(fc.caracteristiques).not.toHaveProperty('roles_integres');
  expect(fc.caracteristiques).not.toHaveProperty('courant_continu_a');
});

describe('dans un 5 pouces 6S', () => {
  const BASE = ['chassis-tbs-source-one-v6-5po', 'moteur-iflight-xing2-2207-1855kv', 'helice-gemfan-hurricane-51433-3', 'batterie-tattu-r-line-v6-6s-1300-160c-st', 'camera-foxeer-micro-razer', 'vtx-speedybee-tx-ultra'];

  it('la pile Foxeer F405 V2 et Reaper 55A convient', () => {
    expect(niveaux(...BASE, 'fc-foxeer-f405-v2-plug', 'esc-foxeer-reaper-55a-8s-4-en-1')).toMatchObject({ entraxe_pile: 'ok', esc: 'ok', elements: 'ok' });
  });

  // Moteur à 35,08 A : 45 A dépasse 35,08 A et 35,08 × 1,2 = 42,1 A ; 40 A est entre les deux ; 35 A est en dessous.
  it.each([
    ['esc-jhemcu-ruibet-45a-4-en-1', 'ok'],
    ['esc-jhemcu-em-40a-4-en-1', 'orange'],
    ['esc-hakrc-bls-35a-4-en-1', 'rouge'],
  ])('%s : courant jugé %s', (id, attendu) => {
    expect(niveaux(...BASE, id).esc).toBe(attendu);
  });

  it('l’ESC Rush sans entraxe publié ne donne jamais « ok » pour la pile', () => {
    expect(niveaux(...BASE, 'fc-foxeer-f405-v2-plug', 'esc-rush-blade-50a-sport-f4-4-en-1').entraxe_pile).toBe('non_verifie');
  });

  it('une carte de 20 mm sur un ESC de 30,5 mm est signalée', () => {
    expect(niveaux(...BASE, 'fc-tbs-lucid-fc-pro', 'esc-foxeer-reaper-55a-8s-4-en-1').entraxe_pile).not.toBe('ok');
  });
});

// Revue du 041-1 : la page ne dit pas clairement que ce courant est continu, ou se contredit.
it.each([
  ['esc-hakrc-bls-55a-4-en-1', 55],
  ['esc-rush-blade-50a-sport-f4-4-en-1', 50],
  ['esc-rush-blade-60a-extreme-4-en-1', 60],
  ['esc-hglrc-65a-6s-8bit-4-en-1', 65],
  ['esc-hglrc-60a-mini-6s-8bit-v1-4-en-1', 60],
])('%s : %i A seulement annoncés (066), donc ESC « non vérifié », jamais « ok »', (id, courant_annonce_a) => {
  expect(piece(id).caracteristiques).not.toHaveProperty('courant_continu_a');
  expect(piece(id).caracteristiques).toMatchObject({ courant_annonce_a });
  expect(niveaux('moteur-iflight-xing2-2207-1855kv', 'helice-gemfan-hurricane-51433-3', 'batterie-tattu-r-line-v6-6s-1300-160c-st', id).esc).toBe('non_verifie');
});

// Second entraxe publié (« Pièces à second entraxe » de la fiche), saisi au ticket 045 à la place de la réserve.
it.each([
  ['esc-tbs-lucid-6s-60a-4-en-1', 30.5, 20],
  ['esc-tbs-lucid-8s-60a-4-en-1', 30.5, 20],
  ['esc-hakrc-bls-55a-4-en-1', 30.5, 20],
  ['fc-sequre-h743-v2', 20, 30.5],
  ['fc-sequre-h743', 20, 30.5],
])('%s : entraxes %s et %s mm', (id, premier, second) => {
  expect(piece(id).caracteristiques).toMatchObject({ entraxe_mm: [premier, premier], autres_entraxes_mm: [[second, second]] });
  expect(piece(id).source.reserves ?? []).not.toContain('autre_entraxe');
});

it.each(['esc-rush-blade-60a-extreme-4-en-1', 'esc-rush-blade-50a-sport-f4-4-en-1'])('%s : poids avec la coque qui dissipe', (id) => {
  expect(piece(id).source.reserves).toContain('poids_avec_dissipateur');
});
