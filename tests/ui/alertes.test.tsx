/** Alertes de compatibilité d'un build et leur rappel (ticket 017), dans la vraie appli et sur une vraie base. */
import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { AccessibilityInfo, Dimensions, ScrollView } from 'react-native';

import type { CategoriePiece } from '@/catalogue/schema';
import type { Role } from '@/donnees/types';
import fr from '@/i18n/fr.json';
import { ajouterPiece } from '@/pieces';

import { enEspacesSimples } from '../jeux/textes';
import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli, styleDe } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));

const { build: textes, cal, perso } = fr;
type Pieces = Partial<Record<Role, string>>;

const FREESTYLE_6S: Pieces = {
  chassis: 'chassis-tbs-source-one-v6-5po', moteur: 'moteur-iflight-xing2-2207-1855kv', helice: 'helice-gemfan-hurricane-mck-51466-3',
  fc: 'fc-speedybee-f405-v4-30x30', esc: 'esc-speedybee-bls-55a-30x30', batterie: 'batterie-tattu-r-line-v6-6s-1300-160c-st',
  camera: 'camera-foxeer-micro-toothless-3', vtx: 'vtx-speedybee-tx-ultra', recepteur: 'recepteur-geprc-elrs-nano',
};
/** « Freestyle, Vapor-D5 » de la maquette (§8). */
const VAPOR: Pieces = {
  ...FREESTYLE_6S, chassis: 'chassis-geprc-vapor-d5', esc: 'esc-speedybee-bls-35a-mini-v2-4-en-1', camera: 'camera-foxeer-mini-toothless-3',
};
const RISQUE = 'Risque de surchauffe ou de casse de l\'ESC.';
const CONSEIL = 'Choisis un ESC plus costaud ou vérifie les chiffres des fabricants.';

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const texteDe = (noeud: unknown): string =>
  typeof noeud === 'string' ? noeud : Array.isArray(noeud) ? noeud.map(texteDe).join('') : texteDe((noeud as { children?: unknown })?.children ?? '');
/** Lignes visibles de l'écran du dessus, dans l'ordre. */
const lignes = () => screen.queryAllByText(/./).map((e) => enEspacesSimples(texteDe(e.children)));
const lu = () => lignes().join('\n');
/** Ce qui suit le titre « Compatibilité », sans le bouton du bas. */
const section = () =>
  lignes()
    .slice(lignes().lastIndexOf(cal.alertes.titre) + 1)
    .filter((texte) => texte !== textes.comparer && texte !== cal.bouton.valider_quad)
    .join('\n');
/** Ligne dont la lecture commence ainsi. */
function rang(debut: string) {
  const trouvees = screen.getAllByRole('button').filter((e) => enEspacesSimples(String(e.props.accessibilityLabel)).startsWith(debut));
  expect([debut, trouvees.length]).toEqual([debut, 1]);
  return trouvees[0];
}
const appuyer = async (name: string | RegExp) => fireEvent.press(await screen.findByRole('button', { name }));

const poser = (id: string, role: Role, ref_id: string, ref_type: 'catalogue' | 'perso' = 'catalogue') =>
  donnees.depots.builds.poserPiece(id, { role, ref_type, ref_id, quantite: 1 });
async function creer(pieces: Pieces) {
  const { id } = await donnees.depots.builds.creer({ nom: 'Essai', style_vol: 'freestyle' });
  for (const [role, ref_id] of Object.entries(pieces)) await poser(id, role as Role, ref_id);
  return id;
}
const maPiece = (categorie: CategoriePiece, caracteristiques: object, titre = 'Maison') =>
  ajouterPiece(donnees.depots, { categorie, nom: titre, marque: null, poids_g: 10, prix_centimes: null, caracteristiques } as Parameters<typeof ajouterPiece>[1]);
async function ouvrirResultats(id: string) {
  await renderRouter('./app', { initialUrl: `/build/${id}/resultats` });
  await screen.findByRole('header', { name: 'Essai' });
}
async function rouvrir(id: string) {
  await screen.unmount();
  await ouvrirResultats(id);
}

