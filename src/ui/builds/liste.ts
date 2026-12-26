/** Liste des builds et création, sur la base du téléphone. */
import type { TFunction } from 'i18next';

import type { LigneBuild, LigneBuildPiece } from '@/donnees/types';
import { ouvrirDonnees } from '@/donnees/ouverture';

import { nomProvisoire } from './dates';

export interface BuildAvecLignes {
  build: LigneBuild;
  lignes: readonly LigneBuildPiece[];
}

/** Dernier modifié d'abord. `effacerVides` : efface au passage les builds laissés vides par un arrêt brutal. */
export async function lireBuilds(effacerVides: boolean): Promise<BuildAvecLignes[]> {
  const depots = await ouvrirDonnees();
  return depots.enTransaction(async ({ builds }) => {
    if (effacerVides) await builds.supprimerJamaisTouches();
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

/** Builds neufs effacés parce que vides : « Annuler » le retrait de leur seule pièce peut encore les demander. */
const effaces = new Map<string, LigneBuild>();

/** Efface un build neuf laissé vide, sans autre nom que `nom`. */
export async function effacerSiVide(id: string, nom: string): Promise<void> {
  const depots = await ouvrirDonnees();
  await depots.enTransaction(async ({ builds }) => {
    const build = await builds.lire(id);
    if (build && (await builds.supprimerSiVide(id, nom))) effaces.set(id, build);
  });
}

const ecoutes = new Set<() => void>();
const signaler = () => ecoutes.forEach((ecoute) => ecoute());

/**
 * Prévient d'un changement fini alors que la liste est déjà à l'écran : « Annuler », ou un retour pendant
 * une suppression ou une copie. Rend de quoi arrêter.
 */
export function ecouterBuilds(ecoute: () => void): () => void {
  ecoutes.add(ecoute);
  return () => void ecoutes.delete(ecoute);
}

/**
 * « Annuler » : remet une ligne telle qu'elle était, avec son build s'il a été effacé parce que vide.
 * Un build supprimé par le pilote ne revient pas.
 */
export async function remettreLigne(ligne: LigneBuildPiece): Promise<void> {
  const depots = await ouvrirDonnees();
  await depots.enTransaction(async ({ builds }) => {
    const efface = effaces.get(ligne.build_id);
    if (efface && !(await builds.lire(ligne.build_id))) await builds.remettre(efface);
    await builds.remettrePiece(ligne);
  });
  effaces.delete(ligne.build_id);
  signaler();
}

export async function supprimerBuild(id: string): Promise<void> {
  await (await ouvrirDonnees()).builds.supprimer(id);
  signaler();
}

/** Rend l'identifiant de la copie. */
export async function dupliquerBuild(id: string, nom: string): Promise<string> {
  const copie = await (await ouvrirDonnees()).builds.dupliquer(id, nom);
  signaler();
  return copie.id;
}
