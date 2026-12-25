import type { BuildResolu, LigneBuild } from '../modele/build';
import type { DonneeManquante, Estimation } from '../modele/estimation';
import type { CategoriePiece } from '../modele/piece';
import { NOMBRE_MOTEURS } from '../parametres';

import { estPositif, sansBruit } from './nombres';

/** Sans ces pièces un quad ne vole pas : tant qu'il en manque une, le poids total serait faux. */
const ROLES_INDISPENSABLES: readonly CategoriePiece[] = ['chassis', 'moteur', 'helice'];

/** Rôles qui peuvent être légitimement vides : fonction absente ou intégrée à une autre pièce. */
const ROLES_FACULTATIFS: readonly CategoriePiece[] = ['esc', 'fc', 'camera', 'vtx', 'recepteur'];

export interface PoidsTotal {
  avecBatterie: Estimation;
  sansBatterie: Estimation;
  /**
   * Rôles facultatifs sans pièce, donc non comptés dans le poids (caméra pas encore choisie,
   * ou récepteur intégré au FC). À signaler à l'écran : le moteur ne peut pas trancher.
   */
  rolesNonComptes: readonly CategoriePiece[];
}

/** Nombre d'unités d'une ligne : toujours 4 moteurs et 4 hélices (CAL-2), sinon sa quantité. */
export function nombreUnites(ligne: LigneBuild): number {
  return ligne.role === 'moteur' || ligne.role === 'helice' ? NOMBRE_MOTEURS : ligne.quantite;
}

/** Poids total en grammes, avec et sans batterie (besoins §7, formule 1). */
export function poidsTotal(build: BuildResolu): PoidsTotal {
  const lignesSansBatterie = build.lignes.filter((l) => l.role !== 'batterie');
  const roles = new Set(build.lignes.map((l) => l.role));

  const piecesAbsentes = (indispensables: readonly CategoriePiece[]): DonneeManquante[] =>
    indispensables.filter((role) => !roles.has(role)).map((role) => ({ role, donnee: 'piece' }));

  const manquantsSansBatterie = piecesAbsentes(ROLES_INDISPENSABLES);
  // FC et ESC peuvent être une seule pièce (pile ou carte tout-en-un), rangée dans l'un ou l'autre rôle.
  if (!roles.has('esc') && !roles.has('fc')) {
    manquantsSansBatterie.push({ role: 'esc', donnee: 'piece' });
  }

  return {
    avecBatterie: additionner(
      build.lignes,
      [...manquantsSansBatterie, ...piecesAbsentes(['batterie'])],
      'calcul.poids.avec_batterie',
    ),
    sansBatterie: additionner(lignesSansBatterie, manquantsSansBatterie, 'calcul.poids.sans_batterie'),
    rolesNonComptes: ROLES_FACULTATIFS.filter(
      (role) => !roles.has(role) && !manquantsSansBatterie.some((m) => m.role === role),
    ),
  };
}

function additionner(
  lignes: readonly LigneBuild[],
  piecesAbsentes: readonly DonneeManquante[],
  cle: string,
): Estimation {
  const manquants = [...piecesAbsentes];
  let total_g = 0;
  for (const ligne of lignes) {
    const divers = ligne.role === 'divers';
    const poids_g = divers ? ligne.poids_divers_g : ligne.piece.poids_g;
    if (estPositif(poids_g)) {
      total_g += poids_g * nombreUnites(ligne);
    } else {
      manquants.push({ role: ligne.role, donnee: 'poids_g', nom: divers ? ligne.libelle_divers : ligne.piece.nom });
    }
  }
  if (manquants.length > 0) {
    return { qualite: 'manquante', manquants, explication: { cle: 'calcul.poids.manquant', parametres: {} } };
  }
  return {
    valeur: sansBruit(total_g),
    qualite: 'exacte',
    manquants,
    explication: { cle, parametres: { nombre: NOMBRE_MOTEURS } },
  };
}
