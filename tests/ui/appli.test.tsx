import { act, fireEvent, renderRouter, screen, within } from 'expo-router/testing-library';
import Storage from 'expo-sqlite/kv-store';
import * as SystemUI from 'expo-system-ui';
import { Appearance } from 'react-native';

import fr from '@/i18n/fr.json';
import { JETONS } from '@/ui/theme';
import { CLE_APPARENCE } from '@/ui/theme/stockage';

import { nouvelleBase } from './donnees-appli';
import { lancerAppli, onglets, prechargerAppli, simulerVersionDiffusee, styleDe } from './lancer-appli';

const mockStockage = new Map<string, string>();
jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: {
    getItemSync: jest.fn((cle: string) => mockStockage.get(cle) ?? null),
    setItemSync: jest.fn((cle: string, valeur: string) => void mockStockage.set(cle, valeur)),
  },
}));
jest.mock('expo-system-ui', () => ({ setBackgroundColorAsync: jest.fn(async () => {}) }));

const fondBarre = () => styleDe(screen.getAllByRole('tab')[0].parent!).backgroundColor;
const appuyer = async (role: 'button' | 'tab' | 'radio', name: string) =>
  fireEvent.press(await screen.findByRole(role, { name }));
/** Fonds de fenêtre demandés depuis le lancement : trace de chaque thème réellement appliqué. */
const fondsAppliques = () => jest.mocked(SystemUI.setBackgroundColorAsync).mock.calls.map(([couleur]) => couleur);

const VERS_TERRAIN = fr.apparence['terrain.a11y'];
const VERS_NUIT = fr.apparence['nuit.a11y'];

prechargerAppli();
beforeEach(async () => {
  mockStockage.clear();
  await nouvelleBase();
  jest.clearAllMocks();
});
afterEach(() => jest.restoreAllMocks());

describe('onglets', () => {
  it('affiche les quatre onglets dans l’ordre, avec leur mot, et s’ouvre sur Batteries', async () => {
    await lancerAppli();
    expect(onglets()).toEqual(['Batteries', 'Builds', 'Atelier', 'Plus']);
    for (const nom of onglets()) {
      const onglet = screen.getByRole('tab', { name: nom });
      expect(within(onglet).getByText(nom)).toBeTruthy();
      expect(onglet.children.length).toBe(2); // icône et mot
      expect(styleDe(onglet).minHeight).toBeGreaterThanOrEqual(68);
    }
    expect(screen.getByRole('tab', { name: 'Batteries' })).toBeSelected();
    expect(screen.getByRole('header', { name: 'Batteries' })).toBeTruthy();
  });

  it.each([
    ['Builds', fr.cal.liste],
    ['Atelier', fr.atelier.liste],
  ])('%s : titre, état vide et « pas encore disponible », sans bouton « Ajouter »', async (nom, textes) => {
    await lancerAppli();
    await appuyer('tab', nom);
    expect(await screen.findByRole('header', { name: textes.titre })).toBeTruthy();
    expect(screen.getByText(textes.vide)).toBeTruthy();
    expect(screen.getByText(fr.commun.pas_encore_disponible)).toBeTruthy();
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });

  it('version diffusée, aucune fonction visible : seul « Plus », et l’appli s’ouvre dessus', async () => {
    simulerVersionDiffusee();
    await lancerAppli();
    expect(onglets()).toEqual(['Plus']);
    expect(screen.getByRole('header', { name: 'Plus' })).toBeTruthy();
  });

  it('version diffusée, « batteries » seule visible : Batteries et Plus', async () => {
    simulerVersionDiffusee('batteries');
    await lancerAppli();
    expect(onglets()).toEqual(['Batteries', 'Plus']);
    expect(screen.getByRole('header', { name: 'Batteries' })).toBeTruthy();
  });

  it('version diffusée : une adresse vers un onglet caché ne l’ouvre pas', async () => {
    simulerVersionDiffusee('batteries');
    await renderRouter('./app', { initialUrl: '/builds' });
    await act(async () => {});
    expect(screen.queryByText(fr.cal.liste.vide)).toBeNull();
  });
});

