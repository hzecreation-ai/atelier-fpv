/** « Freestyle 5 pouces 6S » de la maquette 020-022-029 : 494,2 g sans batterie, 697,2 g avec sa batterie de 203 g. */
import type { NouvellePieceQuad } from '@/donnees/depots/quads';
import type { Role } from '@/donnees/types';

const POIDS: readonly [Role, string, number][] = [
  ['chassis', 'Source One V6', 136.5],
  ['moteur', 'XING2 2207', 31.6],
  ['helice', 'MCK 51466', 4.05],
  ['fc', 'F405 V4', 10.5],
  ['esc', 'BLS 55A', 23.5],
  ['camera', 'Toothless', 8.5],
  ['vtx', 'TX Ultra', 7],
  ['recepteur', 'Nano', 0.6],
  ['divers', 'GoPro', 165],
  ['batterie', 'R-Line 1300', 203],
];

export const pieceQuad = (role: Role, nom: string, poids_g?: number): NouvellePieceQuad => ({
  role,
  ...(role === 'divers' ? { ref_type: null, ref_id: null } : { ref_type: 'catalogue' as const, ref_id: `${role}-test` }),
  quantite: role === 'moteur' || role === 'helice' ? 4 : 1,
  instantane: { nom, ...(role !== 'divers' && { categorie: role }), ...(poids_g !== undefined && { poids_g }) },
});

/** Pièces du quad ; `poids` en change certains (`null` : pièce absente, `undefined` : poids inconnu). */
export const piecesFreestyle = (poids: Partial<Record<Role, number | null | undefined>> = {}): NouvellePieceQuad[] =>
  POIDS.filter(([role]) => poids[role] !== null).map(([role, nom, poids_g]) =>
    pieceQuad(role, nom, role in poids ? (poids[role] ?? undefined) : poids_g),
  );
