/**
 * Ce que les écrans montrent des résultats d'un build (ticket 016). Aucun calcul ici : valeurs, qualités et
 * manques viennent de `src/domaine` ; ce fichier choisit quoi en dire, où, et l'écrit.
 */
import type { TFunction } from 'i18next';

import { poidsTotal } from '@/domaine/calcul/poids';
import { pousseeMaxDuBuild } from '@/domaine/calcul/poussee';
import { prixTotal } from '@/domaine/calcul/prix';
import { etiquettePousseePoids, rapportPousseePoids } from '@/domaine/calcul/rapport';
import { tempsVol, type TempsVol } from '@/domaine/calcul/temps-vol';
import { pieceDuRole } from '@/domaine/modele/build';
import type { DonneeManquante, Explication, Qualite } from '@/domaine/modele/estimation';
import { traduireMessage } from '@/i18n/messages';
import type { BuildPret } from '@/pieces';

import { formaterDecimales, formaterNombre, insecable } from '../nombres';

/** `introuvable` : une pièce a bien été choisie, mais elle n'existe plus ou est illisible. */
export type Manque = DonneeManquante & { introuvable?: boolean };

/** Ce qui s'affiche à la place du temps de vol, ou autour de lui. */
export type AffichageTemps =
  | { cas: 'fourchette'; basse_s: number; haute_s: number; qualite: Qualite; manques: readonly Manque[] }
  /** « Donnée manquante ». `manques` : seulement ce qui n'est pas déjà cité avec le rapport. */
  | { cas: 'manquant'; manques: readonly Manque[] }
  /** Un texte seul : rien ne manque, ou une donnée du tableau que le texte explique. */
  | { cas: 'texte'; explication: Explication; manques: readonly Manque[] };

const NON_CALCULABLE: Explication = { cle: 'cal.temps_vol.non_calculable', parametres: {} };

/** Bruit des nombres décimaux, en secondes : le moteur arrondit au millionième de minute. */
const BRUIT_S = 1e-4;

/**
 * Durée affichée, en secondes : aux 10 secondes inférieures, ou à la seconde sous une minute. Jamais plus que
 * le calcul, mais 3,5 min reste « 3 min 30 » même s'il est arrivé à 3,4999999.
 */
export function arrondirDuree(minutes: number): number {
  const secondes = Math.floor(minutes * 60 + BRUIT_S);
  return secondes < 60 ? secondes : Math.floor(secondes / 10) * 10;
}

const memeDonnee = (a: DonneeManquante, b: DonneeManquante) => a.role === b.role && a.donnee === b.donnee;

export function afficherTemps(temps: TempsVol, dejaCites: readonly DonneeManquante[] = []): AffichageTemps {
  const { fourchette_min, explication, qualite } = temps;
  const manques = temps.manquants.filter((m) => !dejaCites.some((cite) => memeDonnee(cite, m)));
  if (fourchette_min) {
    const basse_s = arrondirDuree(fourchette_min.basse);
    // Moins d'une seconde s'écrirait « 0 s » : c'est une valeur absurde du build, pas un temps de vol.
    if (basse_s === 0) return { cas: 'texte', explication: NON_CALCULABLE, manques: [] };
    return { cas: 'fourchette', basse_s, haute_s: arrondirDuree(fourchette_min.haute), qualite, manques };
  }
  return explication.cle === 'cal.temps_vol.manquant'
    ? { cas: 'manquant', manques }
    : { cas: 'texte', explication, manques };
}