describe('choix du thème', () => {
  it.each(['light', 'dark'] as const)('sans choix enregistré : nuit, téléphone en « %s »', async (reglage) => {
    jest.spyOn(Appearance, 'getColorScheme').mockReturnValue(reglage);
    await lancerAppli();
    expect(fondBarre()).toBe(JETONS.nuit.couleurs.surface);
    expect(fondsAppliques()).toEqual([JETONS.nuit.couleurs.fond]);
  });

  it('choix enregistré inconnu : nuit', async () => {
    mockStockage.set(CLE_APPARENCE, 'bleu');
    await lancerAppli();
    expect(fondBarre()).toBe(JETONS.nuit.couleurs.surface);
  });

  it('stockage illisible : nuit, et l’appli s’ouvre', async () => {
    // À chaque lecture : React refait un rendu qui échoue, une seule panne passerait inaperçue.
    const lecture = jest.mocked(Storage.getItemSync);
    const normale = lecture.getMockImplementation()!;
    lecture.mockImplementation(() => {
      throw new Error('base abîmée');
    });
    try {
      await lancerAppli();
      expect(fondBarre()).toBe(JETONS.nuit.couleurs.surface);
    } finally {
      lecture.mockImplementation(normale);
    }
  });

  it('bouton « Terrain » : couleurs, bouton et réglage de « Plus » suivent ; retour depuis « Plus »', async () => {
    await lancerAppli();
    const bouton = screen.getByRole('button', { name: VERS_TERRAIN });
    expect(within(bouton).getByText('Terrain')).toBeTruthy();
    expect(styleDe(bouton).minHeight).toBeGreaterThanOrEqual(48);

    await fireEvent.press(bouton);
    expect(fondBarre()).toBe(JETONS.terrain.couleurs.surface);
    expect(within(screen.getByRole('button', { name: VERS_NUIT })).getByText('Nuit')).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Batteries' })).toBeSelected();

    await appuyer('tab', 'Plus');
    expect(await screen.findByRole('radio', { name: fr.reglages.apparence.terrain })).toBeChecked();
    expect(screen.getByRole('radio', { name: fr.reglages.apparence.nuit })).not.toBeChecked();

    await appuyer('radio', fr.reglages.apparence.nuit);
    expect(screen.getByRole('radio', { name: fr.reglages.apparence.nuit })).toBeChecked();
    expect(fondBarre()).toBe(JETONS.nuit.couleurs.surface);
    await appuyer('tab', 'Batteries');
    expect(await screen.findByRole('button', { name: VERS_TERRAIN })).toBeTruthy();
  });

  it('appli relancée : le choix est repris, et l’autre thème n’est jamais appliqué', async () => {
    const premiere = await lancerAppli();
    await appuyer('button', VERS_TERRAIN);
    await premiere.unmount();
    jest.mocked(SystemUI.setBackgroundColorAsync).mockClear();

    await lancerAppli();
    expect(fondBarre()).toBe(JETONS.terrain.couleurs.surface);
    expect(fondsAppliques()).toEqual([JETONS.terrain.couleurs.fond]);
  });

  it('enregistrement impossible : le thème change quand même', async () => {
    jest.mocked(Storage.setItemSync).mockImplementationOnce(() => {
      throw new Error('plus de place');
    });
    await lancerAppli();
    await appuyer('button', VERS_TERRAIN);
    expect(fondBarre()).toBe(JETONS.terrain.couleurs.surface);
  });
});

describe('écran de démonstration', () => {
  it('absent d’une version diffusée, même par son adresse', async () => {
    jest.replaceProperty(globalThis as unknown as { __DEV__: boolean }, '__DEV__', false);
    await lancerAppli();
    expect(onglets()).toEqual(['Plus']);
    expect(screen.queryByRole('button', { name: fr.plus.demo })).toBeNull();
    await screen.unmount();
    await renderRouter('./app', { initialUrl: '/demonstration' });
    await act(async () => {});
    expect(screen.queryByRole('button', { name: fr.bat.fiche.bouton_cycle })).toBeNull();
  });

  // Remarque 6 de la revue du ticket 012, corrigée au 013 : écran vide, sans onglet, au lieu de « Plus ».
  it('version diffusée : l’adresse de la démonstration mène à « Plus »', async () => {
    jest.replaceProperty(globalThis as unknown as { __DEV__: boolean }, '__DEV__', false);
    await renderRouter('./app', { initialUrl: '/demonstration' });
    await act(async () => {});
    expect(onglets()).toEqual(['Plus']);
    expect(screen.getByRole('header', { name: 'Plus' })).toBeTruthy();
  });

  async function ouvrir() {
    await lancerAppli();
    await appuyer('tab', 'Plus');
    await appuyer('button', fr.plus.demo);
    await screen.findByRole('button', { name: fr.bat.fiche.bouton_cycle });
  }

  it('compte de 41 à 42 avec un bouton d’au moins 112', async () => {
    await ouvrir();
    const bouton = screen.getByRole('button', { name: '+1 cycle' });
    expect(styleDe(bouton).minHeight).toBeGreaterThanOrEqual(112);
    expect(screen.getByText('41')).toBeTruthy();
    await fireEvent.press(bouton);
    expect(screen.getByText('42')).toBeTruthy();
  });

  it('garde une saisie en cours après un changement de thème', async () => {
    await ouvrir();
    const champ = () => screen.getByLabelText(new RegExp(`^${fr.bat.fiche.tension_repos}`));
    await fireEvent.changeText(champ(), '3,7');
    await appuyer('button', VERS_TERRAIN);
    expect(champ().props.value).toBe('3,7');
    expect(styleDe(champ()).color).toBe(JETONS.terrain.couleurs.texte);
  });

  it('« Fermer » ramène à « Plus »', async () => {
    await ouvrir();
    await appuyer('button', fr.commun.fermer);
    expect(await screen.findByRole('header', { name: 'Plus' })).toBeTruthy();
  });
});
