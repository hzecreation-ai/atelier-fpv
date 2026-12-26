/** Écran Sauvegarde et export (ticket 031c), dans la vraie appli, sur une vraie base ; partage simulé. */
import { Directory, File, Paths } from 'expo-file-system';
import { act, fireEvent, screen, waitFor } from 'expo-router/testing-library';
import { BackHandler, Dimensions } from 'react-native';

import fr from '@/i18n/fr.json';
import * as rappelSauvegarde from '@/rappels/sauvegarde';
import type { FichiersTelephone } from '@/sauvegarde/fichiers';
import { fichiersExpo, fichiersSauvegarde } from '@/sauvegarde/fichiersExpo';

import { PHOTO } from '../jeux/atelier';
import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { lancerAppli, onglets, ouvrirEcran, prechargerAppli, simulerVersionDiffusee } from './lancer-appli';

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
    ecrireExport: jest.fn(),
    existe: (uri: string) => mockDisque.has(uri.split('/')[0]),
    listerExports: () => [...mockDisque.keys()],
    effacerExport: (dossier: string) => void mockDisque.delete(dossier),
    partager: jest.fn(),
    effacerCopiesOubliees: jest.fn(),
  };
  return { fichiersExpo: mockTelephone, fichiersSauvegarde: creerFichiersSauvegarde(mockTelephone, { planifier: () => {} }) };
});
const telephone = fichiersExpo as jest.Mocked<FichiersTelephone>;

const { sauvegarde: textes } = fr;
const { export: exp, manque } = textes;
const ADRESSE = '/plus/sauvegarde';
const ANCIENNE = '2026-12-03T20:15:00.000Z';

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const appuyer = async (name: string) => fireEvent.press(await screen.findByRole('button', { name }));
const titre = (name: string) => screen.findByRole('header', { name });
const dateNotee = () => donnees.depots.reglages.lire('derniere_sauvegarde');
/** Dates notées en base à chaque mise à jour du rappel demandée par un écran (ticket 032). */
const suivreRappel = () => {
  const lues: Promise<string | null>[] = [];
  jest.spyOn(rappelSauvegarde, 'replanifierRappelSauvegarde').mockImplementation(async () => void lues.push(dateNotee()));
  return () => Promise.all(lues);
};
const creerBatterie = () => donnees.depots.batteries.creer({ numero: 'B-01', code: 'ABCDEFG2', s: 6, capacite_mah: 1300 });
/** Une photo notée dans la base, mais que l'appli n'a pas : sauvegarde incomplète. */
const creerQuadSansPhoto = (nom: string) => donnees.depots.quads.creer({ nom, photo_chemin: 'photos/x.jpg' });
/** Une opération que le test termine quand il veut. */
function enAttente<T>() {
  let finir!: (valeur: T) => void;
  const promesse = new Promise<T>((resolve) => (finir = resolve));
  return { promesse, finir: (valeur: T) => act(async () => finir(valeur)) };
}

/** Actions du bouton retour du téléphone, la plus récente en dernier. */
const retours = new Set<Parameters<typeof BackHandler.addEventListener>[1]>();

prechargerAppli(ADRESSE);
beforeEach(async () => {
  mockDisque.clear();
  jest.clearAllMocks();
  telephone.partageDisponible.mockReset().mockResolvedValue(true);
  telephone.partager.mockReset().mockResolvedValue(undefined);
  telephone.ecrireExport.mockReset().mockImplementation(async (dossier, nom, contenu) => {
    mockDisque.set(dossier, contenu);
    return { uri: `${dossier}/${nom}`, taille: new TextEncoder().encode(contenu).length };
  });
  donnees = await nouvelleBase();
  retours.clear();
  jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_, action) => {
    retours.add(action);
    return { remove: () => void retours.delete(action) };
  });
  Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

