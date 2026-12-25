import { exigerExistence, inserer, lireAvecIllisibles, lireParId, modifierLigne, TABLES } from '../tables';
import type { LignePiecePerso, Saisie } from '../types';
import type { Contexte } from './contexte';

const TABLE = TABLES.piecePerso;

type Gere = 'id' | 'cree_le' | 'modifie_le' | 'archive';
export type NouvellePiecePerso = Saisie<Omit<LignePiecePerso, Gere>>;
export type ChangementsPiecePerso = Partial<Omit<LignePiecePerso, Gere | 'id_catalogue_origine'>>;

export function depotPiecesPerso({ base, nouvelId, maintenant }: Contexte) {
  const changerArchive = (id: string, archive: 0 | 1) =>
    modifierLigne(base, TABLE, id, { archive, modifie_le: maintenant() });

  return {
    creer(piece: NouvellePiecePerso): Promise<LignePiecePerso> {
      const date = maintenant();
      return inserer(base, TABLE, { ...piece, id: nouvelId(), cree_le: date, modifie_le: date, archive: 0 });
    },
    /** Rend aussi une pièce archivée : un build peut encore y renvoyer. */
    lire: (id: string) => lireParId(base, TABLE, id),
    /** Pièces proposées au choix (non archivées), par nom. */
    lister: (categorie?: string) =>
      categorie === undefined
        ? lireAvecIllisibles(base, TABLE, 'WHERE archive = 0 ORDER BY nom COLLATE NOCASE, id')
        : lireAvecIllisibles(base, TABLE, 'WHERE archive = 0 AND categorie = ? ORDER BY nom COLLATE NOCASE, id', [
            categorie,
          ]),
    /** Copies corrigées d'une pièce du catalogue (CAT-3), la plus récente d'abord. */
    listerCorrections: (idCatalogue: string) =>
      lireAvecIllisibles(
        base,
        TABLE,
        'WHERE archive = 0 AND id_catalogue_origine = ? ORDER BY modifie_le DESC, rowid DESC',
        [idCatalogue],
      ),
    modifier: (id: string, changements: ChangementsPiecePerso) =>
      modifierLigne(base, TABLE, id, { ...changements, modifie_le: maintenant() }),
    archiver: (id: string) => changerArchive(id, 1),
    restaurer: (id: string) => changerArchive(id, 0),
    /** Supprime la pièce, ou l'archive si un build ou un quad y renvoie. */
    supprimer: (id: string): Promise<'supprimee' | 'archivee'> =>
      base.transaction(async (tx) => {
        await exigerExistence(tx, TABLE, id);
        const renvois = await tx.lire(
          `SELECT 1 FROM build_piece WHERE ref_type = 'perso' AND ref_id = ?
           UNION ALL SELECT 1 FROM quad_piece WHERE ref_type = 'perso' AND ref_id = ? LIMIT 1`,
          [id, id],
        );
        if (renvois.length > 0) {
          await modifierLigne(tx, TABLE, id, { archive: 1, modifie_le: maintenant() });
          return 'archivee';
        }
        await tx.executer('DELETE FROM piece_perso WHERE id = ?', [id]);
        return 'supprimee';
      }),
  };
}
