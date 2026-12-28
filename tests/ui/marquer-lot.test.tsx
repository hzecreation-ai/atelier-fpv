/** Marquer plusieurs batteries et écran ouvert par un rappel (ticket 027c) : vraie appli, vraie base, téléphone simulé. */
import { router } from 'expo-router';
import { act, fireEvent, screen } from 'expo-router/testing-library';
import { AppState, BackHandler, Dimensions, type AppStateStatus } from 'react-native';

import type { EtatBatterie } from '@/domaine/modele/batterie';
import fr from '@/i18n/fr.json';

import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { ouvrirEcran, passerDelaiAnnuler, prechargerAppli, simulerVersionDiffusee, styleDe } from './lancer-appli';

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
jest.mock('expo-haptics', () => ({ ImpactFeedbackStyle: { Medium: 'medium' }, impactAsync: async () => {} }));

interface Reponse {
  notification: { request: { identifier: string } };
}
const mockTelephone = {
  /** Rappels demandés au téléphone : une fois par mise à jour. */
  listes: 0,
  derniere: null as Reponse | null,
  ecoutes: new Set<(reponse: Reponse) => void>(),
  sansReponses: false,
};
jest.mock('expo-notifications', () => ({
  AndroidImportance: { NONE: 2, HIGH: 6 },
  IosAuthorizationStatus: { PROVISIONAL: 3 },
  SchedulableTriggerInputTypes: { DATE: 'date', DAILY: 'daily' },
  getPermissionsAsync: async () => ({ granted: true, canAskAgain: true }),
  setNotificationChannelAsync: async () => ({ importance: 6 }),
  getAllScheduledNotificationsAsync: async () => {
    mockTelephone.listes += 1;
    return [];
  },
  cancelScheduledNotificationAsync: async () => {},
  scheduleNotificationAsync: async () => {},
  addNotificationResponseReceivedListener: (ecoute: (reponse: Reponse) => void) => {
    if (mockTelephone.sansReponses) throw new Error('indisponible');
    mockTelephone.ecoutes.add(ecoute);
    return { remove: () => mockTelephone.ecoutes.delete(ecoute) };
  },
  getLastNotificationResponse: () => {
    if (mockTelephone.sansReponses) throw new Error('indisponible');
    return mockTelephone.derniere;
  },
  clearLastNotificationResponse: () => void (mockTelephone.derniere = null),
}));

const { bat, commun, cal } = fr;
const { lot } = bat;
const JOUR_MS = 24 * 3_600_000;
let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let ecouteurs: ((etat: AppStateStatus) => void)[];
let creees = 0;
let rappels = 0;

const bouton = async (nom: string | RegExp) => (await screen.findAllByRole('button', { name: nom })).at(-1)!;
const appuyer = async (nom: string | RegExp) => fireEvent.press(await bouton(nom));
const cocher = async (numero: string) => fireEvent.press(await screen.findByRole('checkbox', { name: new RegExp(`^Batterie ${numero},`) }));
const cases = () => screen.queryAllByRole('checkbox').map((c) => `${/^Batterie ([^,]+)/.exec(String(c.props.accessibilityLabel))![1]}${c.props.accessibilityState.checked ? ' x' : ''}`);
const titre = (name: string) => screen.findByRole('header', { name });
const visible = (texte: string | RegExp) => screen.queryAllByText(texte).length > 0;
const laisserFaire = () =>
  act(async () => {
    for (let n = 0; n < 200; n += 1) await Promise.resolve();
  });
const creer = async (numero: string, { etat, jours }: { etat?: EtatBatterie; jours?: number } = {}) => {
  creees += 1;
  const { id } = await donnees.depots.batteries.creer({ numero, code: `C${String(creees).padStart(7, '0')}`, s: 6, capacite_mah: 1300 });
  if (jours !== undefined) await donnees.depots.batteries.marquerChargee(id, new Date(Date.now() - jours * JOUR_MS).toISOString());
  if (etat) await donnees.depots.batteries.changerEtat(id, etat);
  return id;
};
const abimer = async (id: string) => {
  await donnees.base.executerScript('PRAGMA ignore_check_constraints = ON');
  await donnees.base.executer("UPDATE batterie SET etat = 'xx' WHERE id = ?", [id]);
};
const tables = async () => ({
  batteries: await donnees.base.lire('SELECT id, etat, chargee_depuis FROM batterie ORDER BY rowid'),
  evenements: await donnees.base.lire('SELECT * FROM evenement_batterie ORDER BY rowid'),
});
const marquees = async () => (await donnees.depots.batteries.lister()).lignes.filter((b) => b.chargee_depuis !== null).map((b) => b.numero);
const retourTelephone = () => act(async () => router.back());

