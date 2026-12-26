import type { LigneBrute, NomTable } from '@/donnees/depots/sauvegarde';

const COLONNES_AJOUTEES: Partial<Record<NomTable, LigneBrute>> = {
  builds: { poussee_saisie_pour: null },
  quads: { poids_pese_le: null },
  batteries: { chimie: null },
};

/** Données d'un fichier de version 1 telles que l'import doit les rendre, écrites sans le code de conversion. */
export function donneesV1Converties<D extends object>(donnees: D): D {
  return Object.fromEntries(
    Object.entries(donnees).map(([table, lignes]) => [
      table,
      (lignes as LigneBrute[]).map((ligne) => ({ ...ligne, ...COLONNES_AJOUTEES[table as NomTable] })),
    ]),
  ) as D;
}
