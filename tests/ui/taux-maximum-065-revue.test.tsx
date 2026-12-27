/** Revue du 065 : ce que lit le lecteur d'écran, puis les comptes des résultats et de la comparaison. */
import { screen } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import type { Role } from '@/donnees/types';
import fr from '@/i18n/fr.json';

import { enEspacesSimples } from '../jeux/textes';
import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => undefined, removeItemSync: () => undefined },
}));

const BATTERIE = 'batterie-tattu-r-line-v5-6s-850-150c';
const PIECES: [Role, string][] = [
  ['moteur', 'moteur-axisflying-c227-2207-1960kv'], ['helice', 'helice-gemfan-hurricane-mck-51466-3'], ['batterie', BATTERIE],
];
const lus = () => screen.queryAllByLabelText(/./).map((e) => enEspacesSimples(String(e.props.accessibilityLabel)));

prechargerAppli('/builds', `/catalogue/piece/${BATTERIE}`);
beforeEach(() => Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } }));

it('alerte lue d’un seul tenant avec sa remarque ; comptée « à vérifier » dans les résultats et la comparaison, jamais comme OK', async () => {
  const { depots } = await nouvelleBase();
  const creer = async (nom: string) => {
    const { id } = await depots.builds.creer({ nom, style_vol: 'freestyle' });
    for (const [role, ref_id] of PIECES) await depots.builds.poserPiece(id, { role, ref_type: 'catalogue', ref_id, quantite: 1 });
    return id;
  };
  const [a, b] = [await creer('Alpha'), await creer('Bravo')];
  const resultats = await ouvrirEcran(`/build/${a}/resultats`);
  await screen.findByText(fr.cal.alertes.titre);
  expect(lus()).toContain('1 à vérifier');
  const alerte = lus().find((texte) => texte.startsWith(`${fr.cal.niveau.orange}, ${fr.cal.sujet.decharge}. `));
  expect(alerte).toContain(`(850 mAh × 150C)`);
  expect(alerte).toContain(` ${fr.cal.decharge.taux_max} `);
  await resultats.unmount();

  await ouvrirEcran(`/build/${a}/comparer/${b}`);
  expect(await screen.findByLabelText(/^Compatibilité, Bravo, 1 à vérifier, 6 non vérifiés$/)).toBeTruthy();
});
