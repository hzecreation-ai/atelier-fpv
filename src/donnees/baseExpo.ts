import { openDatabaseAsync } from 'expo-sqlite';

import { creerBaseSql, type BaseSql } from './base';

export const NOM_FICHIER_BASE = 'atelier-fpv.db';

/** Ouvre la base du téléphone (adaptateur expo-sqlite), sans appliquer les migrations. */
export async function ouvrirBaseExpo(nomFichier: string = NOM_FICHIER_BASE): Promise<BaseSql> {
  const db = await openDatabaseAsync(nomFichier);
  // `foreign_keys` vaut pour cette connexion et serait ignoré dans une transaction : à régler ici.
  // `synchronous = FULL` : une écriture validée survit aussi à une coupure du téléphone.
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL; PRAGMA foreign_keys = ON;');
  return creerBaseSql({
    executer: async (sql, parametres) => (await db.runAsync(sql, parametres)).changes,
    lire: (sql, parametres) => db.getAllAsync(sql, parametres),
    executerScript: (sql) => db.execAsync(sql),
  });
}
