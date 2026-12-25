import type { BaseSql } from '../base';
import type { RefType } from '../types';

/** Ce dont un dépôt a besoin ; l'identifiant et l'heure sont injectés pour des tests reproductibles. */
export interface Contexte {
  base: BaseSql;
  /** UUID, stable à vie. */
  nouvelId(): string;
  /** Date et heure ISO 8601 UTC. */
  maintenant(): string;
}

/**
 * `ref_id` désigne une pièce du catalogue (hors base) ou une pièce perso : SQLite ne peut pas
 * le vérifier par clé étrangère, le dépôt s'en charge pour les pièces perso. Une correction est
 * refusée : elle s'applique à la lecture, la référence est celle du catalogue (ADR 0012).
 */
export async function verifierReference(
  base: BaseSql,
  piece: { ref_type?: RefType | null; ref_id?: string | null },
): Promise<void> {
  if (piece.ref_type !== 'perso') return;
  const trouvees = await base.lire<{ id_catalogue_origine: string | null }>(
    'SELECT id_catalogue_origine FROM piece_perso WHERE id = ?',
    [piece.ref_id ?? null],
  );
  if (trouvees.length === 0) throw new Error(`Pièce perso introuvable : ${piece.ref_id}`);
  if (trouvees[0].id_catalogue_origine !== null) {
    throw new Error(`Correction posée à la place de sa pièce du catalogue : ${piece.ref_id}`);
  }
}
