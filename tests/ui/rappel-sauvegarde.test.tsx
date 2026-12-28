/** Rappel de sauvegarde (ticket 032) : écran Sauvegarde, onglet Plus et rappel touché. Vraie appli, vraie base, téléphone simulé. */
import { router } from 'expo-router';
import { act, fireEvent, screen } from 'expo-router/testing-library';
import { AppState, Dimensions, Linking, Platform, type AppStateStatus } from 'react-native';

import fr from '@/i18n/fr.json';

import { enEspacesSimples } from '../jeux/textes';
import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli, simulerVersionDiffusee, styleDe } from './lancer-appli';

const mockStockage = new Map<string, string>();
jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: {
    getItemSync: (cle: string) => mockStockage.get(cle) ?? null,
    setItemSync: (cle: string, valeur: string) => void mockStockage.set(cle, valeur),
    removeItemSync: (cle: string) => mockStockage.delete(cle),
  },
}));

interface Reponse {
  notification: { request: { identifier: string } };
}
interface Posee {
  identifier: string;
  content: object;
  trigger: { date: Date };
}
const mockTelephone = {
  permission: { granted: true, canAskAgain: true },
  demandes: 0,
  canaux: new Set<string>(),
  refuseAnnuler: false,
  poses: new Map<string, Posee>(),
  derniere: null as Reponse | null,
  demandeEnPanne: false,
  ecoutes: new Set<(reponse: Reponse) => void>(),
};
jest.mock('expo-notifications', () => ({
  AndroidImportance: { NONE: 2, HIGH: 6 },
  IosAuthorizationStatus: { PROVISIONAL: 3 },
  SchedulableTriggerInputTypes: { DATE: 'date', DAILY: 'daily' },
  getPermissionsAsync: async () => mockTelephone.permission,
  requestPermissionsAsync: async () => {
    mockTelephone.demandes += 1;
    if (mockTelephone.demandeEnPanne) throw new Error('panne');
    mockTelephone.permission = { granted: true, canAskAgain: true };
  },
  setNotificationChannelAsync: async (id: string) => {
    mockTelephone.canaux.add(id);
    return { importance: 6 };
  },
  getAllScheduledNotificationsAsync: async () => [...mockTelephone.poses.values()],
  cancelScheduledNotificationAsync: async (id: string) => {
    if (mockTelephone.refuseAnnuler) throw new Error('refus');
    mockTelephone.poses.delete(id);
  },
  // Comme certains téléphones : rien n'est planifié sans autorisation.
  scheduleNotificationAsync: async (posee: Posee) => {
    if (!mockTelephone.permission.granted) throw new Error('non autorisé');
    mockTelephone.poses.set(posee.identifier, posee);
  },
  addNotificationResponseReceivedListener: (ecoute: (reponse: Reponse) => void) => {
    mockTelephone.ecoutes.add(ecoute);
    return { remove: () => mockTelephone.ecoutes.delete(ecoute) };
  },
  getLastNotificationResponse: () => mockTelephone.derniere,
  clearLastNotificationResponse: () => void (mockTelephone.derniere = null),
}));

const { sauvegarde: textes, commun, bat, cal, plus } = fr;
const { rappel, ligne } = textes;
const ADRESSE = '/plus/sauvegarde';
const JOUR_MS = 24 * 3_600_000;
let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let ecouteurs: ((etat: AppStateStatus) => void)[];

const bouton = async (nom: string | RegExp) => (await screen.findAllByRole('button', { name: nom })).at(-1)!;
const appuyer = async (nom: string | RegExp) => fireEvent.press(await bouton(nom));
const titre = (name: string) => screen.findByRole('header', { name });
const visible = (texte: string | RegExp) => screen.queryAllByText(texte).length > 0;
const choix = (name: string) => screen.findByRole('radio', { name });
const laisserFaire = () =>
  act(async () => {
    for (let n = 0; n < 400; n += 1) await Promise.resolve();
  });
/** Des appuis qui se suivent avant tout nouvel affichage. */
const appuyerEnsemble = (...elements: Awaited<ReturnType<typeof choix>>[]) =>
  act(async () => elements.forEach((e) => e.props.onClick({ persist() {}, nativeEvent: {} })));
