/**
 * Revue de BUG-032. `navigate` garde la page du dessus quand seuls des paramètres hors du chemin changent. Deux boutons
 * différents touchés très vite : la page affichée est exactement celle de son adresse, ouverte à neuf. Puis la batterie
 * à l'état illisible, et deux batteries scannées à la suite.
 */
import { router } from 'expo-router';
import { act, fireEvent, screen, waitFor } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import type { Role } from '@/donnees/types';
import fr from '@/i18n/fr.json';
import { construireContenuQr } from '@/qr/contenu';
import { validerBuild } from '@/quads/validation';

import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli } from './lancer-appli';

const mockStockage = new Map<string, string>();
const mockCamera: { lire?: (lu: { data: string }) => void } = {};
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
jest.mock('expo-camera', () => ({
  CameraView: ({ onBarcodeScanned }: { onBarcodeScanned?: (lu: { data: string }) => void }) => {
    mockCamera.lire = onBarcodeScanned;
    return null;
  },
  useCameraPermissions: () => [{ status: 'granted', granted: true, canAskAgain: true }, async () => {}, async () => {}],
}));

const { bat } = fr;
const PIECES: Partial<Record<Role, string>> = {
  chassis: 'chassis-tbs-source-one-v6-5po', moteur: 'moteur-iflight-xing2-2207-1855kv', helice: 'helice-gemfan-hurricane-mck-51466-3',
  fc: 'fc-speedybee-f405-v4-30x30', esc: 'esc-speedybee-bls-55a-30x30', batterie: 'batterie-tattu-r-line-v6-6s-1300-160c-st',
};
const CODES = ['K7M2Q9XA', 'K7M2Q9XB', 'K7M2Q9XC'];
type Element = ReturnType<typeof screen.getByRole>;

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let ids: { builds: string[]; quad: string; divers: string; batteries: string[] };

/** Toujours les mêmes identifiants : une page se compare à elle-même, ouverte sur une autre base. */
async function preparer() {
  mockStockage.clear();
  donnees = await nouvelleBase();
  const { depots } = donnees;
  const builds: string[] = [];
  for (const nom of ['Alpha', 'Bravo']) {
    const { id } = await depots.builds.creer({ nom });
    for (const [role, ref_id] of Object.entries(PIECES)) await depots.builds.poserPiece(id, { role: role as Role, ref_type: 'catalogue', ref_id, quantite: 1 });
    for (const libelle_divers of ['GoPro', 'Sangle']) await depots.builds.poserPiece(id, { role: 'divers', libelle_divers, poids_divers_g: 20, quantite: 1 });
    builds.push(id);
  }
  const quad = (await validerBuild(depots, builds[0], { nom: 'Hibou', date_construction: null }))!;
  const divers = (await depots.quads.listerPieces(quad)).lignes.find(({ role }) => role === 'divers')!.id;
  const batteries: string[] = [];
  for (const [n, code] of CODES.entries()) {
    const { id } = await depots.batteries.creer({ numero: `B-0${n + 1}`, code, s: 6, capacite_mah: 1300 });
    await depots.batteriesQuads.associer(id, quad);
    batteries.push(id);
  }
  ids = { builds, quad, divers, batteries };
}
const laisserFaire = () =>
  act(async () => {
    for (let n = 0; n < 60; n += 1) await Promise.resolve();
  });
const boutons = () => screen.queryAllByRole('button');
const nomDe = (e: Element) => String(e.props.accessibilityLabel ?? '');
const vue = () => ({
  titres: screen.queryAllByRole('header').map((e) => String(e.props.children)),
  saisies: screen.queryAllByLabelText(/./).filter((e) => e.props.onChangeText).map((e) => `${nomDe(e)} = ${e.props.value}`),
  boutons: boutons().map(nomDe),
});

prechargerAppli('/builds', '/batteries', '/atelier');
beforeEach(async () => {
  Dimensions.set({ window: { width: 412, height: 4000, scale: 2, fontScale: 1 } });
  await preparer();
});

