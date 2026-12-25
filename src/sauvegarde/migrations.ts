/** Conversion des anciens fichiers vers le format courant (ADR 0006). */

export type Fichier = Record<string, unknown>;

/** Étapes pures, rangées par version de départ : `1` convertit un fichier de version 1 en version 2. */
export type MigrationsFormat = Readonly<Record<number, (fichier: Fichier) => Fichier>>;

/** Aucune pour l'instant : la version 1 est la première. Ne jamais retirer une étape livrée. */
export const MIGRATIONS_FORMAT: MigrationsFormat = {};

/** Le résultat est validé ensuite comme un fichier courant : une étape n'a pas à tout contrôler. */
export function migrerFichier(fichier: Fichier, de: number, vers: number, migrations: MigrationsFormat): Fichier {
  let courant = fichier;
  for (let version = de; version < vers; version += 1) {
    courant = { ...migrations[version](courant), versionFormat: version + 1 };
  }
  return courant;
}
