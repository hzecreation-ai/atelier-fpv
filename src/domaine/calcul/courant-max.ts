import { type BuildResolu, pieceDuRole } from '../modele/build';
import type { DimensionsHelice, PointPoussee, TableauPoussee } from '../modele/piece';

import { estPositif, sansBruit } from './nombres';

const DIMENSIONS: readonly (keyof DimensionsHelice)[] = ['diametre_po', 'pas_po', 'pales'];

export interface CourantMaxMoteur {
  /** Courant maximal d'UN moteur, en ampères. */
  courant_a: number;
  /**
   * « fiche » : chiffre approché, sans lien avec l'hélice du build. « tableau_partiel » : plein gaz
   * non mesuré, donc un MINIMUM ; il peut prouver une alerte, jamais un « ok ».
   */
  source: 'tableau' | 'fiche' | 'tableau_partiel';
}

/**
 * Courant maximal d'un moteur (besoins §12, H3) : courant à plein gaz du tableau de poussée avec
 * exactement l'hélice et le nombre d'éléments du build ; à défaut, courant annoncé sur la fiche.
 * Une mesure d'un tableau sans plein gaz lisible l'emporte si elle dépasse ce courant.
 * `undefined` si rien n'est connu. Plusieurs mesures : la plus élevée, par prudence.
 */
export function courantMaxMoteur(build: BuildResolu): CourantMaxMoteur | undefined {
  const moteur = pieceDuRole(build, 'moteur')?.caracteristiques;
  const helice = pieceDuRole(build, 'helice')?.caracteristiques;
  const s = pieceDuRole(build, 'batterie')?.caracteristiques?.s;

  // Les types excluent un tableau abîmé, pas les données du pilote (base, import).
  const tableaux: readonly TableauPoussee[] = Array.isArray(moteur?.poussee) ? moteur.poussee : [];
  const pleinsGaz: number[] = [];
  const partielles: number[] = [];
  for (const tableau of tableaux) {
    const memeHelice = DIMENSIONS.every((dimension) => {
      const voulue = helice?.[dimension];
      const essai = tableau?.helice?.[dimension];
      return estPositif(voulue) && estPositif(essai) && sansBruit(voulue) === sansBruit(essai);
    });
    if (!memeHelice || !estPositif(s) || tableau.s !== s) {
      continue;
    }
    const points: readonly PointPoussee[] = Array.isArray(tableau.points) ? tableau.points : [];
    const pleinGaz = points.filter((p) => p?.gaz_pct === 100).map((p) => p.courant_a);
    if (pleinGaz.length > 0 && pleinGaz.every(estPositif)) {
      pleinsGaz.push(...pleinGaz);
    } else {
      // Plein gaz absent ou illisible : le reste du tableau ne donne qu'un minimum.
      partielles.push(...points.map((p) => p?.courant_a).filter(estPositif));
    }
  }

  const annonce = moteur?.courant_max_a;
  let connu: CourantMaxMoteur | undefined;
  if (pleinsGaz.length > 0) {
    connu = { courant_a: Math.max(...pleinsGaz), source: 'tableau' };
  } else if (estPositif(annonce)) {
    connu = { courant_a: annonce, source: 'fiche' };
  }
  const minimum_a = Math.max(0, ...partielles);
  return minimum_a > (connu?.courant_a ?? 0) ? { courant_a: minimum_a, source: 'tableau_partiel' } : connu;
}