describe('écran Sauvegarde', () => {
  it('ouvrir l’écran ne prépare et ne partage rien', async () => {
    await creerBatterie();
    await ouvrirEcran(ADRESSE);
    expect(await screen.findByText(textes.aucune)).toBeTruthy();
    // Seule la navigation écoute le bouton retour du téléphone : il quitte l'écran.
    expect(retours.size).toBe(1);
    expect(screen.getByText(textes.contenu)).toBeTruthy();
    expect(screen.getByText(exp.aide)).toBeTruthy();
    expect(telephone.ecrireExport).not.toHaveBeenCalled();
    expect(telephone.partager).not.toHaveBeenCalled();
  });

  it.each([
    [ANCIENNE, /^Dernière sauvegarde : 3\s+décembre\s+2026$/],
    ['2999-01-15T12:00:00.000Z', /^Dernière sauvegarde : 15\s+janvier\s+2999, date à vérifier$/],
    ['abîmée', /^Aucune sauvegarde notée sur ce téléphone\.$/],
  ])('date notée %s', async (date, attendu) => {
    await donnees.depots.reglages.ecrire('derniere_sauvegarde', date);
    await ouvrirEcran(ADRESSE);
    expect(await screen.findByText(attendu)).toBeTruthy();
  });

  it('rien à sauvegarder : bouton désactivé, raison écrite', async () => {
    await ouvrirEcran(ADRESSE);
    expect(await screen.findByText(exp.rien)).toBeTruthy();
    expect(screen.getByRole('button', { name: exp.bouton })).toBeDisabled();
    await appuyer(exp.bouton);
    expect(telephone.ecrireExport).not.toHaveBeenCalled();
  });

  it.each([
    ['une batterie', creerBatterie],
    ['un quad', () => donnees.depots.quads.creer({ nom: 'Q' })],
    ['un build', () => donnees.depots.builds.creer({ nom: 'B' })],
    ['une pièce retirée', async () => {
      const { id } = await donnees.depots.piecesPerso.creer({ categorie: 'chassis', nom: 'C', poids_g: 1, caracteristiques: {} });
      await donnees.depots.piecesPerso.archiver(id);
    }],
  ])('%s suffit pour sauvegarder', async (_, creer) => {
    await creer();
    await ouvrirEcran(ADRESSE);
    expect(await screen.findByRole('button', { name: exp.bouton })).toBeEnabled();
  });

  it('base illisible : ne dit pas « aucune sauvegarde notée » ; l’appui donne l’échec', async () => {
    mettreEnPanne();
    await ouvrirEcran(ADRESSE);
    await appuyer(exp.bouton);
    expect(await screen.findByText(exp.echec)).toBeTruthy();
    expect(screen.queryByText(textes.aucune)).toBeNull();
  });
});

