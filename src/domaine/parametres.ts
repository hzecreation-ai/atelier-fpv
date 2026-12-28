/**
 * Tous les seuils et facteurs réglables du moteur de calcul (architecture §5).
 *
 * Les valeurs font foi dans `docs/besoins.md` (section 7) : le product-owner les
 * ajuste là, le développeur les recopie ici avec leur origine en commentaire.
 * Ce fichier est pur : aucun import de React, React Native ou Expo (règle de lint).
 *
 * Chaque ticket du moteur y ajoute les valeurs dont il a besoin.
 */
import type { ChimieBatterie } from './modele/batterie';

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
 * - `repli` : aucun tableau utilisable, ou hélice de whoop.
 * Le haut du tableau monte jusqu'à la valeur centrale du repli si elle le dépasse (ticket 040).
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

/**
 * Sous ce diamètre (limite exclue), le temps de vol vient toujours du repli, même avec un tableau : le
 * banc y donne parfois des temps très éloignés des vols publiés (besoins §7, ticket 040, PO 2026-12-25) [P].
 */
export const HELICE_WHOOP_SOUS_PO = 2;

/**
 * Hélices de 2 à 3 pouces (`des` compris, `sous` exclu) : aucun vol publié ne vérifie nos calculs, et
 * l'appli ne sait pas si l'hélice est sous conduit. Le bas de la fourchette descend donc plus bas ; la
 * valeur centrale et le haut ne montent pas (ticket 041-11) [P]. Parts de la valeur centrale :
 * - `tableau` : dans les tailles voisines, le tableau le plus optimiste donne un temps 1,7 fois trop long
 *   par rapport au repli (ticket 040) ;
 * - `repli` : soit 750 W/kg au pire ; la mesure de banc la plus gourmande en 3 à 4 pouces en donne 530 [F].
 */
export const HELICE_SANS_VOL_PUBLIE_PO = { des: 2, sous: 3.3 } as const;
export const MARGE_BASSE_SANS_VOL_PUBLIE = { tableau: 0.5, repli: 0.6 } as const;

/**
 * Tensions d'UN élément selon le type de batterie, lues par `tensionsElement` seulement (ticket 041-14b).
 * - `nominale` : repli du temps de vol et contrôle 5, côté minimum seulement. 3,7 V gardés aussi pour une LiHV, par prudence [P].
 * - `pleine` : contrôle 5. Pour une LiHV pleine, voir `TENSION_PLEINE_LIHV_V`.
 * - `fin_de_vol_plage` : contrôle 5 seulement, pour comparer S à une plage annoncée en volts [P]. Ce n'est pas
 *   une tension d'atterrissage : ne jamais l'afficher.
 * Li-ion : 3,6 et 4,2 V lus sur une seule cellule, la Molicel P45B [F], étendus à toutes les Li-ion [P].
 */
const TENSIONS_LIPO_V = { nominale: 3.7, pleine: 4.2, fin_de_vol_plage: 3.5 } as const;
export const TENSIONS_ELEMENT_V = {
  lipo: TENSIONS_LIPO_V,
  lihv: TENSIONS_LIPO_V,
  li_ion: { nominale: 3.6, pleine: 4.2, fin_de_vol_plage: 3 },
} as const satisfies Record<ChimieBatterie, object>;

/**
 * Contrôle 5, côté maximum : au-delà, « trop de tension » et non « limite » [P]. Seuil de sévérité commun à tous les
 * types, pas la tension nominale d'une Li-ion : pleine, elle atteint 4,2 V par élément comme une lipo.
 */
export const TENSION_TROP_HAUTE_V = 3.7;

/** Contrôle 5 : LiHV pleine [F]. Ne donne qu'une remarque, sans changer le niveau [P]. */
export const TENSION_PLEINE_LIHV_V = 4.35;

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
 * Poussée saisie peu plausible (PO, 2026-12-25, maquettes 016-018 §8) [P] : simple avertissement, limites exclues.
 * Sans tableau pour ce build, le rapport poussée/poids ou la poussée d'un seul moteur suffit à le donner.
 */
