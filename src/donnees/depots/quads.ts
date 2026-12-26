import type { BaseSql, ValeurSql } from '../base';
import {
  decoderLigne,
  decoderLignes,
  ErreurLigneIllisible,
  exigerExistence,
  inserer,
  lireAvecIllisibles,
  lireLignes,
  lireParId,
  modifierLigne,
  TABLES,
  type Lecture,
} from '../tables';
import type { LigneQuad, LigneQuadPiece, ObjetJson, Role, Saisie } from '../types';
import { verifierReference, type Contexte } from './contexte';

type Gere = 'id' | 'cree_le' | 'modifie_le' | 'archive';
/** Poids et date vont ensemble : seuls `peser` et `retirerPesee` les écrivent. */
type Pesee = 'poids_pese_g' | 'poids_pese_le';
export type NouveauQuad = Saisie<Omit<LigneQuad, Gere | Pesee>>;
export type ChangementsQuad = Partial<Omit<LigneQuad, Gere | Pesee | 'build_origine_id'>>;
/** `instantane` : copie complète de la pièce, fournie par l'appelant (le catalogue n'est pas en base). */
export type NouvellePieceQuad = Saisie<Omit<LigneQuadPiece, 'id' | 'quad_id'>>;

/** Ligne d'une pièce montée, telle qu'elle est en base, pour la remettre à l'identique. */
interface PieceBrute {
  ligne: Readonly<Record<string, ValeurSql>>;
  /** Rang dans la table, qui donne l'ordre des pièces. */
  place: number;
}

/** De quoi défaire un changement : l'écran le garde le temps du bouton « Annuler », rien n'est en base. */
export interface AnnulationChangement {
  quadId: string;
  historiqueId: string;
  poseeId: string | null;
  retiree: PieceBrute | null;
}

export interface ChangementPiece<P extends LigneQuadPiece | null = LigneQuadPiece | null> {
  /** Pièce posée ; `null` pour un retrait. */
  piece: P;
  /** `null` si l'ancienne pièce était illisible : la base ne peut pas la réécrire. */
  annulation: AnnulationChangement | null;
}

/** Un autre changement a suivi, le quad a été pesé depuis, ou c'est déjà annulé : rien n'a été modifié. */
export class ErreurAnnulationRefusee extends Error {
  constructor() {
    super('Annulation refusée : un autre changement ou une pesée a suivi.');
    this.name = 'ErreurAnnulationRefusee';
  }
}

/** « Corriger ici ». Absent : inchangé. `null` : donnée manquante. */
export interface CorrectionPieceQuad {
  poids_g?: number | null;
  prix_centimes?: number | null;
  /** Divers seulement. */
  nom?: string | null;
  /** Divers seulement. */
  quantite?: number;
}

/** Instant en ms ; `-Infinity` pour une date absente ou illisible. */
function instantDe(date: string | null): number {
  const instant = date === null ? NaN : Date.parse(date);
  return Number.isNaN(instant) ? -Infinity : instant;
}

/**
 * L'heure du téléphone, ou `minimum` si elle est en retard sur lui (heure reculée) : l'ordre des gestes du
 * pilote est gardé, comme `daterAction` pour les batteries.
 */
const auPlusTot = (maintenant: string, minimum: number) =>
  Date.parse(maintenant) >= minimum ? maintenant : new Date(minimum).toISOString();

const estObjet = (valeur: unknown): valeur is ObjetJson =>
  typeof valeur === 'object' && valeur !== null && !Array.isArray(valeur);

/**
 * Copie utilisable d'une pièce montée. Sans nom, ou d'une autre catégorie que son rôle (fichier modifié à
 * la main), une pièce est illisible ; un divers peut ne pas avoir de nom.
 */
export function estCopieLisible(role: Role, instantane: unknown): instantane is ObjetJson {
  if (!estObjet(instantane)) return false;
  const { nom, categorie = role } = instantane;
  return role === 'divers' || (typeof nom === 'string' && nom !== '' && categorie === role);
}

function verifierCorrection(role: Role, { poids_g, prix_centimes, nom, quantite }: CorrectionPieceQuad) {
  const refuser = (champ: string) => {
    throw new Error(`Correction refusée : ${champ}`);
  };
  if (role !== 'divers' && nom !== undefined) refuser('nom');
  if (role !== 'divers' && quantite !== undefined) refuser('quantite');
  if (poids_g !== undefined && poids_g !== null && !(Number.isFinite(poids_g) && poids_g > 0)) refuser('poids_g');
  if (prix_centimes !== undefined && prix_centimes !== null && !(Number.isSafeInteger(prix_centimes) && prix_centimes >= 0)) {
    refuser('prix_centimes');
  }
  if (quantite !== undefined && !(Number.isSafeInteger(quantite) && quantite > 0)) refuser('quantite');
}