describe('sauvegarde complète', () => {
  beforeEach(async () => {
    await creerBatterie();
    await donnees.depots.reglages.ecrire('derniere_sauvegarde', ANCIENNE);
  });

  it('partage, demande si le fichier est arrivé, et note la date de création après « Oui »', async () => {
    const rappels = suivreRappel();
    await ouvrirEcran(ADRESSE);
    await appuyer(exp.bouton);
    expect(await titre(exp.arrivee_titre)).toBeTruthy();
    expect(telephone.partager).toHaveBeenCalledTimes(1);
    const [[dossier, contenu]] = [...mockDisque];
    expect(screen.getByText(/^atelier-fpv-.*\.atelierfpv\.json$/)).toBeTruthy();
    expect(await dateNotee()).toBe(ANCIENNE);
    expect(await rappels()).toEqual([]);

    await appuyer(exp.arrivee_oui);
    expect(await screen.findByText(exp.notee)).toBeTruthy();
    expect(await dateNotee()).toBe(JSON.parse(contenu).exporteLe);
    expect(await dateNotee()).toBe(new Date(Number(dossier)).toISOString());
    // Le rappel repart de la nouvelle date.
    expect(await rappels()).toEqual([await dateNotee()]);
    expect(await titre(textes.titre)).toBeTruthy();
    expect(screen.queryByText(/3\s+décembre\s+2026/)).toBeNull();
    // Rien à annuler.
    expect(screen.queryByRole('button', { name: fr.commun.annuler })).toBeNull();
  });

  it('double appui : un seul fichier, un seul partage ; le bouton dit la préparation', async () => {
    const ecriture = enAttente<{ uri: string; taille: number }>();
    telephone.ecrireExport.mockImplementationOnce(async (dossier, nom, contenu) => {
      mockDisque.set(dossier, contenu);
      await ecriture.promesse;
      return { uri: `${dossier}/${nom}`, taille: new TextEncoder().encode(contenu).length };
    });
    await ouvrirEcran(ADRESSE);
    const bouton = await screen.findByRole('button', { name: exp.bouton });
    await act(async () => {
      fireEvent.press(bouton);
      fireEvent.press(bouton);
    });
    expect(await screen.findByRole('button', { name: exp.en_cours })).toBeDisabled();
    await waitFor(() => expect(telephone.ecrireExport).toHaveBeenCalled());
    await ecriture.finir({ uri: '', taille: 0 });
    await titre(exp.arrivee_titre);
    expect(telephone.ecrireExport).toHaveBeenCalledTimes(1);
    expect(telephone.partager).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['« Je vérifierai plus tard »', () => appuyer(exp.plus_tard)],
    ['« Fermer »', () => appuyer(fr.commun.fermer)],
    ['retour du téléphone', async () => act(async () => void expect([...retours].at(-1)?.({} as never)).toBe(true))],
    ['changement d’onglet', async () => {
      await fireEvent.press(screen.getByRole('tab', { name: 'Builds' }));
      await fireEvent.press(screen.getByRole('tab', { name: 'Plus' }));
    }],
  ])('%s : la date ne change pas, le rappel non plus', async (_, partir) => {
    const rappels = suivreRappel();
    await ouvrirEcran(ADRESSE);
    await appuyer(exp.bouton);
    await titre(exp.arrivee_titre);
    await partir();
    expect(await titre(textes.titre)).toBeTruthy();
    expect(await screen.findByText(/3\s+décembre\s+2026/)).toBeTruthy();
    expect(await dateNotee()).toBe(ANCIENNE);
    expect(await rappels()).toEqual([]);
    // Le fichier partagé est peut-être encore lu : il garde son délai.
    expect(mockDisque.size).toBe(1);
  });

  it('partager à nouveau reprend le même fichier', async () => {
    await ouvrirEcran(ADRESSE);
    await appuyer(exp.bouton);
    await titre(exp.arrivee_titre);
    await appuyer(exp.repartager);
    await waitFor(() => expect(telephone.partager).toHaveBeenCalledTimes(2));
    expect(telephone.partager.mock.calls[1]).toEqual(telephone.partager.mock.calls[0]);
    expect(telephone.ecrireExport).toHaveBeenCalledTimes(1);
  });

  it('fichier effacé entre-temps : « Partager à nouveau » en refait un', async () => {
    await ouvrirEcran(ADRESSE);
    await appuyer(exp.bouton);
    await titre(exp.arrivee_titre);
    mockDisque.clear();
    await appuyer(exp.repartager);
    await waitFor(() => expect(telephone.partager).toHaveBeenCalledTimes(2));
    expect(telephone.ecrireExport).toHaveBeenCalledTimes(2);
    expect(await titre(exp.arrivee_titre)).toBeTruthy();
  });

  it('date impossible à noter : la question reste, l’échec est dit', async () => {
    await ouvrirEcran(ADRESSE);
    await appuyer(exp.bouton);
    await titre(exp.arrivee_titre);
    mettreEnPanne();
    await appuyer(exp.arrivee_oui);
    expect(await screen.findByText(exp.date_non_notee)).toBeTruthy();
    expect(screen.getByRole('header', { name: exp.arrivee_titre })).toBeTruthy();
    mettreEnPanne(false);
    expect(await dateNotee()).toBe(ANCIENNE);
    await appuyer(exp.arrivee_oui);
    expect(await screen.findByText(exp.notee)).toBeTruthy();
  });
});

