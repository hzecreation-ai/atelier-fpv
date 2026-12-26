/** Écran Sauvegarde (ticket 031c, revue + QA) : départs en plein partage ou en pleine préparation, appuis répétés. */
import { act, fireEvent, screen, waitFor } from 'expo-router/testing-library';
import { BackHandler } from 'react-native';

import fr from '@/i18n/fr.json';
import type { FichiersTelephone } from '@/sauvegarde/fichiers';
import { fichiersExpo } from '@/sauvegarde/fichiersExpo';

import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli } from './lancer-appli';

const mockDisque = new Map<string, string>();
jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));
jest.mock('@/sauvegarde/fichiersExpo', () => {
  const { creerFichiersSauvegarde } = jest.requireActual('@/sauvegarde/fichiers');
  const mockTelephone = {
    partageDisponible: jest.fn(),
    ecrireExport: jest.fn(async (dossier: string, nom: string, contenu: string) => {
      mockDisque.set(dossier, contenu);
      return { uri: `${dossier}/${nom}`, taille: new TextEncoder().encode(contenu).length };
    }),
    existe: (uri: string) => mockDisque.has(uri.split('/')[0]),
    listerExports: () => [...mockDisque.keys()],
    effacerExport: (dossier: string) => void mockDisque.delete(dossier),
    partager: jest.fn(),
    effacerCopiesOubliees: () => {},
  };
  return { fichiersExpo: mockTelephone, fichiersSauvegarde: creerFichiersSauvegarde(mockTelephone, { planifier: () => {} }) };
});
const telephone = fichiersExpo as jest.Mocked<FichiersTelephone>;

const { sauvegarde: textes } = fr;
const exp = textes.export;
const ADRESSE = '/plus/sauvegarde';
const ANCIENNE = '2026-12-03T20:15:00.000Z';

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const appuyer = async (name: string) => fireEvent.press(await screen.findByRole('button', { name }));
const titre = (name: string) => screen.findByRole('header', { name });
const dateNotee = () => donnees.depots.reglages.lire('derniere_sauvegarde');
const onglet = async (name: string) => fireEvent.press(screen.getByRole('tab', { name }));
const rendreIncomplet = () => donnees.depots.quads.creer({ nom: 'Hibou', photo_chemin: 'photos/x.jpg' });
function enAttente<T>() {
  let finir!: (valeur: T) => void;
  let rater!: (erreur: Error) => void;
  const promesse = new Promise<T>((resolve, reject) => {
    finir = resolve;
    rater = reject;
  });
  return { promesse, finir: (v: T) => act(async () => finir(v)), rater: () => act(async () => rater(new Error('panne'))) };
}
const retours = new Set<Parameters<typeof BackHandler.addEventListener>[1]>();
const retourTelephone = () => act(async () => void expect([...retours].at(-1)?.({} as never)).toBe(true));

prechargerAppli(ADRESSE);
beforeEach(async () => {
  mockDisque.clear();
  jest.clearAllMocks();
  telephone.partageDisponible.mockReset().mockResolvedValue(true);
  telephone.partager.mockReset().mockResolvedValue(undefined);
  donnees = await nouvelleBase();
  await donnees.depots.batteries.creer({ numero: 'B-01', code: 'ABCDEFG2', s: 6, capacite_mah: 1300 });
  await donnees.depots.reglages.ecrire('derniere_sauvegarde', ANCIENNE);
  retours.clear();
  jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_, action) => {
    retours.add(action);
    return { remove: () => void retours.delete(action) };
  });
});
afterEach(() => jest.restoreAllMocks());

describe.each([
  ['complète', false],
  ['incomplète', true],
])('partage encore ouvert, sauvegarde %s', (_, incomplete) => {
  it.each<[string, () => Promise<unknown>]>([
    ['changement d’onglet', () => onglet('Builds').then(() => onglet('Plus'))],
    ['retour du téléphone', retourTelephone],
    ['« Je vérifierai plus tard »', () => appuyer(exp.plus_tard)],
  ])('%s : fichier gardé, date inchangée, la réponse tardive ne rouvre rien', async (_depart, partir) => {
    if (incomplete) await rendreIncomplet();
    const partage = enAttente<void>();
    telephone.partager.mockReturnValueOnce(partage.promesse);
    await ouvrirEcran(ADRESSE);
    await appuyer(exp.bouton);
    if (incomplete) await appuyer(exp.partager);
    await titre(exp.arrivee_titre);
    await partir();
    await screen.findByRole('button', { name: exp.bouton });
    expect(mockDisque.size).toBe(1);
    await partage.finir();
    expect(mockDisque.size).toBe(1);
    expect(screen.queryByText(exp.arrivee_titre)).toBeNull();
    expect(await dateNotee()).toBe(ANCIENNE);
    // Un nouvel export repart normalement, avec son propre fichier.
    await appuyer(exp.bouton);
    if (incomplete) await appuyer(exp.partager);
    await titre(exp.arrivee_titre);
    expect(telephone.partager).toHaveBeenCalledTimes(2);
    expect(telephone.partager.mock.calls[1]).not.toEqual(telephone.partager.mock.calls[0]);
  });
});