export const POUSSEE_DOUTEUSE = { fois_tableau: 2, rapport_max: 15, sans_tableau_g: 4000 } as const;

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

/** Nombre maximal de jours de rappel de stockage planifiés d'avance (architecture §9). */
export const JOURS_RAPPELS_PLANIFIES = 7;

/** Heure locale des rappels quotidiens de batteries, stockage et gonflées [P], de 0 à 23. */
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

/** Rappel de sauvegarde [P] (SAV-3, ticket 032) : jours après la dernière, puis entre deux rappels. */
export const JOURS_AVANT_RAPPEL_SAUVEGARDE = 30;

/** Heure locale du rappel de sauvegarde [P], de 0 à 23. */
export const HEURE_RAPPEL_SAUVEGARDE = 18;

/**
 * Rappels de sauvegarde planifiés d'avance : environ un an sans ouvrir l'appli. Avec ceux des batteries, 7 de stockage
 * et 1 répété pour les gonflées, on reste loin des 64 notifications en attente de l'iPhone.
 */
export const RAPPELS_SAUVEGARDE_PLANIFIES = 12;

/** Nombre minimal de chiffres d'un numéro de batterie créé en série [P] : « B-01 ». */
export const CHIFFRES_NUMERO_BATTERIE = 2;

/** Début de numéro proposé quand aucune batterie n'en donne un [P] (BAT-1). */
export const DEBUT_NUMERO_BATTERIE = 'B-';

/** Nombre maximal de batteries ajoutées en une fois [P] (BAT-1) : au-delà, on ajoute une autre série. */
export const BATTERIES_PAR_AJOUT_MAX = 20;

/**
 * Un deuxième appui plus rapproché est ignoré [P] (BAT-3) : avec des gants, un appui en fait facilement deux.
 * Vaut pour « +1 cycle », « -1 » et tout « Annuler » de la confirmation : il s'ouvre parfois sous le doigt.
 */
export const DELAI_DOUBLE_APPUI_MS = 1000;

/** Tension au repos d'un élément la plus haute acceptée [P] (BAT-3) : au-dessus, c'est celle de toute la batterie. */
export const TENSION_REPOS_ELEMENT_MAX_V = 4.5;

// --- Compatibilité (ticket 004, besoins CAL-5) ---

/**
 * Contrôle 1 : dépassement toléré par l'hélice, en part de la taille du châssis, limites
 * comprises (PO, 2026-12-25) [P]. Maximum annoncé : orange jusqu'à 3 %, rouge au-delà.
 * Taille conseillée seulement : non vérifié jusqu'à 3 %, orange jusqu'à 10 %, rouge au-delà.
 */
export const ECART_HELICE_CHASSIS = {
  max_orange_jusqua: 0.03,
  conseillee_non_verifie_jusqua: 0.03,
  conseillee_orange_jusqua: 0.1,
} as const;

/**
 * Contrôle 1, whoops : à partir de ce dépassement réel, une hélice et un châssis lus à la même taille vendue se
 * comparent à leur taille réelle (BUG-019) [P]. L'arrondi des pouces n'explique pas un tel écart (0,76 mm au plus
 * au catalogue).
 */
export const DEPASSEMENT_REEL_WHOOP_MM = 1;

/**
 * Contrôles 2 et 3 : écart toléré entre deux entraxes, par dimension, limite comprise (PO,
 * 2026-12-25) [P] : « 30 × 30 » est l'écriture courante de 30,5 × 30,5. Pour le FC et l'ESC,
 * c'est ok ; pour un moteur, « à vérifier », car quelques dixièmes comptent.
 */
export const TOLERANCE_ENTRAXE_MM = 0.5;

/** Contrôle 4 : marge du courant continu de l'ESC au-dessus du courant maximal du moteur (H3) [P]. */
export const MARGE_ESC = 0.2;

/**
 * Contrôles 4 et 8 : courant prudent d'une hélice peut-être plus gourmande que celles des essais (PO,
 * 2026-12-25, BUG-007) [P]. Il sert seulement à refuser un « ok ». Comparé aux essais du catalogue ;
 * aucune source ne publie ces coefficients.
 */
