/** Poids pesé d'un quad (ticket 021), dans la vraie appli et sur une vraie base. */
import { act, fireEvent, screen, waitFor } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import type { Role } from '@/donnees/types';
import fr from '@/i18n/fr.json';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { pieceQuad, piecesFreestyle } from '../jeux/quad-freestyle';
import { enEspacesSimples } from '../jeux/textes';
import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli, styleDe } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));

const { quad: textes, cal, commun, perso } = fr;
const A_VERIFIER = cal.niveau.orange;
const ECART = '17,8 g de plus que le calcul';
const AVERTISSEMENT = textes.pesee.avec_batterie.replace('{{poids}}', '697,2');

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let id: string;

const creer = async (poids?: Parameters<typeof piecesFreestyle>[0], nom = 'Hibou') =>
  void ({ id } = await donnees.depots.quads.creer({ nom }, piecesFreestyle(poids)));
const lectures = () => screen.queryAllByLabelText(/./).map((e) => enEspacesSimples(String(e.props.accessibilityLabel)));
const visible = (texte: string) => screen.queryAllByText(texte).length > 0;
const bouton = (name: string | RegExp) => screen.findByRole('button', { name });
const appuyer = async (name: string | RegExp) => fireEvent.press(await bouton(name));
const champ = () => screen.getByLabelText(`${textes.pesee.champ}, g`);
const saisir = (texte: string) => fireEvent.changeText(champ(), texte);
const quad = () => donnees.depots.quads.lire(id);
async function ouvrirFiche() {
  await ouvrirEcran(`/quad/${id}`);
  await bouton(textes.menu.a11y);
}
async function ouvrirPesee() {
  await ouvrirEcran(`/quad/${id}/pesee`);
  await bouton(textes.pesee.enregistrer);
}
/** Pèse sans passer par l'écran, puis change une pièce plus tard. */
const changerPiece = async (role: Role, nom: string, poids_g: number) => {
  const { lignes } = await donnees.depots.quads.listerPieces(id);
  return donnees.depots.quads.remplacerPiece(lignes.find((ligne) => ligne.role === role)!.id, pieceQuad(role, nom, poids_g));
};
async function ligneDeListe() {
  await ouvrirEcran('/atelier');
  await bouton(/^Hibou/);
  const ligne = lectures().find((texte) => texte.startsWith('Hibou'))!;
  await screen.unmount();
  return ligne;
}

