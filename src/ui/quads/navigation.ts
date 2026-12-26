/** Adresses des écrans d'un quad. */
import type { CategoriePiece } from '@/catalogue/schema';

export const LISTE_QUADS = '/atelier';

export const lienQuad = (id: string) => ({ pathname: '/quad/[id]', params: { id } }) as const;
export const lienPesee = (id: string) => ({ pathname: '/quad/[id]/pesee', params: { id } }) as const;
/** Pièce montée ; `piece` : sa ligne dans la fiche. */
export const lienMontee = (id: string, piece: string) => ({ pathname: '/quad/[id]/piece/[piece]', params: { id, piece } }) as const;
/** « Corriger le poids ou le prix ici ». */
export const lienCorriger = (id: string, piece: string) => ({ pathname: '/quad/[id]/corriger/[piece]', params: { id, piece } }) as const;
export const lienHistorique = (id: string) => ({ pathname: '/quad/[id]/historique', params: { id } }) as const;
/** Toutes les batteries associées, puis le choix. */
export const lienBatteriesQuad = (id: string) => ({ pathname: '/quad/[id]/batteries', params: { id } }) as const;
export const lienChoisirBatteries = (id: string) => ({ pathname: '/quad/[id]/batteries/choisir', params: { id } }) as const;
export const lienNotes = (id: string) => ({ pathname: '/quad/[id]/notes', params: { id } }) as const;

const siConnu = <N extends string>(nom: N, valeur?: string) => (valeur === undefined ? {} : { [nom]: valeur }) as { [K in N]?: string };

/** `montee` : pièce à remplacer ; absente pour un rôle vide. */
export const lienChoisirPour = (id: string, role: CategoriePiece, montee?: string) =>
  ({ pathname: '/quad/[id]/choisir/[role]', params: { id, role, ...siConnu('montee', montee) } }) as const;
/** Fiche d'une pièce proposée ; `voir` : son identifiant dans le catalogue ou « Mes pièces ». */
export const lienVoir = (id: string, voir: string, montee?: string) =>
  ({ pathname: '/quad/[id]/voir/[voir]', params: { id, voir, ...siConnu('montee', montee) } }) as const;
/** `nom` : texte cherché, repris tel que tapé. */
export const lienAjouterAuQuad = (id: string, role: CategoriePiece, nom: string) =>
  ({ pathname: '/quad/[id]/ajouter/[role]', params: { id, role, nom } }) as const;
/** Nouveau divers ; `corrige` ou `remplace` : celui de la fiche. */
export const lienDiversQuad = (id: string, { corrige, remplace }: { corrige?: string; remplace?: string } = {}) =>
  ({ pathname: '/quad/[id]/divers', params: { id, ...siConnu('corrige', corrige), ...siConnu('remplace', remplace) } }) as const;
