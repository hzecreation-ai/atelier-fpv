/**
 * Revue des tickets 019, 023 et 030 : `__DEV__` faux et vrais interrupteurs. Premier lancement sur une base vide,
 * parcours d'une traite avec les retours, sauvegarde inaccessible, consignes de sécurité affichées.
 */
import { router } from 'expo-router';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import { chargerCatalogue } from '@/catalogue/chargeur';
import type { Role } from '@/donnees/types';
import fr from '@/i18n/fr.json';

import { enEspacesSimples } from '../jeux/textes';
import { nouvelleBase } from './donnees-appli';
import { lancerAppli, prechargerAppli } from './lancer-appli';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { readFileSync } = require('fs') as { readFileSync(chemin: string, format: 'utf8'): string };

const mockStockage = new Map<string, string>();
jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: {
    getItemSync: (cle: string) => mockStockage.get(cle) ?? null,
    setItemSync: (cle: string, valeur: string) => void mockStockage.set(cle, valeur),
    removeItemSync: (cle: string) => mockStockage.delete(cle),
    getAllKeysSync: () => [...mockStockage.keys()],
  },
}));
interface Prevue {
  identifier: string;
  content: { title: string; body: string };
}
interface Reponse {
  notification: { request: { identifier: string } };
}
/** Téléphone : demandes affichées au pilote, rappels en attente, rappel qui a ouvert l'appli. */
const mockTelephone = {
  autorise: false,
  demandes: [] as string[],
  prevues: new Map<string, Prevue>(),
  ecoutes: new Set<(reponse: Reponse) => void>(),
  ouverture: null as Reponse | null,
};
jest.mock('expo-notifications', () => ({
  AndroidImportance: { NONE: 2, HIGH: 6 },
  IosAuthorizationStatus: { PROVISIONAL: 3 },
  SchedulableTriggerInputTypes: { DATE: 'date' },
  getPermissionsAsync: async () => ({ granted: mockTelephone.autorise, canAskAgain: !mockTelephone.autorise }),
  requestPermissionsAsync: async () => {
    mockTelephone.demandes.push('notifications');
    mockTelephone.autorise = true;
  },
  setNotificationChannelAsync: async () => ({ importance: 6 }),
  getAllScheduledNotificationsAsync: async () => [...mockTelephone.prevues.values()],
  cancelScheduledNotificationAsync: async (id: string) => void mockTelephone.prevues.delete(id),
  scheduleNotificationAsync: async (prevue: Prevue) => void mockTelephone.prevues.set(prevue.identifier, prevue),
  addNotificationResponseReceivedListener: (ecoute: (reponse: Reponse) => void) => {
    mockTelephone.ecoutes.add(ecoute);
    return { remove: () => mockTelephone.ecoutes.delete(ecoute) };
  },
  getLastNotificationResponse: () => mockTelephone.ouverture,
  clearLastNotificationResponse: () => void (mockTelephone.ouverture = null),
}));
jest.mock('expo-camera', () => ({
  CameraView: () => null,
  useCameraPermissions: () => [{ status: 'undetermined', granted: false }, async () => void mockTelephone.demandes.push('caméra'), async () => {}],
}));
jest.mock('expo-image-picker', () => ({
  getMediaLibraryPermissionsAsync: async () => ({ granted: false, canAskAgain: true }),
  requestMediaLibraryPermissionsAsync: async () => void mockTelephone.demandes.push('photos'),
  requestCameraPermissionsAsync: async () => void mockTelephone.demandes.push('caméra'),
}));

const { bat, build, cal, cat, commun, quad } = fr;
const PIECES: Partial<Record<Role, string>> = {
  chassis: 'chassis-tbs-source-one-v6-5po', moteur: 'moteur-iflight-xing2-2207-1855kv', helice: 'helice-gemfan-hurricane-mck-51466-3',
  fc: 'fc-speedybee-f405-v4-30x30', esc: 'esc-speedybee-bls-55a-30x30', batterie: 'batterie-tattu-r-line-v6-6s-1300-160c-st',
  camera: 'camera-foxeer-micro-toothless-3', vtx: 'vtx-speedybee-tx-ultra', recepteur: 'recepteur-geprc-elrs-nano',
};

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const bouton = async (name: string | RegExp) => (await screen.findAllByRole('button', { name })).at(-1)!;
const appuyer = async (name: string | RegExp) => fireEvent.press(await bouton(name));
const onglet = async (name: string) => fireEvent.press(await screen.findByRole('tab', { name }));
const passer = (ms: number) => jest.setSystemTime(Date.now() + ms);
const attendre = async () => {
  for (let i = 0; i < 20; i += 1) await act(async () => {});
};
const texteDe = (noeud: unknown): string =>
  typeof noeud === 'string' ? noeud : Array.isArray(noeud) ? noeud.map(texteDe).join('') : texteDe((noeud as { children?: unknown })?.children ?? '');
