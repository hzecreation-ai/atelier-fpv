/** Revue du 027c avec le 052 et le 021 : lots et « Annuler » au hasard, rappels compris ; rappel touché par-dessus un autre écran ; import dont les photos bloquent. */
import { router } from 'expo-router';
import { act, fireEvent, screen } from 'expo-router/testing-library';
import { BackHandler, Dimensions } from 'react-native';

import { estAMarquer } from '@/domaine/batteries/lot';
import type { EtatBatterie } from '@/domaine/modele/batterie';
import type { MarquageAnnulable } from '@/donnees/depots/batteries';
import fr from '@/i18n/fr.json';
import { noterEtat, replanifierRappels } from '@/rappels';
import { exporterSauvegarde } from '@/sauvegarde/export';
import type { FichiersTelephone } from '@/sauvegarde/fichiers';
import { fichiersExpo } from '@/sauvegarde/fichiersExpo';

import { PHOTO } from '../jeux/atelier';
import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, passerDelaiAnnuler, prechargerAppli } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {}, getAllKeysSync: () => [] },
}));
jest.mock('expo-haptics', () => ({ ImpactFeedbackStyle: { Medium: 'medium' }, impactAsync: async () => {} }));
let mockNumero = 0;
jest.mock('expo-crypto', () => ({ ...jest.requireActual('expo-crypto'), randomUUID: () => `id-${++mockNumero}` }));

interface Prevue {
  identifier: string;
  content: { data: { batteries: string[] } };
}
interface Reponse {
  notification: { request: { identifier: string } };
}
const mockPrevues = new Map<string, Prevue>();
const mockEcoutes = new Set<(reponse: Reponse) => void>();
jest.mock('expo-notifications', () => ({
  AndroidImportance: { NONE: 2, HIGH: 6 },
  IosAuthorizationStatus: { PROVISIONAL: 3 },
  SchedulableTriggerInputTypes: { DATE: 'date', DAILY: 'daily' },
  getPermissionsAsync: async () => ({ granted: true, canAskAgain: true }),
  setNotificationChannelAsync: async () => ({ importance: 6 }),
  getAllScheduledNotificationsAsync: async () => [...mockPrevues.values()],
  cancelScheduledNotificationAsync: async (id: string) => void mockPrevues.delete(id),
  scheduleNotificationAsync: async (prevue: Prevue) => void mockPrevues.set(prevue.identifier, prevue),
  addNotificationResponseReceivedListener: (ecoute: (reponse: Reponse) => void) => {
    mockEcoutes.add(ecoute);
    return { remove: () => mockEcoutes.delete(ecoute) };
  },
  getLastNotificationResponse: () => null,
  clearLastNotificationResponse: () => {},
}));
jest.mock('@/sauvegarde/fichiersExpo', () => {
  const { creerFichiersSauvegarde } = jest.requireActual('@/sauvegarde/fichiers');
  const mockFichiers = {
    partageDisponible: async () => true,
    ecrireExport: async (dossier: string, nom: string, contenu: string) => ({ uri: `${dossier}/${nom}`, taille: new TextEncoder().encode(contenu).length }),
    existe: () => true,
    listerExports: () => [],
    effacerExport: () => {},
    partager: async () => {},
    choisir: jest.fn(),
    taille: () => 1000,
    lire: jest.fn(),
    effacerCopie: () => {},
    effacerCopiesOubliees: () => {},
  };
  return { fichiersExpo: mockFichiers, fichiersSauvegarde: creerFichiersSauvegarde(mockFichiers, { planifier: () => {} }) };
});
const fichiers = fichiersExpo as jest.Mocked<FichiersTelephone>;

const { bat, commun, cal, sauvegarde } = fr;
const { lot } = bat;
let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let creees = 0;

const bouton = async (nom: string | RegExp) => (await screen.findAllByRole('button', { name: nom })).at(-1)!;
const appuyer = async (nom: string | RegExp) => fireEvent.press(await bouton(nom));
const titre = (name: string) => screen.findByRole('header', { name });
const visible = (texte: string) => screen.queryAllByText(texte).length > 0;
const laisserFaire = () =>
  act(async () => {
    for (let n = 0; n < 200; n += 1) await Promise.resolve();
  });
