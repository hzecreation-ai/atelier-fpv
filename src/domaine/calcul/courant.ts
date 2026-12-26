import { pieceDuRole, type BuildResolu } from '../modele/build';
import type { Estimation } from '../modele/estimation';
import type { PointPoussee } from '../modele/piece';
import { NOMBRE_MOTEURS } from '../parametres';

import { estPositif, sansBruit } from './nombres';
import { poidsTotal } from './poids';
import { pousseeMax, pousseeMaxDuBuild, tableauRetenu } from './poussee';

/**
 * Courant en vol stationnaire d'UN moteur, en ampères.
 * `alerte` : le quad est plus lourd que sa poussée maximale. Il n'y a alors pas de valeur, et
 * `manquants` est vide : aucune donnée ne manque, l'écran montre l'explication, pas « Il manque : ».
 */
export interface CourantStationnaire extends Estimation {
  alerte?: 'ne_vole_pas';
  /**
   * Position du vol stationnaire par rapport au tableau. « dans_tableau » et « sous_tableau » vont avec
   * `valeur` et fixent la marge du temps de vol. Les deux autres n'ont pas de valeur et interdisent le
   * repli : « au_dela_tableau » (`manquants` vide), et « courant_inconnu », où le tableau donne une
   * poussée suffisante mais plus le courant (`courant_a` cité).
   */
  lecture?: 'dans_tableau' | 'sous_tableau' | 'au_dela_tableau' | 'courant_inconnu';
}

/** Deux mesures au moins : avec une seule, rien ne dit comment le courant varie. */
const MESURES_MINIMALES = 2;

/**
 * Courant lu dans le tableau de poussée au point « poids total ÷ 4 » (besoins §7, formule 4),
 * par interpolation linéaire. Le tableau est celui de `pousseeMax`.
 *
 * - Sous la première mesure : droite entre (0 g, 0 A) et cette mesure, « approchee ». D'après les
 *   tableaux comparés par le PO (ticket 003), le courant est nettement surestimé sur un moteur de
 *   5 pouces, et juste à ± 11 % environ sur un whoop, où il peut donc être un peu trop faible.
 * - Poussée maximale (saisie comprise) sous le poids : alerte « ne_vole_pas », pas de valeur.
 * - Poids au-delà de la plus forte poussée du tableau, alors que la poussée saisie suffirait :
 *   « au_dela_tableau », pas de valeur (PO, ticket 038, règle 1).
 * - Poids au-delà de la plus forte mesure complète, mais pas de la plus forte poussée lisible :
 *   « courant_inconnu », pas de valeur (règle 6).
 * - Mesure abîmée : ignorée, « approchee ». Mesures incohérentes ou insuffisantes : « manquante ».
 */
