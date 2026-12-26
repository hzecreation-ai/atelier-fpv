/** Case « Hélice de vol 3D » (ticket 048), dans la vraie appli, avec le catalogue livré et une vraie base. */
import { fireEvent, screen } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import * as chargeur from '@/catalogue/chargeur';
import fr from '@/i18n/fr.json';
import { ajouterPiece, chargerPieces } from '@/pieces';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli, styleDe } from './lancer-appli';

const mockStockage = new Map<string, string>();
jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: {
    getItemSync: jest.fn((cle: string) => mockStockage.get(cle) ?? null),
    setItemSync: jest.fn((cle: string, valeur: string) => void mockStockage.set(cle, valeur)),
    removeItemSync: jest.fn((cle: string) => mockStockage.delete(cle)),
  },
}));

const { perso, cat, commun } = fr;
const LIBELLE = cat.champ.profil_3d;
const AIDE = cat.champ['profil_3d.aide'];
const GEMFAN_353D = 'helice-gemfan-353d';

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const appuyer = async (nom: string | RegExp) => fireEvent.press(await screen.findByRole('button', { name: nom }));
const laCase = () => screen.findByRole('checkbox', { name: LIBELLE });
const cochee = async () => (await laCase()).props.accessibilityState.checked as boolean;
const basculer = async () => fireEvent.press(await laCase());
const profil = async (depots = donnees.depots, id?: string) => {
  const pieces = await chargerPieces(depots, chargeur.chargerCatalogue());
  const prete = id ? pieces.lire('catalogue', id) : pieces.mesPieces()[0];
  return (prete?.piece.caracteristiques as { profil_3d?: boolean }).profil_3d;
};
/** Exporte la base, l'importe dans une base neuve, et rend celle-ci. */
async function transferer() {
  const { contenu } = await exporterSauvegarde(donnees.depots, {
    versionAppli: '0.1.0', versionCatalogue: '2026.12.1', exporteLe: '2026-12-25T20:15:00.000Z', momentLocal: { jour: 20812, heure_ms: 0 }, photos: new Map(),
  });
  const analyse = analyserSauvegarde(contenu);
  if (!analyse.valide) throw new Error(analyse.refus);
  expect(analyse.trouves).toEqual([]);
  const cible = await nouvelleBase();
  await importerSauvegarde(cible.depots, analyse, { cheminsPhotos: new Map(), maintenant: '2026-12-26T08:00:00.000Z' });
  return cible;
}

prechargerAppli('/catalogue/ajouter', `/catalogue/piece/${GEMFAN_353D}`);
beforeEach(async () => {
  mockStockage.clear();
  donnees = await nouvelleBase();
  Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } });
});

it('ajout : case visible sans rien déplier, expliquée, puis enregistrée et retrouvée', async () => {
  await ouvrirEcran('/catalogue/ajouter?depuis=helice');
  expect(await cochee()).toBe(false);
  expect(screen.getByText(AIDE)).toBeTruthy();
  await basculer();
  expect(await cochee()).toBe(true);
  await fireEvent.changeText(screen.getByLabelText(perso.champ.nom), 'Miroir 5');
  await fireEvent.changeText(screen.getByLabelText(`${cat.poids.helice}, g`), '4,5');
  await appuyer(perso.enregistrer);
  expect(await screen.findByLabelText(`${LIBELLE}, ${commun.oui}`)).toBeTruthy();
  expect(await profil()).toBe(true);

  donnees = await transferer();
  expect(await profil()).toBe(true);
});

it('hélice du pilote : décochée, elle redevient classique et la fiche n’en parle plus', async () => {
  const id = await ajouterPiece(donnees.depots, {
    categorie: 'helice', nom: 'Miroir', marque: null, poids_g: 4, prix_centimes: null, caracteristiques: { diametre_po: 5, profil_3d: true },
  });
  await ouvrirEcran(`/catalogue/modifier/${id}`);
  expect(await cochee()).toBe(true);
  await basculer();
  await appuyer(perso.enregistrer);
  await screen.findByRole('header', { name: 'Miroir' });
  expect(screen.queryByText(LIBELLE)).toBeNull();
  expect(await profil()).toBeUndefined();
});

it('353D du catalogue : décochée, retrouvée après export et import, puis rétablie', async () => {
  await ouvrirEcran(`/catalogue/piece/${GEMFAN_353D}`);
  expect(screen.getByLabelText(`${LIBELLE}, ${commun.oui}`)).toBeTruthy();
  await appuyer(cat.fiche.corriger);
  expect(await cochee()).toBe(true);
  await basculer();
  await appuyer(perso.corriger.enregistrer);
  expect(await screen.findByLabelText(new RegExp(`^${LIBELLE}, ${commun.non}, Catalogue : ${commun.oui}$`))).toBeTruthy();
  expect(await profil(donnees.depots, GEMFAN_353D)).toBeUndefined();

  donnees = await transferer();
  expect(await profil(donnees.depots, GEMFAN_353D)).toBeUndefined();
  await appuyer(cat.fiche.corriger);
  expect(await cochee()).toBe(false);
  await appuyer(`${perso.corriger.retablir}, ${LIBELLE}`);
  expect(await cochee()).toBe(true);
  await appuyer(perso.corriger.enregistrer);
  await screen.findByLabelText(`${LIBELLE}, ${commun.oui}`);
  expect(await donnees.depots.piecesPerso.lireToutes()).toEqual([]);
});

it('hélice classique du catalogue : aucune ligne ; cochée par le pilote, la fiche montre les deux', async () => {
  await ouvrirEcran('/catalogue/piece/helice-gemfan-d90s-5');
  expect(screen.queryByText(LIBELLE)).toBeNull();
  await appuyer(cat.fiche.corriger);
  await basculer();
  await appuyer(perso.corriger.enregistrer);
  expect(await screen.findByLabelText(new RegExp(`^${LIBELLE}, ${commun.oui}, Catalogue : ${commun.non}$`))).toBeTruthy();
});

it('appli arrêtée avant d’enregistrer : la case revient cochée', async () => {
  const premiere = await ouvrirEcran('/catalogue/ajouter?depuis=helice');
  await basculer();
  await premiere.unmount(); // écrit le brouillon
  await ouvrirEcran('/catalogue/ajouter');
  expect(await cochee()).toBe(true);
});

it.each([[412, 1], [320, 1], [360, 2]])('écran de %d de large, police × %d : ligne tactile de 48 au moins', async (width, fontScale) => {
  Dimensions.set({ window: { width, height: 640, scale: 2, fontScale } });
  await ouvrirEcran(`/catalogue/modifier/${GEMFAN_353D}`);
  expect(styleDe(await laCase()).minHeight).toBeGreaterThanOrEqual(48);
});