export const COURANT_PRUDENT = {
  /** Par pale de plus que l'essai. */
  facteur_par_pale: 1.2,
  exposant_diametre: 3,
  /** Sous ce diamètre, le pas publié compte peu : son effet est plafonné. Un pas inconnu vaut ce plafond à l'ESC (BUG-022). */
  petite_helice_sous_po: 2,
  facteur_pas_max_petite_helice: 1.25,
  /** Moteur sans aucun essai : sa fiche est supposée valoir jusqu'à ce nombre de pales. */
  pales_sans_essai: 3,
} as const;

/**
 * Plus grand diamètre d'hélice, compris, pour lequel un courant pris sur la fiche du moteur peut donner un « ok », selon
 * sa plus grande taille annoncée (PO, 2026-12-26, BUG-023) [P]. Un essai retenu avec une hélice plus grande relève la
 * limite jusqu'à son diamètre, sans marge ; un essai plus petit ne la baisse pas (PO, 2026-12-27, BUG-039).
 * Le courant monte avec le cube du diamètre : 6 % de plus en demande 19 %, ce que couvre la marge de l'ESC. Whoops :
 * plus grandes tailles vendues.
 * Une taille ajoutée au catalogue doit avoir sa valeur ici : un test le vérifie.
 */
export const DIAMETRE_MAX_PAR_TAILLE_PO: Readonly<Partial<Record<string, number>>> = {
  '65mm': 1.4,
  '75mm': 1.8,
  '2po': 2.1,
  '2.5po': 2.6,
  '3po': 3.1,
  '3.5po': 3.7,
  '5po': 5.3,
  '7po': 7.4,
};

/**
 * Moteur de whoop sans essai utilisable : au-dessus de ce diamètre, compris, de sa PLUS PETITE taille annoncée, le courant
 * de sa fiche ne donne plus de « ok » (porteur, pilote, 2026-12-28, ticket 071) [P]. La fiche vaut peut-être pour la plus
 * petite hélice. Seulement la tolérance qui garde l'hélice normale de la taille : 31 mm, soit 1,2205 pouce ; 40 mm,
 * souvent écrite 1,6 pouce, soit 40,64 mm (+ 1,6 % de diamètre, + 5 % de courant). Aucune valeur dès 2 pouces.
 */
export const DIAMETRE_WHOOP_SANS_ESSAI_PO: Readonly<Partial<Record<string, number>>> = { '65mm': 1.221, '75mm': 1.6 };

/**
 * Contrôle 6 : une hélice de diamètre strictement inférieur à cette part du plus petit `DIAMETRE_MAX_PAR_TAILLE_PO` des
 * tailles du moteur reçoit une remarque, sans changer le niveau (PO, 2026-12-26, ticket 055) [P]. Moteur 5 pouces :
 * sous 3,18 pouces ; 75 mm : sous 1,08 pouce.
 */
export const PART_HELICE_PETITE = 0.6;

/**
 * Contrôle 8 : palier « non vérifié » entre l'OK et l'orange (PO, 2026-12-26, ticket 062) [P]. Le courant de banc est
 * souvent plus fort qu'en vol, et le C annoncé souvent optimiste : un petit écart ne se tranche ni dans un sens ni
 * dans l'autre. Relus par le porteur, pilote, le 2026-12-28 : les 80 % (ticket 067) et `helice_min_po` (069, point 30).
 */
export const PALIER_DECHARGE = {
  /** Part du courant des moteurs que la batterie doit annoncer, comprise ; en dessous : orange. */
  part_min: 0.8,
  /** Plus petite hélice admise, comprise : la marge des whoops n'est pas connue (BUG-022). */
  helice_min_po: 2,
} as const;

/** Contrôle 7 : largeur nominale des formats de caméra, entre trous de fixation (besoins CAL-5) [F]. */
export const LARGEURS_CAMERA_MM = { nano: 14, micro: 19, '20mm': 20, mini: 21, standard: 28 } as const;

