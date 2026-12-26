/** Scanner une batterie (ticket 026), dans la vraie appli et sur une vraie base ; la caméra est simulée. */
import { router } from 'expo-router';
import { act, fireEvent, screen, waitFor } from 'expo-router/testing-library';
import { AccessibilityInfo, AppState, Dimensions, Linking, type AppStateStatus } from 'react-native';

import type { NouvelleBatterie } from '@/donnees/depots/batteries';
import type { EtatBatterie } from '@/domaine/modele/batterie';
import fr from '@/i18n/fr.json';
import * as rappels from '@/rappels';
import { JETONS } from '@/ui/theme';

import { enEspacesSimples } from '../jeux/textes';
import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { lancerAppli, ouvrirEcran, prechargerAppli, simulerVersionDiffusee, styleDe } from './lancer-appli';

const mockStockage = new Map<string, string>();
jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: {
    getItemSync: jest.fn((cle: string) => mockStockage.get(cle) ?? null),
    setItemSync: jest.fn((cle: string, valeur: string) => void mockStockage.set(cle, valeur)),
    removeItemSync: jest.fn((cle: string) => mockStockage.delete(cle)),
    getAllKeysSync: jest.fn(() => [...mockStockage.keys()]),
  },
}));
const mockVibrer = jest.fn();
jest.mock('expo-haptics', () => ({ ImpactFeedbackStyle: { Medium: 'medium' }, impactAsync: async () => mockVibrer() }));
const mockCamera: {
  permission: { status: string; granted: boolean };
  reponse: { status: string; granted: boolean };
  props?: { onBarcodeScanned: (lu: { data: string }) => void; onMountError: () => void; enableTorch: boolean };
  demandes: number;
} = { permission: { status: 'granted', granted: true }, reponse: { status: 'granted', granted: true }, demandes: 0 };
jest.mock('expo-camera', () => {
  const React = jest.requireActual('react');
  return {
    CameraView: (props: never) => {
      React.useEffect(() => {
        mockCamera.props = props;
        return () => void (mockCamera.props = undefined);
      });
      return null;
    },
    useCameraPermissions: () => {
      const [permission, setPermission] = React.useState(mockCamera.permission);
      const relire = React.useCallback(async () => setPermission(mockCamera.permission), []);
      const demander = React.useCallback(async () => {
        mockCamera.demandes += 1;
        mockCamera.permission = mockCamera.reponse;
        setPermission(mockCamera.reponse);
      }, []);
      return [permission, demander, relire];
    },
  };
});

const { bat, commun, cat } = fr;
const SCANNER = '/batteries/scanner';
const ACCORDEE = { status: 'granted', granted: true };
const REFUSEE = { status: 'denied', granted: false };
const JAMAIS = { status: 'undetermined', granted: false };
let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const appuyer = async (nom: string | RegExp) => fireEvent.press(await screen.findByRole('button', { name: nom }));
const creer = async (etat?: EtatBatterie, plus: Partial<NouvelleBatterie> = {}) => {
  const { id } = await donnees.depots.batteries.creer({ numero: 'B-03', code: 'ABCD2345', s: 6, capacite_mah: 1300, ...plus });
  if (etat) await donnees.depots.batteries.changerEtat(id, etat);
  return id;
};
const viser = () => waitFor(() => expect(mockCamera.props).toBeDefined());
/** Lu plusieurs fois de suite, comme par une vraie caméra. */
const scanner = async (contenu: string, fois = 5) => {
  await viser();
  const { onBarcodeScanned } = mockCamera.props!;
  await act(async () => {
    for (let n = 0; n < fois; n += 1) onBarcodeScanned({ data: contenu });
  });
};
const boutons = () => screen.getAllByRole('button').map((b) => enEspacesSimples(b.props.accessibilityLabel as string));
const revenir = () =>
  act(async () => jest.mocked(AppState.addEventListener).mock.calls.forEach(([, ecouter]) => ecouter('active' as AppStateStatus)));