/** Tout ce qui est écrit ou lu à l'écran. */
const dit = () =>
  [
    ...screen.queryAllByText(/./).map((e) => texteDe(e.children)),
    ...screen.queryAllByLabelText(/./).map((e) => String(e.props.accessibilityLabel)),
  ].map(enEspacesSimples);
/** L'écran attendu, et rien sur la sauvegarde. */
let rendu: Awaited<ReturnType<typeof renderRouter>>;
const surEcran = async (chemin: string | RegExp) => {
  await waitFor(() => expect(rendu.getPathname()).toMatch(chemin));
  await attendre();
  expect(dit().filter((texte) => /sauvegard|\bimport\b|\bimport(e|er|ée?)\b|\bexport/i.test(texte))).toEqual([]);
};
const exact = (chemin: string) => new RegExp(`^${chemin}$`);

prechargerAppli('/builds', '/batteries', '/batteries/x');
beforeEach(async () => {
  donnees = await nouvelleBase({ vraieHeure: true });
  mockStockage.clear();
  Object.assign(mockTelephone, { autorise: false, demandes: [], prevues: new Map(), ecoutes: new Set(), ouverture: null });
  Dimensions.set({ window: { width: 412, height: 2000, scale: 2, fontScale: 1 } });
  jest.replaceProperty(globalThis as unknown as { __DEV__: boolean }, '__DEV__', false);
});
afterEach(() => jest.restoreAllMocks());

it('premier lancement, build, quad, batterie, relance : chaque retour mène au bon écran, rien n’est demandé avant la charge', async () => {
  rendu = await lancerAppli();
  await surEcran(exact('/batteries'));
  await screen.findByText(bat.liste.vide);
  for (const [nom, chemin] of [[fr.onglets.atelier, '/atelier'], [fr.onglets.plus, '/plus'], [fr.onglets.builds, '/builds']]) {
    await onglet(nom);
    await surEcran(exact(chemin));
  }

  // Un build complet ; le retour des résultats mène aux pièces, puis à la liste.
  await appuyer(build.nouveau);
  await surEcran(/^\/build\/[^/]+$/);
  for (const [role, id] of Object.entries(PIECES)) {
    const { nom } = chargerCatalogue().pieceParId(id)!;
    await appuyer(`Choisir : ${cal.role[role as keyof typeof cal.role]}`);
    await fireEvent.changeText(await screen.findByLabelText(cat.recherche), nom);
    await appuyer(new RegExp(`^${nom.replace(/[.()+*?[\]|]/g, '\\$&').replace(/ /g, '\\s')},`));
    await surEcran(/^\/build\/[^/]+$/);
  }
  await appuyer(build.resultats);
  await surEcran(/^\/build\/[^/]+\/resultats$/);

  // Validé en quad depuis les résultats ; le retour de la fiche mène à l'atelier.
  await appuyer(cal.bouton.valider_quad);
  await surEcran(/^\/build\/[^/]+\/valider$/);
  await fireEvent.changeText(await screen.findByLabelText('Nom du quad'), 'Hibou');
  await appuyer(quad.valider.creer);
  await surEcran(/^\/quad\/[^/]+$/);
  await appuyer(fr.onglets.atelier);
  await surEcran(exact('/atelier'));
  await onglet(fr.onglets.builds);
  await surEcran(exact('/builds'));

  // Une batterie, associée au quad ; le retour mène à la fiche, puis à l'atelier.
  await onglet(fr.onglets.batteries);
  await appuyer(commun.ajouter);
  await fireEvent.changeText(await screen.findByLabelText(`${cat.champ.s}, S`), '6');
  await fireEvent.changeText(screen.getByLabelText(`${cat.champ.capacite_mah}, mAh`), '1300');
  await appuyer(bat.ajout.enregistrer_one);
  await waitFor(async () => expect((await donnees.depots.batteries.lister()).lignes).toHaveLength(1));
  await attendre();
  if (rendu.getPathname() !== '/batteries') await appuyer(bat.ajout.plus_tard);
  await surEcran(exact('/batteries'));
  await onglet(fr.onglets.atelier);
  await appuyer(/^Hibou, /);
  await appuyer(quad.batteries.choisir);
  await surEcran(/^\/quad\/[^/]+\/batteries\/choisir$/);
  await fireEvent.press(await screen.findByRole('checkbox', { name: /^Batterie B-01,/ }));
  await waitFor(() => expect(screen.getByRole('checkbox')).toBeChecked());
  await appuyer('Hibou');
  await surEcran(/^\/quad\/[^/]+$/);
  await appuyer(fr.onglets.atelier);
  await surEcran(exact('/atelier'));

  // Jusqu'ici, rien demandé au pilote et aucun rappel. La première charge explique, puis demande.
  expect(mockTelephone.demandes).toEqual([]);
  expect(mockTelephone.prevues.size).toBe(0);
  await onglet(fr.onglets.batteries);
  await appuyer(/^Batterie B-01,/);
  await surEcran(/^\/batteries\/[^/]+$/);
  passer(1500);
  await appuyer(bat.stockage.marquer);
  await screen.findByText(bat.rappel['demande.titre']);
  expect(mockTelephone.demandes).toEqual([]);
  passer(1500);
  await appuyer(bat.rappel['demande.oui']);
  await waitFor(() => expect(mockTelephone.prevues.size).toBeGreaterThan(0));
  await appuyer(bat.liste.titre);
  await surEcran(exact('/batteries'));

  // Relance : tout est là, rien n'est redemandé.
  await screen.unmount();
  rendu = await lancerAppli();
  await surEcran(exact('/batteries'));
  await bouton(/^Batterie B-01, .*Chargée aujourd.hui/);
  await onglet(fr.onglets.atelier);
  await bouton(/^Hibou, /);
  await onglet(fr.onglets.builds);
  expect(await donnees.depots.builds.lister()).toHaveLength(1);
  await onglet(fr.onglets.plus);
  await surEcran(exact('/plus'));
  expect(mockTelephone.demandes).toEqual(['notifications']);
}, 60_000);

