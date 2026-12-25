/** Conversion des anciens fichiers vers le format courant (ADR 0006). */
import { estObjet } from './format';

export type Fichier = Record<string, unknown>;

/** Étapes pures, rangées par version de départ : `1` convertit un fichier de version 1 en version 2. */
export type MigrationsFormat = Readonly<Record<number, (fichier: Fichier) => Fichier>>;

/**
 * Ajoute une colonne « donnée manquante » à chaque ligne. Tout ce qui n'a pas la forme attendue passe
 * tel quel, et une colonne déjà là est gardée : `tri.ts` les juge ensuite, rien n'est perdu en silence.
 */
const ajouterColonne = (lignes: unknown, colonne: string): unknown =>
  Array.isArray(lignes)
    ? lignes.map((ligne: unknown) =>
        estObjet(ligne) && !Object.hasOwn(ligne, colonne) ? { ...ligne, [colonne]: null } : ligne,
      )
    : lignes;

/** Ne jamais retirer ni modifier une étape livrée. */
export const MIGRATIONS_FORMAT: MigrationsFormat = {
  // Ticket 047 : les trois colonnes de la migration 002 de la base.
  1: (fichier) => {
    const { donnees } = fichier;
    if (!estObjet(donnees)) return fichier;
    return {
      ...fichier,
      donnees: {
        ...donnees,
        builds: ajouterColonne(donnees.builds, 'poussee_saisie_pour'),
        quads: ajouterColonne(donnees.quads, 'poids_pese_le'),
        batteries: ajouterColonne(donnees.batteries, 'chimie'),
      },
    };
  },
};

/** Le résultat est validé ensuite comme un fichier courant : une étape n'a pas à tout contrôler. */
export function migrerFichier(fichier: Fichier, de: number, vers: number, migrations: MigrationsFormat): Fichier {
  let courant = fichier;
  for (let version = de; version < vers; version += 1) {
    courant = { ...migrations[version](courant), versionFormat: version + 1 };
  }
  return courant;
}
