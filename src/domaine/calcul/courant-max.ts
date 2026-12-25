import { type BuildResolu, pieceDuRole } from '../modele/build';
import type { DimensionsHelice, PointPoussee, TableauPoussee } from '../modele/piece';

import { estPositif, sansBruit } from './nombres';

const DIMENSIONS: readonly (keyof DimensionsHelice)[] = ['diametre_po', 'pas_po', 'pales'];

export interface CourantMaxMoteur {
  /** Courant maximal d'UN moteur, en ampères. */
  courant_a: number;
  /** « fiche » : chiffre approché, sans lien avec l'hélice du build. */
  source: 'tableau' | 'fiche';
}

/**
 * Courant maximal d'un moteur (besoins §12, H3) : courant à plein gaz du tableau de poussée avec
 * exactement l'hélice et le nombre d'éléments du build ; à défaut, courant annoncé sur la fiche.
 * `undefined` si aucun des deux n'est connu. Plusieurs mesures : la plus élevée, par prudence.
 */
export function courantMaxMoteur(build: BuildResolu): CourantMaxMoteur | undefined {
  const moteur = pieceDuRole(build, 'moteur')?.caracteristiques;
  const helice = pieceDuRole(build, 'helice')?.caracteristiques;
  const s = pieceDuRole(build, 'batterie')?.caracteristiques?.s;

  // Les types excluent un tableau abîmé, pas les données du pilote (base, import).
  const tableaux: readonly TableauPoussee[] = Array.isArray(moteur?.poussee) ? moteur.poussee : [];
  const mesures = tableaux.flatMap((tableau) => {
    const memeHelice = DIMENSIONS.every((dimension) => {
      const voulue = helice?.[dimension];
      const essai = tableau?.helice?.[dimension];
      return estPositif(voulue) && estPositif(essai) && sansBruit(voulue) === sansBruit(essai);
    });
    if (!memeHelice || !estPositif(s) || tableau.s !== s) {
      return [];
    }
    const points: readonly PointPoussee[] = Array.isArray(tableau.points) ? tableau.points : [];
    const pleinGaz = points.filter((p) => p?.gaz_pct === 100).map((p) => p.courant_a);
    // Une mesure illisible à plein gaz rend tout le tableau douteux.
    return pleinGaz.every(estPositif) ? pleinGaz : [];
  });
  if (mesures.length > 0) {
    return { courant_a: Math.max(...mesures), source: 'tableau' };
  }
  const annonce = moteur?.courant_max_a;
  return estPositif(annonce) ? { courant_a: annonce, source: 'fiche' } : undefined;
}