describe('sauvegarde cachée', () => {
  it.each(['/sauvegarde/importer', '/plus/sauvegarde'])('%s, appli déjà ouverte ou non : l’onglet Plus', async (adresse) => {
    rendu = await renderRouter('./app', { initialUrl: adresse });
    await surEcran(exact('/plus'));
    await screen.unmount();
    rendu = await lancerAppli();
    await surEcran(exact('/batteries'));
    await act(async () => router.push(adresse as '/plus'));
    await surEcran(exact('/plus'));
  });

  it.each(['rappel-sauvegarde:2027-01-01', 'rappel-batterie:sauvegarde:2027-01-01'])('rappel « %s » touché : l’appli s’ouvre normalement', async (identifier) => {
    const reponse = { notification: { request: { identifier } } };
    mockTelephone.ouverture = reponse;
    rendu = await lancerAppli();
    await surEcran(exact('/batteries'));
    await onglet(fr.onglets.builds);
    await act(async () => mockTelephone.ecoutes.forEach((ecoute) => ecoute(reponse)));
    await surEcran(exact('/builds'));
  });

  // « Tes données » (Android) la cite aussi, texte exact du PO (059a) : elle doit être visible avant toute diffusion réelle.
  it('dans fr.json, hors de sa partie : deux textes cachés avec elle, et « Tes données »', () => {
    const aplatir = (noeud: object, prefixe: string): [string, string][] =>
      Object.entries(noeud).flatMap(([cle, valeur]) =>
        typeof valeur === 'string' ? [[prefixe + cle, valeur] as [string, string]] : aplatir(valeur, `${prefixe}${cle}.`),
      );
    const { sauvegarde: _, ...reste } = fr;
    const cles = aplatir(reste, '').filter(([, texte]) => /sauvegard|\bimport(e|er|ée?s?)?\b|\bexport/i.test(texte)).map(([cle]) => cle);
    expect(cles.sort()).toEqual(['apropos.donnees.texte', 'bat.scan.inconnu.aide', 'quad.photo.aide']);
  });
});

