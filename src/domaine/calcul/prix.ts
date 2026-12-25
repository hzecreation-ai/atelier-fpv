import type { BuildResolu } from '../modele/build';
import type { DonneeManquante, Estimation } from '../modele/estimation';
import { NOMBRE_MOTEURS } from '../parametres';

import { nombreUnites } from './poids';

export interface PrixTotal extends Estimation {
  /** Vrai si le prix d'au moins une pièce choisie est inconnu : `valeur` est alors un minimum. */
  incomplet: boolean;
  /** Nombre de lignes « divers », qui n'ont pas de prix et ne sont donc jamais comptées. */
  diversNonComptes: number;
}

/**
 * Prix total en centimes : somme des prix connus des pièces choisies (CAL-2).
 * Aucun prix connu : pas de valeur, plutôt qu'un « 0 € » trompeur. Un prix de 0 saisi est valable.
 */
export function prixTotal(build: BuildResolu): PrixTotal {
  const manquants: DonneeManquante[] = [];
  let total_centimes = 0;
  let prixConnus = 0;
  let diversNonComptes = 0;

  for (const ligne of build.lignes) {
    if (ligne.role === 'divers') {
      diversNonComptes += 1;
      continue;
    }
    const { prix_centimes, nom } = ligne.piece;
    if (typeof prix_centimes === 'number' && Number.isFinite(prix_centimes) && prix_centimes >= 0) {
      total_centimes += prix_centimes * nombreUnites(ligne);
      prixConnus += 1;
    } else {
      manquants.push({ role: ligne.role, donnee: 'prix_centimes', nom });
    }
  }

  const incomplet = manquants.length > 0;
  if (prixConnus === 0) {
    return {
      qualite: 'manquante',
      manquants,
      explication: { cle: 'calcul.prix.manquant', parametres: {} },
      incomplet,
      diversNonComptes,
    };
  }
  return {
    valeur: total_centimes,
    qualite: incomplet ? 'approchee' : 'exacte',
    manquants,
    explication: {
      cle: incomplet ? 'calcul.prix.incomplet' : 'calcul.prix.complet',
      parametres: { nombre: NOMBRE_MOTEURS },
    },
    incomplet,
    diversNonComptes,
  };
}
