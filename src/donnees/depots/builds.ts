import type { BaseSql } from '../base';
import { exigerParId, inserer, lireLignes, lireParId, modifierLigne, TABLES } from '../tables';
import type { LigneBuild, LigneBuildPiece, RefType, Saisie } from '../types';
import { verifierReference, type Contexte } from './contexte';

type Gere = 'id' | 'cree_le' | 'modifie_le';
export type NouveauBuild = Saisie<Omit<LigneBuild, Gere>>;
export type NouvellePieceBuild = Saisie<Omit<LigneBuildPiece, 'id' | 'build_id'>>;
export type ChangementsPieceBuild = Partial<
  Pick<LigneBuildPiece, 'quantite' | 'libelle_divers' | 'poids_divers_g'>
>;

export function depotBuilds({ base, nouvelId, maintenant }: Contexte) {
  const toucher = (tx: BaseSql, id: string) =>
    modifierLigne(tx, TABLES.build, id, { modifie_le: maintenant() });

  return {
    /** Un build peut être créé vide ou incomplet (CAL-1). */
    creer(build: NouveauBuild): Promise<LigneBuild> {
      const date = maintenant();
      return inserer(base, TABLES.build, { ...build, id: nouvelId(), cree_le: date, modifie_le: date });
    },
    lire: (id: string) => lireParId(base, TABLES.build, id),
    lister: () => lireLignes(base, TABLES.build, 'ORDER BY modifie_le DESC, rowid DESC'),
    modifier: (id: string, changements: Partial<Omit<LigneBuild, Gere>>) =>
      modifierLigne(base, TABLES.build, id, { ...changements, modifie_le: maintenant() }),
    /** Supprime le build et ses pièces ; un quad qui en vient garde ses instantanés. */
    async supprimer(id: string): Promise<void> {
      await base.executer('DELETE FROM build WHERE id = ?', [id]);
    },

    /** Nombre de builds qui utilisent une pièce ; un renvoi vers sa correction (fichier modifié à la main) compte aussi. */
    async compterAvecPiece(refType: RefType, refId: string): Promise<number> {
      const [{ n }] = await base.lire<{ n: number }>(
        `SELECT COUNT(DISTINCT build_id) AS n FROM build_piece WHERE (ref_type = ? AND ref_id = ?)
         OR (? = 'catalogue' AND ref_type = 'perso' AND ref_id IN (SELECT id FROM piece_perso WHERE id_catalogue_origine = ?))`,
        [refType, refId, refType, refId],
      );
      return n;
    },

    listerPieces: (buildId: string) =>
      lireLignes(base, TABLES.buildPiece, 'WHERE build_id = ? ORDER BY rowid', [buildId]),
    /** Pose une pièce : remplace celle du même rôle, sauf les « divers » qui s'ajoutent. */
    poserPiece: (buildId: string, piece: NouvellePieceBuild): Promise<LigneBuildPiece> =>
      base.transaction(async (tx) => {
        await toucher(tx, buildId);
        await verifierReference(tx, piece);
        if (piece.role !== 'divers') {
          await tx.executer('DELETE FROM build_piece WHERE build_id = ? AND role = ?', [buildId, piece.role]);
        }
        return inserer(tx, TABLES.buildPiece, { ...piece, id: nouvelId(), build_id: buildId });
      }),
    modifierPiece: (pieceId: string, changements: ChangementsPieceBuild): Promise<void> =>
      base.transaction(async (tx) => {
        const piece = await exigerParId(tx, TABLES.buildPiece, pieceId);
        await modifierLigne(tx, TABLES.buildPiece, pieceId, changements);
        await toucher(tx, piece.build_id);
      }),
    retirerPiece: (pieceId: string): Promise<void> =>
      base.transaction(async (tx) => {
        const piece = await exigerParId(tx, TABLES.buildPiece, pieceId);
        await tx.executer('DELETE FROM build_piece WHERE id = ?', [pieceId]);
        await toucher(tx, piece.build_id);
      }),
  };
}
