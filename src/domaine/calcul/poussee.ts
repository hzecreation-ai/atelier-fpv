import { pieceDuRole, type BuildResolu } from '../modele/build';
import type { DonneeManquante, Estimation } from '../modele/estimation';
import type { CaracteristiquesHelice, DimensionsHelice, PieceHelice, PieceMoteur, PointPoussee, TableauPoussee } from '../modele/piece';
import { ECART_MAX_HELICE, NOMBRE_MOTEURS } from '../parametres';

import { chimieDuBuild } from './chimie';
import { estPositif, sansBruit } from './nombres';
import { estVol3d, memeProfil } from './profil-helice';

/** Dimensions nécessaires pour reconnaître exactement une hélice. */
const DIMENSIONS_HELICE = ['diametre_po', 'pas_po', 'pales'] as const satisfies readonly (keyof DimensionsHelice)[];

/** Critères de proximité, du plus au moins important ; les pales doivent être identiques. */
const CRITERES_PROXIMITE = ['diametre_po', 'pas_po'] as const;

/** Combinaison utilisable d'un tableau de poussée : poussée d'UN moteur à plein gaz. */
export interface Candidat {
  helice: DimensionsHelice;
  poussee_g: number;
  /** Toutes les mesures du tableau, telles quelles : ni triées, ni contrôlées. */
  points: readonly PointPoussee[];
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
 * Un essai fait avec une hélice d'un autre profil (vol 3D ou classique) n'est jamais utilisé (ticket 048).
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
  const choisi = tableauRetenu(moteur, helice, s);
  if (!choisi) {
    // Sans la règle du profil, un essai aurait servi : le texte dit pourquoi il ne sert pas.
    const ecarteParProfil = estVol3d(voulue) && candidats(moteur, voulue, s, { toutProfil: true }).length > 0;
    return pousseeManquante(
      [{ role: 'moteur', donnee: 'poussee', nom: moteur.nom }],
      ecarteParProfil ? 'cal.poussee.manquante_3d' : 'cal.poussee.manquante',
    );
  }

  // Pas ou nombre de pales inconnu : l'hélice ne peut pas être reconnue exactement.
  const dimensionsInconnues = DIMENSIONS_HELICE.filter((critere) => !estPositif(voulue[critere]));
  const exacte = dimensionsInconnues.length === 0 && choisi.ecarts.every((ecart) => ecart === 0);
  const { diametre_po, pas_po, pales } = choisi.helice;
  return {
    valeur: sansBruit(NOMBRE_MOTEURS * choisi.poussee_g),
    qualite: exacte ? 'exacte' : 'approchee',
    manquants: dimensionsInconnues.map((donnee) => ({ role: 'helice', donnee, nom: helice.nom })),
    explication: {
      cle: exacte ? 'cal.poussee.exacte' : 'cal.poussee.approchee',
      parametres: { nombre: NOMBRE_MOTEURS, poussee_g: choisi.poussee_g, s, diametre_po, pas_po, pales },
    },
  };
}

/**
 * Tableau de poussée retenu pour cette hélice et ce nombre d'éléments, ou `undefined`.
 * Sert aussi au courant en vol stationnaire : poussée et courant viennent ainsi du même tableau.
 */
export function tableauRetenu(moteur: PieceMoteur, helice: PieceHelice, s: number): Candidat | undefined {
  return candidats(moteur, helice.caracteristiques, s).sort(comparer)[0];
}

/**
 * Poussée maximale d'un build : applique `pousseeMax` à ses pièces et à la valeur saisie.
 * Batterie Li-ion et poussée lue dans un tableau : même chiffre, au mieux « approchee », avec une note (ticket
 * 041-14b). Les essais sont faits à une tension que la Li-ion ne tient pas à fort courant.
 */
export function pousseeMaxDuBuild(build: BuildResolu): Estimation {
  const poussee = pousseeMax(
    pieceDuRole(build, 'moteur'),
    pieceDuRole(build, 'helice'),
    pieceDuRole(build, 'batterie')?.caracteristiques.s,
    build.poussee_saisie_g,
  );
  const duTableau = poussee.qualite === 'exacte' || poussee.qualite === 'approchee';
  return duTableau && chimieDuBuild(build) === 'li_ion'
    ? { ...poussee, qualite: 'approchee', notes: [{ cle: 'cal.poussee.note_li_ion', parametres: {} }] }
    : poussee;
}

/**
 * Tableaux utilisables du moteur : même nombre d'éléments, mesure à 100 % de gaz, hélice de même
 * profil (sauf `toutProfil`) et dans les limites. Un tableau abîmé (sans points, dimension d'hélice absente ou invalide) est ignoré.
 * Une dimension inconnue de l'hélice du build n'est pas vérifiable : elle n'écarte rien.
 */
function candidats(
  moteur: PieceMoteur,
  voulue: CaracteristiquesHelice,
  s: number,
  { toutProfil = false } = {},
): Candidat[] {
  // Les types excluent une structure abîmée, pas les données du pilote (base, import).
  const { poussee } = moteur.caracteristiques;
  const tableaux: readonly TableauPoussee[] = Array.isArray(poussee) ? poussee : [];
  return tableaux.flatMap((tableau) => {
    const points: readonly PointPoussee[] = Array.isArray(tableau?.points) ? tableau.points : [];
    const pleinGaz = points.filter((p) => p?.gaz_pct === 100).map((p) => p.poussee_g);
    if (tableau?.s !== s || pleinGaz.length === 0 || !pleinGaz.every(estPositif)) {
      return [];
    }
    // Plein gaz mesuré deux fois : la poussée la plus faible, quel que soit l'ordre des points.
    const poussee_g = Math.min(...pleinGaz);
    if (DIMENSIONS_HELICE.some((dimension) => !estPositif(tableau.helice?.[dimension]))) {
      return [];
    }
    if (!toutProfil && !memeProfil(tableau.helice, voulue)) {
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
    return [{ helice: tableau.helice, poussee_g, points, ecarts }];
  });
}

function comparer(a: Candidat, b: Candidat): number {
  const critere = a.ecarts.findIndex((ecart, i) => ecart !== b.ecarts[i]);
  return critere === -1 ? a.poussee_g - b.poussee_g : a.ecarts[critere] - b.ecarts[critere];
}

function pousseeManquante(manquants: readonly DonneeManquante[], cle = 'cal.poussee.manquante'): Estimation {
  return { qualite: 'manquante', manquants, explication: { cle, parametres: {} } };
}
