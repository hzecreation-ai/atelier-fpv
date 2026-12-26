/**
 * Accessibilité de chaque écran, dans la vraie appli et sur une vraie base (033, point 3). Un écran ajouté à `app/` sans sa
 * ligne dans `tests/jeux/ecrans.ts` fait échouer le premier test.
 */
import { act, fireEvent, screen } from 'expo-router/testing-library';
import { AccessibilityInfo, AppState, Dimensions } from 'react-native';

import type { Apparence } from '@/ui/theme/jetons';

import { remplirAtelierComplet, type Ids } from '../jeux/atelier-complet';
import { ECRANS, type EtatEcran } from '../jeux/ecrans';
import reference from '../sauvegarde/reference-v1.json';
import { auditer, SANS_TITRE } from './audit-accessibilite';
import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli, styleDe } from './lancer-appli';

const mockStockage = new Map<string, string>();
const mockEtat: { camera?: string; notifications?: string; fichier: string; lire?: (lu: { data: string }) => void } = { fichier: '' };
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
jest.mock('expo-haptics', () => ({ ImpactFeedbackStyle: { Medium: 'medium' }, impactAsync: async () => {} }));
jest.mock('expo-camera', () => ({
  CameraView: ({ onBarcodeScanned }: { onBarcodeScanned: (lu: { data: string }) => void }) => {
    mockEtat.lire = onBarcodeScanned;
    return null;
  },
  useCameraPermissions: () => {
    const granted = mockEtat.camera !== 'refusee';
    return [{ status: granted ? 'granted' : 'denied', granted }, async () => {}, async () => {}];
  },
}));
jest.mock('@/rappels', () => ({
  suivreOuvertures: () => () => {},
  noterImport: () => {},
  replanifierRappels: async () => ({ autorise: true, planifies: 0, illisibles: [] }),
  rappelsAJour: () => true,
  suivreMisesAJour: () => () => {},
}));
jest.mock('@/rappels/autorisation', () => ({
  lireAutorisation: async () => mockEtat.notifications ?? 'accordee',
  demanderAutorisation: async () => 'accordee',
}));
jest.mock('@/sauvegarde/fichiersExpo', () => {
  const { creerFichiersSauvegarde } = jest.requireActual('@/sauvegarde/fichiers');
  const mockTelephone = {
    listerExports: () => [],
    choisir: async () => 'copie',
    taille: () => mockEtat.fichier.length,
    lire: async () => mockEtat.fichier,
    effacerCopie: () => {},
    effacerCopiesOubliees: () => {},
  };
  return { fichiersExpo: mockTelephone, fichiersSauvegarde: creerFichiersSauvegarde(mockTelephone, { planifier: () => {} }) };
});

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { readdirSync } = require('fs') as { readdirSync(chemin: string, options: { recursive: true; encoding: 'utf8' }): string[] };

/** Sans écran à eux : cadres de navigation, et ouverture de l'appli, qui renvoie au premier onglet. */
const SANS_ECRAN = /(^|\/)_layout$|^index$/;
const FORMATS = [
  ['nuit', 412, 1],
  ['terrain', 320, 2],
] as const satisfies readonly (readonly [Apparence, number, number])[];

/** Adresses que sert un fichier de `app/`. Une licence porte le nom de son paquet, qui peut contenir « / ». */
const adressesDe = (ecran: string) =>
  new RegExp(`^/${ecran.replace(/\(.*?\)\//g, '').replace(/\/index$/, '').replace('[cle]', '.+').replace(/\[.*?\]/g, '[^/]+')}$`);
/** Début d'un nom lu ; toute espace y vaut une espace insécable. */
const debute = (debut: string) => new RegExp(`^${debut.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s/g, '\\s')}`);