export function calculerResultats({ build, lignes, introuvables, pousseeAVerifier }: BuildPret) {
  const rapport = rapportPousseePoids(build);
  const poussee = pousseeMaxDuBuild(build);
  const poids = poidsTotal(build);
  const temps = tempsVol(build, build.style_vol);
  const { poussee_saisie_g: saisie_g } = build;
  const moteur = pieceDuRole(build, 'moteur');

  const sansPiece = new Set(rapport.manquants.filter(({ donnee }) => donnee === 'piece').map(({ role }) => role));
  // Une pièce non choisie n'est citée que pour elle-même : pas « batterie : nombre d'éléments » en plus.
  const manques: Manque[] = rapport.manquants
    .filter(({ role, donnee }) => donnee === 'piece' || !sansPiece.has(role))
    .map((m) => (m.donnee === 'piece' && introuvables.includes(m.role) ? { ...m, introuvable: true } : m));

  const { poussee: tableaux } = moteur?.caracteristiques ?? {};
  const sansTableau = !Array.isArray(tableaux) || tableaux.length === 0;
  const attendPiece = sansPiece.has('helice') || sansPiece.has('batterie');
  return {
    /** Aucune ligne : rien à calculer, et rien à dire manquant non plus. */
    vide: lignes.length === 0,
    rapport,
    poussee,
    poids,
    prix: prixTotal(build),
    temps,
    /** Tout ce qui manque au rapport, cité une seule fois dans l'écran, avec lui. */
    manques,
    /** Seule la poussée manque : le poids est connu. */
    pousseeInconnue: poussee.valeur === undefined && poids.avecBatterie.valeur !== undefined,
    piecesAChoisir: sansPiece.size > 0,
    affichageTemps: afficherTemps(temps, manques),
    saisie_g,
    aVerifier: pousseeAVerifier,
    /** Une poussée est celle d'un moteur précis : sans lui, rien à saisir. */
    saisiePossible: moteur !== undefined || saisie_g !== undefined,
    /** Aucun tableau ne donnera la poussée, même une fois l'hélice et la batterie choisies. */
    saisieUtile: moteur !== undefined && poussee.valeur === undefined && (sansTableau || !attendPiece),
  };
}
export type Resultats = ReturnType<typeof calculerResultats>;

/** Texte complet rendu par le moteur, sans coupure après un nombre. */
export const texteExplication = (t: TFunction, explication: Explication) => insecable(traduireMessage(t, explication));

/** « moteurs « XING2 2306 » : poids », « batterie : pièce non choisie ». */
export function texteManque(t: TFunction, { role, donnee, nom, introuvable }: Manque): string {
  const textes = {
    role: t(`cal.role.${role}`),
    donnee: t(`cal.manquant.${introuvable ? 'piece_introuvable' : donnee}`),
  };
  return nom ? t('cal.manquant.ligne_nom', { ...textes, nom }) : t('cal.manquant.ligne', textes);
}

const DECIMALES_MAX = 6;
/** Plus grand rapport écrit pour un quad qui ne peut pas décoller. */
const SOUS_UN_MAX = 0.99;

/**
 * « 9,7 » ; plus de décimales si l'arrondi changeait l'étiquette (« 1,96 ») ou donnait zéro. Sous 1, deux
 * décimales et jamais plus de « 0,99 » : « 1,0 » contredirait « ton quad ne pourrait pas décoller ».
 */
export function texteRapport(rapport: number): string {
  if (rapport < 1) {
    const centiemes = Math.min(Number(rapport.toFixed(2)), SOUS_UN_MAX);
    if (centiemes > 0) return formaterDecimales(centiemes, 2);
  }
  const etiquette = etiquettePousseePoids(rapport);
  let decimales = 1;
  while (decimales < DECIMALES_MAX) {
    const arrondi = Number(rapport.toFixed(decimales));
    if (arrondi > 0 && etiquettePousseePoids(arrondi) === etiquette) break;
    decimales += 1;
  }
  return formaterDecimales(rapport, decimales);
}

const INSECABLE = '\u00A0';

/** « 3 min 30 », « 6 min », « 59 s », d'un seul tenant. */
export function texteDuree(t: TFunction, secondes: number): string {
  const min = formaterNombre(Math.floor(secondes / 60));
  const s = secondes % 60;
  const texte =
    secondes < 60 ? t('cal.temps.duree_s', { s }) : s === 0 ? t('cal.temps.duree_min', { min }) : t('cal.temps.duree_min_s', { min, s });
  return texte.replace(/ /g, INSECABLE);
}

/** « 3 min 30 à 6 min », ou une seule durée si les deux bornes s'écrivent pareil. */
export function texteFourchette(t: TFunction, { basse_s, haute_s }: { basse_s: number; haute_s: number }): string {
  const min = texteDuree(t, basse_s);
  return basse_s === haute_s ? min : t('cal.temps.fourchette', { min, max: texteDuree(t, haute_s) });
}
