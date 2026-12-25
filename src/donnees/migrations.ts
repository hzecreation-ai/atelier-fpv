import type { BaseSql } from './base';
import { MIGRATIONS, type Migration } from './sql';

export async function lireVersion(base: BaseSql): Promise<number> {
  const [ligne] = await base.lire<{ user_version: number }>('PRAGMA user_version');
  return ligne.user_version;
}

/**
 * Applique les migrations manquantes, dans l'ordre, chacune dans sa transaction
 * (la version change avec les tables, ou pas du tout). Sans effet si la base est à jour.
 */
export async function appliquerMigrations(
  base: BaseSql,
  migrations: readonly Migration[] = MIGRATIONS,
): Promise<void> {
  const version = await lireVersion(base);
  const derniere = migrations.at(-1)?.version ?? 0;
  if (version > derniere) {
    throw new Error(`Base en version ${version}, plus récente que l'appli (version ${derniere}).`);
  }
  for (const migration of migrations.filter((m) => m.version > version)) {
    await base.transaction(async (tx) => {
      await tx.executerScript(migration.sql);
      await tx.executerScript(`PRAGMA user_version = ${migration.version}`);
    });
  }
}
