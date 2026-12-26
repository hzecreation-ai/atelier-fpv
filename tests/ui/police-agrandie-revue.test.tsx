/** Revue de BUG-026 et BUG-027 : place de la confirmation quand la police change, et lignes tactiles de chaque écran. */
import { router } from 'expo-router';
import { act, fireEvent, screen, within } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import fr from '@/i18n/fr.json';
import type { useConfirmation } from '@/ui/Confirmation';

import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli, styleDe } from './lancer-appli';

let mockConfirmer: ReturnType<typeof useConfirmation>;
jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {}, getAllKeysSync: () => [] },
}));
jest.mock('@/ui/Confirmation', () => {
  const vrai = jest.requireActual('@/ui/Confirmation');
  return {
    ...vrai,
    useDeclarerPied: () => {
      mockConfirmer = vrai.useConfirmation();
      return vrai.useDeclarerPied();
    },
  };
});

/** Place d'un bouton d'une ligne et de ses marges. */
const PAR_DEFAUT = 84;
/** Sous le bouton qui suit la liste : la marge du bas, et 4 de vide. */
const MARGE_LISTE = 28;
const RESULTATS = 'Voir les résultats';
let build: string;
let batterie: string;
let depots: Awaited<ReturnType<typeof nouvelleBase>>['depots'];

const police = (fontScale: number) => act(async () => Dimensions.set({ window: { width: 320, height: 640, scale: 2, fontScale } }));
const dire = () => act(async () => mockConfirmer('Fait'));
const bas = () => Number(styleDe(screen.getByText('Fait').parent!).bottom);
const retour = () => act(async () => router.back());
const ouvrirPoussee = () => act(async () => router.push({ pathname: '/build/[id]/poussee', params: { id: build } }));

/** Mesure du premier ancêtre que le téléphone mesure : le bouton seul dans la liste, tout le pied s'il est fixe. */
async function mesurer(height: number) {
  let vue = screen.getByText(RESULTATS, { includeHiddenElements: true }).parent;
  while (vue && !vue.props.onLayout) vue = vue.parent;
  if (!vue) throw new Error('rien de mesuré');
  await fireEvent(vue, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 320, height } } });
}

prechargerAppli('/builds', '/batteries');
beforeEach(async () => {
  await police(1);
  ({ depots } = await nouvelleBase());
  build = (await depots.builds.creer({ nom: 'A' })).id;
  batterie = (await depots.batteries.creer({ numero: 'B-07', code: 'K7M2Q9XR', s: 6, capacite_mah: 1300 })).id;
});
const poserEsc = () => depots.builds.poserPiece(build, { role: 'esc', ref_type: 'catalogue', ref_id: 'esc-speedybee-bls-55a-30x30', quantite: 1 });

describe('BUG-026 : la police change pendant que le build est ouvert', () => {
  it('agrandie puis normale : l’ancienne hauteur ne reste jamais', async () => {
    await poserEsc();
    await ouvrirEcran(`/build/${build}`);
    await mesurer(230);
    await dire();
    expect(bas()).toBe(230);

    await police(2);
    expect(bas()).toBe(PAR_DEFAUT); // pas encore mesuré
    await mesurer(112);
    expect(bas()).toBe(112 + MARGE_LISTE);

    await police(1);
    expect(bas()).toBe(PAR_DEFAUT);
    await mesurer(200);
    expect(bas()).toBe(200);
  });

  it('changée derrière un autre écran : rien n’y bouge, la bonne hauteur au retour', async () => {
    await poserEsc();
    await ouvrirEcran(`/build/${build}`);
    await mesurer(230);
    await ouvrirPoussee();
    await dire();
    await police(2);
    await mesurer(112);
    expect(bas()).toBe(PAR_DEFAUT);
    await retour();
    expect(bas()).toBe(112 + MARGE_LISTE);
  });

  it.each([1.3, 2])('build vide, police × %d : bouton présent et mesuré, hauteur retirée derrière un autre écran', async (echelle) => {
    await police(echelle);
    await ouvrirEcran(`/build/${build}`);
    await mesurer(90);
    await dire();
    expect(bas()).toBe(90 + MARGE_LISTE);
    await ouvrirPoussee();
    expect(bas()).toBe(PAR_DEFAUT);
    await retour();
    expect(bas()).toBe(90 + MARGE_LISTE);
  });

  it('build introuvable, sans bouton : retour à la liste, juste au-dessus des onglets', async () => {
    await police(2);
    await ouvrirEcran('/build/inconnu');
    expect(screen.queryByText(RESULTATS)).toBeNull();
    await dire();
    expect(bas()).toBe(80);
  });

  it('police juste sous le seuil : le pied fixe seul est mesuré, sans marge ajoutée', async () => {
    await police(1.29);
    await ouvrirEcran(`/build/${build}`);
    await mesurer(150);
    await dire();
    expect(bas()).toBe(150);
  });
});

describe('BUG-027 : lignes tactiles de chaque écran', () => {
  const ECRANS: [string, () => string, (string | RegExp)[]][] = [
    ['Plus', () => '/plus', [fr.cat.titre, new RegExp(`^${fr.sauvegarde.titre}`), fr.plus.demo]],
    ['fiche batterie', () => `/batteries/${batterie}`, [/^État, /, /^Résistance interne/, /^Caractéristiques$/]],
    ['démonstration', () => '/demonstration', [/donnée manquante$/]],
  ];
  it.each(ECRANS.flatMap((ecran) => [1, 1.3, 2].map((echelle) => [...ecran, echelle] as const)))(
    '%s, %s %s police × %d : 48 au moins, chevron en dernier',
    async (_nom, adresse, noms, echelle) => {
      await police(echelle);
      await ouvrirEcran(adresse());
      for (const name of noms) {
        const ligne = await screen.findByRole('button', { name });
        expect(styleDe(ligne)).toMatchObject({ gap: echelle < 1.3 ? 12 : 0, flexDirection: 'row' });
        expect(Number(styleDe(ligne).minHeight)).toBeGreaterThanOrEqual(48);
        const chevrons = within(ligne).getAllByTestId('icone', { includeHiddenElements: true });
        expect(chevrons).toHaveLength(1);
        // Le texte cède la place, jamais le chevron.
        expect(styleDe(ligne.children[0] as typeof ligne).flex).toBe(1);
      }
    },
  );
});