it('partage raté après le départ : fichier effacé au plus tard au prochain export, aucun message, date inchangée', async () => {
  const partage = enAttente<void>();
  telephone.partager.mockReturnValueOnce(partage.promesse);
  await ouvrirEcran(ADRESSE);
  await appuyer(exp.bouton);
  await titre(exp.arrivee_titre);
  await appuyer(exp.plus_tard);
  await partage.rater();
  expect(screen.queryByText(exp.partage_impossible)).toBeNull();
  expect(await dateNotee()).toBe(ANCIENNE);
  await appuyer(exp.bouton);
  await titre(exp.arrivee_titre);
  expect(mockDisque.size).toBe(1);
});

it('écran quitté puis rouvert avant la fin de la préparation : rien n’est partagé, fichier effacé', async () => {
  const dispo = enAttente<boolean>();
  telephone.partageDisponible.mockReturnValueOnce(dispo.promesse);
  await ouvrirEcran(ADRESSE);
  await appuyer(exp.bouton);
  await onglet('Builds');
  await onglet('Plus');
  expect(await screen.findByRole('button', { name: exp.en_cours })).toBeDisabled();
  await dispo.finir(true);
  expect(await screen.findByRole('button', { name: exp.bouton })).toBeEnabled();
  expect(telephone.ecrireExport).toHaveBeenCalledTimes(1);
  expect(telephone.partager).not.toHaveBeenCalled();
  expect(mockDisque.size).toBe(0);
  expect(await dateNotee()).toBe(ANCIENNE);
});

it.each<[string, () => Promise<unknown>]>([
  ['retour du téléphone', retourTelephone],
  ['changement d’onglet', () => onglet('Builds').then(() => onglet('Plus'))],
])('liste des manques, %s : fichier jamais partagé effacé, date inchangée', async (_, partir) => {
  await rendreIncomplet();
  await ouvrirEcran(ADRESSE);
  await appuyer(exp.bouton);
  await screen.findByText(exp.incomplet);
  await partir();
  await screen.findByRole('button', { name: exp.bouton });
  expect(mockDisque.size).toBe(0);
  expect(telephone.partager).not.toHaveBeenCalled();
  expect(await dateNotee()).toBe(ANCIENNE);
});

it('double appui sur « Partager le fichier » et sur « Oui » : un partage, une confirmation, aucune erreur', async () => {
  await rendreIncomplet();
  await ouvrirEcran(ADRESSE);
  await appuyer(exp.bouton);
  const deuxFois = async (name: string) => {
    const bouton = await screen.findByRole('button', { name });
    await act(async () => {
      fireEvent.press(bouton);
      fireEvent.press(bouton);
    });
  };
  await deuxFois(exp.partager);
  await titre(exp.arrivee_titre);
  await waitFor(() => expect(screen.queryByText(textes.deja_en_cours)).toBeNull());
  expect(telephone.partager).toHaveBeenCalledTimes(1);
  await deuxFois(exp.arrivee_oui);
  expect(await screen.findAllByText(exp.notee)).toHaveLength(1);
  expect(await dateNotee()).toBe(JSON.parse([...mockDisque.values()][0]).exporteLe);
});

it('la liste des manques et la question commencent en haut de la page, quel que soit le défilement d’avant', async () => {
  await rendreIncomplet();
  await ouvrirEcran(ADRESSE);
  const defilementDe = (texte: string) => {
    let element: ReturnType<typeof screen.getByText> | null = screen.getByText(texte);
    while (element && element.type !== 'RCTScrollView') element = element.parent as typeof element;
    expect(element).not.toBeNull();
    return element;
  };
  await screen.findByText(exp.aide);
  const accueil = defilementDe(exp.aide);
  await appuyer(exp.bouton);
  await screen.findByText(exp.incomplet);
  const liste = defilementDe(exp.incomplet);
  await appuyer(exp.partager);
  await titre(exp.arrivee_titre);
  const question = defilementDe(exp.arrivee_texte);
  expect([question === liste, liste === accueil]).toEqual([false, false]);
});