/** Contrôle 7 : dépassement encore « à vérifier » pour une caméra trop large, limite comprise [P]. */
export const DEPASSEMENT_CAMERA_ORANGE_MM = 1;

/** Niveau des alertes dont la gravité ne dépend pas d'un seuil (PO, 2026-12-25) [P]. */
export const NIVEAUX_COMPATIBILITE = {
  entraxe_moteur: 'rouge',
  entraxe_moteur_proche: 'orange',
  entraxe_pile: 'rouge',
  /** FC et ESC d'entraxes différents entre eux : pas d'empilage sans adaptateur. */
  cartes_differentes: 'orange',
  elements_hors_plage: 'rouge',
  /** VTX séparé : souvent alimenté par une sortie régulée du FC. */
  elements_vtx: 'orange',
  /** Rien ne casse : le moteur pousse moins. */
  elements_moteur_pas_assez: 'orange',
  /** La tension nominale convient, mais pas la pleine charge ou la fin de vol. */
  elements_limite: 'orange',
  decharge: 'orange',
} as const;

/** Repère KV d'une taille d'hélice et d'un nombre d'éléments ; « au-dessus de » est strict. */
export interface RepereKv {
  s: number;
  kv_min: number;
  /** Haut de la plage courante : orange au-dessus. */
  kv_max: number;
  /** Haut de la plage + 25 %, arrondi à la centaine, sauf en 7 pouces (D38) : rouge au-dessus. */
  kv_rouge: number;
}

/**
 * Contrôle 6 : repères KV (besoins §7 bis ; plages [F] sauf le haut des 7 pouces, seuils [P]), par catégorie d'hélice,
 * bornes de diamètre comprises. Les whoops se classent en mm entiers, les autres en pouces.
 * `taille_publiee_mm` : seule taille de whoop que le repère publié couvre. L'appliquer à plus grand est un choix
 * du projet, qui ne permet jamais « ok » à lui seul (BUG-018).
 */
export const REPERES_KV: readonly {
  unite: 'mm' | 'po';
  diametre_min: number;
  diametre_max: number;
  taille_publiee_mm?: number;
  reperes: readonly RepereKv[];
}[] = [
  {
    unite: 'mm', diametre_min: 0, diametre_max: 35, taille_publiee_mm: 31,
    reperes: [{ s: 1, kv_min: 23000, kv_max: 30000, kv_rouge: 37500 }],
  },
  {
    unite: 'mm', diametre_min: 36, diametre_max: 45, taille_publiee_mm: 40,
    reperes: [
      { s: 1, kv_min: 20000, kv_max: 25000, kv_rouge: 31300 },
      { s: 2, kv_min: 12000, kv_max: 14000, kv_rouge: 17500 },
      { s: 3, kv_min: 8000, kv_max: 11000, kv_rouge: 13800 },
    ],
  },
  // Dès 1,9 pouce : l'hélice de 1,8 pouce est celle d'un whoop.
  { unite: 'po', diametre_min: 1.9, diametre_max: 2.2, reperes: [{ s: 4, kv_min: 5000, kv_max: 6000, kv_rouge: 7500 }] },
  // Plage publiée pour un cinewhoop.
  { unite: 'po', diametre_min: 2.3, diametre_max: 2.7, reperes: [{ s: 4, kv_min: 4500, kv_max: 5000, kv_rouge: 6300 }] },
  {
    unite: 'po', diametre_min: 2.8, diametre_max: 3.2,
    reperes: [
      { s: 4, kv_min: 3000, kv_max: 4200, kv_rouge: 5300 },
      { s: 6, kv_min: 2500, kv_max: 3000, kv_rouge: 3800 },
    ],
  },
  {
    unite: 'po', diametre_min: 3.3, diametre_max: 3.7,
    reperes: [
      { s: 4, kv_min: 2500, kv_max: 4000, kv_rouge: 5000 },
      { s: 6, kv_min: 1800, kv_max: 3000, kv_rouge: 3800 },
    ],
  },
  {
    unite: 'po', diametre_min: 4.8, diametre_max: 5.2,
    reperes: [
      { s: 4, kv_min: 2300, kv_max: 2700, kv_rouge: 3400 },
      { s: 6, kv_min: 1700, kv_max: 2100, kv_rouge: 2600 },
    ],
  },
  // Plage publiée : 980 à 1 300 [F]. Haut à 1 500 et rouge à 1 800 : choix du porteur, pilote, le 2026-12-28 (D38) [P].
  { unite: 'po', diametre_min: 6.8, diametre_max: 7.2, reperes: [{ s: 6, kv_min: 980, kv_max: 1500, kv_rouge: 1800 }] },
];