describe('deux boutons différents touchés très vite : la page est celle de son adresse', () => {
  const PAGES: Record<string, () => string> = {
    build: () => `/build/${ids.builds[0]}`,
    comparaison: () => `/build/${ids.builds[0]}/comparer/${ids.builds[1]}`,
    résultats: () => `/build/${ids.builds[0]}/resultats`,
    quad: () => `/quad/${ids.quad}`,
    'divers d’un quad': () => `/quad/${ids.quad}/piece/${ids.divers}`,
    batteries: () => '/batteries',
  };
  /** Écrivent, ou changent le thème : l'écran neuf serait différent sans défaut. */
  const ECARTES = /^Passer en mode|cycle|^Retirer/;

  it.each(Object.keys(PAGES))('%s', async (page) => {
    const depart = PAGES[page]();
    let compares = 0;
    for (let n = 0; n < 12; n += 1) {
      await preparer();
      const rendu = await ouvrirEcran(depart);
      await laisserFaire();
      const possibles = boutons().filter((e) => e.props.onClick && !ECARTES.test(nomDe(e)));
      // Des paires réparties, la même à chaque lancement.
      const deux = [possibles[(n * 5) % possibles.length], possibles[(n * 7 + 3) % possibles.length]];
      const appuis = deux.map((e) => e.props.onClick);
      for (const appui of appuis) await act(async () => appui({ persist() {}, nativeEvent: {} }));
      await laisserFaire();
      const chemin = rendu.getPathname();
      if (chemin !== depart) {
        const hors = Object.entries(rendu.getSearchParams()).filter(([, valeur]) => !chemin.split('/').includes(String(valeur)));
        const adresse = `${chemin}?${hors.map(([cle, valeur]) => `${cle}=${encodeURIComponent(String(valeur))}`).join('&')}`;
        const vu = vue();
        await screen.unmount();
        await preparer();
        await ouvrirEcran(adresse);
        await laisserFaire();
        expect({ deux: deux.map(nomDe), adresse, ...vu }).toEqual({ deux: deux.map(nomDe), adresse, ...vue() });
        compares += 1;
      }
      await screen.unmount();
    }
    expect(compares).toBeGreaterThan(5);
  }, 30_000);
});

it('état illisible, depuis un quad : l’état choisi, un retour ramène au quad, puis la fiche s’ouvre', async () => {
  const [id] = ids.batteries;
  await donnees.base.executerScript(`PRAGMA ignore_check_constraints = ON; UPDATE batterie SET etat = 'bizarre' WHERE id = '${id}'; PRAGMA ignore_check_constraints = OFF`);
  const rendu = await ouvrirEcran(`/quad/${ids.quad}`);
  await fireEvent.press(await screen.findByRole('button', { name: /B-01/ }));
  await waitFor(() => expect(rendu.getPathname()).toBe(`/batteries/${id}/etat`));
  await fireEvent.press(await screen.findByRole('radio', { name: bat.etat.bonne }));
  await laisserFaire();
  expect((await donnees.depots.batteries.lire(id))!.etat).toBe('bonne');
  await act(async () => router.back());
  expect(rendu.getPathname()).toBe(`/quad/${ids.quad}`);
  await laisserFaire();
  await fireEvent.press(await screen.findByRole('button', { name: /^Batterie B-01, Bonne/ }));
  await waitFor(() => expect(rendu.getPathname()).toBe(`/batteries/${id}`));
});

it('deux batteries scannées à la suite, la première déjà ouverte dessous : le cycle va à la seconde', async () => {
  const [a, b] = ids.batteries;
  const rendu = await ouvrirEcran('/batteries');
  const scanner = async (code: string, id: string) => {
    await act(async () => router.navigate('/batteries/scanner'));
    await laisserFaire();
    await act(async () => mockCamera.lire!({ data: construireContenuQr(code) }));
    await laisserFaire();
    expect(rendu.getPathname()).toBe(`/batteries/${id}`);
  };
  await scanner(CODES[0], a);
  await scanner(CODES[1], b);
  jest.setSystemTime(Date.now() + 2000);
  await fireEvent.press(await screen.findByRole('button', { name: /^Ajouter un cycle\. Batterie B-02/ }));
  await laisserFaire();
  const { lignes } = await donnees.depots.batteries.lister();
  expect(lignes.map(({ numero, nombre_cycles }) => `${numero} ${nombre_cycles}`).sort()).toEqual(['B-01 0', 'B-02 1', 'B-03 0']);
  await act(async () => router.back());
  expect(rendu.getPathname()).toBe(`/batteries/${a}`);
  await screen.findByRole('button', { name: /^Ajouter un cycle\. Batterie B-01/ });
});