describe('échecs', () => {
  beforeEach(async () => void (await creerBatterie()));
  const technique = new Error('ENOSPC /data/user/0/cache');

  it.each<[string, string, () => void]>([
    ['écriture impossible', exp.echec, () => telephone.ecrireExport.mockRejectedValueOnce(technique)],
    ['partage indisponible', exp.partage_impossible, () => telephone.partageDisponible.mockResolvedValueOnce(false)],
    ['partage en panne', exp.partage_impossible, () => telephone.partager.mockRejectedValueOnce(technique)],
    ['données trop grosses', exp.trop_gros, () =>
      jest.spyOn(fichiersSauvegarde, 'preparer').mockResolvedValueOnce({ etat: 'trop_gros', cle: 'sauvegarde.export.trop_gros' })],
    ['autre opération en cours', textes.deja_en_cours, () =>
      jest.spyOn(fichiersSauvegarde, 'preparer').mockResolvedValueOnce({ etat: 'deja_en_cours' })],
  ])('%s : son texte, et le bouton remarche', async (_, texte, casser) => {
    casser();
    await ouvrirEcran(ADRESSE);
    await appuyer(exp.bouton);
    expect(await screen.findByText(texte)).toBeTruthy();
    expect(screen.queryByText(/ENOSPC/)).toBeNull();
    expect(mockDisque.size).toBe(0);
    await appuyer(exp.bouton);
    expect(await titre(exp.arrivee_titre)).toBeTruthy();
    expect(screen.queryByText(texte)).toBeNull();
    expect(await dateNotee()).toBeNull();
  });

  it('nouveau partage en panne : ne dit pas que la sauvegarde n’est pas sortie', async () => {
    await ouvrirEcran(ADRESSE);
    await appuyer(exp.bouton);
    await titre(exp.arrivee_titre);
    telephone.partager.mockRejectedValueOnce(technique);
    await appuyer(exp.repartager);
    expect(await screen.findByText(exp.repartage_impossible)).toBeTruthy();
    expect(screen.queryByText(exp.partage_impossible)).toBeNull();
    expect(screen.getByRole('button', { name: exp.arrivee_oui })).toBeTruthy();
  });

  it('partage sans réponse du téléphone : la question est là, un nouvel essai le dit', async () => {
    const partage = enAttente<void>();
    telephone.partager.mockReturnValueOnce(partage.promesse);
    await ouvrirEcran(ADRESSE);
    await appuyer(exp.bouton);
    await titre(exp.arrivee_titre);
    await appuyer(exp.repartager);
    expect(await screen.findByText(textes.deja_en_cours)).toBeTruthy();
    // Débloque l'instance partagée par les autres tests ; la réponse tardive retire le message.
    await partage.finir();
    await waitFor(() => expect(screen.queryByText(textes.deja_en_cours)).toBeNull());
  });
});

it('les photos des quads partent dans le fichier (021)', async () => {
  const { id } = await donnees.depots.quads.creer({ nom: 'Hibou', photo_chemin: 'photos/hibou.jpg' });
  const dossier = new Directory(Paths.document, 'photos');
  dossier.create({ intermediates: true, idempotent: true });
  await new File(dossier, 'hibou.jpg').write(PHOTO, { encoding: 'base64' });
  await ouvrirEcran(ADRESSE);
  await appuyer(exp.bouton);
  await waitFor(() => expect(telephone.partager).toHaveBeenCalled());
  expect(JSON.parse([...mockDisque.values()][0])).toMatchObject({ photos: { [id]: PHOTO }, manques: [] });
  dossier.delete();
});

