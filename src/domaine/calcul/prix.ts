import { type BuildResolu, lireLignes, pieceLisible } from '../modele/build';
import type { DonneeManquante, Estimation } from '../modele/estimation';
import { NOMBRE_MOTEURS } from '../parametres';

import { nombreUnites } from './poids';

export interface PrixTotal extends Estimation {
  /** Vrai si le prix ou la quantité d'au moins une pièce choisie est inconnu : `valeur` est alors un minimum. */
  incomplet: boolean;
  /** Nombre de lignes « divers » sans prix, non comptées ; ce prix est facultatif, il ne rend pas le total incomplet. */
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

  const { lignes, illisible } = lireLignes(build);
  if (illisible) {
    manquants.push({ role: 'divers', donnee: 'prix_centimes' });
  }
  for (const ligne of lignes) {
    if (ligne.role === 'divers' && ligne.prix_divers_centimes === undefined) {
      diversNonComptes += 1;
      continue;
    }
    const piece = ligne.role === 'divers' ? { prix_centimes: ligne.prix_divers_centimes, nom: ligne.libelle_divers } : pieceLisible(ligne);
    if (!piece) {
      manquants.push({ role: ligne.role, donnee: 'piece' });
      continue;
    }
    const { prix_centimes, nom } = piece;
    const prixConnu = typeof prix_centimes === 'number' && Number.isFinite(prix_centimes) && prix_centimes >= 0;
    const unites = nombreUnites(ligne);
    if (!prixConnu) {
      manquants.push({ role: ligne.role, donnee: 'prix_centimes', nom });
    }
    if (unites === undefined) {
      manquants.push({ role: ligne.role, donnee: 'quantite', nom });
    }
    if (prixConnu && unites !== undefined) {
      total_centimes += prix_centimes * unites;
      prixConnus += 1;
    }
  }

  const incomplet = manquants.length > 0;
  if (prixConnus === 0) {
    return {
      qualite: 'manquante',
      manquants,
      explication: { cle: 'cal.prix.manquant', parametres: {} },
      incomplet,
      diversNonComptes,
    };
  }
  return {
    valeur: total_centimes,
    qualite: incomplet ? 'approchee' : 'exacte',
    manquants,
    explication: {
      cle: incomplet ? 'cal.prix.incomplet' : 'cal.prix.complet',
      parametres: { nombre: NOMBRE_MOTEURS },
    },
    incomplet,
    diversNonComptes,
  };
}