/** Plus grande hélice de whoop, dont la taille se lit en mm (besoins §7 bis). */
export const DIAMETRE_MAX_WHOOP_MM = 45;

/**
 * Tailles vendues des hélices de whoop, et écart accepté pour les reconnaître (besoins §7 bis, BUG-016) [P].
 * Les fabricants arrondissent les pouces : « 1,8 pouce » donne 45,72 mm pour une hélice de 45 mm.
 */
export const TAILLES_WHOOP_MM = [31, 35, 40, 45] as const;
export const TOLERANCE_TAILLE_WHOOP_MM = 0.8;

/**
 * Moteurs trop petits pour un « ok » du contrôle KV (BUG-018) [P] : diamètre du stator, soit les deux premiers
 * chiffres de la taille (« 0702 »), et hélices concernées, bornes comprises. Avec ces hélices, un moteur sans
 * taille lisible n'a pas de « ok » non plus (BUG-019).
 */
export const PETIT_MOTEUR_KV = { stators_mm: [6, 7], helice_min_mm: 36, helice_max_mm: 40 } as const;

// --- Planche de QR codes (ticket 025, BAT-2, D14) ---

/**
 * Cotes de la planche A4 et de ses étiquettes, en millimètres (maquette 024 à 028, §4).
 * Le code fait 21 modules : sa marge blanche de 3 mm en vaut un peu plus de 4, le minimum de la norme QR.
 */
export const PLANCHE_QR = {
  page: { largeur_mm: 210, hauteur_mm: 297 },
  marge_gauche_mm: 10.5,
  /** Marge de 10 et en-tête de 14. */
  grille_haut_mm: 24,
  colonnes: 9,
  rangees: 10,
  etiquette: { largeur_mm: 21, hauteur_mm: 26 },
  code: { cote_mm: 15, marge_mm: 3 },
  /** Chiffres d'environ 3 mm de haut ; un numéro long descend jusqu'à 2, puis est coupé par « … ». */
  numero: { chiffres_mm: 3, chiffres_min_mm: 2, marge_mm: 1 },
  trait_coupe_mm: 0.2,
  trait_controle_mm: 50,
} as const;

// --- Fiche quad (ticket 021, QUAD-1 et QUAD-2) ---

/**
 * « Pesé avec la batterie ? » [P] : seulement si la batterie prévue pèse au moins ce poids, et si la saisie est à
 * moins de cette part de batterie du poids calculé avec elle.
 */
export const PESEE = { batterie_min_g: 50, part_batterie: 0.5 } as const;

/** Copie de la photo d'un quad (architecte, 2026-12-26) : grand côté au plus, et qualité du JPEG de 0 à 1. */
export const PHOTO_QUAD = { cote_max_px: 1200, qualite_jpeg: 0.6 } as const;

/** Batteries du quad (ticket 029, maquette §6) [P] : jusqu'à `max`, toutes dans la fiche ; au-delà, `abrege`. */
export const BATTERIES_FICHE = { max: 6, abrege: 5 } as const;

// --- Résistance interne (ticket 028, BAT-6) ---

/** Mesures et jours différents à partir desquels la courbe s'affiche (maquette 024 à 028, §7) [P]. */
export const COURBE_RESISTANCE = { mesures_min: 3, jours_min: 2 } as const;

/** Au-delà, une batterie n'est plus réelle : autant de champs bloqueraient l'écran. Seul le total reste proposé. */
export const ELEMENTS_A_SAISIR_MAX = 24;