describe('sauvegarde incomplète', () => {
  it('la liste vient avant le partage ; quitter efface le fichier', async () => {
    await creerQuadSansPhoto('Hibou');
    await ouvrirEcran(ADRESSE);
    await appuyer(exp.bouton);
    expect(await screen.findByText(exp.incomplet)).toBeTruthy();
    expect(screen.getByText(manque.photo.replace('{{nom}}', 'Hibou'))).toBeTruthy();
    expect(screen.getByText(fr.cal.niveau.orange)).toBeTruthy();
    expect(telephone.partager).not.toHaveBeenCalled();
    expect(mockDisque.size).toBe(1);
    await appuyer(fr.commun.fermer);
    await titre(textes.titre);
    expect(telephone.partager).not.toHaveBeenCalled();
    expect(mockDisque.size).toBe(0);
  });

  it('« Partager le fichier », puis « Oui » : la date est notée aussi', async () => {
    await creerQuadSansPhoto('Hibou');
    await ouvrirEcran(ADRESSE);
    await appuyer(exp.bouton);
    telephone.partager.mockRejectedValueOnce(new Error('panne'));
    await appuyer(exp.partager);
    // Panne : la liste reste, on peut réessayer.
    expect(await screen.findByText(exp.partage_impossible)).toBeTruthy();
    expect(screen.getByText(exp.incomplet)).toBeTruthy();
    await appuyer(exp.partager);
    await titre(exp.arrivee_titre);
    await appuyer(exp.arrivee_oui);
    await screen.findByText(exp.notee);
    expect(await dateNotee()).not.toBeNull();
  });

  it('11 manques : 10 lignes, « et 1 autre », puis « Tout voir » les montre tous', async () => {
    for (let n = 1; n <= 11; n++) await creerQuadSansPhoto(`Q${n}`);
    await ouvrirEcran(ADRESSE);
    await appuyer(exp.bouton);
    expect(await screen.findByText('et 1 autre')).toBeTruthy();
    expect(screen.getAllByText(/: la photo\.$/)).toHaveLength(10);
    await appuyer(manque.tout_voir);
    expect(screen.getAllByText(/: la photo\.$/)).toHaveLength(11);
    expect(screen.queryByText('et 1 autre')).toBeNull();
    expect(screen.queryByRole('button', { name: manque.tout_voir })).toBeNull();
  });
});

it('écran quitté pendant la préparation : fichier effacé, rien n’est partagé, le retour repart de zéro', async () => {
  await creerBatterie();
  const depart = enAttente<boolean>();
  telephone.partageDisponible.mockReturnValueOnce(depart.promesse);
  await ouvrirEcran(ADRESSE);
  await appuyer(exp.bouton);
  await screen.findByRole('button', { name: exp.en_cours });
  await fireEvent.press(screen.getByRole('tab', { name: 'Builds' }));
  await depart.finir(true);
  await waitFor(() => expect(telephone.ecrireExport).toHaveBeenCalledTimes(1));
  await waitFor(() => expect(mockDisque.size).toBe(0));
  expect(telephone.partager).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('tab', { name: 'Plus' }));
  expect(await screen.findByRole('button', { name: exp.bouton })).toBeEnabled();
});

it('démarrage de l’appli : les restes d’un arrêt brutal sont effacés', async () => {
  mockDisque.set('1', 'données');
  await lancerAppli();
  await waitFor(() => expect(mockDisque.size).toBe(0));
  expect(telephone.effacerCopiesOubliees).toHaveBeenCalled();
});

describe('onglet Plus', () => {
  it('la ligne donne la date courte, relue après une sauvegarde', async () => {
    // Une date ancienne sans rappel (« Jamais ») : pas de « À refaire » (ticket 032).
    await creerBatterie();
    await donnees.depots.reglages.ecrire('rappel_sauvegarde', 'jamais');
    await donnees.depots.reglages.ecrire('derniere_sauvegarde', '2020-12-03T12:00:00.000Z');
    await ouvrirEcran('/plus');
    await fireEvent.press(await screen.findByRole('button', { name: /^Sauvegarde, 3\s+déc\.\s+2020$/ }));
    await appuyer(exp.bouton);
    await appuyer(exp.arrivee_oui);
    await screen.findByText(exp.notee);
    await appuyer(fr.plus.titre);
    expect(await screen.findByRole('button', { name: /^Sauvegarde, \d+\s+\S+$/ })).toBeTruthy();
  });

  it('sans date : la ligne n’en invente pas', async () => {
    await ouvrirEcran('/plus');
    expect(await screen.findByRole('button', { name: textes.titre })).toBeTruthy();
  });

  it('cachée de nouveau : ni ligne ni écran', async () => {
    simulerVersionDiffusee();
    await ouvrirEcran(ADRESSE).catch(() => {});
    expect(onglets()).toEqual(['Plus']);
    expect(screen.queryByText(textes.titre)).toBeNull();
    expect(screen.queryByText(exp.bouton)).toBeNull();
  });
});
