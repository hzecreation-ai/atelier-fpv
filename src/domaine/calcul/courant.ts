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
   * `valeur` et fixent la marge du temps de vol. « au_dela_tableau » : pas de valeur, `manquants` vide.
   */
  lecture?: 'dans_tableau' | 'sous_tableau' | 'au_dela_tableau';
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
 *   « au_dela_tableau », pas de valeur (PO, ticket 038).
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
        parametres: { poussee_g: pousseeDisponible.valeur, poids_g: poids.valeur },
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
  if (mesures.length >= MESURES_MINIMALES && voulue_g > dernier_g) {
    return auDelaDuTableau(voulue_g, dernier_g);
  }
  if (mesures.length < MESURES_MINIMALES || suivante === -1) {
    // Trop peu de mesures, ou courant illisible au-dessus du point cherché.
    return manquant([{ role: 'moteur', donnee: 'courant_a', nom: moteur?.nom }]);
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

function auDelaDuTableau(poussee_g: number, dernier_g: number): CourantStationnaire {
  // Les deux nombres s'afficheraient pareil : une décimale. i18next passe ce paramètre au format
  // des nombres, où il remplace le « maximumFractionDigits: 0 » du texte.
  const memeArrondi = Math.round(poussee_g) === Math.round(dernier_g);
  return {
    qualite: 'manquante',
    manquants: [],
    explication: { cle: 'cal.temps_vol.au_dela_tableau', parametres: { poussee_g, dernier_g, ...(memeArrondi && { maximumFractionDigits: 1 }) } },
    lecture: 'au_dela_tableau',
  };
}

function manquant(manquants: Estimation['manquants']): CourantStationnaire {
  return { qualite: 'manquante', manquants, explication: { cle: 'cal.courant.manquant', parametres: {} } };
}