prechargerAppli('/atelier');
beforeEach(async () => {
  donnees = await nouvelleBase();
  Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

it('fiche jamais pesée : calculé seul ; l’écart suit la frappe ; enregistré, la fiche et la liste montrent le pesé', async () => {
  await creer();
  expect(await ligneDeListe()).toMatch(/, Poids sans batterie, 494,2 grammes, estimation$/);
  await ouvrirFiche();
  expect(lectures()).toContain('Calculé, 494,2 g, estimation');
  expect(lectures().some((texte) => texte.startsWith('Pesé'))).toBe(false);

  await appuyer(textes.poids.entrer);
  await bouton(textes.pesee.enregistrer);
  expect(champ().props.keyboardType).toBe('decimal-pad');
  expect(screen.getByText(textes.pesee.aide)).toBeTruthy();
  expect(screen.queryByText(textes.pesee.retirer)).toBeNull();
  await saisir('512');
  expect(visible(ECART)).toBe(true);
  expect((await quad())!.poids_pese_g).toBeNull();
  await saisir('480,5');
  expect(visible('13,7 g de moins que le calcul')).toBe(true);
  await saisir('494,2');
  expect(visible(textes.poids.ecart_nul)).toBe(true);
  await saisir('');
  expect(screen.queryByText(/le calcul$/)).toBeNull();
  await saisir('512');
  await appuyer(textes.pesee.enregistrer);

  await bouton(textes.poids.modifier);
  expect(lectures()).toEqual(expect.arrayContaining(['Pesé, 512 g', 'Calculé, 494,2 g, estimation']));
  expect(visible(ECART)).toBe(true);
  expect(visible(A_VERIFIER)).toBe(false);
  expect(await quad()).toMatchObject({ poids_pese_g: 512, poids_pese_le: expect.stringMatching(/^\d{4}-/) });
  await screen.unmount();
  expect(await ligneDeListe()).toMatch(/, Poids sans batterie, 512 grammes, pesé$/);
});

it.each([
  ['595', false],
  ['596', true],
  ['715', true],
  ['798', true],
  ['799', false],
])('batterie de 203 g, %s g : avertissement %s, enregistré dans tous les cas', async (saisie, attendu) => {
  await creer();
  await ouvrirPesee();
  await saisir(saisie);
  expect(visible(AVERTISSEMENT)).toBe(attendu);
  expect(visible(A_VERIFIER)).toBe(attendu);
  // L'un ou l'autre : l'écart serait surtout le poids de la batterie.
  expect(screen.queryAllByText(/le calcul$/)).toHaveLength(attendu ? 0 : 1);
  await appuyer(textes.pesee.enregistrer);
  await bouton(textes.poids.modifier);
  expect((await quad())!.poids_pese_g).toBe(Number(saisie));
});

it('715 g sans récepteur : ni écart ni « Non compté » pendant la saisie, seul l’avertissement est annoncé ; la fiche montre l’écart', async () => {
  await creer({ recepteur: null });
  await ouvrirPesee();
  await saisir('799');
  expect(visible('Non compté : récepteur')).toBe(true);
  await saisir('715');
  expect(screen.queryByText(/^Non compté|le calcul$/)).toBeNull();
  const annonces = screen.getAllByText(/./).filter((e) => e.props.accessibilityLiveRegion === 'polite');
  expect(annonces.map((e) => enEspacesSimples(String(e.props.children)))).toEqual([textes.pesee.avec_batterie.replace('{{poids}}', '696,6')]);
  await saisir('595');
  expect(screen.getAllByText(/^Non compté|le calcul$/)).toHaveLength(2);
  await saisir('715');
  await appuyer(textes.pesee.enregistrer);
  await bouton(textes.poids.modifier);
  expect(visible('221,4 g de plus que le calcul')).toBe(true);
});

it('715 g enregistrés pour 494,2 : la fiche montre « 220,8 g de plus que le calcul »', async () => {
  await creer();
  await donnees.depots.quads.peser(id, 715);
  await ouvrirFiche();
  expect(visible('220,8 g de plus que le calcul')).toBe(true);
});

it.each([
  ['de 49 g', 49, '543,2'],
  ['absente', null, '494,2'],
])('batterie prévue %s : jamais d’avertissement', async (_nom, batterie, saisie) => {
  await creer({ batterie });
  await ouvrirPesee();
  await saisir(saisie);
  expect(visible(A_VERIFIER)).toBe(false);
});

it.each(['', '0', '-5', 'abc'])('« %s » : refusé, rien d’enregistré, puis corrigé', async (saisie) => {
  await creer();
  await ouvrirPesee();
  await saisir(saisie);
  expect(visible(perso.poids.invalide)).toBe(false);
  await appuyer(textes.pesee.enregistrer);
  expect(visible(perso.poids.invalide)).toBe(true);
  expect((await quad())!.poids_pese_g).toBeNull();
  await saisir('512');
  expect(visible(perso.poids.invalide)).toBe(false);
});

it('pièce changée : « À vérifier », date, aucun écart, même après redémarrage ; le même chiffre efface l’avis', async () => {
  await creer();
  await donnees.depots.quads.peser(id, 512);
  await donnees.base.executer('UPDATE quad SET poids_pese_le = ? WHERE id = ?', [new Date(2026, 10, 14, 12).toISOString(), id]);
  await changerPiece('moteur', 'XING2 2306', 32.5);
  for (let ouverture = 1; ouverture <= 2; ouverture++) {
    await ouvrirFiche();
    expect(lectures()).toEqual(expect.arrayContaining(['Pesé le 14 nov. 2026, 512 g', 'Calculé, 497,8 g, estimation']));
    expect(visible(A_VERIFIER)).toBe(true);
    expect(visible(textes.poids.a_refaire)).toBe(true);
    expect(screen.queryByText(/le calcul$/)).toBeNull();
    await screen.unmount();
  }
  expect(await ligneDeListe()).toMatch(/497,8 grammes, estimation$/);

  await ouvrirFiche();
  await appuyer(textes.poids.modifier);
  await bouton(textes.pesee.enregistrer);
  expect(champ().props.value).toBe('512');
  await appuyer(textes.pesee.enregistrer);
  await waitFor(() => expect(visible('14,2 g de plus que le calcul')).toBe(true));
  expect(visible(A_VERIFIER)).toBe(false);
  expect(lectures()).toContain('Pesé, 512 g');
});

it('changement annulé : l’avis part. Batterie prévue changée : pas d’avis', async () => {
  await creer();
  await donnees.depots.quads.peser(id, 512);
  const { annulation } = await changerPiece('moteur', 'Autre', 32.5);
  await ouvrirFiche();
  expect(visible(A_VERIFIER)).toBe(true);
  await screen.unmount();
  await donnees.depots.quads.annulerChangement(annulation!);
  await changerPiece('batterie', 'Autre', 210);
  await ouvrirFiche();
  expect(visible(A_VERIFIER)).toBe(false);
  expect(visible(ECART)).toBe(true);
});

it('poids sans date : écart et « Pesé » seul ; avec un changement, « À vérifier » sans date', async () => {
  await creer();
  await donnees.base.executer('UPDATE quad SET poids_pese_g = 512, poids_pese_le = NULL WHERE id = ?', [id]);
  await ouvrirFiche();
  expect(lectures()).toContain('Pesé, 512 g');
  expect(visible(ECART)).toBe(true);
  await screen.unmount();
  await changerPiece('vtx', 'Autre', 7);
  await ouvrirFiche();
  expect(lectures()).toContain('Pesé, 512 g');
  expect(visible(A_VERIFIER)).toBe(true);
  expect(visible(ECART)).toBe(false);
});

it('calculé manquant : pesé affiché, « Donnée manquante » et sa liste, pas d’écart, ni dans la saisie', async () => {
  await creer({ chassis: undefined });
  await donnees.depots.quads.peser(id, 538);
  await ouvrirFiche();
  expect(lectures()).toEqual(expect.arrayContaining(['Pesé, 538 g', `Calculé, ${commun.donnee_manquante}`]));
  expect(screen.getAllByText(/^châssis .*Source One V6.* : poids$/).length).toBeGreaterThan(0);
  expect(screen.queryByText(/le calcul$/)).toBeNull();
  await appuyer(textes.poids.modifier);
  await bouton(textes.pesee.enregistrer);
  expect(screen.queryByText(/le calcul$/)).toBeNull();
  await screen.unmount();
  expect(await ligneDeListe()).toMatch(/538 grammes, pesé$/);
});

it('calculé manquant et pesée à vérifier : la liste dit « Poids : donnée manquante »', async () => {
  await creer({ chassis: undefined });
  await donnees.depots.quads.peser(id, 538);
  await changerPiece('vtx', 'Autre', 7);
  expect(await ligneDeListe()).toContain(textes.liste.poids_manquant);
});

it('rôle non compté : l’écart reste, avec « Non compté » juste au-dessus, sur la fiche et dans la saisie', async () => {
  await creer({ recepteur: null });
  await donnees.depots.quads.peser(id, 512);
  const ordre = () => screen.getAllByText(/^Non compté|le calcul$/).map((e) => enEspacesSimples(String(e.props.children)));
  const attendu = ['Non compté : récepteur', '18,4 g de plus que le calcul'];
  await ouvrirFiche();
  expect(ordre()).toEqual(attendu);
  await appuyer(textes.poids.modifier);
  await bouton(textes.pesee.enregistrer);
  expect(ordre()).toEqual(attendu);
});

it('« Retirer le poids pesé » : poids et date vidés, la fiche revient au calculé seul', async () => {
  await creer();
  await donnees.depots.quads.peser(id, 512);
  await ouvrirFiche();
  await appuyer(textes.poids.modifier);
  await appuyer(textes.pesee.retirer);
  await bouton(textes.poids.entrer);
  expect(await quad()).toMatchObject({ poids_pese_g: null, poids_pese_le: null });
  expect(lectures().some((texte) => texte.startsWith('Pesé'))).toBe(false);
});

it('« Annuler » : rien d’enregistré. Panne : c’est dit, la saisie reste, puis réussite ; double appui sans effet', async () => {
  await creer();
  await ouvrirFiche();
  await appuyer(textes.poids.entrer);
  await bouton(textes.pesee.enregistrer);
  await saisir('512');
  await appuyer(commun.annuler);
  await bouton(textes.poids.entrer);
  expect((await quad())!.poids_pese_g).toBeNull();

  await appuyer(textes.poids.entrer);
  await bouton(textes.pesee.enregistrer);
  await saisir('512');
  mettreEnPanne();
  await appuyer(textes.pesee.enregistrer);
  expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
  expect(champ().props.value).toBe('512');
  mettreEnPanne(false);
  const enregistrer = await bouton(textes.pesee.enregistrer);
  await act(async () => {
    enregistrer.props.onClick();
    enregistrer.props.onClick();
  });
  // Un seul retour : c'est la fiche, pas la liste.
  await bouton(textes.poids.modifier);
});

it('export puis import : poids et date de pesée retrouvés, l’avis aussi', async () => {
  await creer();
  await donnees.depots.quads.peser(id, 512.3);
  await changerPiece('vtx', 'Autre', 7);
  const avant = await quad();
  const { contenu } = await exporterSauvegarde(donnees.depots, {
    versionAppli: '0.1.0', versionCatalogue: 'x', exporteLe: '2026-12-26T10:00:00.000Z', photos: new Map(),
    momentLocal: { jour: 20_813, heure_ms: 36_000_000 },
  });
  const analyse = analyserSauvegarde(contenu);
  if (!analyse.valide) throw new Error('refusé');
  donnees = await nouvelleBase();
  await importerSauvegarde(donnees.depots, analyse, { cheminsPhotos: new Map(), maintenant: '2026-12-26T11:00:00.000Z' });
  expect(await quad()).toMatchObject({ poids_pese_g: 512.3, poids_pese_le: avant!.poids_pese_le });
  await ouvrirFiche();
  expect(visible(A_VERIFIER)).toBe(true);
});

it('police agrandie : pesé puis calculé, l’un sous l’autre ; sinon côte à côte ; liens de 48 au moins', async () => {
  await creer();
  await donnees.depots.quads.peser(id, 512);
  for (const [fontScale, sens] of [[1, 'row'], [1.3, undefined]] as const) {
    Dimensions.set({ window: { width: 320, height: 700, scale: 2, fontScale } });
    await ouvrirFiche();
    const pese = screen.getByLabelText(/^Pesé/);
    expect(styleDe(pese.parent as never).flexDirection).toBe(sens);
    expect(styleDe(await bouton(textes.poids.modifier)).minHeight).toBeGreaterThanOrEqual(48);
    await screen.unmount();
  }
});