const ilYA = (jours: number) => new Date(Date.now() - jours * JOUR_MS).toISOString();
const noter = (cle: 'derniere_sauvegarde' | 'rappel_sauvegarde', valeur: string) => donnees.depots.reglages.ecrire(cle, valeur);
const reglage = () => donnees.depots.reglages.lire('rappel_sauvegarde');
/** Un quad créé il y a tant de jours. */
const creerQuad = async (jours = 0) => {
  const { id } = await donnees.depots.quads.creer({ nom: 'Q' });
  await donnees.base.executer('UPDATE quad SET cree_le = ? WHERE id = ?', [ilYA(jours), id]);
};
const siens = () => [...mockTelephone.poses.values()].filter(({ identifier }) => identifier.startsWith('rappel-sauvegarde:'));
const premier = () => new Date(Math.min(...siens().map(({ trigger }) => +trigger.date)));
/** 18 h, tant de jours après cette date, à l'heure de la machine. */
const a18h = (depuis: string | number, jours: number) => {
  const d = new Date(depuis);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + jours, 18);
};
const prochain = (date: Date) =>
  rappel.prochain.replace('{{date}}', new Intl.DateTimeFormat('fr', { day: 'numeric', month: 'long' }).format(date).replace(/^1 /, '1er '));
const ligneDite = async () =>
  enEspacesSimples(String((await bouton(new RegExp(`^${textes.titre}`))).props.accessibilityLabel ?? ''));
const revenir = async () => {
  await act(async () => ecouteurs.forEach((ecouter) => ecouter('active')));
  await laisserFaire();
};
const reponse = (type = 'sauvegarde', id = '1'): Reponse => ({
  notification: { request: { identifier: type === 'sauvegarde' ? `rappel-sauvegarde:${id}:2026-12-01` : `rappel-batterie:${type}:${id}` } },
});
const toucher = async (...reponses: Reponse[]) => {
  await act(async () => reponses.forEach((r) => mockTelephone.ecoutes.forEach((ecoute) => ecoute(r))));
  await laisserFaire();
};
const retourTelephone = () => act(async () => router.back());
/** Adresse de l'écran affiché. */
const adresse = () => (screen as unknown as { getPathname(): string }).getPathname();

