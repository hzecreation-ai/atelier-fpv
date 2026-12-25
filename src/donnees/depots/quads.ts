import type { BaseSql } from '../base';
import { exigerExistence, exigerParId, inserer, lireAvecIllisibles, lireLignes, lireParId, modifierLigne, TABLES } from '../tables';
import type { LigneQuad, LigneQuadPiece, Saisie } from '../types';
import { verifierReference, type Contexte } from './contexte';

type Gere = 'id' | 'cree_le' | 'modifie_le' | 'archive';
export type NouveauQuad = Saisie<Omit<LigneQuad, Gere>>;
export type ChangementsQuad = Partial<Omit<LigneQuad, Gere | 'build_origine_id'>>;
/** `instantane` : copie complète de la pièce, fournie par l'appelant (le catalogue n'est pas en base). */
export type NouvellePieceQuad = Saisie<Omit<LigneQuadPiece, 'id' | 'quad_id'>>;

export function depotQuads({ base, nouvelId, maintenant }: Contexte) {
  const changerArchive = (id: string, archive: 0 | 1) =>
    modifierLigne(base, TABLES.quad, id, { archive, modifie_le: maintenant() });

  async function insererPiece(tx: BaseSql, quadId: string, piece: NouvellePieceQuad) {
    await verifierReference(tx, piece);
    return inserer(tx, TABLES.quadPiece, { ...piece, id: nouvelId(), quad_id: quadId });
  }

  /** Retire et/ou pose une pièce, et garde la trace du changement (QUAD-3). */
  async function changerPiece(
    tx: BaseSql,
    quadId: string,
    retiree: LigneQuadPiece | null,
    posee: NouvellePieceQuad | null,
    note: string | undefined,
  ): Promise<LigneQuadPiece | null> {
    const role = posee?.role ?? retiree?.role;
    if (role === undefined) throw new Error('Aucune pièce à changer.');
    const date = maintenant();
    await modifierLigne(tx, TABLES.quad, quadId, { modifie_le: date });
    if (retiree) await tx.executer('DELETE FROM quad_piece WHERE id = ?', [retiree.id]);
    const nouvelle = posee ? await insererPiece(tx, quadId, posee) : null;
    await inserer(tx, TABLES.quadHistorique, {
      id: nouvelId(),
      quad_id: quadId,
      date,
      role,
      piece_retiree: retiree?.instantane,
      piece_posee: posee?.instantane,
      note,
    });
    return nouvelle;
  }

  return {
    /** Crée le quad et toutes ses pièces d'un coup (validation d'un build, CAL-7) : tout ou rien. */
    creer: (quad: NouveauQuad, pieces: NouvellePieceQuad[] = []): Promise<LigneQuad> =>
      base.transaction(async (tx) => {
        const date = maintenant();
        const cree = await inserer(tx, TABLES.quad, {
          ...quad,
          id: nouvelId(),
          cree_le: date,
          modifie_le: date,
          archive: 0,
        });
        for (const piece of pieces) await insererPiece(tx, cree.id, piece);
        return cree;
      }),
    lire: (id: string) => lireParId(base, TABLES.quad, id),
    lister: ({ archives = false } = {}) =>
      lireLignes(base, TABLES.quad, 'WHERE archive = ? ORDER BY nom COLLATE NOCASE, id', [archives ? 1 : 0]),
    modifier: (id: string, changements: ChangementsQuad) =>
      modifierLigne(base, TABLES.quad, id, { ...changements, modifie_le: maintenant() }),
    archiver: (id: string) => changerArchive(id, 1),
    restaurer: (id: string) => changerArchive(id, 0),
    /** Supprime le quad, ses pièces et son historique, ou l'archive si une batterie ou un cycle y renvoie. */
    supprimer: (id: string): Promise<'supprime' | 'archive'> =>
      base.transaction(async (tx) => {
        await exigerExistence(tx, TABLES.quad, id);
        const renvois = await tx.lire(
          `SELECT 1 FROM cycle WHERE quad_id = ?
           UNION ALL SELECT 1 FROM batterie_quad WHERE quad_id = ? LIMIT 1`,
          [id, id],
        );
        if (renvois.length > 0) {
          await modifierLigne(tx, TABLES.quad, id, { archive: 1, modifie_le: maintenant() });
          return 'archive';
        }
        await tx.executer('DELETE FROM quad WHERE id = ?', [id]);
        return 'supprime';
      }),

    listerPieces: (quadId: string) =>
      lireAvecIllisibles(base, TABLES.quadPiece, 'WHERE quad_id = ? ORDER BY rowid', [quadId]),
    ajouterPiece: (quadId: string, piece: NouvellePieceQuad, note?: string): Promise<LigneQuadPiece> =>
      base.transaction(async (tx) => (await changerPiece(tx, quadId, null, piece, note)) as LigneQuadPiece),
    remplacerPiece: (pieceId: string, nouvelle: NouvellePieceQuad, note?: string): Promise<LigneQuadPiece> =>
      base.transaction(async (tx) => {
        const retiree = await exigerParId(tx, TABLES.quadPiece, pieceId);
        if (nouvelle.role !== retiree.role) {
          throw new Error(`Rôle différent : ${retiree.role} ne se remplace pas par ${nouvelle.role}.`);
        }
        return (await changerPiece(tx, retiree.quad_id, retiree, nouvelle, note)) as LigneQuadPiece;
      }),
    retirerPiece: (pieceId: string, note?: string): Promise<void> =>
      base.transaction(async (tx) => {
        const retiree = await exigerParId(tx, TABLES.quadPiece, pieceId);
        await changerPiece(tx, retiree.quad_id, retiree, null, note);
      }),
    /** Le changement le plus récent d'abord. */
    listerHistorique: (quadId: string) =>
      lireAvecIllisibles(base, TABLES.quadHistorique, 'WHERE quad_id = ? ORDER BY date DESC, rowid DESC', [quadId]),
  };
}