prechargerAppli('/builds', '/plus/catalogue');
beforeEach(async () => {
  donnees = await nouvelleBase();
  Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

describe('Vapor-D5, build de la maquette', () => {
  it('la plus grave en haut, ouverte ; le risque visible partout ; les OK repliés', async () => {
    await ouvrirResultats(await creer(VAPOR));
    expect(lignes().slice(1, 3)).toEqual(['Essai', '1 bloquant probable']);
    expect(section().split('\n')).toEqual([
      'Bloquant probable', 'ESC et moteurs',
      `Le courant continu de l'ESC (35 A) est inférieur au courant maximal du moteur (35,08 A). ${RISQUE}`, CONSEIL,
      'À vérifier', "Fixation du FC et de l'ESC",
      "Ton FC (30,5 × 30,5 mm) et ton ESC (20 × 20 mm) n'ont pas le même entraxe. Ils risquent de ne pas s'empiler sans adaptateur.",
      'À vérifier', 'Taille de caméra', expect.stringMatching(/^Caméra mini \(21 mm\) un peu plus large.*Elle peut ne pas entrer : vérifie la largeur/),
      'Non vérifié', 'Taille des hélices', expect.stringMatching(/vérifie qu'elles ne touchent rien\.$/),
      '4 contrôles OK', cal.alertes.pas_bloquant,
    ]);
  });

  it('replier, déplier ; lecture : niveau, sujet, texte visible, état', async () => {
    await ouvrirResultats(await creer(VAPOR));
    const rouge = rang('Bloquant probable, ESC et moteurs. Le courant continu');
    expect(enEspacesSimples(rouge.props.accessibilityLabel)).toMatch(/casse de l'ESC\.$/);
    expect(rouge).toBeExpanded();
    await fireEvent.press(rouge);
    expect(rang('Bloquant probable')).toBeCollapsed();
    expect(section()).not.toContain(CONSEIL);
    expect(section()).toContain(RISQUE);
    expect(screen.queryByRole('button', { name: /Taille de caméra/ })).toBeNull(); // rien à déplier
    expect(rang("À vérifier, Fixation du FC et de l'ESC")).toBeCollapsed();
    await fireEvent.press(rang("À vérifier, Fixation du FC et de l'ESC"));
    expect(section()).toContain('Vérifie que le châssis a une place pour chacun.');
    await fireEvent.press(rang('4 contrôles OK'));
    expect(section()).toContain('KV des moteurs (1 855 KV)\nLe KV de tes moteurs ne dépasse pas');
  });

  it('un appui sur le rappel mène à « Compatibilité », où la lecture reprend', async () => {
    const defiler = jest.spyOn(ScrollView.prototype as never, 'scrollTo' as never).mockImplementation((() => {}) as never);
    const lire = jest.spyOn(AccessibilityInfo, 'sendAccessibilityEvent').mockImplementation(() => {});
    await ouvrirResultats(await creer(VAPOR));
    const titre = screen.getByText(cal.alertes.titre);
    await fireEvent(titre.parent!, 'layout', { nativeEvent: { layout: { x: 0, y: 640, width: 372, height: 900 } } });
    await appuyer('1 bloquant probable');
    expect(lire).toHaveBeenCalledTimes(1);
    expect(lire.mock.calls[0][1]).toBe('focus');
    expect(defiler).toHaveBeenCalledWith({ y: 640 });
  });

  it('résumé sous les pièces : le même rappel ; changer l’ESC le met à jour aussitôt', async () => {
    const id = await creer(VAPOR);
    await ouvrirEcran(`/build/${id}`);
    await waitFor(() => expect(lu()).toMatch(/1 bloquant probable\nPoussée \/ poids/));
    await appuyer(/^ESC, /);
    await fireEvent.changeText(await screen.findByLabelText(fr.cat.recherche), 'BLS 55A 30x30');
    await fireEvent.press((await screen.findAllByRole('button', { name: /BLS 55A 30x30/ }))[0]);
    await waitFor(() => expect(lu()).toContain('1 à vérifier\nPoussée / poids'));
    expect(lu()).not.toContain('bloquant');
    await appuyer(textes.resultats);
    await screen.findByText(cal.alertes.titre);
    expect(section()).not.toContain('Bloquant');
  });
});

describe('non vérifié n’est jamais OK', () => {
  /** Couleurs du mot et de l'icône d'une ligne. */
  const couleurs = (ligne: ReturnType<typeof rang>) => new Set(JSON.stringify(ligne.toJSON()).match(/"color":"#\w+"/g));

  it('ni vert ni « OK » : ligne propre, ligne groupée, rappel', async () => {
    const { helice: _h, batterie: _b, ...reste } = FREESTYLE_6S;
    await ouvrirResultats(await creer({ ...reste, camera: 'disparue' }));
    const vert = [...couleurs(rang('2 contrôles OK'))].filter((couleur) => !couleurs(rang('5 contrôles non vérifiés')).has(couleur));
    expect(vert).toHaveLength(1);
    for (const debut of ['5 contrôles non vérifiés', 'Non vérifié, Taille de caméra', '1 non vérifié']) {
      expect(couleurs(rang(debut)).has(vert[0])).toBe(false);
      expect(rang(debut).props.accessibilityLabel).not.toContain('OK');
    }
  });

  it('sans hélice ni batterie : une ligne grise, ce qui manque au dépliage, aucun rappel', async () => {
    const { helice: _h, batterie: _b, ...reste } = FREESTYLE_6S;
    const id = await creer(reste);
    await ouvrirResultats(id);
    expect(lignes()[2]).toBe(cal.rapport.titre);
    expect(section()).toBe(`5 contrôles non vérifiés\n${cal.resume['en_attente.aide_other']}\n3 contrôles OK`);
    await fireEvent.press(rang('5 contrôles non vérifiés. Ils attendent'));
    expect(section()).toContain('KV des moteurs (1 855 KV)\nhélices : pièce non choisie\nbatterie : pièce non choisie');
    await screen.unmount();
    await ouvrirEcran(`/build/${id}`);
    await screen.findByRole('button', { name: textes.resultats });
    expect(lu()).not.toMatch(/non vérifié|contrôle/);
  });

  it('ESC sans courant publié : ligne propre, donnée absente au dépliage, rappel gris', async () => {
    const id = await creer(FREESTYLE_6S);
    await poser(id, 'esc', await maPiece('esc', { s_min: 3, s_max: 6, entraxe_mm: [30.5, 30.5] }), 'perso');
    await poser(id, 'chassis', await maPiece('chassis', {
      helice_max_po: 5.2, entraxe_moteur_mm: [16, 16], entraxes_pile_mm: [[30.5, 30.5]], formats_camera: ['micro'],
    }), 'perso');
    await ouvrirResultats(id);
    expect(lignes()[2]).toBe('1 non vérifié');
    expect(section()).toContain('7 contrôles OK');
    expect(section()).not.toContain(cal.alertes.pas_bloquant);
    await fireEvent.press(rang('Non vérifié, ESC et moteurs'));
    expect(section()).toContain("Contrôle non vérifié.\nESC « Maison » : courant continu de l'ESC");
  });

  it('pièce introuvable : sa propre ligne, dite introuvable', async () => {
    await ouvrirResultats(await creer({ ...FREESTYLE_6S, camera: 'disparue' }));
    await fireEvent.press(rang('Non vérifié, Taille de caméra'));
    expect(section()).toContain('caméra : pièce introuvable');
    expect(section()).not.toContain('contrôle non vérifié\n');
  });

  it('build vide : pas de section', async () => {
    const id = await creer({});
    await donnees.depots.builds.modifier(id, { notes: 'x' });
    await ouvrirResultats(id);
    expect(screen.queryByText(cal.alertes.titre)).toBeNull();
  });

  it('pièces du pilote illisibles : ni alerte ni OK, l’erreur seule', async () => {
    const id = await creer(VAPOR);
    jest.spyOn(donnees.depots.piecesPerso, 'lireToutes').mockRejectedValue(new Error('illisible'));
    await renderRouter('./app', { initialUrl: `/build/${id}/resultats` });
    expect(await screen.findByText(perso.erreur)).toBeTruthy();
    expect(lu()).not.toMatch(/OK|bloquant|vérifi|Compatibilité/i);
  });
});

it('remarque et complément lisibles sans appui', async () => {
  const id = await creer({ ...FREESTYLE_6S, moteur: 'moteur-iflight-xing2-2306-1755kv' });
  await ouvrirResultats(id);
  const remarque = 'Courant moteur pris sur la fiche du moteur, pas dans un tableau de poussée avec ton hélice : chiffre approché.';
  await poser(id, 'esc', await maPiece('esc', { s_min: 3, s_max: 6, entraxe_mm: [30.5, 30.5], courant_continu_a: 20 }), 'perso');
  await rouvrir(id);
  await fireEvent.press(rang('Bloquant probable, ESC et moteurs')); // repliée
  expect(rang('Bloquant probable, ESC et moteurs')).toBeCollapsed();
  expect(section()).toContain(`${RISQUE}\n${remarque}`);
});

it('carte à deux entraxes : les deux sont cités ; deux pièces du même nom : le texte n’est pas répété', async () => {
  const id = await creer(FREESTYLE_6S);
  await poser(id, 'chassis', await maPiece('chassis', { entraxes_pile_mm: [[16, 16]] }), 'perso');
  await poser(id, 'esc', await maPiece('esc', { entraxe_mm: [20, 20], autres_entraxes_mm: [[25.5, 25.5]], s_min: 1, s_max: 2 }), 'perso');
  await poser(id, 'fc', await maPiece('fc', { entraxe_mm: [20, 20], autres_entraxes_mm: [[25.5, 25.5]], s_min: 1, s_max: 2 }), 'perso');
  await ouvrirResultats(id);
  expect(section()).toContain('(20 × 20 mm, 25,5 × 25,5 mm)');
  expect(section().match(/Choisis une carte ou un châssis/g)).toHaveLength(1);
  expect(enEspacesSimples(rang("Bloquant probable, Fixation du FC et de l'ESC").props.accessibilityLabel)).not.toContain('Choisis');
  const tension = lignes().filter((texte) => texte.startsWith('Ta batterie 6S dépasse'));
  expect(new Set(tension).size).toBe(tension.length);
});

it('batterie trop juste : le texte entier, rien à déplier', async () => {
  await ouvrirResultats(await creer({ ...FREESTYLE_6S, batterie: 'batterie-tbs-graphene-6s-850-80c' }));
  expect(section()).toMatch(/À vérifier\nCourant de la batterie\nTa batterie annonce .*et de gonfler\. Choisis .*consignes du fabricant\.\n/);
  expect(screen.queryByRole('button', { name: /^À vérifier, Courant de la batterie/ })).toBeNull();
  expect(screen.getAllByLabelText(/^À vérifier, Courant de la batterie\. Ta batterie/)).toHaveLength(1);
});

it('sept rouges ou plus : toutes ouvertes, et le build se modifie, se renomme, se duplique', async () => {
  const id = await creer(FREESTYLE_6S);
  await poser(id, 'chassis', await maPiece('chassis', {
    helice_max_po: 3, entraxe_moteur_mm: [9, 9], entraxes_pile_mm: [[16, 16]], formats_camera: ['nano'],
  }), 'perso');
  await poser(id, 'esc', await maPiece('esc', { courant_continu_a: 10, s_min: 1, s_max: 2, entraxe_mm: [20, 20] }), 'perso');
  await poser(id, 'moteur', await maPiece('moteur', { kv: 4000, entraxe_mm: [16, 16], courant_max_a: 80, s_min: 1, s_max: 2 }), 'perso');
  await ouvrirResultats(id);
  const rouges = screen.getAllByRole('button').filter((e) => String(e.props.accessibilityLabel).startsWith('Bloquant probable,'));
  const alertes = screen.getAllByLabelText(/^(Bloquant probable|À vérifier), /);
  expect([rouges.length, alertes.length]).toEqual([7, 8]);
  for (const rouge of rouges) expect(rouge).toBeExpanded();
  expect(lignes()[2]).toBe('7 bloquants probables');
  for (const bouton of screen.getAllByRole('button')) expect(bouton).toBeEnabled();

  await screen.unmount();
  await ouvrirEcran(`/build/${id}`);
  await appuyer(textes.menu.a11y);
  await appuyer(textes.menu.renommer);
  await fireEvent.changeText(await screen.findByDisplayValue('Essai'), 'Sept rouges');
  await fireEvent(screen.getByDisplayValue('Sept rouges'), 'blur');
  await screen.findByText('Sept rouges');
  await appuyer(textes.menu.a11y);
  await appuyer(textes.menu.dupliquer);
  expect(await screen.findByText('Sept rouges (copie)')).toBeTruthy();
  await waitFor(() => expect(lu()).toContain('7 bloquants probables'));
  await appuyer(/^Caméra, /);
  await fireEvent.changeText(await screen.findByLabelText(fr.cat.recherche), 'Micro Toothless');
  await fireEvent.press((await screen.findAllByRole('button', { name: /Toothless/ }))[0]);
  await screen.findByRole('button', { name: textes.resultats });
  expect((await donnees.depots.builds.lister()).map((b) => b.nom).sort()).toEqual(['Sept rouges', 'Sept rouges (copie)']);
});

it.each([1, 2])('lignes d’au moins 56 de haut, rappel d’au moins 48 (police × %i)', async (fontScale) => {
  Dimensions.set({ window: { width: 320, height: 640, scale: 2, fontScale } });
  await ouvrirResultats(await creer(VAPOR));
  for (const debut of ['Bloquant probable, ESC', "À vérifier, Fixation", 'Non vérifié, Taille', '4 contrôles OK']) {
    expect(Number(styleDe(rang(debut)).minHeight)).toBeGreaterThanOrEqual(56);
  }
  expect(Number(styleDe(rang('1 bloquant probable')).minHeight)).toBeGreaterThanOrEqual(48);
});
