/** Le démarrage de l'appli lance le suivi des rappels, et n'en dépend jamais pour s'afficher. */
import { screen } from 'expo-router/testing-library';

import { ouvrirDonnees } from '@/donnees/ouverture';
import { suivreOuvertures } from '@/rappels';

import { lancerAppli, onglets, prechargerAppli } from '../ui/lancer-appli';

jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: jest.fn(() => null), setItemSync: jest.fn() },
}));
jest.mock('@/donnees/ouverture', () => ({ ouvrirDonnees: jest.fn(async () => Promise.reject(new Error('base'))) }));
jest.mock('@/rappels', () => ({
  rappelsAJour: () => true,
  suivreMisesAJour: () => () => {},
  suivreOuvertures: jest.fn(jest.requireActual<typeof import('@/rappels')>('@/rappels').suivreOuvertures),
}));

/** Fait enfin répondre la base muette, pour ne laisser aucun délai en cours après le test. */
let repondre = () => {};

prechargerAppli();
afterEach(() => repondre());
beforeEach(() => jest.clearAllMocks());

it.each([
  ['est illisible', () => Promise.reject(new Error('base illisible'))],
  ['ne répond jamais', () => new Promise<never>((_, rejeter) => (repondre = () => rejeter(new Error('trop tard'))))],
])('base qui %s : le suivi est lancé une fois et l’appli s’affiche', async (_, reponse) => {
  jest.mocked(ouvrirDonnees).mockImplementation(reponse);
  await lancerAppli();
  expect(suivreOuvertures).toHaveBeenCalledTimes(1);
  expect(onglets()).toHaveLength(4);
  expect(screen.getByRole('header', { name: 'Batteries' })).toBeTruthy();
});