export function courantStationnaire(build: BuildResolu): CourantStationnaire {
  const poids = poidsTotal(build).avecBatterie;
  if (poids.valeur === undefined) {
    return manquant(poids.manquants);
  }

  const pousseeDisponible = pousseeMaxDuBuild(build);
  if (pousseeDisponible.valeur !== undefined && pousseeDisponible.valeur < poids.valeur) {
    return {
      qualite: 'manquante',
      manquants: [],
      explication: {
        cle: 'cal.courant.ne_vole_pas',
        parametres: {
          poussee_g: pousseeDisponible.valeur,
          poids_g: poids.valeur,
          ...decimalesDistinctes(pousseeDisponible.valeur, poids.valeur),
        },
      },
      alerte: 'ne_vole_pas',
    };
  }

  // La poussée saisie ne dit rien du courant : il faut le tableau, sans elle.
  const moteur = pieceDuRole(build, 'moteur');
  const helice = pieceDuRole(build, 'helice');
  const s = pieceDuRole(build, 'batterie')?.caracteristiques.s;
  const pousseeTableau = pousseeMax(moteur, helice, s);
  const tableau =
    pousseeTableau.valeur !== undefined && moteur && helice && s ? tableauRetenu(moteur, helice, s) : undefined;
  if (!tableau) {
    return manquant(pousseeTableau.manquants);
  }

  const voulue_g = poids.valeur / NOMBRE_MOTEURS;
  const mesures = mesuresUtilisables(tableau.points);
  const suivante = mesures.findIndex((m) => m.poussee_g >= voulue_g);
  const dernier_g = Math.max(...tableau.points.map((p) => p?.poussee_g).filter(estPositif));
  const courantManquant = [{ role: 'moteur', donnee: 'courant_a', nom: moteur?.nom }] as const;
  if (mesures.length < MESURES_MINIMALES) {
    return manquant(courantManquant);
  }
  if (voulue_g > dernier_g) {
    return horsMesures('au_dela_tableau', voulue_g, dernier_g, []);
  }
  if (suivante === -1) {
    return horsMesures('courant_inconnu', voulue_g, mesures[mesures.length - 1].poussee_g, courantManquant);
  }

  const sousTableau = suivante === 0 && voulue_g < mesures[0].poussee_g;
  const avant = suivante === 0 ? { poussee_g: 0, courant_a: 0 } : mesures[suivante - 1];
  const apres = mesures[suivante];
  const part = (voulue_g - avant.poussee_g) / (apres.poussee_g - avant.poussee_g);
  const valeur = sansBruit(avant.courant_a + part * (apres.courant_a - avant.courant_a));
  const abime = tableau.points.some((p) => !estMesure(p));

  return {
    valeur,
    qualite: sousTableau || abime ? 'approchee' : pousseeTableau.qualite,
    manquants: pousseeTableau.manquants,
    lecture: sousTableau ? 'sous_tableau' : 'dans_tableau',
    explication: {
      cle: sousTableau ? 'cal.courant.sous_tableau' : 'cal.courant.interpole',
      parametres: {
        nombre: NOMBRE_MOTEURS,
        courant_a: valeur,
        poussee_g: voulue_g,
        ...(sousTableau && { premier_g: mesures[0].poussee_g }),
      },
    },
  };
}

/** Vrai si poussée et courant sont lisibles ; les données du pilote (base, import) ne le garantissent pas. */
function estMesure(point: PointPoussee): boolean {
  return estPositif(point?.poussee_g) && estPositif(point?.courant_a);
}

/**
 * Mesures lisibles, triées par poussée ; pour une même poussée, le courant le plus fort (prudence).
 * Vide si le courant baisse quand la poussée monte : tableau incohérent (colonnes mélangées, faute de frappe).
 */
function mesuresUtilisables(points: readonly PointPoussee[]): PointPoussee[] {
  const mesures = points
    .filter(estMesure)
    .sort((a, b) => a.poussee_g - b.poussee_g || b.courant_a - a.courant_a)
    .filter((m, i, triees) => i === 0 || m.poussee_g !== triees[i - 1].poussee_g);
  const coherentes = mesures.every((m, i) => i === 0 || m.courant_a >= mesures[i - 1].courant_a);
  return coherentes ? mesures : [];
}

/**
 * Assez de décimales pour que deux nombres différents ne s'affichent pas pareil : une en général. i18next
 * passe ce paramètre au format des nombres, où il remplace le « maximumFractionDigits: 0 » du texte.
 */
function decimalesDistinctes(a: number, b: number): { maximumFractionDigits?: number } {
  const decimales = [0, 1, 2, 3, 4, 5, 6].find((d) => a.toFixed(d) !== b.toFixed(d)) ?? 7;
  return decimales > 0 ? { maximumFractionDigits: decimales } : {};
}

/** Vol stationnaire hors des mesures : aucun chiffre, et un texte qui dit jusqu'où va le tableau. */
function horsMesures(
  lecture: 'au_dela_tableau' | 'courant_inconnu',
  poussee_g: number,
  dernier_g: number,
  manquants: Estimation['manquants'],
): CourantStationnaire {
  return {
    qualite: 'manquante',
    manquants,
    explication: { cle: `cal.temps_vol.${lecture}`, parametres: { poussee_g, dernier_g, ...decimalesDistinctes(poussee_g, dernier_g) } },
    lecture,
  };
}

function manquant(manquants: Estimation['manquants']): CourantStationnaire {
  return { qualite: 'manquante', manquants, explication: { cle: 'cal.courant.manquant', parametres: {} } };
}
