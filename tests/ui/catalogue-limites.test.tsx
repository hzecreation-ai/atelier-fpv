/** Cas limites des écrans du catalogue (revue du ticket 013) : recherche, stockage en panne, liens directs, retours. */
import { fireEvent, screen } from 'expo-router/testing-library';
import Storage from 'expo-sqlite/kv-store';
import { Dimensions, Linking } from 'react-native';

import * as chargeur from '@/catalogue/chargeur';
import { fichierFictif, moteurFictif } from '@/catalogue/pieces-de-test';
import fr from '@/i18n/fr.json';
import { CLE_TAILLE } from '@/ui/catalogue/taille';

import './donnees-appli'; // dès le départ : il ajoute un `beforeAll`
import { onglets, ouvrirEcran, prechargerAppli, simulerVersionDiffusee } from './lancer-appli';

const mockStockage = new Map<string, string>();
jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: {
    getItemSync: jest.fn((cle: string) => mockStockage.get(cle) ?? null),
    setItemSync: jest.fn((cle: string, valeur: string) => void mockStockage.set(cle, valeur)),
    removeItemSync: jest.fn((cle: string) => mockStockage.delete(cle)),
  },
}));

const reel = chargeur.chargerCatalogue();
const XING = '/catalogue/piece/moteur-iflight-xing2-2306-1755kv';
const FICHIER = fichierFictif([
  moteurFictif({ id: 'm-1', nom: 'Éclair (V2) 5.1" [A+B]', classes: ['5po'] }),
  moteurFictif({ id: 'm-2', nom: 'Ambre 1103', marque: 'Martinet', classes: ['75mm'] }),
]);

const appuyer = async (nom: string | RegExp) => fireEvent.press(await screen.findByRole('button', { name: nom }));
const chercher = async (texte: string) => fireEvent.changeText(screen.getByLabelText(fr.cat.recherche), texte);
const pieces = () => screen.queryAllByRole('button', { name: /, 30 grammes$/ });

prechargerAppli('/plus/catalogue', '/catalogue/moteur', XING);
beforeEach(() => {
  mockStockage.clear();
  Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

describe('recherche', () => {
  beforeEach(() => {
    jest.spyOn(chargeur, 'chargerCatalogue').mockReturnValue(chargeur.creerCatalogue([FICHIER]));
  });

  it.each([
    ['(v2)', 1],
    ['[a+b]', 1],
    ['5.1"', 1],
    ['.*', 0],
    ['\\', 0],
    ['  AMBRE   1103  ', 1],
    ['1103 martinet ambre', 1],
    ['e\u0301clair', 1],
    ['a'.repeat(5000), 0],
  ])('« %s » : lu comme du texte, sans erreur', async (texte, nombre) => {
    await ouvrirEcran('/catalogue/moteur');
    await chercher(texte);
    expect(pieces()).toHaveLength(nombre);
    expect(screen.queryAllByText(fr.cat.vide.titre)).toHaveLength(nombre === 0 ? 1 : 0);
  });

  it('des espaces seuls ne cherchent rien : catégories à l’accueil, liste entière dans une catégorie', async () => {
    const accueil = await ouvrirEcran('/plus/catalogue');
    await chercher('   ');
    expect(screen.getByRole('button', { name: 'Moteurs, 2 pièces' })).toBeTruthy();
    expect(screen.queryByText(fr.cat.vide.titre)).toBeNull();
    await accueil.unmount();
    await ouvrirEcran('/catalogue/moteur');
    await chercher('   ');
    expect(pieces()).toHaveLength(2);
  });

  it('catégorie vide pour une taille, sans texte cherché : dit et rattrapable', async () => {
    mockStockage.set(CLE_TAILLE, '65mm');
    await ouvrirEcran('/catalogue/moteur');
    expect(screen.getByText(fr.cat.vide.titre)).toBeTruthy();
    await appuyer(fr.cat.vide.toutes_tailles);
    expect(pieces()).toHaveLength(2);
  });
});

it('stockage en panne à chaque lecture et écriture : toutes tailles, et le filtre marche', async () => {
  const panne = () => {
    throw new Error('panne');
  };
  jest.spyOn(Storage, 'getItemSync').mockImplementation(panne);
  jest.spyOn(Storage, 'setItemSync').mockImplementation(panne);
  jest.spyOn(chargeur, 'chargerCatalogue').mockReturnValue(chargeur.creerCatalogue([FICHIER]));
  await ouvrirEcran('/catalogue/moteur');
  await appuyer('Quad : toutes tailles');
  await fireEvent.press(screen.getByRole('radio', { name: '5 pouces' }));
  expect(pieces()).toHaveLength(1);
});

describe('liens directs et retours', () => {
  it('fiche → catégorie → catalogue → « Plus », sans rien derrière', async () => {
    await ouvrirEcran(XING);
    await appuyer(fr.cat.categorie.moteur);
    await appuyer(fr.cat.titre);
    expect(onglets()).toHaveLength(4);
    await appuyer(fr.plus.titre);
    expect(await screen.findByRole('header', { name: fr.reglages.titre })).toBeTruthy();
  });

  it.each(['/plus/catalogue', '/catalogue/moteur', XING, '/demonstration'])(
    'version diffusée, aucune fonction visible, %s : « Plus » utilisable',
    async (adresse) => {
      simulerVersionDiffusee();
      jest.replaceProperty(globalThis as unknown as { __DEV__: boolean }, '__DEV__', false);
      await ouvrirEcran(adresse);
      expect(onglets()).toEqual(['Plus']);
      await fireEvent.press(screen.getByRole('radio', { name: fr.reglages.apparence.terrain }));
      expect(screen.getByRole('radio', { name: fr.reglages.apparence.terrain })).toBeChecked();
      expect(screen.queryByRole('button', { name: fr.cat.titre })).toBeNull();
    },
  );
});

it('chaque adresse de source s’ouvre telle quelle, une seule fois, et sans requête de l’appli', async () => {
  const ouverture = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const requete = jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('réseau interdit'));
  const particulieres = reel.pieces.filter((piece) => /[?#%]/.test(piece.source.url ?? '')).slice(0, 3);
  expect(particulieres.length).toBeGreaterThan(0);
  for (const { id, source } of particulieres) {
    ouverture.mockClear();
    const rendu = await ouvrirEcran(`/catalogue/piece/${id}`);
    await fireEvent.press(screen.getByRole('link'));
    expect(ouverture.mock.calls).toEqual([[source.url]]);
    await rendu.unmount();
  }
  expect(requete).not.toHaveBeenCalled();
});
