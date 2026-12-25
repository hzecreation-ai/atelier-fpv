/** Libellés du poids et du prix : pour un moteur ou une hélice, ils disent « un seul » (maquette 013, §1). */
import type { ParseKeys } from 'i18next';

import type { CategoriePiece } from '@/catalogue/schema';

const PAR_UNITE = {
  moteur: { poids: 'cat.poids.moteur', prix: 'perso.champ.prix_moteur' },
  helice: { poids: 'cat.poids.helice', prix: 'perso.champ.prix_helice' },
} as const satisfies Partial<Record<CategoriePiece, { poids: ParseKeys; prix: ParseKeys }>>;

/** Vendus par lot, montés par quatre. */
export const parUnite = (categorie: CategoriePiece | null): categorie is keyof typeof PAR_UNITE =>
  categorie !== null && categorie in PAR_UNITE;

export const libellePoids = (categorie: CategoriePiece | null) =>
  parUnite(categorie) ? PAR_UNITE[categorie].poids : 'cat.poids.unite';

export const libellePrix = (categorie: CategoriePiece | null) =>
  parUnite(categorie) ? PAR_UNITE[categorie].prix : 'perso.champ.prix';
