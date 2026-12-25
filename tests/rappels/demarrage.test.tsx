/** Le démarrage de l'appli lance le suivi des rappels, et n'en dépend jamais pour s'afficher. */
import { screen } from 'expo-router/testing-library';

import { ouvrirDonnees } from '@/donnees/ouverture';

import { lancerAppli, onglets, prechargerAppli } from '../ui/lancer-appli';

jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: jest.fn(() => null), setItemSync: jest.fn() },
}));
jest.mock('@/donnees/ouverture', () => ({ ouvrirDonnees: jest.fn() }));

prechargerAppli();
beforeEach(() => jest.clearAllMocks());

it.each([
  ['est illisible', () => Promise.reject(new Error('base illisible'))],
  // En dernier : une réponse qui ne vient jamais bloque toutes les replanifications suivantes (027a, I1).
  ['ne répond jamais', () => new Promise<never>(() => {})],
])('base qui %s : le suivi est lancé une fois et l’appli s’affiche', async (_, reponse) => {
  jest.mocked(ouvrirDonnees).mockImplementation(reponse);
  await lancerAppli();
  expect(ouvrirDonnees).toHaveBeenCalledTimes(1);
  expect(onglets()).toHaveLength(4);
  expect(screen.getByRole('header', { name: 'Batteries' })).toBeTruthy();
});
