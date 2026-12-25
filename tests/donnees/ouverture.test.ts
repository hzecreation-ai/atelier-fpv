/** Adaptateur expo-sqlite et ouverture : le module natif est remplacé par sql.js derrière la même API. */
import type { MoteurSql } from '@/donnees/base';

import { creerMoteurSqlJs } from '../baseSqlJs';

const mockOuvrir = jest.fn();
jest.mock('expo-sqlite', () => ({ openDatabaseAsync: (...args: unknown[]) => mockOuvrir(...args) }));
jest.mock('expo-crypto', () => {
  let n = 0;
  return { randomUUID: () => `uuid-${++n}` };
});

function fausseBaseExpo(moteur: MoteurSql) {
  return {
    execAsync: jest.fn((sql: string) => moteur.executerScript(sql)),
    runAsync: async (sql: string, p: []) => ({ changes: await moteur.executer(sql, p), lastInsertRowId: 0 }),
    getAllAsync: (sql: string, p: []) => moteur.lire(sql, p),
  };
}

describe('ouvrirDonnees', () => {
  let ouvrirDonnees: typeof import('@/donnees/ouverture').ouvrirDonnees;

  beforeEach(() => {
    mockOuvrir.mockReset();
    jest.isolateModules(() => {
      // L'ouverture est mémorisée dans le module : un module neuf par test.
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      ouvrirDonnees = (require('@/donnees/ouverture') as typeof import('@/donnees/ouverture')).ouvrirDonnees;
    });
  });

  it('règle la connexion, migre et rend des dépôts utilisables', async () => {
    const db = fausseBaseExpo(await creerMoteurSqlJs());
    mockOuvrir.mockResolvedValue(db);
    const donnees = await ouvrirDonnees();

    expect(mockOuvrir).toHaveBeenCalledWith('atelier-fpv.db');
    expect(db.execAsync.mock.calls[0][0]).toContain('journal_mode = WAL');
    expect(db.execAsync.mock.calls[0][0]).toContain('synchronous = FULL');
    const build = await donnees.builds.creer({ nom: 'Essai', style_vol: 'freestyle' });
    expect(build.id).toMatch(/^uuid-/);
    expect(await donnees.builds.lire(build.id)).toEqual(build);
    await donnees.builds.modifier(build.id, { nom: 'Renommé' });
    // Clés étrangères réellement actives.
    await expect(donnees.cycles.ajouter('inconnue')).rejects.toThrow(/FOREIGN KEY/);
  });

  it('n’ouvre la base qu’une fois, même appelée deux fois en même temps', async () => {
    mockOuvrir.mockResolvedValue(fausseBaseExpo(await creerMoteurSqlJs()));
    const [a, b] = await Promise.all([ouvrirDonnees(), ouvrirDonnees()]);
    expect(a).toBe(b);
    expect(mockOuvrir).toHaveBeenCalledTimes(1);
  });

  it('réessaie après un échec', async () => {
    mockOuvrir.mockRejectedValueOnce(new Error('disque plein'));
    mockOuvrir.mockResolvedValue(fausseBaseExpo(await creerMoteurSqlJs()));
    await expect(ouvrirDonnees()).rejects.toThrow('disque plein');
    await expect(ouvrirDonnees()).resolves.toBeDefined();
  });
});
