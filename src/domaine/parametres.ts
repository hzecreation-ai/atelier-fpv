/**
 * Tous les seuils et facteurs réglables du moteur de calcul (architecture §5).
 *
 * Les valeurs font foi dans `docs/besoins.md` (section 7) : le product-owner les
 * ajuste là, le développeur les recopie ici avec leur origine en commentaire.
 * Ce fichier est pur : aucun import de React, React Native ou Expo (règle de lint).
 *
 * Chaque ticket du moteur y ajoute les valeurs dont il a besoin.
 */

/** Part de la capacité de la batterie réellement utilisée en vol (besoins §7, formule 4 : ≈ 80 %). */
export const CAPACITE_UTILISABLE = 0.8;

/** Styles de vol proposés au pilote. */
export type StyleVol = 'calme' | 'freestyle' | 'course';

/**
 * Facteur appliqué au courant de vol stationnaire selon le style de vol
 * (besoins §7, formule 4 ; hypothèses à caler, Q5 ; décision A6 du 2026-12-18 : inchangés).
 */
export const FACTEURS_STYLE_VOL: Readonly<Record<StyleVol, number>> = {
  calme: 1.2,
  freestyle: 2,
  course: 3,
};

/**
 * Demi-largeur de la fourchette du temps de vol, en part de la valeur centrale [P], à confirmer
 * par le PO (ticket 003). `tableau` : ±15 %, l'ordre de grandeur annoncé par eCalc (besoins §7) ;
 * `repli` : ±50 %, l'écart maximal cité au même endroit, faute de mesure du moteur.
 */
export const MARGE_TEMPS_VOL = { tableau: 0.15, repli: 0.5 } as const;

/**
 * Repli sans tableau de poussée : puissance électrique moyenne par kilo en vol CALME (besoins §7,
 * formule 4 ; repère d'Omni Calculator) [P], à confirmer par le PO. Le facteur « calme » y est
 * déjà compris : les autres styles se calculent par rapport à lui.
 */
export const PUISSANCE_VOL_CALME_W_PAR_KG = 170;

/** Tension nominale d'un élément lipo, pour convertir les mAh en énergie dans le repli [P], à confirmer par le PO. */
export const TENSION_NOMINALE_ELEMENT_V = 3.7;

/** Nombre de moteurs, et donc d'hélices, d'un quad (besoins CAL-2 et §7, formules 1 et 2). */
export const NOMBRE_MOTEURS = 4;

/**
 * Seuils des étiquettes du rapport poussée/poids (besoins CAL-3 ; décision A5 du 2026-12-18 ;
 * choix du projet [P], hypothèse H2). « des » = borne comprise dans l'étiquette nommée ;
 * au-delà strict de `freestyle_jusqua` : « très nerveux ». Sous `juste_des` : « insuffisant ».
 */
export const SEUILS_POUSSEE_POIDS = {
  juste_des: 2,
  tranquille_des: 3,
  freestyle_des: 5,
  freestyle_jusqua: 8,
} as const;

/**
 * Écart maximal entre l'hélice du build et celle d'un tableau de poussée pour une valeur
 * « approchée », en part de la dimension de l'hélice du build, limite comprise (besoins §7,
 * « Limites de la poussée approchée », PO 2026-12-25 ; choix du projet [P]).
 * Le nombre d'éléments et le nombre de pales, eux, doivent être identiques.
 */
export const ECART_MAX_HELICE = {
  diametre_po: 0.04,
  pas_po: 0.15,
} as const;

// --- Batteries (ticket 010) ---

/** Rappel de stockage : jours après le marquage « chargée », réglable (D12). */
export const JOURS_AVANT_RAPPEL_STOCKAGE = 2;

/** Plus long délai réglable [P] (BAT-5) : au-delà, le rappel ne protège plus une lipo laissée pleine. */
export const JOURS_AVANT_RAPPEL_STOCKAGE_MAX = 7;

/** Nombre maximal de jours de rappel planifiés d'avance (architecture §9). */
export const JOURS_RAPPELS_PLANIFIES = 7;

/** Heure locale du rappel quotidien de stockage [P], de 0 à 23. */
export const HEURE_RAPPEL_STOCKAGE = 18;

/** Une échéance après cette heure locale est rappelée le lendemain [P] (BAT-5) : rien la nuit. */
export const HEURE_LIMITE_RAPPEL_STOCKAGE = 21;

/** Nombre minimal de chiffres d'un numéro de batterie créé en série [P] : « B-01 ». */
export const CHIFFRES_NUMERO_BATTERIE = 2;