async function montrer({ adresse, gestes = [], vide, panne, camera, notifications, fichier }: EtatEcran, apparence: Apparence) {
  Object.assign(mockEtat, { camera, notifications, fichier: fichier === 'abime' ? '{' : JSON.stringify({ ...reference, photos: {} }) });
  mockStockage.set('apparence', apparence);
  const { depots, base } = await nouvelleBase({ vraieHeure: true });
  const ids = vide ? ({} as Ids) : await remplirAtelierComplet(depots, base);
  mettreEnPanne(panne === true);
  await ouvrirEcran(adresse(ids));
  for (const geste of gestes) {
    if ('qr' in geste) await act(async () => mockEtat.lire?.({ data: geste.qr }));
    else if ('champ' in geste) await fireEvent.changeText((await screen.findAllByLabelText(debute(geste.champ))).at(-1)!, geste.texte);
    else await fireEvent.press((await screen.findAllByRole(geste.role ?? 'button', { name: debute(geste.appui) })).at(-1)!);
  }
  await act(async () => {
    for (let n = 0; n < 40; n += 1) await Promise.resolve();
  });
}

prechargerAppli('/plus/catalogue', '/batteries', '/builds');
beforeEach(() => {
  mockStockage.clear();
  jest.spyOn(AppState, 'addEventListener').mockImplementation(() => ({ remove: () => {} }) as never);
  jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

it('chaque écran de `app/` a sa ligne dans `ECRANS`, et aucune ligne n’est périmée', () => {
  const fichiers = readdirSync(`${process.cwd()}/app`, { recursive: true, encoding: 'utf8' })
    .filter((nom) => nom.endsWith('.tsx'))
    .map((nom) => nom.replace(/\\/g, '/').replace(/\.tsx$/, ''))
    .filter((nom) => !SANS_ECRAN.test(nom));
  expect(Object.keys(ECRANS).sort()).toEqual(fichiers.sort());
});

describe.each(FORMATS)('%s, largeur %i, police × %i', (apparence, width, fontScale) => {
  beforeEach(() => Dimensions.set({ window: { width, height: 915, scale: 2, fontScale } }));

  it.each(Object.entries(ECRANS).flatMap(([ecran, etats]) => etats.map((etat) => [ecran, etat.nom, etat] as const)))(
    '%s, %s',
    async (ecran, _nom, etat) => {
      await montrer(etat, apparence);
      expect((screen as typeof screen & { getPathname(): string }).getPathname()).toMatch(adressesDe(ecran));
      const permis = etat.sansTitre === undefined ? [] : [SANS_TITRE];
      expect(auditer(screen.root!, apparence).filter((defaut) => !permis.includes(defaut))).toEqual([]);
    },
    20_000,
  );
});

describe('défauts corrigés', () => {
  const etatDe = (ecran: string, nom: string) => ECRANS[ecran]!.find((etat) => etat.nom === nom)!;

  it('BUG-034 : « Choisir » et « Retirer du build » restent à 8 au moins l’un de l’autre, même l’un sous l’autre', async () => {
    await montrer(etatDe('build/[id]/valider', 'pièce introuvable'), 'nuit');
    const { rowGap, gap } = styleDe(screen.getByRole('button', { name: 'Choisir : châssis' }).parent!);
    expect(Number(rowGap ?? gap ?? 0)).toBeGreaterThanOrEqual(8);
  });

  it.each([
    ['(onglets)/batteries', 'rappels coupés, tri ouvert'],
    ['(onglets)/plus/index', 'rempli'],
    ['(onglets)/plus/sauvegarde', 'rempli'],
    ['batteries/[id]/etat', 'bonne'],
    ['catalogue/[categorie]', 'filtre ouvert'],
    ['catalogue/ajouter', 'erreurs'],
  ])('BUG-036 : les choix de %s (%s) forment un groupe nommé', async (ecran, nom) => {
    await montrer(etatDe(ecran, nom), 'nuit');
    const groupes = screen.root!.queryAll(({ props }) => props.accessibilityRole === 'radiogroup');
    expect(groupes.length).toBeGreaterThan(0);
    expect(groupes.map(({ props }) => props.accessibilityLabel ?? '')).not.toContain('');
  });

  it('BUG-036 : l’échec de la lecture est annoncé quand il remplace l’écran', async () => {
    const annoncer = jest.spyOn(AccessibilityInfo, 'announceForAccessibilityWithOptions').mockClear();
    await montrer(etatDe('(onglets)/batteries', 'erreur'), 'nuit');
    const texte = screen.getAllByRole('header').at(-1)!.props.children;
    expect(texte).toMatch(/batteries/);
    expect(annoncer.mock.calls.filter(([dit]) => dit === texte)).toHaveLength(1);
  });
});
