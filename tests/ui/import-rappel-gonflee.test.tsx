/**
 * BUG-042, revue : de l'écran d'import au rappel réellement planifié, avec les vrais rappels et le vrai adaptateur ; seuls
 * les modules natifs sont remplacés. Puis l'appli est relancée : tout est refait d'après la base et le téléphone.
 */
import * as Notifications from 'expo-notifications';
import { fireEvent, screen, waitFor } from 'expo-router/testing-library';

import { fuseauDuTelephone } from '@/domaine/batteries/fuseau';
import { ETATS_BATTERIE, type EtatBatterie } from '@/domaine/modele/batterie';
import { i18n } from '@/i18n';
import fr from '@/i18n/fr.json';
import { planificateurExpo } from '@/rappels/planificateurExpo';
import { creerReplanification, ID_RAPPEL_GONFLEES, PREFIXE_RAPPEL_BATTERIE } from '@/rappels/replanification';
import { fichiersExpo } from '@/sauvegarde/fichiersExpo';

import { type Donnees, vider } from '../jeux/sauvegardes';
import reference from '../sauvegarde/reference-v1.json';
import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli } from './lancer-appli';

const mockPoses = new Map<string, { identifier: string; content: object; trigger: object }>();
const mockAnnules: string[] = [];
jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {}, getAllKeysSync: () => [] },
}));
jest.mock('expo-notifications', () => ({
  ...jest.requireActual<object>('expo-notifications'),
  setNotificationChannelAsync: jest.fn(async () => null),
  getPermissionsAsync: jest.fn(async () => ({ granted: true })),
  getAllScheduledNotificationsAsync: jest.fn(async () => [...mockPoses.values()]),
  cancelScheduledNotificationAsync: jest.fn(async (id: string) => {
    mockAnnules.push(id);
    mockPoses.delete(id);
  }),
  scheduleNotificationAsync: jest.fn(async (demande: { identifier: string; content: object; trigger: object }) => {
    mockPoses.set(demande.identifier, demande);
    return demande.identifier;
  }),
}));
jest.mock('@/sauvegarde/fichiersExpo', () => {
  const { creerFichiersSauvegarde } = jest.requireActual('@/sauvegarde/fichiers');
  const telephone = {
    partageDisponible: async () => true, ecrireExport: jest.fn(), existe: () => false, listerExports: () => [], effacerExport: () => {},
    partager: jest.fn(), choisir: jest.fn(), taille: jest.fn(), lire: jest.fn(), effacerCopie: () => {}, effacerCopiesOubliees: () => {},
  };
  return { fichiersExpo: telephone, fichiersSauvegarde: creerFichiersSauvegarde(telephone, { planifier: () => {} }) };
});

const ADRESSE = '/plus/sauvegarde';
const { import: imp, apres } = fr.sauvegarde;
const [B] = reference.donnees.batteries;
const CHARGE = '2026-12-20T10:00:00.000Z';

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const appuyer = async (name: string) => fireEvent.press(await screen.findByRole('button', { name }));
const rappels = () => [...mockPoses.values()].filter(({ identifier }) => identifier.startsWith(PREFIXE_RAPPEL_BATTERIE));
const enBase = async () => (await vider(donnees.base)).batteries.find(({ id }) => id === B.id);

/** Une seule batterie, dans cet état et cette charge, comme dans une vraie sauvegarde. */
function choisira(etat: EtatBatterie, chargee: boolean) {
  const fichier = structuredClone(reference) as unknown as { photos: object; donnees: Donnees };
  const d = fichier.donnees;
  fichier.photos = {};
  d.quads.forEach((quad) => (quad.photo_chemin = null));
  d.batteries = [{ ...d.batteries[0], etat, chargee_depuis: chargee ? CHARGE : null }];
  for (const table of ['cycles', 'batteriesQuads', 'resistancesInternes', 'evenementsBatteries'] as const) d[table] = d[table].filter((l) => l.batterie_id === B.id);
  d.evenementsBatteries.push({ id: 'st', batterie_id: B.id, date: '2026-01-05T10:00:00.000Z', type: 'stockage', valeur: null });
  if (chargee) d.evenementsBatteries.push({ id: 'ch', batterie_id: B.id, date: CHARGE, type: 'chargee', valeur: null });
  const contenu = JSON.stringify(fichier);
  const telephone = jest.mocked(fichiersExpo);
  telephone.choisir.mockResolvedValue('copie');
  telephone.taille.mockReturnValue(contenu.length);
  telephone.lire.mockResolvedValue(contenu);
}
async function importer() {
  await ouvrirEcran(ADRESSE);
  await appuyer(imp.choisir);
  await screen.findByRole('header', { name: imp.titre });
  await appuyer(imp.bouton);
  await screen.findByRole('header', { name: apres.titre });
}

prechargerAppli(ADRESSE);
beforeEach(async () => {
  donnees = await nouvelleBase();
  mockPoses.clear();
  mockAnnules.length = 0;
});

it.each([
  ...ETATS_BATTERIE.map((fichier) => ['gonflee', fichier] as const),
  ...(['bonne', 'a_surveiller', 'retiree'] as const).map((ici) => [ici, 'gonflee'] as const),
])('« %s » et chargée ici, « %s » et non chargée dans le fichier : un seul rappel, chaque jour à 18 h, même après une relance', async (ici, dansLeFichier) => {
  choisira(ici, true);
  await importer();
  if (ici === 'gonflee') await waitFor(() => expect(rappels()).toHaveLength(1));
  await screen.unmount();
  mockAnnules.length = 0;

  choisira(dansLeFichier, false);
  await importer();
  expect(await enBase()).toMatchObject({ etat: 'gonflee', chargee_depuis: CHARGE });
  // Même après la fin de toute mise à jour : le même calcul, sur un téléphone où l'appli vient d'être relancée.
  const relancer = creerReplanification({
    ouvrirDonnees: async () => donnees.depots, planificateur: planificateurExpo, maintenant: () => new Date(), fuseau: fuseauDuTelephone,
  });
  const quotidien = [{
    identifier: ID_RAPPEL_GONFLEES,
    content: { title: i18n.t('bat.gonflee.notif.titre'), data: { batteries: [B.id] } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: 18, minute: 0 },
  }];
  await waitFor(() => expect(rappels()).toMatchObject(quotidien));
  expect(await relancer()).toMatchObject({ planifies: 1, illisibles: [] });
  expect(rappels()).toMatchObject(quotidien);
  if (ici === 'gonflee') expect(mockAnnules.filter((id) => id.startsWith(PREFIXE_RAPPEL_BATTERIE))).toEqual([]);
});

it('ni gonflée ici, ni dans le fichier, qui ne la dit pas chargée : plus aucun rappel, comme avant', async () => {
  choisira('bonne', true);
  await importer();
  await waitFor(() => expect(rappels().length).toBeGreaterThan(0));
  await screen.unmount();
  choisira('bonne', false);
  await importer();
  await waitFor(() => expect(rappels()).toEqual([]));
  expect(await enBase()).toMatchObject({ etat: 'bonne', chargee_depuis: null });
});
