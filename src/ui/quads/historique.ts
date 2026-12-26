/** Ce que montre une ligne d'historique (ticket 022). */
import type { ParseKeys, TFunction } from 'i18next';

import type { Lecture } from '@/donnees/tables';
import type { LigneQuadHistorique, ObjetJson, Role } from '@/donnees/types';
import type { Changement } from '@/quads/changements';

import { ecrireJour, formaterDateAbregee } from '../nombres';

/** « Moteurs remplacés » : la même phrase dans l'historique et dans la confirmation. */
export function cleChangement({ role, avant, apres }: Pick<Changement, 'role' | 'avant' | 'apres'>): ParseKeys {
  if (!avant) return `quad.pose.${role}`;
  // Pas l'état « Retirée » d'une vraie batterie.
  if (role === 'batterie') return apres ? 'quad.remplace.batterie' : 'quad.retire.batterie';
  if (!apres) return `build.retire.${role}`;
  return role === 'divers' ? 'quad.historique.divers_remplace' : `build.remplace.${role}`;
}

export interface LigneChangement {
  id: string;
  /** « 25 déc. 2026 » ; absente si elle est illisible. */
  date?: string;
  /** La même, sous le titre de son année. */
  jour?: string;
  annee?: number;
  titre: string;
  avant?: string;
  apres?: string;
}

function nomDePiece(t: TFunction, role: Role, copie: ObjetJson): string {
  const { nom } = copie;
  if (typeof nom === 'string' && nom !== '') return nom;
  // Un divers peut ne pas avoir de nom. Copie vide : elle était abîmée.
  return role === 'divers' && Object.keys(copie).length > 0 ? t('build.role.divers') : t('quad.historique.piece_illisible');
}

export function preparerHistorique(t: TFunction, { lignes, illisibles }: Lecture<LigneQuadHistorique>) {
  const lisibles = lignes.filter(({ piece_retiree, piece_posee }) => piece_retiree !== null || piece_posee !== null);
  return {
    lignes: lisibles.map(({ id, date: instant, role, piece_retiree, piece_posee }): LigneChangement => {
      const date = new Date(instant);
      // Jour et année du téléphone, pas ceux de Londres.
      const jour = Number.isNaN(date.getTime()) ? undefined : ecrireJour(date);
      return {
        id,
        ...(jour !== undefined && {
          date: formaterDateAbregee(jour),
          jour: formaterDateAbregee(jour, { annee: false }),
          annee: date.getFullYear(),
        }),
        titre: t(cleChangement({ role, avant: piece_retiree !== null, apres: piece_posee !== null })) as string,
        avant: piece_retiree ? t('quad.historique.avant', { piece: nomDePiece(t, role, piece_retiree) }) : undefined,
        apres: piece_posee ? t('quad.historique.apres', { piece: nomDePiece(t, role, piece_posee) }) : undefined,
      };
    }),
    illisibles: illisibles.length + lignes.length - lisibles.length,
  };
}

/** Par année, dans le même ordre ; les dates illisibles à la fin. */
export function rangerParAnnee(lignes: readonly LigneChangement[]) {
  const annees = [...new Set(lignes.map(({ annee }) => annee ?? -Infinity))].sort((a, b) => b - a);
  return annees.map((annee) => ({ annee, data: lignes.filter((ligne) => (ligne.annee ?? -Infinity) === annee) }));
}