export function depotQuads({ base, nouvelId, maintenant }: Contexte) {
  async function instantPesee(tx: BaseSql, quadId: string) {
    const [quad] = await tx.lire<{ poids_pese_le: string | null }>('SELECT poids_pese_le FROM quad WHERE id = ?', [quadId]);
    return instantDe(quad?.poids_pese_le ?? null);
  }

  const changerArchive = (id: string, archive: 0 | 1) =>
    modifierLigne(base, TABLES.quad, id, { archive, modifie_le: maintenant() });

  async function insererPiece(tx: BaseSql, quadId: string, piece: NouvellePieceQuad) {
    await verifierReference(tx, piece);
    return inserer(tx, TABLES.quadPiece, { ...piece, id: nouvelId(), quad_id: quadId });
  }

  /** Pièce montée, lue sans exiger une copie lisible : `instantane` vaut alors `null`. */
  async function lirePieceMontee(tx: BaseSql, id: string) {
    const [trouvee] = await tx.lire<Record<string, ValeurSql>>(
      'SELECT quad_piece.*, rowid AS place FROM quad_piece WHERE id = ?',
      [id],
    );
    if (!trouvee) throw new Error(`Ligne introuvable : quad_piece ${id}`);
    const { place, ...ligne } = trouvee;
    let instantane: ObjetJson | null = null;
    try {
      const lue: unknown = decoderLigne(TABLES.quadPiece, ligne).instantane;
      if (estObjet(lue)) instantane = lue;
    } catch (erreur) {
      if (!(erreur instanceof ErreurLigneIllisible)) throw erreur;
    }
    return { id, quadId: ligne.quad_id as string, role: ligne.role as Role, instantane, brute: { ligne, place: place as number } };
  }
  type PieceMontee = Awaited<ReturnType<typeof lirePieceMontee>>;

  /** Retire et/ou pose une pièce, et garde la trace du changement (QUAD-3). */
  async function changerPiece<P extends NouvellePieceQuad | null>(
    tx: BaseSql,
    quadId: string,
    retiree: PieceMontee | null,
    posee: P,
    note: string | undefined,
  ) {
    const role = posee?.role ?? retiree?.role;
    if (role === undefined) throw new Error('Aucune pièce à changer.');
    // Toujours après la pesée, pour qu'elle soit vue comme dépassée.
    const date = auPlusTot(maintenant(), (await instantPesee(tx, quadId)) + 1);
    await modifierLigne(tx, TABLES.quad, quadId, { modifie_le: date });
    if (retiree) await tx.executer('DELETE FROM quad_piece WHERE id = ?', [retiree.id]);
    const piece = posee ? await insererPiece(tx, quadId, posee) : null;
    const { id: historiqueId } = await inserer(tx, TABLES.quadHistorique, {
      id: nouvelId(),
      quad_id: quadId,
      date,
      role,
      // Copie illisible : objet vide, que l'écran nomme « pièce illisible » et que la sauvegarde accepte.
      piece_retiree: retiree && (retiree.instantane ?? {}),
      piece_posee: posee?.instantane,
      note,
    });
    const annulable = retiree === null || retiree.instantane !== null;
    return {
      piece,
      annulation: annulable ? { quadId, historiqueId, poseeId: piece?.id ?? null, retiree: retiree?.brute ?? null } : null,
    } as ChangementPiece<P extends null ? null : LigneQuadPiece>;
  }

  async function remettrePiece(tx: BaseSql, { ligne, place }: PieceBrute) {
    // La pièce d'origine peut ne plus exister dans « Mes pièces » : la copie suffit (BUG-014).
    // Le rang n'a pu être repris, par un autre quad, que si cette pièce avait le plus grand : un nouveau
    // rang la remet alors aussi en dernier dans son quad.
    const prise = await tx.lire('SELECT 1 FROM quad_piece WHERE rowid = ?', [place]);
    const colonnes = Object.keys(TABLES.quadPiece.colonnes);
    await tx.executer(
      `INSERT INTO quad_piece (rowid, ${colonnes.join(', ')}) VALUES (?, ${colonnes.map(() => '?').join(', ')})`,
      [prise.length > 0 ? null : place, ...colonnes.map((colonne) => ligne[colonne])],
    );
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
    /** Toutes les photos notées, quads archivés ou illisibles compris : les autres fichiers sont à effacer. */
    listerPhotos: () =>
      base.lire<{ id: string; photo_chemin: string }>('SELECT id, photo_chemin FROM quad WHERE photo_chemin IS NOT NULL'),
    modifier: (id: string, changements: ChangementsQuad) =>
      modifierLigne(base, TABLES.quad, id, { ...changements, modifie_le: maintenant() }),
    archiver: (id: string) => changerArchive(id, 1),
    restaurer: (id: string) => changerArchive(id, 0),
    /**
     * Efface pour de bon le quad, ses pièces, son historique et ses liens avec les batteries (D28), d'un seul coup.
     * Ses cycles restent et comptent toujours pour leur batterie, mais sans quad.
     */
    supprimer: (id: string): Promise<void> =>
      base.transaction(async (tx) => {
        await exigerExistence(tx, TABLES.quad, id);
        await tx.executer('UPDATE cycle SET quad_id = NULL WHERE quad_id = ?', [id]);
        // Pièces, historique et liens partent avec lui (ON DELETE CASCADE).
        await tx.executer('DELETE FROM quad WHERE id = ?', [id]);
      }),

    listerPieces: (quadId: string) =>
      lireAvecIllisibles(base, TABLES.quadPiece, 'WHERE quad_id = ? ORDER BY rowid', [quadId]),
    /** Pièces de tous les quads en une requête, par quad ; absent : aucune pièce. */
    listerToutesPieces: async (): Promise<ReadonlyMap<string, Lecture<LigneQuadPiece>>> => {
      const brutes = await base.lire<Record<string, ValeurSql>>('SELECT * FROM quad_piece ORDER BY rowid');
      const parQuad = new Map<string, Record<string, ValeurSql>[]>();
      for (const brute of brutes) {
        const quadId = String(brute.quad_id);
        parQuad.set(quadId, [...(parQuad.get(quadId) ?? []), brute]);
      }
      return new Map([...parQuad].map(([id, lignes]) => [id, decoderLignes(lignes, (ligne) => decoderLigne(TABLES.quadPiece, ligne))]));
    },
    ajouterPiece: (quadId: string, piece: NouvellePieceQuad, note?: string): Promise<ChangementPiece<LigneQuadPiece>> =>
      base.transaction((tx) => changerPiece(tx, quadId, null, piece, note)),
    /** Remplace aussi une pièce illisible. */
    remplacerPiece: (pieceId: string, nouvelle: NouvellePieceQuad, note?: string): Promise<ChangementPiece<LigneQuadPiece>> =>
      base.transaction(async (tx) => {
        const retiree = await lirePieceMontee(tx, pieceId);
        if (nouvelle.role !== retiree.role) {
          throw new Error(`Rôle différent : ${retiree.role} ne se remplace pas par ${nouvelle.role}.`);
        }
        return changerPiece(tx, retiree.quadId, retiree, nouvelle, note);
      }),
    /** Retire aussi une pièce illisible. */
    retirerPiece: (pieceId: string, note?: string): Promise<ChangementPiece<null>> =>
      base.transaction(async (tx) => {
        const retiree = await lirePieceMontee(tx, pieceId);
        return changerPiece(tx, retiree.quadId, retiree, null, note);
      }),
    /**
     * Défait le dernier changement de pièce du quad : pièces et historique redeviennent ce qu'ils étaient.
     * Lève `ErreurAnnulationRefusee`, sans rien modifier, si un autre changement a suivi, ou si le
     * quad a été pesé depuis : la pesée vaut pour la nouvelle pièce, sauf si c'est la batterie.
     */
    annulerChangement: ({ quadId, historiqueId, poseeId, retiree }: AnnulationChangement): Promise<void> =>
      base.transaction(async (tx) => {
        // Par rang et non par date : l'heure du téléphone a pu reculer.
        const [dernier] = await tx.lire<{ id: string; date: string; role: Role }>(
          'SELECT id, date, role FROM quad_historique WHERE quad_id = ? ORDER BY rowid DESC LIMIT 1',
          [quadId],
        );
        if (dernier?.id !== historiqueId) throw new ErreurAnnulationRefusee();
        const pesee = await instantPesee(tx, quadId);
        // Le quad se pèse sans sa batterie : en changer ne touche pas à la pesée.
        if (dernier.role !== 'batterie' && pesee !== -Infinity && pesee >= instantDe(dernier.date)) throw new ErreurAnnulationRefusee();
        await tx.executer('DELETE FROM quad_historique WHERE id = ?', [historiqueId]);
        if (poseeId !== null) await tx.executer('DELETE FROM quad_piece WHERE id = ?', [poseeId]);
        if (retiree) await remettrePiece(tx, retiree);
        await modifierLigne(tx, TABLES.quad, quadId, { modifie_le: maintenant() });
      }),
    /**
     * « Corriger ici » : change la copie de cette fiche seulement, sans ligne d'historique (D18). Refuse une
     * valeur impossible, et une pièce illisible : il faut la remplacer.
     */
    corrigerPiece: (pieceId: string, correction: CorrectionPieceQuad): Promise<void> =>
      base.transaction(async (tx) => {
        const { quadId, role, instantane } = await lirePieceMontee(tx, pieceId);
        if (!estCopieLisible(role, instantane)) throw new Error(`Pièce illisible, à remplacer : ${pieceId}`);
        verifierCorrection(role, correction);
        const { quantite, poids_g, prix_centimes, nom } = correction;
        const copie = { ...instantane };
        for (const [champ, valeur] of Object.entries({ poids_g, prix_centimes, nom })) {
          // Donnée manquante : champ absent, comme dans une pièce copiée.
          if (valeur === null) delete copie[champ];
          else if (valeur !== undefined) copie[champ] = valeur;
        }
        await modifierLigne(tx, TABLES.quadPiece, pieceId, { quantite, instantane: copie });
        await modifierLigne(tx, TABLES.quad, quadId, { modifie_le: maintenant() });
      }),
    /** Enregistre le poids pesé et sa date (QUAD-2). Le même chiffre confirme la pesée. */
    peser: (id: string, poids_pese_g: number): Promise<void> =>
      base.transaction(async (tx) => {
        if (!(Number.isFinite(poids_pese_g) && poids_pese_g > 0)) throw new Error('Pesée refusée : poids_pese_g');
        const changements = await tx.lire<{ date: string }>('SELECT date FROM quad_historique WHERE quad_id = ?', [id]);
        // Jamais avant le dernier changement : la pièce posée était sur la balance.
        const dernier = changements.reduce((max, { date }) => Math.max(max, instantDe(date)), -Infinity);
        const instant = maintenant();
        await modifierLigne(tx, TABLES.quad, id, { poids_pese_g, poids_pese_le: auPlusTot(instant, dernier), modifie_le: instant });
      }),
    retirerPesee: (id: string): Promise<void> =>
      modifierLigne(base, TABLES.quad, id, { poids_pese_g: null, poids_pese_le: null, modifie_le: maintenant() }),
    /**
     * Quads dont la pesée est « à vérifier » : une pièce a changé depuis. La batterie ne compte pas, le quad
     * se pèse sans elle. Dans le doute (pesée sans date, date illisible), un changement suffit. Une seule
     * requête pour toute la liste ; les copies de pièces ne sont pas lues.
     */
    listerPeseesAVerifier: async (): Promise<ReadonlySet<string>> => {
      const changements = await base.lire<{ id: string; poids_pese_le: string | null; date: string }>(
        `SELECT quad.id, quad.poids_pese_le, quad_historique.date
         FROM quad JOIN quad_historique ON quad_historique.quad_id = quad.id
         WHERE quad.poids_pese_g IS NOT NULL AND quad_historique.role <> 'batterie'`,
      );
      const depassees = changements.filter(({ poids_pese_le, date }) => {
        const changement = instantDe(date);
        return changement === -Infinity || changement > instantDe(poids_pese_le);
      });
      return new Set(depassees.map(({ id }) => id));
    },
    /** Le changement le plus récent d'abord ; à la même date, le dernier écrit d'abord. `limite` : les premiers seulement. */
    listerHistorique: (quadId: string, limite?: number) =>
      lireAvecIllisibles(base, TABLES.quadHistorique, 'WHERE quad_id = ? ORDER BY date DESC, rowid DESC LIMIT ?', [quadId, limite ?? -1]),
    /** Lignes illisibles comprises. */
    compterHistorique: async (quadId: string): Promise<number> =>
      (await base.lire<{ nombre: number }>('SELECT COUNT(*) AS nombre FROM quad_historique WHERE quad_id = ?', [quadId]))[0].nombre,
  };
}
