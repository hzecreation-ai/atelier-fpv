import { pieceDuRole, type BuildResolu } from '../modele/build';
import type { DonneeManquante, Estimation } from '../modele/estimation';
import type { CaracteristiquesHelice, DimensionsHelice, PieceHelice, PieceMoteur } from '../modele/piece';
import { ECART_MAX_HELICE, NOMBRE_MOTEURS } from '../parametres';

import { estPositif, sansBruit } from './nombres';

/** Dimensions nécessaires pour reconnaître exactement une hélice. */
const DIMENSIONS_HELICE = ['diametre_po', 'pas_po', 'pales'] as const satisfies readonly (keyof DimensionsHelice)[];

/** Critères de proximité, du plus au moins important ; les pales doivent être identiques. */
const CRITERES_PROXIMITE = ['diametre_po', 'pas_po'] as const;

/** Combinaison utilisable d'un tableau de poussée : poussée d'UN moteur à plein gaz. */
interface Candidat {
  helice: DimensionsHelice;
  poussee_g: number;
  /** Écart relatif avec l'hélice du build, dans l'ordre de `CRITERES_PROXIMITE`. */
  ecarts: readonly number[];
}

/**
 * Poussée maximale totale en grammes (besoins §7, formule 2), par ordre de priorité :
 * 1. valeur saisie par le pilote (pour UN moteur) : « saisie » ;
 * 2. tableau du moteur pour cette hélice et ce nombre d'éléments : « exacte » ;
 * 3. même nombre d'éléments et de pales, hélice la plus proche (diamètre, puis pas) dans les
 *    limites de `ECART_MAX_HELICE` : « approchee » ;
 * 4. sinon « manquante ».
 *
 * À égalité parfaite, la poussée la plus faible est retenue, par prudence.
 */
export function pousseeMax(
  moteur: PieceMoteur | undefined,
  helice: PieceHelice | undefined,
  s: number | undefined,
  pousseeSaisie_g?: number,
): Estimation {
  if (estPositif(pousseeSaisie_g)) {
    return {
      valeur: sansBruit(NOMBRE_MOTEURS * pousseeSaisie_g),
      qualite: 'saisie',
      manquants: [],
      explication: {
        cle: 'cal.poussee.saisie',
        parametres: { nombre: NOMBRE_MOTEURS, poussee_g: pousseeSaisie_g },
      },
    };
  }

  const manquants: DonneeManquante[] = [];
  if (!moteur) {
    manquants.push({ role: 'moteur', donnee: 'piece' });
  }
  if (!helice) {
    manquants.push({ role: 'helice', donnee: 'piece' });
  } else if (!estPositif(helice.caracteristiques.diametre_po)) {
    manquants.push({ role: 'helice', donnee: 'diametre_po', nom: helice.nom });
  }
  if (!estPositif(s)) {
    manquants.push({ role: 'batterie', donnee: 's' });
  }
  if (!moteur || !helice || !estPositif(s) || manquants.length > 0) {
    return pousseeManquante(manquants);
  }

  const voulue = helice.caracteristiques;
  const [choisi] = candidats(moteur, voulue, s).sort(comparer);
  if (!choisi) {
    return pousseeManquante([{ role: 'moteur', donnee: 'poussee', nom: moteur.nom }]);
  }

  // Pas ou nombre de pales inconnu : l'hélice ne peut pas être reconnue exactement.
  const dimensionsInconnues = DIMENSIONS_HELICE.filter((critere) => !estPositif(voulue[critere]));
  const exacte = dimensionsInconnues.length === 0 && choisi.ecarts.every((ecart) => ecart === 0);
  return {
    valeur: sansBruit(NOMBRE_MOTEURS * choisi.poussee_g),
    qualite: exacte ? 'exacte' : 'approchee',
    manquants: dimensionsInconnues.map((donnee) => ({ role: 'helice', donnee, nom: helice.nom })),
    explication: {
      cle: exacte ? 'cal.poussee.exacte' : 'cal.poussee.approchee',
      parametres: { nombre: NOMBRE_MOTEURS, poussee_g: choisi.poussee_g, s, ...choisi.helice },
    },
  };
}

/** Poussée maximale d'un build : applique `pousseeMax` à ses pièces et à la valeur saisie. */
export function pousseeMaxDuBuild(build: BuildResolu): Estimation {
  return pousseeMax(
    pieceDuRole(build, 'moteur'),
    pieceDuRole(build, 'helice'),
    pieceDuRole(build, 'batterie')?.caracteristiques.s,
    build.poussee_saisie_g,
  );
}

/**
 * Tableaux utilisables du moteur : même nombre d'éléments, mesure à 100 % de gaz, hélice dans
 * les limites. Un tableau abîmé (sans points, dimension d'hélice absente ou invalide) est ignoré.
 * Une dimension inconnue de l'hélice du build n'est pas vérifiable : elle n'écarte rien.
 */
function candidats(moteur: PieceMoteur, voulue: CaracteristiquesHelice, s: number): Candidat[] {
  return (moteur.caracteristiques.poussee ?? []).flatMap((tableau) => {
    // Les types excluent un tableau abîmé, pas les données du pilote (base, import).
    const poussee_g = tableau.points?.find((p) => p.gaz_pct === 100)?.poussee_g;
    if (tableau.s !== s || !estPositif(poussee_g)) {
      return [];
    }
    if (DIMENSIONS_HELICE.some((dimension) => !estPositif(tableau.helice?.[dimension]))) {
      return [];
    }
    if (estPositif(voulue.pales) && tableau.helice.pales !== voulue.pales) {
      return [];
    }
    const ecarts = CRITERES_PROXIMITE.map((critere) => {
      const valeur = voulue[critere];
      return estPositif(valeur) ? sansBruit(Math.abs(tableau.helice[critere] - valeur) / valeur) : 0;
    });
    if (CRITERES_PROXIMITE.some((critere, i) => ecarts[i] > ECART_MAX_HELICE[critere])) {
      return [];
    }
    return [{ helice: tableau.helice, poussee_g, ecarts }];
  });
}

function comparer(a: Candidat, b: Candidat): number {
  const critere = a.ecarts.findIndex((ecart, i) => ecart !== b.ecarts[i]);
  return critere === -1 ? a.poussee_g - b.poussee_g : a.ecarts[critere] - b.ecarts[critere];
}

function pousseeManquante(manquants: readonly DonneeManquante[]): Estimation {
  return { qualite: 'manquante', manquants, explication: { cle: 'cal.poussee.manquante', parametres: {} } };
}
