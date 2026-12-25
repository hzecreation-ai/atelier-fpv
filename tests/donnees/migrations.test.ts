import { appliquerMigrations, lireVersion } from '@/donnees/migrations';
import { MIGRATIONS } from '@/donnees/sql';
import { TABLES } from '@/donnees/tables';

import { compterLignes, creerBaseVide } from '../baseSqlJs';

const lireSchema = async (base: Awaited<ReturnType<typeof creerBaseVide>>) =>
  (await base.lire<{ sql: string }>('SELECT sql FROM sqlite_master WHERE sql IS NOT NULL ORDER BY name')).map(
    (l) => l.sql,
  );

describe('migrations', () => {
  it('sont numérotées 1, 2, 3… sans trou', () => {
    expect(MIGRATIONS.map((m) => m.version)).toEqual(MIGRATIONS.map((_, i) => i + 1));
  });

  it('créent toutes les tables depuis une base vide', async () => {
    const base = await creerBaseVide();
    expect(await lireVersion(base)).toBe(0);
    await appliquerMigrations(base);
    expect(await lireVersion(base)).toBe(1);

    const tables = await base.lire<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'table'");
    expect(tables.map((t) => t.name).sort()).toEqual(Object.values(TABLES).map((t) => t.nom).sort());
  });

  it.each(Object.values(TABLES).map((t) => [t.nom, Object.keys(t.colonnes)]))(
    'table %s : les colonnes décrites aux dépôts sont celles de la base',
    async (nom, colonnes) => {
      const base = await creerBaseVide();
      await appliquerMigrations(base);
      const enBase = await base.lire<{ name: string }>(`PRAGMA table_info(${nom})`);
      expect(enBase.map((c) => c.name).sort()).toEqual([...colonnes].sort());
    },
  );

  it('rejouées, ne changent ni le schéma ni les données', async () => {
    const base = await creerBaseVide();
    await appliquerMigrations(base);
    await base.executer("INSERT INTO reglage VALUES ('jours_rappel_stockage', '3')");
    const schema = await lireSchema(base);

    await appliquerMigrations(base);
    expect(await lireSchema(base)).toEqual(schema);
    expect(await lireVersion(base)).toBe(1);
    expect(await compterLignes(base, 'reglage')).toBe(1);
  });

  it('n’appliquent que les nouvelles sur une base déjà livrée', async () => {
    const base = await creerBaseVide();
    await appliquerMigrations(base);
    await base.executer("INSERT INTO reglage VALUES ('jours_rappel_stockage', '3')");
    await appliquerMigrations(base, [...MIGRATIONS, { version: 2, sql: 'CREATE TABLE crash (id TEXT)' }]);
    expect(await lireVersion(base)).toBe(2);
    expect(await compterLignes(base, 'crash')).toBe(0);
    expect(await compterLignes(base, 'reglage')).toBe(1);
  });

  it('ne laissent rien derrière elles si l’une échoue au milieu', async () => {
    const base = await creerBaseVide();
    const cassee = { version: 1, sql: 'CREATE TABLE a (id TEXT); CREATE TABLE a (id TEXT);' };
    await expect(appliquerMigrations(base, [cassee])).rejects.toThrow(/already exists/);
    expect(await lireSchema(base)).toEqual([]);
    expect(await lireVersion(base)).toBe(0);
  });

  it('refusent une base plus récente que l’appli', async () => {
    const base = await creerBaseVide();
    await base.executerScript('PRAGMA user_version = 99');
    await expect(appliquerMigrations(base)).rejects.toThrow('plus récente');
    expect(await lireSchema(base)).toEqual([]);
  });
});
