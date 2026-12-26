/** Revue du ticket 016 : chiffres recalculés à la main d'après `docs/besoins.md` §7, et gestes difficiles. */
import { router } from 'expo-router';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';

import type { Role } from '@/donnees/types';
import fr from '@/i18n/fr.json';

import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli } from './lancer-appli';
import { enEspacesSimples } from '../jeux/textes';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));

const { build: textes, cal, commun } = fr;
type Pieces = Partial<Record<Role, string>>;
const CHAMP = `${cal.poussee.saisie_libelle}, g`;

const WHOOP: Pieces = {
  chassis: 'chassis-betafpv-meteor65-air', moteur: 'moteur-betafpv-0702-racing-2026-30000kv', helice: 'helice-gemfan-1207-3',
  fc: 'fc-happymodel-crazyg473-v1-0', batterie: 'batterie-betafpv-lava-ii-1s-280-95c', camera: 'camera-betafpv-c03',
};
const TROIS_POUCES_ET_DEMI: Pieces = {
  chassis: 'chassis-iflight-aos-3-5-v5-1', moteur: 'moteur-t-motor-f1404-2900kv', helice: 'helice-gemfan-hurricane-3520-3',
  fc: 'fc-speedybee-f405-mini', esc: 'esc-flycolor-trinx-g20-60a-4-en-1', batterie: 'batterie-tattu-4s-650-95c-hv-long',
  camera: 'camera-foxeer-micro-toothless-3', vtx: 'vtx-speedybee-tx-ultra', recepteur: 'recepteur-geprc-elrs-nano',
};
const CINQ_POUCES: Pieces = {
  chassis: 'chassis-tbs-source-one-v6-5po', moteur: 'moteur-iflight-xing2-2207-1855kv', helice: 'helice-gemfan-hurricane-mck-51466-3',
  fc: 'fc-speedybee-f405-v4-30x30', esc: 'esc-speedybee-bls-55a-30x30', batterie: 'batterie-tattu-r-line-v6-6s-1300-160c-st',
  camera: 'camera-foxeer-micro-toothless-3', vtx: 'vtx-speedybee-tx-ultra', recepteur: 'recepteur-geprc-elrs-nano',
};
const SANS_TABLEAU: Pieces = { ...CINQ_POUCES, moteur: 'moteur-iflight-xing2-2306-1755kv' };

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const poser = (id: string, role: Role, ref_id: string) => donnees.depots.builds.poserPiece(id, { role, ref_type: 'catalogue', ref_id, quantite: 1 });
async function creer(pieces: Pieces) {
  const { id } = await donnees.depots.builds.creer({ nom: 'Essai', style_vol: 'freestyle' });
  for (const [role, ref] of Object.entries(pieces)) await poser(id, role as Role, ref);
  return id;
}
const lireBuild = async (id: string) => (await donnees.depots.builds.lire(id))!;
const texteDe = (noeud: unknown): string =>
  typeof noeud === 'string' ? noeud : Array.isArray(noeud) ? noeud.map(texteDe).join('') : texteDe((noeud as { children?: unknown })?.children ?? '');
const lignes = () => screen.queryAllByText(/./).map((e) => texteDe(e.children).replace(/\s/g, ' '));
const lu = () => lignes().join('\n');
const appuyer = async (name: string) => fireEvent.press(await screen.findByRole('button', { name }));
const taper = async (texte: string) => fireEvent.changeText(await screen.findByLabelText(CHAMP), texte);
async function ouvrirResultats(id: string) {
  await renderRouter('./app', { initialUrl: `/build/${id}/resultats` });
  await screen.findByRole('header', { name: 'Essai' });
}
async function rouvrir(id: string) {
  await screen.unmount();
  await ouvrirResultats(id);
}
const apres = (titre: string) => lignes()[lignes().indexOf(titre) + 1];

prechargerAppli('/builds');
beforeEach(async () => {
  donnees = await nouvelleBase();
});

