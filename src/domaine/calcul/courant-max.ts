import { type BuildResolu, pieceDuRole } from '../modele/build';
import type { DimensionsHelice, PointPoussee, TableauPoussee } from '../modele/piece';

import { estPositif, sansBruit } from './nombres';

const DIMENSIONS: readonly (keyof DimensionsHelice)[] = ['diametre_po', 'pas_po', 'pales'];

export interface CourantMaxMoteur {
  /** Courant maximal d'UN moteur, en ampères. */
  courant_a: number;
  /**
   * « tableau » : plein gaz mesuré avec l'hélice et le S du build. « fiche » : chiffre approché, sans
   * lien avec cette hélice. « minimum » : le vrai maximum est sans doute plus élevé.
   */
  source: 'tableau' | 'fiche' | 'minimum';
  /** Faux si ce courant ne suffit pas à dire « ok » ; il peut toujours justifier une alerte. */
  okPossible: boolean;
}

/** Essai d'un moteur, relu : `s` absent s'il est illisible. */
interface Essai {
  s?: number;
  memeHelice: boolean;
  /** Courants lisibles, à n'importe quel pourcentage de gaz. */
  mesures_a: readonly number[];
  /** Courants à 100 % de gaz ; vide si l'un d'eux est illisible, car il est peut-être le plus fort. */
  pleinGaz_a: readonly number[];
}

/** Le plus élevé, ou 0 sans aucune valeur : tout courant lisible est positif. */
const plusFort = (valeurs: readonly number[]): number => Math.max(0, ...valeurs);

const lireS = (s: unknown): number | undefined =>
  typeof s === 'number' && Number.isInteger(s) && s > 0 ? s : undefined;

function lireEssai(tableau: TableauPoussee, helice: Partial<DimensionsHelice> | undefined): Essai {
  // Les types excluent un tableau abîmé, pas les données du pilote (base, import).
  const points: readonly PointPoussee[] = Array.isArray(tableau?.points) ? tableau.points : [];
  const pleinGaz_a = points.filter((p) => p?.gaz_pct === 100).map((p) => p.courant_a);
  return {
    s: lireS(tableau?.s),
    memeHelice: DIMENSIONS.every((dimension) => {
      const voulue = helice?.[dimension];
      const essai = tableau?.helice?.[dimension];
      return estPositif(voulue) && estPositif(essai) && sansBruit(voulue) === sansBruit(essai);
    }),
    mesures_a: points.map((p) => p?.courant_a).filter(estPositif),
    pleinGaz_a: pleinGaz_a.every(estPositif) ? pleinGaz_a : [],
  };
}

/**
 * Courant maximal d'un moteur (PO, 2026-12-25, règle générale du ticket 004 ; besoins §12, H3).
 * Une alerte peut s'appuyer sur un minimum, un « ok » jamais :
 * 1. départ : plein gaz du tableau exact (même hélice, même S) ; sinon la fiche, relevée par les
 *    essais avec une autre hélice au même S ou moins ;
 * 2. fiche prévue pour moins de S que le build : elle n'est qu'un minimum ;
 * 3. mesure plus forte avec la même hélice, au même S ou moins : elle l'emporte, comme minimum ;
 * 4. S du build ou d'un essai illisible : ses mesures ne prouvent rien, mais empêchent un « ok »
 *    si elles dépassent la valeur retenue.
 * Un essai avec plus de S que le build ne prouve rien. `undefined` si rien n'est connu.
 */
export function courantMaxMoteur(build: BuildResolu): CourantMaxMoteur | undefined {
  const moteur = pieceDuRole(build, 'moteur')?.caracteristiques;
  const helice = pieceDuRole(build, 'helice')?.caracteristiques;
  const s = lireS(pieceDuRole(build, 'batterie')?.caracteristiques?.s);
  const tableaux: readonly TableauPoussee[] = Array.isArray(moteur?.poussee) ? moteur.poussee : [];
  const essais = tableaux.map((tableau) => lireEssai(tableau, helice));

  const auPlusMemeS = essais.filter((e) => s !== undefined && e.s !== undefined && e.s <= s);
  const memeHelice = auPlusMemeS.filter((e) => e.memeHelice);
  const autreHelice = auPlusMemeS.filter((e) => !e.memeHelice);
  const mesure_a = plusFort(memeHelice.flatMap((e) => e.mesures_a));
  const exact_a = plusFort(memeHelice.filter((e) => e.s === s).flatMap((e) => e.pleinGaz_a));
  const annonce_a = moteur?.courant_max_a;

  let retenu: Omit<CourantMaxMoteur, 'okPossible'> | undefined;
  if (exact_a > 0) {
    retenu = mesure_a > exact_a ? { courant_a: mesure_a, source: 'minimum' } : { courant_a: exact_a, source: 'tableau' };
  } else if (estPositif(annonce_a)) {
    const fiche_a = plusFort([annonce_a, ...autreHelice.flatMap((e) => e.mesures_a)]);
    const minimum = mesure_a >= fiche_a || !ficheCouvre(s, lireS(moteur?.s_max), essais);
    retenu = { courant_a: plusFort([fiche_a, mesure_a]), source: minimum ? 'minimum' : 'fiche' };
  } else if (mesure_a > 0) {
    retenu = { courant_a: mesure_a, source: 'minimum' };
  }
  if (!retenu) {
    return undefined;
  }
  const sansS_a = plusFort(essais.filter((e) => s === undefined || e.s === undefined).flatMap((e) => e.mesures_a));
  return { ...retenu, okPossible: retenu.source !== 'minimum' && sansS_a <= retenu.courant_a };
}

/**
 * La fiche vaut-elle pour le S du build ? Non s'il dépasse le `s_max` du moteur ou, à défaut de
 * `s_max`, si tous les essais au S lisible ont été faits avec moins d'éléments.
 */
function ficheCouvre(s: number | undefined, sMax: number | undefined, essais: readonly Essai[]): boolean {
  if (s === undefined) {
    return true;
  }
  if (sMax !== undefined) {
    return s <= sMax;
  }
  const sEssais = essais.flatMap((e) => (e.s === undefined ? [] : [e.s]));
  return sEssais.length === 0 || sEssais.some((sEssai) => sEssai >= s);
}
