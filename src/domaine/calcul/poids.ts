import { type BuildResolu, type LigneBuild, lireLignes, pieceLisible, rolesCouverts } from '../modele/build';
import type { DonneeManquante, Estimation } from '../modele/estimation';
import type { CategoriePiece } from '../modele/piece';
import { NOMBRE_MOTEURS } from '../parametres';

import { estPositif, sansBruit } from './nombres';

/** Sans ces pièces un quad ne vole pas : tant qu'il en manque une, le poids total serait faux. */
const ROLES_INDISPENSABLES: readonly CategoriePiece[] = ['chassis', 'moteur', 'helice'];

/** Rôles qui peuvent être légitimement vides : fonction absente, ou intégrée sans que la pièce le déclare. */
const ROLES_FACULTATIFS: readonly CategoriePiece[] = ['esc', 'fc', 'camera', 'vtx', 'recepteur'];

export interface PoidsTotal {
  avecBatterie: Estimation;
  sansBatterie: Estimation;
  /**
   * Rôles facultatifs qu'aucune pièce n'assure, donc non comptés dans le poids (caméra pas encore
   * choisie, ou récepteur intégré à un FC qui ne le déclare pas). À signaler à l'écran : le moteur
   * ne peut pas trancher. Un rôle intégré déclaré (ADR 0011) est déjà dans le poids de sa carte.
   */
  rolesNonComptes: readonly CategoriePiece[];
}

/**
 * Nombre d'unités d'une ligne : toujours 4 moteurs et 4 hélices (CAL-2), sinon sa quantité.
 * `undefined` si la quantité n'est pas un entier positif (donnée abîmée) : elle est alors manquante.
 */
export function nombreUnites(ligne: LigneBuild): number | undefined {
  if (ligne.role === 'moteur' || ligne.role === 'helice') {
    return NOMBRE_MOTEURS;
  }
  return Number.isInteger(ligne.quantite) && ligne.quantite > 0 ? ligne.quantite : undefined;
}

/** Poids total en grammes, avec et sans batterie (besoins §7, formule 1). */
export function poidsTotal(build: BuildResolu): PoidsTotal {
  const { lignes, illisible } = lireLignes(build);
  const lignesSansBatterie = lignes.filter((l) => l.role !== 'batterie');
  const roles = rolesCouverts(build);

  const piecesAbsentes = (indispensables: readonly CategoriePiece[]): DonneeManquante[] =>
    indispensables.filter((role) => !roles.has(role)).map((role) => ({ role, donnee: 'piece' }));

  const manquantsSansBatterie = piecesAbsentes(ROLES_INDISPENSABLES);
  // Une carte tout-en-un qui ne déclare pas ses rôles peut être rangée en FC ou en ESC : l'un des deux suffit.
  if (!roles.has('esc') && !roles.has('fc')) {
    manquantsSansBatterie.push({ role: 'esc', donnee: 'piece' });
  }
  if (illisible) {
    // Rôle inconnu, donc rangé dans les divers : le poids n'est pas complet.
    manquantsSansBatterie.push({ role: 'divers', donnee: 'poids_g' });
  }

  return {
    avecBatterie: additionner(
      lignes,
      [...manquantsSansBatterie, ...piecesAbsentes(['batterie'])],
      'cal.poids.avec_batterie',
    ),
    sansBatterie: additionner(lignesSansBatterie, manquantsSansBatterie, 'cal.poids.sans_batterie'),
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
    const piece = ligne.role === 'divers' ? { poids_g: ligne.poids_divers_g, nom: typeof ligne.libelle_divers === 'string' ? ligne.libelle_divers : undefined } : pieceLisible(ligne);
    if (!piece) {
      if (!manquants.some((m) => m.role === ligne.role && m.donnee === 'piece')) {
        manquants.push({ role: ligne.role, donnee: 'piece' });
      }
      continue;
    }
    const { poids_g, nom } = piece;
    const unites = nombreUnites(ligne);
    if (!estPositif(poids_g)) {
      manquants.push({ role: ligne.role, donnee: 'poids_g', nom });
    }
    if (unites === undefined) {
      manquants.push({ role: ligne.role, donnee: 'quantite', nom });
    }
    if (estPositif(poids_g) && unites !== undefined) {
      total_g += poids_g * unites;
    }
  }
  if (manquants.length > 0) {
    return { qualite: 'manquante', manquants, explication: { cle: 'cal.poids.manquant', parametres: {} } };
  }
  return {
    valeur: sansBruit(total_g),
    qualite: 'exacte',
    manquants,
    explication: { cle, parametres: { nombre: NOMBRE_MOTEURS } },
  };
}
