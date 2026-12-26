import type { BaseSql } from '../base';
import { exigerParId, inserer, lireLignes, lireParId, modifierLigne, TABLES } from '../tables';
import type { LigneBuild, LigneBuildPiece, RefType, Saisie } from '../types';
import { verifierReference, type Contexte } from './contexte';

type Gere = 'id' | 'cree_le' | 'modifie_le';
export type NouveauBuild = Saisie<Omit<LigneBuild, Gere>>;
/** Une poussée ne s'écrit pas sans ses pièces : celles de l'ancienne valeur la feraient croire vérifiée (046). */
export type ChangementsBuild = Partial<Omit<LigneBuild, Gere | 'poussee_saisie_g'>> &
  ({ poussee_saisie_g?: undefined } | Pick<LigneBuild, 'poussee_saisie_g' | 'poussee_saisie_pour'>);
export type NouvellePieceBuild = Saisie<Omit<LigneBuildPiece, 'id' | 'build_id'>>;
export type ChangementsPieceBuild = Partial<
  Pick<LigneBuildPiece, 'quantite' | 'libelle_divers' | 'poids_divers_g'>
>;

const SANS_LIGNE = 'NOT EXISTS (SELECT 1 FROM build_piece WHERE build_id = build.id)';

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
    modifier: (id: string, changements: ChangementsBuild) =>
      modifierLigne(base, TABLES.build, id, { ...changements, modifie_le: maintenant() }),
    /** Supprime le build et ses pièces ; un quad qui en vient garde ses instantanés. */
    async supprimer(id: string): Promise<void> {
      await base.executer('DELETE FROM build WHERE id = ?', [id]);
    },
    /** Efface un build quitté sans rien dedans et sans autre nom que `nom` ; sinon, ne fait rien et rend `false`. */
    supprimerSiVide: async (id: string, nom: string): Promise<boolean> =>
      (await base.executer(`DELETE FROM build WHERE id = ? AND nom = ? AND ${SANS_LIGNE}`, [id, nom])) > 0,
    /** Remet un build effacé, tel qu'il était : identifiant et dates compris. */
    async remettre(build: LigneBuild): Promise<void> {
      await inserer(base, TABLES.build, build);
    },
    /** Builds créés puis jamais touchés : l'appli s'est arrêtée avant que leur écran ne les efface. */
    async supprimerJamaisTouches(): Promise<void> {
      await base.executer(`DELETE FROM build WHERE modifie_le = cree_le AND ${SANS_LIGNE}`);
    },
    /** Copie le build et toutes ses lignes ; seuls changent les identifiants, le nom et les dates. */
    dupliquer: (id: string, nom: string): Promise<LigneBuild> =>
      base.transaction(async (tx) => {
        const build = await exigerParId(tx, TABLES.build, id);
        const lignes = await lireLignes(tx, TABLES.buildPiece, 'WHERE build_id = ? ORDER BY rowid', [id]);
        const cree_le = maintenant();
        // Une milliseconde d'écart : la copie d'un build vide n'est pas un build jamais touché.
        const modifie_le = new Date(Date.parse(cree_le) + 1).toISOString();
        const copie = await inserer(tx, TABLES.build, { ...build, id: nouvelId(), nom, cree_le, modifie_le });
        for (const ligne of lignes) {
          await inserer(tx, TABLES.buildPiece, { ...ligne, id: nouvelId(), build_id: copie.id });
        }
        return copie;
      }),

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
    /** Lignes de tous les builds, en une seule requête, pour leur liste. */
    listerToutesPieces: () => lireLignes(base, TABLES.buildPiece, 'ORDER BY rowid'),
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
    /**
     * Remet une ligne telle qu'elle était, à la place de celle qui occupe son rôle (« Annuler »). Sa référence
     * n'est pas vérifiée : une pièce déjà introuvable doit pouvoir revenir aussi.
     */
    remettrePiece: (ligne: LigneBuildPiece): Promise<void> =>
      base.transaction(async (tx) => {
        await toucher(tx, ligne.build_id);
        if (ligne.role !== 'divers') {
          await tx.executer('DELETE FROM build_piece WHERE build_id = ? AND role = ?', [ligne.build_id, ligne.role]);
        }
        await inserer(tx, TABLES.buildPiece, ligne);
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