const creer = async (chargee = false) => {
  creees += 1;
  const { id } = await donnees.depots.batteries.creer({ numero: `B-${creees}`, code: `CDE${String(creees).padStart(5, '0').replace(/\d/g, (c) => 'ABCDEFGHJK'[Number(c)])}`, s: 6, capacite_mah: 1300 });
  if (chargee) await donnees.depots.batteries.marquerChargee(id);
  return id;
};
/** Batteries comptées par les rappels de ce type. */
const comptees = (type: 'stockage' | 'gonflee') =>
  [...new Set([...mockPrevues.values()].filter(({ identifier }) => identifier.includes(`:${type}:`)).flatMap(({ content }) => content.data.batteries))].sort();
const toucher = async (type: 'stockage' | 'gonflee') => {
  await act(async () => mockEcoutes.forEach((ecoute) => ecoute({ notification: { request: { identifier: `rappel-batterie:${type}:x` } } })));
  await laisserFaire();
};

prechargerAppli('/batteries', '/batteries/marquer/charger', '/batteries/x', '/plus/sauvegarde');
beforeEach(async () => {
  mockPrevues.clear();
  mockEcoutes.clear();
  // Départ fixe : les rappels et le tirage ne dépendent pas de l'heure du poste.
  jest.setSystemTime(new Date(2026, 11, 26, 8));
  donnees = await nouvelleBase({ vraieHeure: true });
  Dimensions.set({ window: { width: 412, height: 2000, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

/** Tirage reproductible. */
const tirage = (graine: number) => (n: number) => (graine = (graine * 48271) % 2147483647) % n;

it('lots, « Annuler », états, charges et vols au hasard : tout ou rien, et jamais une écartée dans un rappel de stockage', async () => {
  const hasard = tirage(271);
  const vus = { marques: 0, refuses: 0, annules: 0, gardes: 0 };
  for (let suite = 0; suite < 60; suite += 1) {
    donnees = await nouvelleBase({ vraieHeure: true });
    mockPrevues.clear();
    const { batteries, cycles } = donnees.depots;
    const ids = [await creer(), await creer(true), await creer(), await creer(true)];
    /** Lot encore annulable : la charge d'avant, et ce qui a changé depuis. */
    let dernier: { marquages: MarquageAnnulable[]; avant: Map<string, string | null>; changees: Set<string> } | null = null;
    const charges = async () => new Map((await batteries.lister()).lignes.map((b) => [b.id, b.chargee_depuis]));
    for (let geste = 0; geste < 25; geste += 1) {
      // Souvent une batterie du dernier lot, pour qu'« Annuler » la trouve changée.
      const id = dernier && hasard(2) ? dernier.marquages[0].evenement.batterie_id : ids[hasard(4)];
      const lue = (await batteries.lire(id))!;
      switch (hasard(6)) {
        case 0:
        case 1: {
          const sens = hasard(2) ? 'charger' : 'stocker';
          const { lignes } = await batteries.lister();
          // Le plus souvent un lot permis ; sinon n'importe lesquelles, comme si l'état avait changé écran ouvert.
          const auHasard = hasard(4) === 0;
          const choisies = ids.filter((c) => hasard(4) > 0 && (auHasard || estAMarquer(lignes.find((b) => b.id === c)!, sens)));
          const permis = choisies.every((c) => estAMarquer(lignes.find((b) => b.id === c)!, sens));
          const avant = await charges();
          const marquages = await batteries.marquerLot(choisies, sens).catch(() => null);
          expect(marquages !== null).toBe(permis);
          const apres = await charges();
          for (const autre of ids) if (!permis || !choisies.includes(autre)) expect(apres.get(autre)).toBe(avant.get(autre));
          if (marquages) {
            for (const c of choisies) expect(apres.get(c) !== null).toBe(sens === 'charger');
            if (choisies.length > 0) dernier = { marquages, avant, changees: new Set() };
          }
          vus[permis ? 'marques' : 'refuses'] += 1;
          break;
        }
        case 2:
        case 3:
          if (dernier) {
            const avant = await charges();
            await batteries.annulerLot(dernier.marquages);
            const apres = await charges();
            const duLot = new Set(dernier.marquages.map(({ evenement }) => evenement.batterie_id));
            for (const autre of ids) {
              const garde = !duLot.has(autre) || dernier.changees.has(autre);
              expect(apres.get(autre)).toBe((garde ? avant : dernier.avant).get(autre));
              if (garde && duLot.has(autre)) vus.gardes += 1;
            }
            dernier = null;
            vus.annules += 1;
          }
          break;
        case 4: {
          const etat = (['bonne', 'a_surveiller', 'gonflee', 'retiree'] as const)[hasard(4)] as EtatBatterie;
          const question = await batteries.changerEtat(id, etat);
          if (question) await batteries.changerEtat(id, etat, question);
          noterEtat(id, etat);
          break;
        }
        default:
          if (lue.etat !== 'bonne' && lue.etat !== 'a_surveiller') break;
          dernier?.changees.add(id);
          if (hasard(2)) await batteries.marquerChargee(id);
          else await cycles.ajouter(id);
      }
      jest.setSystemTime(Date.now() + hasard(10) * 3_600_000);
      // Une fois sur trois, la base ne se lit pas : les anciens rappels sont corrigés sans elle.
      const panne = hasard(3) === 0 && jest.spyOn(batteries, 'lister').mockRejectedValue(new Error('base illisible'));
      await replanifierRappels().catch(() => {});
      if (panne) panne.mockRestore();
      const { lignes } = await batteries.lister();
      const bonnes = lignes.filter((b) => b.etat === 'bonne' || b.etat === 'a_surveiller').map((b) => b.id);
      expect(comptees('stockage').filter((c) => !bonnes.includes(c))).toEqual([]);
      if (!panne) expect(comptees('gonflee')).toEqual(lignes.filter((b) => b.etat === 'gonflee' && b.chargee_depuis !== null).map((b) => b.id).sort());
    }
  }
  expect(Math.min(...Object.values(vus))).toBeGreaterThan(20);
});

it('une du lot devient gonflée, puis « Annuler » : elle revient dans son rappel à elle, jamais dans celui du stockage', async () => {
  const [a, b] = [await creer(true), await creer(true)];
  await ouvrirEcran('/batteries/marquer/stocker');
  await appuyer(lot.tout);
  await appuyer('Marquer 2 batteries en stockage');
  await titre(bat.liste.titre);
  await laisserFaire();
  // Le rappel de sauvegarde (032) reste, lui.
  expect([...mockPrevues.keys()].filter((id) => id.startsWith('rappel-batterie:'))).toEqual([]);
  await donnees.depots.batteries.changerEtat(a, 'gonflee');
  noterEtat(a, 'gonflee');
  passerDelaiAnnuler();
  await appuyer(commun.annuler);
  await laisserFaire();
  expect(comptees('stockage')).toEqual([b]);
  expect(comptees('gonflee')).toEqual([a]);
});

describe('rappel touché par-dessus un autre écran', () => {
  /** Écouteurs du bouton retour encore actifs, du plus récent au plus ancien, comme le téléphone. */
  const suivreRetour = () => {
    const actifs: (() => boolean | null | undefined)[] = [];
    jest.spyOn(BackHandler, 'addEventListener').mockImplementation(((_: string, ecouter: () => boolean) => {
      actifs.unshift(ecouter);
      return { remove: () => void (actifs.includes(ecouter) && actifs.splice(actifs.indexOf(ecouter), 1)) };
    }) as never);
    return () =>
      act(async () => {
        if (!actifs.some((ecouter) => ecouter())) router.back();
      });
  };

  it('fiche d’une autre batterie, puis l’autre sens du lot : chacun reste dessous', async () => {
    const [a, b] = [await creer(true), await creer()];
    await donnees.depots.batteries.changerEtat(a, 'gonflee');
    await ouvrirEcran('/batteries');
    await act(async () => router.push(`/batteries/${b}`));
    await titre(`B-${creees}`);
    await toucher('gonflee');
    await titre(`B-${creees - 1}`);
    await appuyer(cal.nav.retour);
    await titre(`B-${creees}`);
    await act(async () => router.push('/batteries/marquer/charger'));
    await fireEvent.press(await screen.findByRole('checkbox'));
    await toucher('stockage');
    await titre(lot.stocker);
    await appuyer(cal.nav.retour);
    await titre(lot.charger);
    expect(screen.getByRole('checkbox').props.accessibilityState.checked).toBe(true);
  });

  it('gonflée supprimée depuis : la liste, sans erreur', async () => {
    const id = await creer(true);
    await donnees.depots.batteries.changerEtat(id, 'gonflee');
    await donnees.depots.batteries.supprimer(id);
    await ouvrirEcran('/plus');
    await toucher('gonflee');
    await titre(bat.liste.titre);
  });

  it('« Ton fichier est bien arrivé ? » dessous : un seul retour ferme l’écran du rappel', async () => {
    await creer(true);
    const retour = suivreRetour();
    await ouvrirEcran('/plus/sauvegarde');
    await appuyer(sauvegarde.export.bouton);
    await titre(sauvegarde.export.arrivee_titre);
    await toucher('stockage');
    await titre(lot.stocker);
    await retour();
    await laisserFaire();
    expect(visible(lot.stocker)).toBe(false);
    // Comme en changeant d'onglet : quitter la page abandonne la question (ticket 031).
    await act(async () => router.navigate('/plus/sauvegarde'));
    expect(await bouton(sauvegarde.export.bouton)).toBeTruthy();
  });
});

describe('import : la base écrite, le rangement des photos échoue ou ne finit pas', () => {
  it.each([
    ['échoue', () => Promise.reject(new Error('dossier illisible'))],
    ['ne finit jamais', () => new Promise<never>(() => {})],
  ])('%s, et la base ne se lit plus : la gonflée du fichier n’est plus comptée', async (issue, rangement) => {
    const { batteries, quads } = donnees.depots;
    const [a, b] = [await creer(true), await creer(true)];
    const { id: quad } = await quads.creer({ nom: 'Hibou' });
    await batteries.changerEtat(a, 'gonflee');
    const { contenu } = await exporterSauvegarde(donnees.depots, {
      versionAppli: '0.1.0', versionCatalogue: 'x', exporteLe: new Date().toISOString(), momentLocal: { jour: 20_813, heure_ms: 0 }, photos: new Map([[quad, PHOTO]]),
    });
    const question = await batteries.changerEtat(a, 'bonne');
    await batteries.changerEtat(a, 'bonne', question!);
    noterEtat(a, 'bonne');
    fichiers.choisir.mockResolvedValue('copie');
    fichiers.lire.mockResolvedValue(contenu);
    await ouvrirEcran('/plus/sauvegarde');
    await laisserFaire();
    expect(comptees('stockage')).toEqual([a, b].sort());

    await appuyer(sauvegarde.import.choisir);
    await titre(sauvegarde.import.titre);
    // Le nettoyage lit les photos notées, après l'écriture de la base.
    const ranger = jest.spyOn(quads, 'listerPhotos').mockImplementation(rangement);
    const remplacer = donnees.depots.sauvegarde.remplacerTout;
    jest.spyOn(donnees.depots.sauvegarde, 'remplacerTout').mockImplementation(async (...args) => {
      await remplacer(...args);
      jest.spyOn(batteries, 'lister').mockRejectedValue(new Error('base illisible'));
    });
    await appuyer(sauvegarde.import.bouton);
    await laisserFaire();
    expect(ranger).toHaveBeenCalled();
    expect((await batteries.lire(a))!.etat).toBe('gonflee');
    expect(comptees('stockage')).toEqual([b]);
    if (issue === 'échoue') await titre(sauvegarde.apres.titre);
  });
});
