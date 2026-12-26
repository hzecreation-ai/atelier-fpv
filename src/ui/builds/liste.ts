/** Liste des builds et création, sur la base du téléphone. */
import type { TFunction } from 'i18next';

import type { LigneBuild, LigneBuildPiece } from '@/donnees/types';
import { ouvrirDonnees } from '@/donnees/ouverture';

import { nomProvisoire } from './dates';

export interface BuildAvecLignes {
  build: LigneBuild;
  lignes: readonly LigneBuildPiece[];
}

/** Dernier modifié d'abord. Efface au passage les builds laissés vides par un arrêt brutal. */
export async function lireBuilds(): Promise<BuildAvecLignes[]> {
  const depots = await ouvrirDonnees();
  return depots.enTransaction(async ({ builds }) => {
    await builds.supprimerJamaisTouches();
    const liste = await builds.lister();
    const parBuild = new Map(liste.map(({ id }) => [id, [] as LigneBuildPiece[]]));
    for (const ligne of await builds.listerToutesPieces()) parBuild.get(ligne.build_id)?.push(ligne);
    return liste.map((build) => ({ build, lignes: parBuild.get(build.id) ?? [] }));
  });
}

/** Style de vol écrit à la création [P] : le temps de vol s'affiche dès que les pièces sont là. */
const STYLE_DE_DEPART = 'freestyle';

/** Crée un build vide, à la date du jour (D19), et rend son identifiant. */
export async function creerBuild(t: TFunction): Promise<string> {
  const depots = await ouvrirDonnees();
  return depots.enTransaction(async ({ builds }) => {
    const pris = (await builds.lister()).map(({ nom }) => nom);
    return (await builds.creer({ nom: nomProvisoire(pris, new Date(), t), style_vol: STYLE_DE_DEPART })).id;
  });
}
