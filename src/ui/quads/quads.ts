/** Lectures et écritures des quads, sur la base du téléphone. */
import type { AnnulationChangement, ChangementsQuad } from '@/donnees/depots/quads';
import { ouvrirDonnees } from '@/donnees/ouverture';
import type { Lecture } from '@/donnees/tables';
import type { LigneQuad, LigneQuadHistorique, LigneQuadPiece } from '@/donnees/types';

export interface QuadAvecPieces {
  quad: LigneQuad;
  lecture: Lecture<LigneQuadPiece>;
}

/** Par nom. */
export async function lireQuads(): Promise<QuadAvecPieces[]> {
  return (await ouvrirDonnees()).enTransaction(async ({ quads }) => {
    const liste = await quads.lister();
    const pieces = await quads.listerToutesPieces();
    return liste.map((quad) => ({ quad, lecture: pieces.get(quad.id) ?? { lignes: [], illisibles: [] } }));
  });
}

/** `null` : supprimé, ou lien périmé. */
export async function lireQuad(id: string): Promise<QuadAvecPieces | null> {
  return (await ouvrirDonnees()).enTransaction(async ({ quads }) => {
    const quad = await quads.lire(id);
    return quad && { quad, lecture: await quads.listerPieces(id) };
  });
}

/** Changements montrés dans la fiche ; les autres sont sur leur page. */
export const CHANGEMENTS_DE_LA_FICHE = 3;

export interface HistoriqueLu {
  lecture: Lecture<LigneQuadHistorique>;
  /** Tous les changements, même non lus. */
  nombre: number;
}
export interface FicheLue extends QuadAvecPieces {
  historique: HistoriqueLu;
}

/** Le quad, ses pièces et ses derniers changements ; `null` : supprimé, ou lien périmé. */
export async function lireFiche(id: string): Promise<FicheLue | null> {
  return (await ouvrirDonnees()).enTransaction(async ({ quads }) => {
    const quad = await quads.lire(id);
    if (!quad) return null;
    const lecture = await quads.listerPieces(id);
    const nombre = await quads.compterHistorique(id);
    return { quad, lecture, historique: { nombre, lecture: await quads.listerHistorique(id, CHANGEMENTS_DE_LA_FICHE) } };
  });
}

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

/** À appeler une fois l'écran du geste fermé. */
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
  prevenirQuads();
}