const reponse = (type: string, id = String((rappels += 1))): Reponse => ({ notification: { request: { identifier: `rappel-batterie:${type}:${id}` } } });
/** Rappel touché, appli ouverte ou en arrière-plan. */
const toucher = async (...reponses: Reponse[]) => {
  await act(async () => reponses.forEach((r) => mockTelephone.ecoutes.forEach((ecoute) => ecoute(r))));
  await laisserFaire();
};
/** Écrans empilés sous celui-ci, par leur nom. */
const pile = () => (screen as unknown as { getRouterState(): { routes: { name: string; state?: { routes: { name: string }[] } }[] } }).getRouterState();
const ecrans = () => {
  const etat = pile();
  return (etat.routes[0].name === '__root' ? etat.routes[0].state! : etat).routes.map(({ name }) => name);
};

prechargerAppli('/batteries', '/batteries/marquer/charger', '/batteries/x', '/batteries/ajouter');
beforeEach(async () => {
  mockStockage.clear();
  mockTelephone.ecoutes.clear();
  Object.assign(mockTelephone, { listes: 0, derniere: null, sansReponses: false });
  donnees = await nouvelleBase({ vraieHeure: true });
  ecouteurs = [];
  jest.spyOn(AppState, 'addEventListener').mockImplementation(((_: string, ecouter: (etat: AppStateStatus) => void) => {
    ecouteurs.push(ecouter);
    return { remove: () => void (ecouteurs = ecouteurs.filter((e) => e !== ecouter)) };
  }) as never);
  Dimensions.set({ window: { width: 412, height: 2000, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

/** Une de chaque : B-10, B-9 non chargées ; B-1, B-2 chargées ; gonflées, retirée et illisible, chargées ou non. */
const uneDeChaque = async () => {
  await creer('B-10');
  await creer('B-9', { etat: 'a_surveiller' });
  await creer('B-1', { jours: 3 });
  await creer('B-2', { jours: 0, etat: 'a_surveiller' });
  await creer('G-1', { jours: 3, etat: 'gonflee' });
  await creer('G-2', { etat: 'gonflee' });
  await creer('R-1', { jours: 3, etat: 'retiree' });
  await abimer(await creer('I-1', { jours: 3 }));
};

describe('liste à cocher', () => {
  it('depuis le menu : seulement les bonnes et à surveiller à marquer, rien de coché, et qui manque', async () => {
    await uneDeChaque();
    await ouvrirEcran('/batteries');
    await appuyer(bat.liste['menu.a11y']);
    await appuyer(lot.charger);
    await titre(lot.charger);
    expect(cases()).toEqual(['B-9', 'B-10']);
    expect(visible(bat.liste.masquees.info)).toBe(true);
    expect(visible("1 batterie à l'état illisible n'est pas proposée. Choisis d'abord son état.")).toBe(true);
    expect(visible(lot.stocker_aide)).toBe(false);
    expect((await bouton(lot.charger)).props.accessibilityState.disabled).toBe(true);
    expect(visible(bat.planche.aucune)).toBe(true);
    await appuyer(bat.liste.titre);
    await appuyer(bat.liste['menu.a11y']);
    await appuyer(lot.stocker);
    await titre(lot.stocker);
    expect(cases()).toEqual(['B-1', 'B-2']);
    expect(visible(lot.stocker_aide)).toBe(true);
    expect(visible('Chargée depuis 3 jours')).toBe(true);
    expect(visible(bat.liste.chargee_aujourdhui)).toBe(true);
    expect(screen.getByRole('checkbox', { name: 'Batterie B-1, Chargée depuis 3 jours' })).toBeTruthy();
  });

  it('rien à cocher : le dit, sans bouton', async () => {
    await creer('G-1', { etat: 'gonflee' });
    await ouvrirEcran('/batteries/marquer/charger');
    expect(await screen.findByText(lot.vide_charger)).toBeTruthy();
    expect(screen.queryByRole('button', { name: lot.charger })).toBeNull();
    await screen.unmount();
    await ouvrirEcran('/batteries/marquer/stocker');
    expect(await screen.findByText(lot.vide_stockage)).toBeTruthy();
    expect(visible(lot.stocker_aide)).toBe(false);
  });

  it('adresse inconnue : la liste ; version diffusée : rien', async () => {
    await ouvrirEcran('/batteries/marquer/autre');
    await titre(bat.liste.titre);
    await screen.unmount();
    simulerVersionDiffusee('calculateur');
    await ouvrirEcran('/batteries/marquer/charger');
    expect(visible(lot.charger)).toBe(false);
  });

  it('police × 2 : zones tactiles d’au moins 48', async () => {
    await creer('B-1');
    Dimensions.set({ window: { width: 320, height: 640, scale: 2, fontScale: 2 } });
    await ouvrirEcran('/batteries/marquer/charger');
    await cocher('B-1');
    for (const zone of [...screen.getAllByRole('button'), ...screen.getAllByRole('checkbox')]) {
      const { minHeight, height } = styleDe(zone);
      expect(Number(minHeight ?? height)).toBeGreaterThanOrEqual(48);
    }
  });
});

describe('marquer', () => {
  it('six chargées d’un coup, une seule mise à jour ; double appui sans effet ; « Annuler » défait tout, une seule mise à jour', async () => {
    for (let n = 1; n <= 6; n += 1) await creer(`B-${n}`);
    await creer('B-7', { jours: 3 });
    await ouvrirEcran('/batteries');
    const avant = await tables();
    await appuyer(bat.liste['menu.a11y']);
    await appuyer(lot.charger);
    await appuyer(lot.tout);
    await laisserFaire();
    const { listes } = mockTelephone;
    const valider = await bouton('Marquer 6 batteries chargées');
    await act(async () => {
      valider.props.onClick();
      valider.props.onClick();
    });
    await titre(bat.liste.titre);
    await laisserFaire();
    expect(visible('6 batteries notées chargées')).toBe(true);
    expect(await marquees()).toHaveLength(7);
    expect((await tables()).evenements).toHaveLength(7);
    // Celle qui l'était déjà garde sa date.
    expect((await tables()).batteries[6]).toEqual(avant.batteries[6]);
    expect(mockTelephone.listes).toBe(listes + 1);
    expect(ecrans()).toEqual(['(onglets)']);

    passerDelaiAnnuler();
    await appuyer(commun.annuler);
    await laisserFaire();
    expect(await tables()).toEqual(avant);
    expect(mockTelephone.listes).toBe(listes + 2);
    // La liste affichée est relue.
    expect(visible(bat.liste.chargee_aujourdhui)).toBe(false);
  });

  it('en stockage, une seule cochée ; « Annuler » rend sa date de charge', async () => {
    await creer('B-1', { jours: 3 });
    await creer('B-2', { jours: 3 });
    const avant = await tables();
    await ouvrirEcran('/batteries/marquer/stocker');
    await cocher('B-2');
    await appuyer('Marquer 1 batterie en stockage');
    await titre(bat.liste.titre);
    expect(visible('1 batterie notée en stockage')).toBe(true);
    expect(await marquees()).toEqual(['B-1']);
    passerDelaiAnnuler();
    await appuyer(commun.annuler);
    await laisserFaire();
    expect(await tables()).toEqual(avant);
  });

  it('panne à la quatrième : aucune, les cases restent cochées, puis réussite', async () => {
    for (let n = 1; n <= 6; n += 1) await creer(`B-${n}`);
    await ouvrirEcran('/batteries/marquer/charger');
    await appuyer(lot.tout);
    await laisserFaire();
    const { listes } = mockTelephone;
    await donnees.base.executerScript(
      "CREATE TRIGGER panne BEFORE INSERT ON evenement_batterie WHEN (SELECT COUNT(*) FROM evenement_batterie) = 3 BEGIN SELECT RAISE(ABORT, 'disque plein'); END",
    );
    await appuyer('Marquer 6 batteries chargées');
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    expect(await marquees()).toEqual([]);
    expect((await tables()).evenements).toEqual([]);
    expect(cases().every((c) => c.endsWith(' x'))).toBe(true);
    expect(mockTelephone.listes).toBe(listes);
    await donnees.base.executerScript('DROP TRIGGER panne');
    await appuyer('Marquer 6 batteries chargées');
    await titre(bat.liste.titre);
    expect(await marquees()).toHaveLength(6);
  });

  it.each(['gonflee', 'retiree'] as const)('devenue %s écran ouvert : rien n’est marqué, elle sort de la liste, les autres restent cochées', async (etat) => {
    const id = await creer('B-1');
    await creer('B-2');
    await ouvrirEcran('/batteries/marquer/charger');
    await appuyer(lot.tout);
    await donnees.depots.batteries.changerEtat(id, etat);
    await appuyer('Marquer 2 batteries chargées');
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    expect(await marquees()).toEqual([]);
    expect(cases()).toEqual(['B-2 x']);
    expect(visible(bat.liste.masquees.info)).toBe(true);
    await appuyer('Marquer 1 batterie chargée');
    await titre(bat.liste.titre);
    expect(await marquees()).toEqual(['B-2']);
  });

  it('devenue gonflée pendant que l’appli était en arrière-plan : la liste relue ne la propose plus', async () => {
    const id = await creer('B-1', { jours: 3 });
    await creer('B-2', { jours: 3 });
    await ouvrirEcran('/batteries/marquer/stocker');
    await appuyer(lot.tout);
    await donnees.depots.batteries.changerEtat(id, 'gonflee');
    await act(async () => ecouteurs.forEach((ecouter) => ecouter('active')));
    await laisserFaire();
    expect(cases()).toEqual(['B-2 x']);
    expect(await bouton('Marquer 1 batterie en stockage')).toBeTruthy();
  });
});

describe('rappel touché', () => {
  it('stockage, appli fermée : « Marquer en stockage », rien de coché, retour à la liste ; pas rejoué à l’ouverture suivante', async () => {
    await creer('B-1', { jours: 3 });
    const touchee = reponse('stockage');
    mockTelephone.derniere = touchee;
    await ouvrirEcran('/');
    await titre(lot.stocker);
    expect(await screen.findByRole('checkbox')).toBeTruthy();
    expect(cases()).toEqual(['B-1']);
    expect(ecrans()).toEqual(['(onglets)', 'batteries/marquer/[sens]']);
    await appuyer(bat.liste.titre);
    await titre(bat.liste.titre);
    await screen.unmount();
    // Le téléphone redonne la même, appli rouverte plus tard.
    mockTelephone.derniere = touchee;
    await ouvrirEcran('/');
    await laisserFaire();
    expect(ecrans()).toEqual(['(onglets)']);
    await screen.unmount();
    mockTelephone.derniere = reponse('stockage');
    await ouvrirEcran('/');
    await titre(lot.stocker);
  });

  it.each(['/builds', '/batteries', '/plus'])('stockage, appli ouverte sur %s, reçu deux fois puis un autre jour : un seul écran', async (adresse) => {
    await creer('B-1', { jours: 3 });
    await ouvrirEcran(adresse);
    const touchee = reponse('stockage');
    await toucher(touchee, touchee);
    await titre(lot.stocker);
    await cocher('B-1');
    await toucher(reponse('stockage'));
    expect(ecrans()).toEqual(['(onglets)', 'batteries/marquer/[sens]']);
    // Déjà ouvert : ce que le pilote a coché reste.
    expect(cases()).toEqual(['B-1 x']);
    await retourTelephone();
    await titre(bat.liste.titre);
  });

  it('batterie traitée entre-temps : la liste à jour, sans erreur', async () => {
    await creer('B-1');
    await creer('G-1', { jours: 3, etat: 'gonflee' });
    await ouvrirEcran('/batteries');
    await toucher(reponse('stockage'));
    expect(await screen.findByText(lot.vide_stockage)).toBeTruthy();
    expect(visible(bat.liste.masquees.info)).toBe(true);
    expect(visible(commun.erreur_enregistrement)).toBe(false);
  });

  it('gonflée : sa fiche, appli fermée ou ouverte', async () => {
    await creer('G-1', { jours: 3, etat: 'gonflee' });
    await creer('G-2', { etat: 'gonflee' });
    mockTelephone.derniere = reponse('gonflee');
    await ouvrirEcran('/');
    await titre('G-1');
    expect(visible(bat.fiche['charge_gonflee.aide'])).toBe(true);
    await toucher(reponse('gonflee'));
    expect(ecrans()).toEqual(['(onglets)', 'batteries/[id]/index']);
    await retourTelephone();
    await titre(bat.liste.titre);
    await toucher(reponse('gonflee'));
    await titre('G-1');
  });

  it('plusieurs gonflées : la liste par état, à chaque fois, sans changer le tri gardé', async () => {
    mockStockage.set('batteries.tri', 'cycles');
    await creer('B-1');
    await creer('G-1', { jours: 3, etat: 'gonflee' });
    await creer('G-2', { jours: 3, etat: 'gonflee' });
    await ouvrirEcran('/batteries');
    expect(await bouton(bat.liste.tri.cycles)).toBeTruthy();
    await toucher(reponse('gonflee'));
    expect(await bouton(bat.liste.tri.etat)).toBeTruthy();
    expect(mockStockage.get('batteries.tri')).toBe('cycles');
    await appuyer(bat.liste.tri.etat);
    await fireEvent.press(await screen.findByRole('radio', { name: bat.liste.tri.achat }));
    expect(await bouton(bat.liste.tri.achat)).toBeTruthy();
    await toucher(reponse('gonflee'));
    expect(await bouton(bat.liste.tri.etat)).toBeTruthy();
    expect(ecrans()).toEqual(['(onglets)']);
  });

  it('gonflée déjà retirée, ou base illisible : la liste', async () => {
    const id = await creer('G-1', { jours: 3, etat: 'gonflee' });
    await donnees.depots.batteries.changerEtat(id, 'retiree');
    await ouvrirEcran('/plus');
    await toucher(reponse('gonflee'));
    await titre(bat.liste.titre);
    expect(ecrans()).toEqual(['(onglets)']);
    mettreEnPanne();
    await screen.unmount();
    mockTelephone.derniere = reponse('gonflee');
    await ouvrirEcran('/');
    expect(await bouton(commun.reessayer)).toBeTruthy();
  });

  it('pendant une saisie : elle reste dessous ; le retour du téléphone est au nouvel écran', async () => {
    await creer('G-1', { jours: 3, etat: 'gonflee' });
    const ecoute = jest.spyOn(BackHandler, 'addEventListener');
    const actifs = () => ecoute.mock.results.filter(({ value }) => !(value.remove as jest.Mock).mock.calls.length).length;
    ecoute.mockImplementation(() => ({ remove: jest.fn() }));
    await ouvrirEcran('/batteries');
    await appuyer(bat.ajout.titre);
    await fireEvent.changeText(await screen.findByLabelText(/^Capacité/), '1500');
    const pendantSaisie = actifs();
    await toucher(reponse('stockage'));
    await titre(lot.stocker);
    expect(actifs()).toBeLessThan(pendantSaisie);
    // Dessous, ce n'est pas la liste des batteries.
    expect(await bouton(cal.nav.retour)).toBeTruthy();
    await toucher(reponse('gonflee'));
    await titre('G-1');
    await toucher(reponse('stockage'));
    expect(ecrans()).toEqual(['(onglets)', 'batteries/ajouter', 'batteries/[id]/index', 'batteries/marquer/[sens]']);
    await appuyer(cal.nav.retour);
    await appuyer(cal.nav.retour);
    expect((await screen.findByLabelText(/^Capacité/)).props.value).toBe('1500');
  });

  it('menu ouvert : il ne couvre pas l’écran du rappel', async () => {
    await creer('B-1', { jours: 3 });
    await ouvrirEcran('/batteries');
    await appuyer(bat.liste['menu.a11y']);
    await bouton(bat.planche.titre);
    await toucher(reponse('stockage'));
    await titre(lot.stocker);
    // Une boîte de dialogue reste devant tout, même quand son écran est caché.
    expect(screen.queryByRole('button', { name: bat.planche.titre, includeHiddenElements: true })).toBeNull();
    await retourTelephone();
    expect(await bouton(bat.planche.titre)).toBeTruthy();
  });

  it('autre notification, version diffusée ou téléphone sans cette fonction : l’appli s’ouvre normalement', async () => {
    mockTelephone.derniere = { notification: { request: { identifier: 'autre:1' } } };
    await ouvrirEcran('/');
    await laisserFaire();
    expect(ecrans()).toEqual(['(onglets)']);
    expect(mockTelephone.derniere).not.toBeNull();
    await screen.unmount();
    mockTelephone.sansReponses = true;
    await ouvrirEcran('/');
    expect(ecrans()).toEqual(['(onglets)']);
    await screen.unmount();
    mockTelephone.sansReponses = false;
    simulerVersionDiffusee('calculateur');
    mockTelephone.derniere = reponse('stockage');
    await ouvrirEcran('/');
    await laisserFaire();
    expect(ecrans()).toEqual(['(onglets)']);
    expect(mockTelephone.ecoutes.size).toBe(0);
    expect(mockTelephone.derniere).not.toBeNull();
  });
});
