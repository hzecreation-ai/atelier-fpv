/** Fichiers et téléphones d'essai pour l'import, à partir de la sauvegarde de référence (ticket 031b). */
import { creerBaseSql, type BaseSql, type MoteurSql } from '@/donnees/base';
import { creerDepots } from '@/donnees/depots';
import { type LigneBrute, NOMS_TABLES, type NomTable, TABLES_PILOTE } from '@/donnees/depots/sauvegarde';
import { appliquerMigrations } from '@/donnees/migrations';
import { analyserSauvegarde, importerSauvegarde, type OptionsImport } from '@/sauvegarde/import';

import { creerMoteurSqlJs } from '../baseSqlJs';
import reference from '../sauvegarde/reference-v1.json';

export type Donnees = Record<NomTable, LigneBrute[]>;
export type Analyse = ReturnType<typeof lireFichier>;
export type Telephone = Awaited<ReturnType<typeof creerTelephone>>;

export const MAINTENANT = '2026-12-26T08:00:00.000Z';

/** Sauvegarde de référence, modifiée puis lue et triée comme un vrai fichier. */
export function lireFichier(modifier: (donnees: Donnees) => void = () => {}) {
  const fichier = structuredClone(reference) as unknown as { donnees: Donnees };
  modifier(fichier.donnees);
  const analyse = analyserSauvegarde(JSON.stringify(fichier));
  if (!analyse.valide) throw new Error(analyse.refus);
  return analyse;
}

export function importer({ depots }: Pick<Telephone, 'depots'>, analyse: Analyse, options: Partial<OptionsImport> = {}) {
  const cheminsPhotos = new Map(Object.keys(analyse.sauvegarde.photos).map((id) => [id, `photos/${id}.jpg`]));
  return importerSauvegarde(depots, analyse, { cheminsPhotos, maintenant: MAINTENANT, ...options });
}

/** Téléphone rempli avec un fichier. `enPanne` fait échouer les lectures dont le SQL correspond. */
export async function creerTelephone(analyse: Analyse | null = lireFichier()) {
  const moteur = await creerMoteurSqlJs();
  let panne: RegExp | null = null;
  const fragile: MoteurSql = {
    ...moteur,
    lire: async (sql, parametres) => {
      if (panne?.test(sql)) throw new Error('base illisible');
      return moteur.lire(sql, parametres);
    },
  };
  const base = creerBaseSql(fragile);
  await base.executerScript('PRAGMA foreign_keys = ON');
  await appliquerMigrations(base);
  let ids = 0;
  const depots = creerDepots({ base, nouvelId: () => `neuf-${++ids}`, maintenant: () => '2026-12-25T18:00:00.000Z' });
  if (analyse) await importer({ depots }, analyse);
  return { base, depots, enPanne: (sql: RegExp | null) => void (panne = sql) };
}

/** Contenu brut de toutes les tables, dans l'ordre d'enregistrement. */
export async function vider(base: BaseSql): Promise<Donnees> {
  const contenu = {} as Donnees;
  for (const table of NOMS_TABLES) contenu[table] = await base.lire(`SELECT * FROM ${TABLES_PILOTE[table].nom} ORDER BY rowid`);
  return contenu;
}

/** Donne un autre identifiant à une batterie et à son historique. */
export function renommerBatterie(donnees: Donnees, id: string, nouveau: string) {
  for (const table of NOMS_TABLES) {
    for (const ligne of donnees[table]) {
      if (table === 'batteries' && ligne.id === id) ligne.id = nouveau;
      if (ligne.batterie_id === id) ligne.batterie_id = nouveau;
    }
  }
}

/** Écarte une batterie du fichier, avec son historique. */
export function retirerBatterie(donnees: Donnees, id: string) {
  for (const table of NOMS_TABLES) {
    donnees[table] = donnees[table].filter((l) => l.batterie_id !== id && !(table === 'batteries' && l.id === id));
  }
}