/** Textes de besoins §6.6, sauf ceux d'une panne ou d'une saisie, contrôlés par les tests de leur écran. */
it('consignes de sécurité de besoins §6.6 : affichées dans une version diffusée', async () => {
  const AILLEURS = [
    'bat.etat.echec_gonflee', 'bat.rappel.erreur_ecartee', 'bat.rappel.erreur_liste', // pannes
    'bat.numero.deja_pris', 'bat.numero.deja_pris_retiree', 'bat.fiche.cycle_note_plus_chargee', 'bat.supprimer.refusee_aide_gonflee', // saisies
    // Comptes et durées : le texte est choisi par `planifierRappels`, sans interrupteur.
    'bat.stockage.notif.une', 'bat.stockage.notif.plusieurs_un_jour', 'bat.stockage.notif.une_un_jour', 'bat.stockage.notif.une_sans_date',
    'bat.stockage.notif.plusieurs_sans_date', 'bat.gonflee.notif.plusieurs',
  ];
  const section = readFileSync(`${process.cwd()}/docs/besoins.md`, 'utf8').split('### 6.6')[1].split('\n## ')[0];
  const attendus = [...section.matchAll(/^\| `((?:bat|glossaire)\.[^`]+)` \| [^|]* \| ([^|]*) \|\r?$/gm)].map(([, cle, texte]) => ({ cle, texte }));
  expect(attendus).toHaveLength(43);

  const { depots, base } = donnees;
  const { batteries } = depots;
  const creer = async (numero: string, code: string) => (await batteries.creer({ numero, code, s: 6, capacite_mah: 1300 })).id;
  const [bonne, surveillee, gonflee, retiree, sansDate, illisible, neuve] = [
    await creer('B-01', 'K7M2Q9XA'), await creer('B-02', 'K7M2Q9XB'), await creer('B-03', 'K7M2Q9XC'),
    await creer('B-04', 'K7M2Q9XD'), await creer('B-05', 'K7M2Q9XE'), await creer('B-06', 'K7M2Q9XF'),
    await creer('B-07', 'K7M2Q9XG'),
  ];
  for (const id of [bonne, surveillee, gonflee]) await batteries.marquerChargee(id);
  await batteries.changerEtat(surveillee, 'a_surveiller');
  await batteries.changerEtat(gonflee, 'gonflee');
  await batteries.changerEtat(retiree, 'gonflee');
  await batteries.changerEtat(retiree, 'retiree', 'bat.etat.quitter_gonflee');
  await depots.resistancesInternes.ajouter({ batterie_id: bonne, valeur_totale_mohm: 12 });
  const quadId = (await depots.quads.creer({ nom: 'Hibou' }, [])).id;

  const lus = new Set<string>();
  const lire = async () => {
    await attendre();
    for (const texte of dit()) lus.add(texte);
    lus.add(dit().join(' '));
    for (const { content } of mockTelephone.prevues.values()) for (const texte of [content.title, content.body]) lus.add(enEspacesSimples(texte));
  };
  const voir = async (adresse: string, ...gestes: (string | RegExp)[]) => {
    rendu = await renderRouter('./app', { initialUrl: adresse });
    await lire();
    for (const geste of gestes) {
      await appuyer(geste);
      await lire();
    }
    await screen.unmount();
  };
  await voir('/batteries');
  await base.executerScript(`PRAGMA ignore_check_constraints = ON; UPDATE batterie SET etat = 'neuve' WHERE id = '${illisible}'; UPDATE batterie SET chargee_depuis = '2020-01-01T00:00:00.000Z' WHERE id = '${sansDate}'`);
  await voir('/batteries');
  for (const id of [bonne, surveillee, gonflee, retiree, sansDate, neuve]) await voir(`/batteries/${id}`);
  for (const id of [bonne, surveillee, gonflee, illisible]) await voir(`/batteries/${id}/etat`);
  for (const [id] of [[gonflee], [retiree]]) {
    rendu = await renderRouter('./app', { initialUrl: `/batteries/${id}/etat` });
    await fireEvent.press(await screen.findByRole('radio', { name: bat.etat.bonne }));
    await lire();
    await screen.unmount();
  }
  await voir(`/batteries/${gonflee}`, bat.fiche['menu.a11y'], 'Supprimer');
  await voir(`/batteries/${bonne}/resistance`);
  await voir(`/batteries/${gonflee}/resistance`);
  await voir('/batteries/planche', bat.lot.tout, bat.planche.continuer);
  await voir(`/quad/${quadId}/batteries/choisir`);
  await voir('/plus/rappel');
  await voir('/plus/a-propos');
  await voir('/plus/glossaire');

  const tout = [...lus].join('\n');
  const absents = attendus
    .filter(({ cle, texte }) => !AILLEURS.includes(cle) && !new RegExp(texte.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\w+\}/g, '.+')).test(tout))
    .map(({ cle }) => cle);
  expect(absents).toEqual([]);
}, 60_000);