/** Poids, poussée, courant et temps recalculés hors du code de l'appli, avec les seules données du catalogue. */
it.each<[string, Pieces, string, string, string, string, string[]]>([
  // 142,8 g ÷ 21,32 g ; hélice de moins de 2 pouces : 0,8288 Wh ÷ (300 W/kg × style), ± 50 %.
  ['whoop, moteurs du 041-9', WHOOP, '6,7:1', '21,3 g', '14,5 g', cal.qualite.tres_approximative, ['3 min 10 à 9 min 40', '1 min 50 à 5 min 40', '1 min 10 à 3 min 50']],
  // 1 400,88 g ÷ 225,66 g ; 0,806 A par moteur, sous la première mesure : − 25 % et + 30 %.
  ['3,5 pouces', TROIS_POUCES_ET_DEMI, '6,2:1', '225,7 g', '165,7 g', cal.qualite.approchee, ['6 min à 10 min 20', '3 min 30 à 6 min 10', '2 min 20 à 4 min 10']],
  // 6 740 g ÷ 532,2 g ; 1,267 A par moteur, sous la première mesure.
  ['5 pouces 6S', CINQ_POUCES, '12,7:1', '532,2 g', '329,2 g', cal.qualite.approchee, ['7 min 40 à 13 min 20', '4 min 30 à 8 min', '3 min à 5 min 20']],
])('%s : résumé, résultats et explications donnent les valeurs calculées à la main', async (_nom, pieces, rapport, avec, sans, qualiteTemps, temps) => {
  const id = await creer(pieces);
  await ouvrirEcran(`/build/${id}`);
  await screen.findByRole('button', { name: textes.resultats });
  expect(lu()).toContain(`${cal.rapport.titre}\n${rapport}\n${cal.resume_compo.poids}\n${avec}\n${cal.qualite.exacte}`);
  await appuyer(textes.resultats);
  await screen.findByText(cal.temps_vol.securite);
  for (const [i, style] of (['calme', 'freestyle', 'course'] as const).entries()) {
    await fireEvent.press(screen.getByRole('radio', { name: cal.style_vol[style] }));
    await waitFor(() => expect(apres(cal.temps.titre)).toBe(temps[i]));
    expect(lu()).toContain(`${temps[i]}\n${qualiteTemps}`);
    expect(apres(cal.rapport.titre)).toBe(rapport);
    expect(lu()).toContain(`avec batterie · ${sans} sans\n${avec}\n${cal.qualite.exacte}`);
    await appuyer(cal.lien.origine);
    await screen.findByRole('header', { name: cal.lien.origine });
    for (const titre of [`${cal.rapport.titre} : ${rapport}`, `${cal.temps.titre} : ${temps[i]}`, `${cal.poids.titre} : ${avec}`]) {
      expect(lignes()).toContain(titre);
    }
    await appuyer(commun.fermer);
    await screen.findByRole('header', { name: 'Essai' });
  }
});

it('hélice de vol 3D, moteur essayé avec des hélices classiques : pas de poussée, et la raison est dite (048)', async () => {
  const id = await creer({ ...CINQ_POUCES, helice: 'helice-gemfan-513d-3' });
  await ouvrirResultats(id);
  expect(enEspacesSimples(lu())).toContain(`${cal.rapport.titre}\n${commun.donnee_manquante}`);
  expect(enEspacesSimples(lu())).toContain(cal.poussee.manquante_3d);
  expect(lu()).not.toContain('12,7:1');
  expect(screen.getByRole('button', { name: cal.poussee.bouton_saisir })).toBeTruthy();
});

describe('poussée saisie', () => {
  it.each([
    ['1650,5', 1650.5, 'Soit 6 602 g pour les 4 moteurs.'],
    ['1 650.25', 1650.25, 'Soit 6 601 g pour les 4 moteurs.'],
  ])('« %s » : lue, multipliée par quatre une seule fois', async (saisie, enregistree, total) => {
    const id = await creer(SANS_TABLEAU);
    await ouvrirResultats(id);
    await appuyer(cal.poussee.bouton_saisir);
    await taper(saisie);
    expect(lignes()).toContain(total);
    await appuyer(cal.poussee.utiliser);
    await screen.findByText('12,3:1'); // 6 602 g ÷ 535,8 g
    expect((await lireBuild(id)).poussee_saisie_g).toBe(enregistree);
  });

  it.each(['-5', '1,2,3', '1e3', '16OO', '.', '0,0'])('« %s » : refusée, rien d’enregistré', async (saisie) => {
    const id = await creer(SANS_TABLEAU);
    await ouvrirResultats(id);
    await appuyer(cal.poussee.bouton_saisir);
    await taper(saisie);
    expect(lu()).not.toMatch(/Soit/);
    await appuyer(cal.poussee.utiliser);
    expect(await screen.findByText(fr.perso.valeur.invalide)).toBeTruthy();
    expect((await lireBuild(id)).poussee_saisie_g).toBeNull();
  });

  it('total des quatre saisi par erreur : averti, enregistré, et le tableau n’est pas perdu', async () => {
    const id = await creer(CINQ_POUCES);
    await ouvrirResultats(id);
    await appuyer(cal.lien.origine);
    await appuyer(cal.poussee.lien_saisir);
    await taper('6740');
    expect(screen.getByText(cal.poussee.douteuse)).toBeTruthy();
    await appuyer(cal.poussee.utiliser);
    await screen.findByRole('header', { name: cal.lien.origine });
    expect(lignes()).toContain(`${cal.rapport.titre} : 50,7:1`);
    await appuyer(cal.poussee.lien_changer);
    await appuyer(cal.poussee.retirer);
    await waitFor(() => expect(lignes()).toContain(`${cal.rapport.titre} : 12,7:1`));
  });

  it('moteur, puis S changé : à vérifier à chaque fois ; « La garder » vaut jusqu’au changement suivant', async () => {
    const id = await creer(SANS_TABLEAU);
    await ouvrirResultats(id);
    await appuyer(cal.poussee.bouton_saisir);
    await taper('1650');
    await appuyer(cal.poussee.utiliser);
    await screen.findByRole('button', { name: cal.poussee.lien_changer });
    const changements: [Role, string][] = [
      ['moteur', 'moteur-iflight-xing2-2207-2755kv'],
      ['batterie', 'batterie-tattu-r-line-v5-4s-1300-150c'],
    ];
    for (const [role, ref] of changements) {
      await poser(id, role, ref);
      await rouvrir(id);
      expect(lignes()).toContain('Ta saisie : 1 650 g par moteur');
      expect(lu()).toContain(cal.qualite.saisie);
      await appuyer(cal.poussee.garder);
      await waitFor(() => expect(screen.queryByText(cal.poussee.saisie_a_verifier)).toBeNull());
    }
    // Même S, autre batterie : la poussée vaut toujours.
    await poser(id, 'batterie', 'batterie-tattu-r-line-v5-4s-850-150c');
    await rouvrir(id);
    expect(screen.queryByText(cal.poussee.saisie_a_verifier)).toBeNull();
  });

  it('double appui sur « Utiliser » : une seule fermeture', async () => {
    const id = await creer(SANS_TABLEAU);
    await ouvrirEcran(`/build/${id}`);
    await appuyer(textes.resultats);
    await appuyer(cal.poussee.bouton_saisir);
    await taper('1650');
    const cible = await screen.findByRole('button', { name: cal.poussee.utiliser });
    await act(async () => {
      cible.props.onClick();
      cible.props.onClick();
    });
    expect(await screen.findByText('12,3:1')).toBeTruthy();
    expect(screen.getByRole('button', { name: cal.nav.pieces })).toBeTruthy();
  });
});

