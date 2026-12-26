/** Nombres montrés avant et après un import (maquettes 031 à 033, §4.2). Fichier pur. */
import type { LigneBrute, NomTable } from '@/donnees/depots/sauvegarde';

/** Lignes du tableau « Ce téléphone / Ce fichier », dans l'ordre d'affichage. */
export const COMPTES = ['batteries', 'cycles', 'quads', 'builds', 'pieces'] as const;
export type Comptes = Record<(typeof COMPTES)[number], number>;

type Contenu = Pick<Record<NomTable, readonly object[]>, 'batteries' | 'cycles' | 'quads' | 'builds' | 'piecesPerso'>;

/** Compte comme les listes de l'appli : ni cycle annulé, ni pièce retirée ; quads archivés compris. */
export function compter(contenu: Contenu): Comptes {
  return {
    batteries: contenu.batteries.length,
    cycles: contenu.cycles.filter((ligne) => (ligne as LigneBrute).annule !== 1).length,
    quads: contenu.quads.length,
    builds: contenu.builds.length,
    pieces: contenu.piecesPerso.filter((ligne) => (ligne as LigneBrute).archive !== 1).length,
  };
}

/** Rien d'autre que des réglages : l'importer effacerait tout. */
export const estVide = ({ batteries, quads, builds, piecesPerso }: Contenu) =>
  [batteries, quads, builds, piecesPerso].every((lignes) => lignes.length === 0);
