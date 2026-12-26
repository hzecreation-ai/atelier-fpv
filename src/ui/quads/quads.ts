/** Lectures et écritures des quads, sur la base du téléphone. */
import type { AnnulationChangement, ChangementsQuad } from '@/donnees/depots/quads';
import type { Depots } from '@/donnees/depots';
import type { LectureBatteries } from '@/donnees/depots/batteries';
import type { Retrait } from '@/donnees/depots/batteriesQuads';
import { ouvrirDonnees } from '@/donnees/ouverture';
import type { Lecture } from '@/donnees/tables';
import type { LigneQuad, LigneQuadHistorique, LigneQuadPiece } from '@/donnees/types';
import { nettoyerPhotos } from '@/photos';

export interface QuadAvecPieces {
  quad: LigneQuad;
  lecture: Lecture<LigneQuadPiece>;
  /** Une pièce a changé depuis la pesée : le poids pesé n'est plus celui du quad. */
  peseeAVerifier: boolean;
}

/** Par nom. */
export async function lireQuads(): Promise<QuadAvecPieces[]> {
  return (await ouvrirDonnees()).enTransaction(async ({ quads }) => {
    const liste = await quads.lister();
    const pieces = await quads.listerToutesPieces();
    const aVerifier = await quads.listerPeseesAVerifier();
    return liste.map((quad) => ({
      quad,
      lecture: pieces.get(quad.id) ?? { lignes: [], illisibles: [] },
      peseeAVerifier: aVerifier.has(quad.id),
    }));
  });
}

/** `null` : supprimé, ou lien périmé. */
export async function lireQuad(id: string): Promise<QuadAvecPieces | null> {
  return (await ouvrirDonnees()).enTransaction(async ({ quads }) => {
    const quad = await quads.lire(id);
    if (!quad) return null;
    const aVerifier = await quads.listerPeseesAVerifier();
    return { quad, lecture: await quads.listerPieces(id), peseeAVerifier: aVerifier.has(id) };
  });
}

/** Changements montrés dans la fiche ; les autres sont sur leur page. */
export const CHANGEMENTS_DE_LA_FICHE = 3;

export interface HistoriqueLu {
  lecture: Lecture<LigneQuadHistorique>;
  /** Tous les changements, même non lus. */
  nombre: number;
}

/** Toutes les batteries du pilote, et celles qui vont avec ce quad. */
export interface BatteriesLues {
  toutes: LectureBatteries;
  associees: ReadonlySet<string>;
  lueLe: Date;
}
async function lireBatteries({ batteries, batteriesQuads }: Depots, quadId: string): Promise<BatteriesLues> {
  return { toutes: await batteries.lister(), associees: await batteriesQuads.idsDuQuad(quadId), lueLe: new Date() };
}

export interface FicheLue extends QuadAvecPieces {
  batteries: BatteriesLues;
  historique: HistoriqueLu;
}

/** Le quad, ses pièces et ses derniers changements ; `null` : supprimé, ou lien périmé. */
export async function lireFiche(id: string): Promise<FicheLue | null> {
  return (await ouvrirDonnees()).enTransaction(async (depots) => {
    const { quads } = depots;
    const quad = await quads.lire(id);
    if (!quad) return null;
    const lecture = await quads.listerPieces(id);
    const aVerifier = await quads.listerPeseesAVerifier();
    const nombre = await quads.compterHistorique(id);
    const changements = await quads.listerHistorique(id, CHANGEMENTS_DE_LA_FICHE);
    return {
      quad,
      lecture,
      peseeAVerifier: aVerifier.has(id),
      historique: { nombre, lecture: changements },
      batteries: await lireBatteries(depots, id),
    };
  });
}

/** Le quad, ses pièces et les batteries ; `null` : supprimé, ou lien périmé. */
export async function lireBatteriesDuQuad(id: string) {
  return (await ouvrirDonnees()).enTransaction(async (depots) => {
    const quad = await depots.quads.lire(id);
    return quad && { quad, lecture: await depots.quads.listerPieces(id), batteries: await lireBatteries(depots, id) };
  });
}

/** Une batterie qui n'est plus proposable n'est pas associée : la relecture qui suit l'enlève du choix. */
export const associerBatterie = async (quadId: string, batterieId: string) =>
  (await ouvrirDonnees()).batteriesQuads.associer(batterieId, quadId);

/** Rend de quoi la remettre ; `null` : elle n'était pas sur ce quad. */
export const enleverBatterie = async (quadId: string, batterieId: string) =>
  (await ouvrirDonnees()).batteriesQuads.dissocier(batterieId, quadId);

/** Pour une batterie enlevée sur le même écran, recochée avant de le quitter. */
export const remettreBatterie = async (retrait: Retrait) => (await ouvrirDonnees()).batteriesQuads.remettre(retrait);

export async function lireHistorique(id: string) {
  return (await ouvrirDonnees()).enTransaction(async ({ quads }) => {
    const quad = await quads.lire(id);
    return quad && { quad, lecture: await quads.listerHistorique(id) };
  });
}

const ecoutes = new Set<() => void>();

/** Prévient d'un changement fini alors qu'un autre écran est déjà affiché : un nom gardé en quittant la fiche. */
export function ecouterQuads(ecoute: () => void): () => void {
  ecoutes.add(ecoute);
  return () => void ecoutes.delete(ecoute);
}

/** À appeler après chaque écriture sur un quad ; pour un geste fait depuis un autre écran, une fois celui-ci fermé. */
export const prevenirQuads = () => ecoutes.forEach((ecoute) => ecoute());

export async function annulerChangement(annulation: AnnulationChangement): Promise<void> {
  await (await ouvrirDonnees()).quads.annulerChangement(annulation);
  prevenirQuads();
}

export async function modifierQuad(id: string, changements: ChangementsQuad): Promise<void> {
  await (await ouvrirDonnees()).quads.modifier(id, changements);
  prevenirQuads();
}

export async function supprimerQuad(id: string): Promise<void> {
  await (await ouvrirDonnees()).quads.supprimer(id);
  void nettoyerPhotos();
  prevenirQuads();
}
