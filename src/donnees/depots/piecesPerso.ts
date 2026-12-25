import type { BaseSql, ValeurSql } from '../base';
import {
  decoderLigne,
  ErreurLigneIllisible,
  exigerExistence,
  inserer,
  lireAvecIllisibles,
  lireParId,
  modifierLigne,
  TABLES,
} from '../tables';
import type { LignePiecePerso, Saisie } from '../types';
import type { Contexte } from './contexte';

const TABLE = TABLES.piecePerso;

type Gere = 'id' | 'cree_le' | 'modifie_le' | 'archive';
export type NouvellePiecePerso = Saisie<Omit<LignePiecePerso, Gere>>;
export type ChangementsPiecePerso = Partial<Omit<LignePiecePerso, Gere | 'id_catalogue_origine'>>;

/** Ligne dont les caractéristiques ne sont pas contrôlées ; `null` si leur JSON est illisible. */
export type LignePiecePersoBrute = Omit<LignePiecePerso, 'caracteristiques'> & { caracteristiques: unknown };

/** Correction d'une pièce du catalogue (ADR 0012) : seulement les valeurs changées, `null` = non corrigée. */
export type CorrectionAEnregistrer = Pick<
  LignePiecePerso,
  'categorie' | 'nom' | 'poids_g' | 'prix_centimes' | 'caracteristiques'
> & { id_catalogue_origine: string };

function decoderBrute(brute: Record<string, ValeurSql>): LignePiecePersoBrute {
  try {
    return decoderLigne(TABLE, brute);
  } catch (erreur) {
    if (!(erreur instanceof ErreurLigneIllisible)) throw erreur;
    return decoderLigne(TABLE, { ...brute, caracteristiques: 'null' });
  }
}

/** Lignes de correction d'une pièce du catalogue, celle qui compte d'abord. */
const idsCorrections = async (tx: BaseSql, idCatalogue: string) =>
  (
    await tx.lire<{ id: string }>(
      'SELECT id FROM piece_perso WHERE id_catalogue_origine = ? ORDER BY archive, modifie_le DESC, rowid DESC',
      [idCatalogue],
    )
  ).map(({ id }) => id);

/**
 * Efface des lignes de correction. Un build ou un quad qui y renvoie (fichier modifié à la main) est
 * d'abord ramené à la pièce du catalogue : sinon il la perdrait, et la sauvegarde écarterait sa ligne.
 */
async function effacerCorrections(tx: BaseSql, idCatalogue: string, ids: readonly string[]) {
  for (const id of ids) {
    for (const table of ['build_piece', 'quad_piece']) {
      await tx.executer(`UPDATE ${table} SET ref_type = 'catalogue', ref_id = ? WHERE ref_type = 'perso' AND ref_id = ?`, [
        idCatalogue,
        id,
      ]);
    }
    await tx.executer('DELETE FROM piece_perso WHERE id = ?', [id]);
  }
}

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
    /**
     * Toutes les lignes, de la plus ancienne modification à la plus récente : pièces ajoutées, archivées
     * et corrections. Réservé à `src/pieces`, qui les contrôle et les réunit au catalogue.
     */
    lireToutes: async (): Promise<LignePiecePersoBrute[]> =>
      (await base.lire<Record<string, ValeurSql>>('SELECT * FROM piece_perso ORDER BY modifie_le, rowid')).map(decoderBrute),
    /**
     * Enregistre l'unique correction d'une pièce du catalogue, ou l'efface si elle est vide. Les lignes
     * en trop (fichier modifié à la main) sont effacées.
     */
    enregistrerCorrection: (correction: CorrectionAEnregistrer): Promise<void> =>
      base.transaction(async (tx) => {
        const { id_catalogue_origine: idCatalogue, poids_g, prix_centimes, caracteristiques } = correction;
        const ids = await idsCorrections(tx, idCatalogue);
        if (poids_g === null && prix_centimes === null && Object.keys(caracteristiques).length === 0) {
          return effacerCorrections(tx, idCatalogue, ids);
        }
        const [gardee, ...enTrop] = ids;
        await effacerCorrections(tx, idCatalogue, enTrop);
        const date = maintenant();
        const ligne = { ...correction, marque: null, source_texte: null, archive: 0, modifie_le: date } as const;
        if (gardee === undefined) await inserer(tx, TABLE, { ...ligne, id: nouvelId(), cree_le: date });
        else await modifierLigne(tx, TABLE, gardee, ligne);
      }),
    effacerCorrection: (idCatalogue: string): Promise<void> =>
      base.transaction(async (tx) => effacerCorrections(tx, idCatalogue, await idsCorrections(tx, idCatalogue))),
    /** Lignes non archivées, corrections comprises, par nom. Pour un écran, passer par `src/pieces`. */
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