describe('style de vol', () => {
  it('deux appuis coup sur coup : l’écran et la base disent le même style', async () => {
    const id = await creer(CINQ_POUCES);
    await ouvrirResultats(id);
    const [calme, course] = (['calme', 'course'] as const).map((s) => screen.getByRole('radio', { name: cal.style_vol[s] }));
    await act(async () => {
      calme.props.onClick();
      course.props.onClick();
    });
    const { style_vol } = await lireBuild(id);
    await waitFor(() => expect(screen.getByRole('radio', { name: cal.style_vol[style_vol!] })).toBeChecked());
    expect(apres(cal.temps.titre)).toBe({ calme: '7 min 40 à 13 min 20', freestyle: '', course: '3 min à 5 min 20' }[style_vol!]);
  });

  it('retour pendant l’écriture : enregistré, et l’on reste sur la liste des pièces', async () => {
    const id = await creer(CINQ_POUCES);
    await ouvrirEcran(`/build/${id}`);
    await appuyer(textes.resultats);
    const course = await screen.findByRole('radio', { name: cal.style_vol.course });
    await act(async () => {
      course.props.onClick();
      router.back();
    });
    expect(await screen.findByRole('button', { name: textes.resultats })).toBeTruthy();
    await waitFor(async () => expect((await lireBuild(id)).style_vol).toBe('course'));
    await appuyer(textes.resultats);
    await waitFor(() => expect(apres(cal.temps.titre)).toBe('3 min à 5 min 20'));
  });
});

describe('donnée manquante : jamais un chiffre', () => {
  /** Chiffres lus dans l'écran, hors du nom des pièces, du poids de la saisie et de « 4 moteurs ». */
  it.each<[string, Pieces]>([
    ['moteur introuvable', { ...CINQ_POUCES, moteur: 'disparu' }],
    ['hélice introuvable', { ...CINQ_POUCES, helice: 'disparue' }],
    ['batterie introuvable', { ...CINQ_POUCES, batterie: 'disparue' }],
    ['moteur absent', { ...CINQ_POUCES, moteur: undefined }],
    ['hélice absente', { ...CINQ_POUCES, helice: undefined }],
    ['batterie absente', { ...CINQ_POUCES, batterie: undefined }],
    ['châssis absent', { ...CINQ_POUCES, chassis: undefined }],
  ])('%s, même avec une poussée saisie', async (_cas, pieces) => {
    const id = await creer(Object.fromEntries(Object.entries(pieces).filter(([, ref]) => ref)));
    await donnees.depots.builds.modifier(id, { poussee_saisie_g: 1650, poussee_saisie_pour: null });
    await ouvrirResultats(id);
    for (const titre of [cal.rapport.titre, cal.temps.titre, cal.poids.titre, cal.prix.titre]) {
      expect(apres(titre)).toBe(commun.donnee_manquante);
    }
    expect(lu()).not.toMatch(/\d:1|\d min|\d s\b|€|(?<!1 650) g\b|estimation/);
    expect(lu()).not.toContain(cal.temps_vol.securite);
    expect(lignes().filter((l) => / : pièce /.test(l))).toHaveLength(1);
  });
});
