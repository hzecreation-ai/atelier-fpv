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
 * Fourchette du temps de vol, en part de la valeur centrale (besoins §7, « Règles du temps de vol »,
 * PO 2026-12-25) [P]. Choisie d'après la façon dont le courant est obtenu, pas d'après la qualité :
 * - `dans_tableau` : entre deux mesures du tableau de poussée ;
 * - `sous_tableau` : sous la première mesure, où le calcul est le plus souvent prudent ;
 * - `repli` : aucun tableau utilisable.
 * Le bas est large : la vidéo et le FC ne sont pas comptés, et le banc est souvent optimiste.
 */
export const MARGE_TEMPS_VOL = {
  dans_tableau: { bas: 0.25, haut: 0.15 },
  sous_tableau: { bas: 0.25, haut: 0.3 },
  repli: { bas: 0.5, haut: 0.5 },
} as const;

/**
 * Repli sans tableau de poussée : puissance électrique par kilo en vol STATIONNAIRE (besoins §7,
 * « Règles du temps de vol », PO 2026-12-25) [P] ; le facteur de style s'applique ensuite.
 * `grande_helice` dès `GRANDE_HELICE_DES_PO` compris ; `petite_helice` en dessous, ou diamètre inconnu.
 */
export const PUISSANCE_STATIONNAIRE_W_PAR_KG = { grande_helice: 250, petite_helice: 300 } as const;
export const GRANDE_HELICE_DES_PO = 4;

/** Tension nominale d'un élément, pour le repli (besoins §7) [P] ; gardée aussi pour les LiHV, par prudence. */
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

/** Une date de charge plus loin dans le futur n'est pas fiable [P] : la batterie est rappelée sans attendre. */
export const HEURES_FUTUR_TOLEREES = 24;

/**
 * Plus longue durée de charge citée dans un texte, en jours du calendrier, limite comprise [P]
 * (BAT-5, BUG-005) : au-delà, l'heure du téléphone était sans doute fausse à la charge.
 */
export const JOURS_CHARGE_AFFICHES_MAX = 60;

/** Nombre minimal de chiffres d'un numéro de batterie créé en série [P] : « B-01 ». */
export const CHIFFRES_NUMERO_BATTERIE = 2;