prechargerAppli('/plus', ADRESSE, '/batteries/ajouter', '/batteries/marquer/stocker');
beforeEach(async () => {
  mockStockage.clear();
  mockTelephone.ecoutes.clear();
  mockTelephone.poses.clear();
  mockTelephone.canaux.clear();
  mockTelephone.refuseAnnuler = false;
  Object.assign(mockTelephone, { permission: { granted: true, canAskAgain: true }, demandes: 0, derniere: null });
  donnees = await nouvelleBase({ vraieHeure: true });
  ecouteurs = [];
  jest.spyOn(AppState, 'addEventListener').mockImplementation(((_: string, ecouter: (etat: AppStateStatus) => void) => {
    ecouteurs.push(ecouter);
    return { remove: () => void (ecouteurs = ecouteurs.filter((e) => e !== ecouter)) };
  }) as never);
  Dimensions.set({ window: { width: 412, height: 2000, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

describe('écran Sauvegarde', () => {
  it('actif au départ, entre l’export et l’import ; date du prochain rappel ; aucune demande', async () => {
    await creerQuad();
    const derniere = ilYA(5);
    await noter('derniere_sauvegarde', derniere);
    await ouvrirEcran(ADRESSE);
    expect(await choix(rappel.mensuel)).toBeChecked();
    expect(await choix(rappel.jamais)).not.toBeChecked();
    await laisserFaire();
    expect(screen.getAllByRole('header').map((h) => String(h.props.children))).toEqual([textes.titre, rappel.titre, textes.import.section]);
    expect(visible(prochain(a18h(derniere, 30)))).toBe(true);
    expect(premier()).toEqual(a18h(derniere, 30));
    expect(mockTelephone.demandes).toBe(0);
    expect(styleDe(await choix(rappel.jamais)).minHeight as number).toBeGreaterThanOrEqual(48);
  });

  it('« Jamais » : plus aucun rappel, même après redémarrage ; « Tous les mois » les remet', async () => {
    await creerQuad(100);
    await ouvrirEcran(ADRESSE);
    await laisserFaire();
    expect(siens()).toHaveLength(12);
    await fireEvent.press(await choix(rappel.jamais));
    await laisserFaire();
    expect(await reglage()).toBe('jamais');
    expect(siens()).toEqual([]);
    expect(visible(/^Prochain rappel/)).toBe(false);
    await screen.unmount();
    await ouvrirEcran('/plus');
    await laisserFaire();
    expect(siens()).toEqual([]);
    expect(await ligneDite()).toBe(textes.titre);
    await appuyer(textes.titre);
    expect(await choix(rappel.jamais)).toBeChecked();
    await fireEvent.press(await choix(rappel.mensuel));
    await laisserFaire();
    expect(await choix(rappel.mensuel)).toBeChecked();
    expect(siens()).toHaveLength(12);
    expect(visible(/^Prochain rappel/)).toBe(true);
  });

  it('appuis rapides : le dernier gagne', async () => {
    await creerQuad();
    await ouvrirEcran(ADRESSE);
    const [mensuel, jamais] = [await choix(rappel.mensuel), await choix(rappel.jamais)];
    await appuyerEnsemble(jamais, mensuel, jamais);
    await laisserFaire();
    expect(await reglage()).toBe('jamais');
    expect(await choix(rappel.jamais)).toBeChecked();
    expect(siens()).toEqual([]);
  });

  it('premier appui en échec, second en cours : le second reste affiché, sans erreur', async () => {
    await creerQuad();
    await ouvrirEcran(ADRESSE);
    await laisserFaire();
    let finir = () => {};
    jest
      .spyOn(donnees.depots.reglages, 'ecrire')
      .mockRejectedValueOnce(new Error('plein'))
      .mockReturnValueOnce(new Promise<void>((fin) => (finir = fin)));
    await appuyerEnsemble(await choix(rappel.mensuel), await choix(rappel.jamais));
    await laisserFaire();
    expect(await choix(rappel.jamais)).toBeChecked();
    expect(visible(commun.erreur_enregistrement)).toBe(false);
    finir();
    await laisserFaire();
  });

  it('écriture refusée : l’ancien choix revient, et c’est dit', async () => {
    await creerQuad();
    await ouvrirEcran(ADRESSE);
    await laisserFaire();
    jest.spyOn(donnees.depots.reglages, 'ecrire').mockRejectedValueOnce(new Error('plein'));
    await fireEvent.press(await choix(rappel.jamais));
    await laisserFaire();
    expect(visible(commun.erreur_enregistrement)).toBe(true);
    expect(await choix(rappel.mensuel)).toBeChecked();
    expect(siens()).toHaveLength(12);
    await fireEvent.press(await choix(rappel.jamais));
    await laisserFaire();
    expect(visible(commun.erreur_enregistrement)).toBe(false);
  });

  it('rien à sauvegarder : le choix, sans date ni demande ; aucun rappel', async () => {
    mockTelephone.permission = { granted: false, canAskAgain: true };
    await ouvrirEcran(ADRESSE);
    await choix(rappel.mensuel);
    await laisserFaire();
    expect(visible(rappel.a_autoriser)).toBe(false);
    expect(visible(/^Prochain rappel/)).toBe(false);
    expect(siens()).toEqual([]);
  });

  it('jamais autorisées : la demande ne part que du bouton, puis la date s’affiche', async () => {
    mockTelephone.permission = { granted: false, canAskAgain: true };
    await creerQuad();
    await ouvrirEcran(ADRESSE);
    expect(await screen.findByText(rappel.a_autoriser)).toBeTruthy();
    expect(mockTelephone.demandes).toBe(0);
    expect(siens()).toEqual([]);
    await appuyer(rappel.autoriser);
    await laisserFaire();
    expect(siens()).toHaveLength(12);
    expect(mockTelephone.demandes).toBe(1);
    expect(visible(rappel.a_autoriser)).toBe(false);
    expect(visible(/^Prochain rappel/)).toBe(true);
  });

  it('question impossible à poser : c’est dit, sans parler des batteries, et le bouton reste', async () => {
    mockTelephone.permission = { granted: false, canAskAgain: true };
    mockTelephone.demandeEnPanne = true;
    try {
      await creerQuad();
      await ouvrirEcran(ADRESSE);
      await appuyer(rappel.autoriser);
      expect(await screen.findByText(rappel.demande_erreur)).toBeTruthy();
      expect(visible(rappel.autoriser)).toBe(true);
      expect(siens()).toEqual([]);
    } finally {
      mockTelephone.demandeEnPanne = false;
    }
  });

  it('refusées : dit, réglage gardé, réglages du téléphone proposés, relu au retour', async () => {
    mockTelephone.permission = { granted: false, canAskAgain: false };
    const ouvrir = jest.spyOn(Linking, 'openSettings').mockResolvedValue();
    await creerQuad(100);
    await noter('derniere_sauvegarde', ilYA(40));
    await ouvrirEcran(ADRESSE);
    expect(await screen.findByText(rappel.refuse)).toBeTruthy();
    expect(visible(cal.niveau.orange)).toBe(true);
    expect(visible(/^Prochain rappel/)).toBe(false);
    expect(await choix(rappel.mensuel)).toBeChecked();
    await appuyer(commun.ouvrir_reglages);
    expect(ouvrir).toHaveBeenCalledTimes(1);
    mockTelephone.permission = { granted: true, canAskAgain: true };
    await revenir();
    expect(visible(rappel.refuse)).toBe(false);
    expect(visible(/^Prochain rappel/)).toBe(true);
    await appuyer(plus.titre);
    expect(await ligneDite()).toBe(`${textes.titre}, ${ligne.a_refaire}`);
  });

  it('base illisible : pas de réglage inventé', async () => {
    mettreEnPanne();
    await ouvrirEcran(ADRESSE);
    await bouton(textes.export.bouton);
    expect(screen.queryByRole('radio')).toBeNull();
  });
});

describe('onglet Plus', () => {
  it.each([
    ['échéance passée', 40, 40, ligne.a_refaire],
    ['aucune sauvegarde, donnée ancienne', 40, null, ligne.a_faire],
    ['aucune sauvegarde, donnée récente', 5, null, null],
  ])('%s', async (_, quad, sauvegarde, attendu) => {
    await creerQuad(quad);
    if (sauvegarde) await noter('derniere_sauvegarde', ilYA(sauvegarde));
    await ouvrirEcran('/plus');
    await laisserFaire();
    expect(await ligneDite()).toBe(attendu ? `${textes.titre}, ${attendu}` : textes.titre);
  });

  it('échéance passée pendant que l’appli dormait : relu au retour', async () => {
    await creerQuad(100);
    await noter('derniere_sauvegarde', ilYA(20));
    await ouvrirEcran('/plus');
    await laisserFaire();
    expect(await ligneDite()).not.toContain(ligne.a_refaire);
    jest.setSystemTime(Date.now() + 12 * JOUR_MS);
    await revenir();
    expect(await ligneDite()).toBe(`${textes.titre}, ${ligne.a_refaire}`);
  });
});

describe('rappel touché', () => {
  it('appli fermée : l’écran Sauvegarde, une seule fois ; retour vers Plus', async () => {
    await creerQuad();
    mockTelephone.derniere = reponse();
    await ouvrirEcran('/');
    await titre(rappel.titre);
    expect(mockTelephone.derniere).toBeNull();
    await appuyer(plus.titre);
    await titre(plus.titre);
    await screen.unmount();
    mockTelephone.derniere = reponse();
    await ouvrirEcran('/');
    await laisserFaire();
    expect(screen.queryByRole('header', { name: rappel.titre })).toBeNull();
  });

  it.each(['/builds', '/batteries', '/plus', ADRESSE])('appli ouverte sur %s, reçu deux fois puis un autre jour', async (depart) => {
    await creerQuad();
    await ouvrirEcran(depart);
    await toucher(reponse(), reponse());
    await titre(rappel.titre);
    await toucher(reponse('sauvegarde', '2'));
    expect(screen.getAllByRole('header', { name: rappel.titre })).toHaveLength(1);
    expect(adresse()).toBe(ADRESSE);
    expect(siens()).toHaveLength(12);
    await appuyer(plus.titre);
    expect(adresse()).toBe('/plus');
  });

  it('après « Jamais » : l’écran s’ouvre, sans rien exporter ni remettre', async () => {
    await creerQuad(100);
    await noter('rappel_sauvegarde', 'jamais');
    await ouvrirEcran('/builds');
    await toucher(reponse());
    expect(await choix(rappel.jamais)).toBeChecked();
    expect(siens()).toEqual([]);
  });

  it('pendant une saisie : elle n’est pas perdue', async () => {
    await ouvrirEcran('/batteries');
    await appuyer(commun.ajouter);
    await fireEvent.changeText(await screen.findByLabelText(/^Capacité/), '1500');
    await toucher(reponse());
    await titre(rappel.titre);
    expect(adresse()).toBe(ADRESSE);
    // Le retour passe d'abord par le premier onglet, Batteries : un appui de plus que pour un rappel de stockage.
    await retourTelephone();
    expect(adresse()).toBe('/batteries');
    await retourTelephone();
    expect((await screen.findByLabelText(/^Capacité/)).props.value).toBe('1500');
    // Par le bouton « Plus » de l'écran aussi.
    await toucher(reponse('sauvegarde', '2'));
    await appuyer(plus.titre);
    expect(adresse()).toBe('/plus');
    for (let n = 0; n < 3 && adresse() !== '/batteries/ajouter'; n += 1) await retourTelephone();
    expect((await screen.findByLabelText(/^Capacité/)).props.value).toBe('1500');
  });

  it('puis un rappel de batterie : son écran ; et l’inverse', async () => {
    await ouvrirEcran('/builds');
    await toucher(reponse());
    await titre(rappel.titre);
    await toucher(reponse('stockage'));
    await titre(bat.lot.stocker);
    await toucher(reponse('sauvegarde', '2'));
    await titre(rappel.titre);
    expect(adresse()).toBe(ADRESSE);
  });
});

it('autorisation : ni le lancement, ni le réglage, ni un retour, ni un rappel touché ne la demande', async () => {
  mockTelephone.permission = { granted: false, canAskAgain: true };
  await creerQuad(100);
  await ouvrirEcran('/plus');
  await laisserFaire();
  await appuyer(new RegExp(`^${textes.titre}`));
  for (const nom of [rappel.jamais, rappel.mensuel]) {
    await fireEvent.press(await choix(nom));
    await laisserFaire();
  }
  await revenir();
  await toucher(reponse());
  await toucher(reponse('stockage'));
  expect(mockTelephone.demandes).toBe(0);
});

describe('chaque combinaison d’interrupteurs', () => {
  const FONCTIONS = ['calculateur', 'atelier', 'batteries', 'sauvegarde'] as const;
  const COMBINAISONS = Array.from({ length: 16 }, (_, n) => FONCTIONS.filter((_f, bit) => n & (1 << bit)));

  it.each(COMBINAISONS.map((visibles) => [visibles.join(' + ') || 'rien', visibles] as const))('%s : au lancement, puis au retour dans l’appli', async (_, visibles) => {
    jest.replaceProperty(Platform, 'OS', 'android');
    const { id } = await donnees.depots.batteries.creer({ numero: 'B-01', code: 'ABCDEFGH', s: 6, capacite_mah: 1300 });
    await donnees.depots.batteries.marquerChargee(id, ilYA(0));
    const desBatteries = () => [...mockTelephone.poses.keys()].filter((cle) => cle.startsWith('rappel-batterie:')).sort();
    // Une version précédente, où tout était visible, a posé les deux sortes.
    await ouvrirEcran('/plus');
    await laisserFaire();
    const [avant, siensAvant] = [desBatteries(), siens()];
    expect([avant.length, siensAvant.length]).toEqual([7, 12]);
    await screen.unmount();
    mockTelephone.canaux.clear();

    simulerVersionDiffusee(...visibles);
    const [batteries, sauvegarde] = [visibles.includes('batteries'), visibles.includes('sauvegarde')];
    const canaux = [...(sauvegarde ? ['rappel-sauvegarde'] : []), ...(batteries ? ['rappels-batteries'] : [])];
    await ouvrirEcran('/plus');
    await laisserFaire();
    expect(desBatteries()).toEqual(avant);
    expect(siens()).toHaveLength(sauvegarde ? 12 : 0);
    expect([...mockTelephone.canaux].sort()).toEqual(canaux);

    // Au retour : seule une fonction visible suit la base ; cachée, la sauvegarde retire encore ce qui resterait.
    await donnees.depots.batteries.changerEtat(id, 'retiree');
    siensAvant.forEach((posee) => mockTelephone.poses.set(posee.identifier, posee));
    await revenir();
    expect(desBatteries()).toEqual(batteries ? [] : avant);
    expect(siens()).toHaveLength(sauvegarde ? 12 : 0);
    expect([...mockTelephone.canaux].sort()).toEqual(canaux);
    expect(mockTelephone.demandes).toBe(0);

    // Tout redevient visible : les rappels de sauvegarde reviennent, aux mêmes dates.
    await screen.unmount();
    simulerVersionDiffusee(...FONCTIONS);
    await ouvrirEcran('/plus');
    await laisserFaire();
    expect(siens().map(({ identifier }) => identifier).sort()).toEqual(siensAvant.map(({ identifier }) => identifier).sort());
  });
});

describe('version diffusée', () => {
  it('fonction cachée de nouveau : ses rappels déjà posés sont retirés', async () => {
    await creerQuad(100);
    await ouvrirEcran('/plus');
    await laisserFaire();
    const avant = siens().length;
    await screen.unmount();
    simulerVersionDiffusee('calculateur', 'batteries');
    await ouvrirEcran('/plus');
    await laisserFaire();
    expect([avant, siens().length]).toEqual([12, 0]);
  });

  it.each([[[]], [['batteries']]] as const)('cachée de nouveau, visibles %j : ni canal, ni demande, batteries intactes ; refus réessayé à l’ouverture suivante, sans message', async (visibles) => {
    // Seul Android a des canaux.
    jest.replaceProperty(Platform, 'OS', 'android');
    const { id } = await donnees.depots.batteries.creer({ numero: 'B-01', code: 'ABCDEFGH', s: 6, capacite_mah: 1300 });
    await donnees.depots.batteries.marquerChargee(id, ilYA(0));
    await ouvrirEcran('/plus');
    await laisserFaire();
    const desBatteries = () => [...mockTelephone.poses.keys()].filter((cle) => cle.startsWith('rappel-batterie:')).sort();
    const avant = desBatteries();
    expect([avant.length, siens().length]).toEqual([7, 12]);
    expect(mockTelephone.canaux.has('rappel-sauvegarde')).toBe(true);
    await screen.unmount();
    simulerVersionDiffusee('calculateur', ...visibles);
    mockTelephone.canaux.clear();
    mockTelephone.permission = { granted: false, canAskAgain: true };
    mockTelephone.refuseAnnuler = true;
    await ouvrirEcran('/plus');
    await laisserFaire();
    expect(siens()).toHaveLength(12);
    expect(visible(bat.rappel.erreur)).toBe(false);
    mockTelephone.refuseAnnuler = false;
    await revenir();
    expect(siens()).toEqual([]);
    expect(desBatteries()).toEqual(avant);
    expect(mockTelephone.canaux.has('rappel-sauvegarde')).toBe(false);
    expect(mockTelephone.demandes).toBe(0);
  });

  it.each([[[]], [['batteries']]] as const)('fonction cachée, visibles %j : rien planifié, rien montré, rappel laissé au téléphone', async (visibles) => {
    simulerVersionDiffusee('calculateur', ...visibles);
    await creerQuad(100);
    mockTelephone.derniere = reponse();
    await ouvrirEcran('/plus');
    await laisserFaire();
    await revenir();
    expect(mockTelephone.poses.size).toBe(0);
    expect(mockTelephone.derniere).not.toBeNull();
    expect(visible(ligne.a_faire)).toBe(false);
    expect(visible(textes.titre)).toBe(false);
  });

  it('sauvegarde seule visible : son rappel touché ouvre l’écran, ceux des batteries non', async () => {
    simulerVersionDiffusee('calculateur', 'sauvegarde');
    await ouvrirEcran('/builds');
    await toucher(reponse('stockage'));
    expect(adresse()).toBe('/builds');
    await toucher(reponse());
    await titre(rappel.titre);
  });
});