prechargerAppli('/batteries', SCANNER, '/batteries/x', '/batteries/x/etat', '/batteries/ajouter');
beforeEach(async () => {
  mockStockage.clear();
  mockVibrer.mockClear();
  Object.assign(mockCamera, { permission: ACCORDEE, reponse: ACCORDEE, props: undefined, demandes: 0 });
  donnees = await nouvelleBase();
  jest.spyOn(AppState, 'addEventListener').mockClear().mockImplementation(() => ({ remove: () => {} }) as never);
  jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockClear().mockImplementation(() => {});
  jest.spyOn(rappels, 'replanifierRappels').mockResolvedValue({ autorise: true, planifies: 0, illisibles: [] });
  Dimensions.set({ window: { width: 412, height: 2000, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

it('depuis la liste : « Scanner », le code, la fiche ; le retour mène à la liste', async () => {
  await creer();
  await lancerAppli();
  const bouton = await screen.findByRole('button', { name: bat.liste.scanner });
  expect(styleDe(bouton).minHeight).toBe(64);
  await fireEvent.press(bouton);
  expect(await screen.findByRole('header', { name: bat.scan.viser })).toBeTruthy();
  await scanner('AFPV:B:ABCD2345');
  expect(await screen.findByRole('header', { name: 'B-03' })).toBeTruthy();
  expect(mockVibrer).toHaveBeenCalledTimes(1);
  expect(mockCamera.props).toBeUndefined();
  await appuyer(bat.liste.titre);
  expect(await screen.findByText(bat.avertissement.general)).toBeTruthy();
});

describe('« Scanner » dans la liste (057)', () => {
  const leScanner = () => screen.queryByRole('button', { name: bat.liste.scanner });
  /** Écrit ce que l'appli n'écrirait pas. */
  const rendreIllisible = async (id: string) => {
    await donnees.base.executerScript('PRAGMA ignore_check_constraints = ON');
    await donnees.base.executer("UPDATE batterie SET etat = 'fondue' WHERE id = ?", [id]);
  };

  it('aucune batterie : absent, sa place reste vide, et la caméra n’est pas demandée', async () => {
    Object.assign(mockCamera, { permission: JAMAIS });
    await lancerAppli();
    await screen.findByText(bat.liste.vide);
    expect(leScanner()).toBeNull();
    expect(screen.getByRole('button', { name: commun.ajouter })).toBeTruthy();
    expect(styleDe(screen.getByTestId('place-scanner')).height).toBe(64);
    expect(mockCamera.demandes).toBe(0);
  });

  it('aucune batterie, police agrandie : un seul « Ajouter », fixe en bas, hors de ce qui défile', async () => {
    Dimensions.set({ window: { width: 320, height: 640, scale: 2, fontScale: 2 } });
    await lancerAppli();
    const phrase = await screen.findByText(bat.liste.vide);
    const [ajouter, ...autres] = screen.getAllByRole('button', { name: commun.ajouter });
    expect(autres).toEqual([]);
    const defile = (element: typeof phrase | null): boolean => element !== null && (element.type === 'RCTScrollView' || defile(element.parent));
    expect([defile(phrase), defile(ajouter)]).toEqual([true, false]);
    expect(leScanner()).toBeNull();
    expect(screen.queryByTestId('place-scanner')).toBeNull();
    await fireEvent.press(ajouter);
    expect(await screen.findByRole('header', { name: bat.ajout.titre })).toBeTruthy();
  });

  it.each([undefined, 'a_surveiller', 'gonflee', 'retiree', 'illisible'] as const)('une seule batterie, %s : là, en bouton principal', async (etat) => {
    const id = await creer(etat === 'illisible' ? undefined : etat);
    if (etat === 'illisible') await rendreIllisible(id);
    await lancerAppli();
    await screen.findByText(bat.avertissement.general);
    const principal = styleDe(screen.getByRole('button', { name: bat.liste.scanner })).backgroundColor;
    expect(principal).toBe(JETONS.nuit.couleurs.accent);
    expect(screen.queryByTestId('place-scanner')).toBeNull();
  });

  it('pendant la lecture, puis après une erreur : là', async () => {
    const echouer: (() => void)[] = [];
    jest.spyOn(donnees.depots.batteries, 'lister').mockImplementation(() => new Promise((_, ko) => echouer.push(() => ko(new Error('panne')))));
    await lancerAppli();
    expect(await screen.findByRole('button', { name: bat.liste.scanner })).toBeTruthy();
    expect(screen.queryByText(bat.liste.vide)).toBeNull();
    await act(async () => echouer.forEach((echec) => echec()));
    expect(await screen.findByText(bat.liste.erreur)).toBeTruthy();
    expect(leScanner()).toBeTruthy();
  });

  it('dernière batterie supprimée, puis une nouvelle : il part, puis revient', async () => {
    const id = await creer();
    await lancerAppli();
    await screen.findByText(bat.avertissement.general);
    await donnees.depots.batteries.supprimer(id);
    await revenir();
    expect(await screen.findByText(bat.liste.vide)).toBeTruthy();
    expect(leScanner()).toBeNull();
    await creer();
    await revenir();
    expect(await screen.findByText(bat.avertissement.general)).toBeTruthy();
    expect(leScanner()).toBeTruthy();
  });
});

it.each(['https://example.com/AFPV:B:ABCD2345', 'AFPV:B:ABCD234', 'AFPV:B:abcd2345', 'ABCD2345'])(
  '« %s » : refusé, rien d’ouvert, et le scanner lit encore le suivant',
  async (contenu) => {
    const ouvrir = jest.spyOn(Linking, 'openURL');
    await creer();
    await ouvrirEcran(SCANNER);
    await scanner(contenu);
    expect(await screen.findByText(bat.scan.autre_code)).toBeTruthy();
    expect(ouvrir).not.toHaveBeenCalled();
    expect(mockVibrer).not.toHaveBeenCalled();
    await scanner('AFPV:B:ABCD2345');
    expect(await screen.findByRole('header', { name: 'B-03' })).toBeTruthy();
  },
);

it('police × 2 : le code étranger prend la place de la consigne, l’image reste à l’écran', async () => {
  Dimensions.set({ window: { width: 320, height: 640, scale: 2, fontScale: 2 } });
  await ouvrirEcran(SCANNER);
  await scanner('https://example.com');
  expect(await screen.findByText(bat.scan.autre_code)).toBeTruthy();
  expect(screen.queryByText(bat.scan.viser)).toBeNull();
  expect(mockCamera.props).toBeDefined();
  expect(screen.getByText(bat.scan.liste)).toBeTruthy();
});

it('gonflée : l’avertissement avant le numéro, aucun « +1 cycle »', async () => {
  await creer('gonflee');
  await ouvrirEcran(SCANNER);
  await scanner('AFPV:B:ABCD2345');
  expect(await screen.findByText(bat.scan.gonflee.resume)).toBeTruthy();
  expect(screen.getAllByRole('header').slice(0, 2).map((h) => enEspacesSimples(h.props.children))).toEqual([bat.etat['gonflee.badge'], 'B-03']);
  expect(screen.queryByText(bat.fiche.bouton_cycle)).toBeNull();
});

it('état illisible : choix de l’état, jamais « inconnu » ni « +1 cycle »', async () => {
  const id = await creer();
  await donnees.base.executerScript('PRAGMA ignore_check_constraints = ON');
  await donnees.base.executer("UPDATE batterie SET etat = 'neuve' WHERE id = ?", [id]);
  await ouvrirEcran(SCANNER);
  await scanner('AFPV:B:ABCD2345');
  expect(await screen.findByText(bat.illisible.texte)).toBeTruthy();
  expect(screen.queryByText(bat.scan.inconnu)).toBeNull();
  expect(screen.queryByText(bat.fiche.bouton_cycle)).toBeNull();
});

describe('lecteur d’écran, à l’ouverture par scan', () => {
  const ouvrirParScan = async (lu = true) => {
    jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(lu);
    const viserElement = jest.spyOn(AccessibilityInfo, 'sendAccessibilityEvent').mockClear().mockImplementation(() => {});
    const dire = jest.spyOn(AccessibilityInfo, 'announceForAccessibilityWithOptions').mockClear().mockImplementation(() => {});
    await ouvrirEcran(SCANNER);
    await scanner('AFPV:B:ABCD2345');
    await screen.findByRole('header', { name: 'B-03' });
    await act(async () => void jest.advanceTimersByTime(1000));
    return {
      dits: dire.mock.calls.map(([texte]) => enEspacesSimples(texte)),
      vises: viserElement.mock.calls.map(([element]) => (element as unknown as { props: Record<string, unknown> }).props),
    };
  };

  it('bonne : la batterie est dite, le curseur va sur « +1 cycle », une seule fois', async () => {
    const id = await creer();
    await donnees.depots.batteries.marquerChargee(id, new Date().toISOString());
    const { dits, vises } = await ouvrirParScan();
    expect(dits).toEqual(["Batterie B-03, Bonne, Chargée aujourd'hui, 0 cycle"]);
    expect(vises.map((props) => props.accessibilityLabel)).toEqual(['+1 cycle. Batterie B-03, 0 cycle.']);
    await appuyer(/^\+1 cycle/);
    await screen.findByText(/^Cycle 1 noté/);
    await act(async () => void jest.advanceTimersByTime(1000));
    expect(AccessibilityInfo.sendAccessibilityEvent).toHaveBeenCalledTimes(1);
  });

  it.each([['gonflee', bat.etat['gonflee.badge']], ['retiree', bat.etat.retiree]] as const)(
    '%s : l’avertissement d’abord, curseur dessus',
    async (etat, titre) => {
      await creer(etat);
      const { dits, vises } = await ouvrirParScan();
      expect(dits).toEqual([enEspacesSimples(`${bat.scan[etat].resume} Batterie B-03, ${titre}, 0 cycle`)]);
      expect(vises.map((props) => props.children)).toHaveLength(1);
      expect(enEspacesSimples(vises[0].children as string)).toBe(titre);
    },
  );

  it('éteint : rien', async () => {
    await creer();
    expect(await ouvrirParScan(false)).toEqual({ dits: [], vises: [] });
  });
});

describe('code inconnu', () => {
  it('« Rescanner » relit ; batterie supprimée depuis : inconnue aussi', async () => {
    const id = await creer();
    await donnees.depots.batteries.supprimer(id);
    await ouvrirEcran(SCANNER);
    await scanner('AFPV:B:ABCD2345');
    expect(await screen.findByRole('header', { name: bat.scan.inconnu })).toBeTruthy();
    expect(screen.getByText(bat.scan['inconnu.aide'])).toBeTruthy();
    expect(mockCamera.props).toBeUndefined();
    await creer();
    await appuyer(bat.scan.rescanner);
    await scanner('AFPV:B:ABCD2345');
    expect(await screen.findByRole('header', { name: 'B-03' })).toBeTruthy();
  });

  it('sauvegarde cachée : l’import n’est pas proposé', async () => {
    simulerVersionDiffusee('batteries');
    await ouvrirEcran(SCANNER);
    await scanner('AFPV:B:ABCD2345');
    await screen.findByText(bat.scan.inconnu);
    expect(screen.queryByText(bat.scan['inconnu.aide'])).toBeNull();
  });

  it('« Créer une batterie » : une seule, avec ce code ; un nouveau scan l’ouvre', async () => {
    const ajout = JSON.stringify({ version: 1, saisie: { nombre: 3, numero: 'Z-1', debut: 'Z-', s: '4', capacite: '', chimie: null, nom: '', c: '', marque: '', achat: '', prix: '', poids: '' } });
    mockStockage.set('brouillon.batterie.ajout', ajout);
    const premier = await ouvrirEcran(SCANNER);
    await scanner('AFPV:B:NEUF2345');
    await appuyer(bat.scan.creer);
    expect(await screen.findByText(bat.ajout.numero_etiquette)).toBeTruthy();
    expect(screen.queryByText(bat.ajout.nombre)).toBeNull();
    expect(screen.queryByText(fr.perso.brouillon)).toBeNull();
    expect(screen.getByLabelText(bat.ajout.numero).props.value).toBe('B-01');
    await fireEvent.changeText(screen.getByLabelText(bat.ajout.numero), 'B-21');
    await fireEvent.changeText(screen.getByLabelText(`${cat.champ.s}, S`), '6');
    await fireEvent.changeText(screen.getByLabelText(`${cat.champ.capacite_mah}, mAh`), '1300');
    await appuyer(bat.ajout.enregistrer_one);
    expect(await screen.findByText('Batterie B-21 ajoutée')).toBeTruthy();
    // Elle a déjà son étiquette : rien à imprimer (061).
    expect(screen.queryByText(bat.ajout.creer_qr)).toBeNull();
    expect(await screen.findByText(bat.avertissement.general)).toBeTruthy();
    expect((await donnees.depots.batteries.lister()).lignes.map(({ numero, code }) => [numero, code])).toEqual([['B-21', 'NEUF2345']]);
    expect(mockStockage.get('brouillon.batterie.ajout')).toBe(ajout);
    expect([...mockStockage.keys()].filter((cle) => cle.includes('etiquette'))).toEqual([]);
    await premier.unmount();
    await ouvrirEcran(SCANNER);
    await scanner('AFPV:B:NEUF2345');
    expect(await screen.findByRole('header', { name: 'B-21' })).toBeTruthy();
  });

  it('adresse d’un code qui a déjà sa batterie : sa fiche, pas un deuxième ajout', async () => {
    await creer();
    await ouvrirEcran('/batteries/ajouter?code=ABCD2345');
    expect(await screen.findByRole('header', { name: 'B-03' })).toBeTruthy();
  });
});

it('base en panne : le dit, « Réessayer » relit ; jamais « inconnu »', async () => {
  await creer();
  await ouvrirEcran(SCANNER);
  mettreEnPanne();
  await scanner('AFPV:B:ABCD2345');
  expect(await screen.findByText(bat.liste.erreur)).toBeTruthy();
  mettreEnPanne(false);
  await appuyer(commun.reessayer);
  await scanner('AFPV:B:ABCD2345');
  expect(await screen.findByRole('header', { name: 'B-03' })).toBeTruthy();
});

describe('caméra', () => {
  it('jamais demandée : question posée à l’ouverture, une seule fois', async () => {
    Object.assign(mockCamera, { permission: JAMAIS });
    await creer();
    await lancerAppli();
    await screen.findByText(bat.avertissement.general);
    expect(mockCamera.demandes).toBe(0);
    await appuyer(bat.liste.scanner);
    await viser();
    expect(mockCamera.demandes).toBe(1);
  });

  it('refusée : réglages ou liste ; accordée dans les réglages, le scanner marche au retour', async () => {
    Object.assign(mockCamera, { permission: JAMAIS, reponse: REFUSEE });
    const reglages = jest.spyOn(Linking, 'openSettings').mockResolvedValue();
    await ouvrirEcran(SCANNER);
    expect(await screen.findByText(bat.scan.camera_refusee)).toBeTruthy();
    expect(boutons().slice(-2)).toEqual([bat.scan.ouvrir_reglages, bat.scan.liste]);
    await appuyer(bat.scan.ouvrir_reglages);
    expect(reglages).toHaveBeenCalledTimes(1);
    mockCamera.permission = ACCORDEE;
    await revenir();
    await viser();
    expect(mockCamera.demandes).toBe(1);
  });

  it.each(['refusée', 'en panne'])('%s : « Choisir dans la liste » marche', async (cas) => {
    if (cas === 'refusée') Object.assign(mockCamera, { permission: REFUSEE });
    await creer();
    await ouvrirEcran(SCANNER);
    if (cas === 'en panne') {
      await viser();
      await act(async () => mockCamera.props!.onMountError());
      expect(await screen.findByText(bat.scan.camera_erreur)).toBeTruthy();
    }
    await appuyer(bat.scan.liste);
    expect(await screen.findByText(bat.avertissement.general)).toBeTruthy();
  });

  it('en panne, puis « Réessayer »', async () => {
    await ouvrirEcran(SCANNER);
    await viser();
    await act(async () => mockCamera.props!.onMountError());
    await appuyer(commun.reessayer);
    await viser();
  });

  it('un écran posé par-dessus : caméra éteinte, rallumée au retour', async () => {
    await ouvrirEcran(SCANNER);
    await viser();
    await act(async () => router.push('/batteries/ajouter'));
    await waitFor(() => expect(mockCamera.props).toBeUndefined());
    await act(async () => router.back());
    await viser();
  });

  it('lampe : allumée, puis éteinte', async () => {
    await ouvrirEcran(SCANNER);
    await viser();
    await appuyer(bat.scan['lampe.allumer_a11y']);
    expect(mockCamera.props!.enableTorch).toBe(true);
    await appuyer(bat.scan['lampe.eteindre_a11y']);
    expect(mockCamera.props!.enableTorch).toBe(false);
  });
});

it('version diffusée : caché', async () => {
  simulerVersionDiffusee();
  await ouvrirEcran(SCANNER).catch(() => {});
  expect(screen.queryByText(bat.scan.viser)).toBeNull();
  expect(mockCamera.props).toBeUndefined();
});
