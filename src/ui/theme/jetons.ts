/**
 * Jetons de design (docs/design/identite.md, §3). Seul endroit de l'appli où figurent
 * des codes couleur et des tailles ; tailles en dp.
 */
import { POLICE_MEDIUM, POLICE_SEMIBOLD } from './noms-polices';

export const APPARENCES = ['nuit', 'terrain'] as const;
export type Apparence = (typeof APPARENCES)[number];

const nuit = {
  fond: '#121417',
  surface: '#1D2026',
  surface2: '#262A31',
  trait: '#2E333B',
  texte: '#F2F3F5',
  texte2: '#A9AFB8',
  bordure: '#6B717C',
  accent: '#4CC3FF',
  accentAppui: '#8AD8FF',
  surAccent: '#121417',
  rouge: '#FF7A70',
  orange: '#FFB547',
  gris: '#A9AFB8',
  vert: '#5FD68A',
  surPlein: '#121417',
};

export type Couleur = keyof typeof nuit;

const terrain: Record<Couleur, string> = {
  fond: '#F2F5F7',
  surface: '#FFFFFF',
  surface2: '#DFE5EA',
  trait: '#C3CBD3',
  texte: '#0B0E12',
  texte2: '#3A424C',
  bordure: '#5C6672',
  accent: '#00558A',
  accentAppui: '#003F68',
  surAccent: '#FFFFFF',
  rouge: '#A81C14',
  orange: '#8A4200',
  gris: '#3A424C',
  vert: '#14602B',
  surPlein: '#FFFFFF',
};

export interface Jetons {
  couleurs: Readonly<Record<Couleur, string>>;
  /** Fond des commandes secondaires (bouton secondaire, bouton de mode). */
  fondCommande: string;
  /** Épaisseur du contour des commandes secondaires. */
  contourCommande: number;
  /** Épaisseur du contour d'un champ au repos. */
  contourChamp: number;
}

export const JETONS: Readonly<Record<Apparence, Jetons>> = {
  nuit: { couleurs: nuit, fondCommande: nuit.surface2, contourCommande: 0, contourChamp: 1 },
  terrain: { couleurs: terrain, fondCommande: terrain.surface, contourCommande: 2, contourChamp: 2 },
};

/** Contour d'un champ en saisie ou en erreur, dans les deux thèmes. */
export const CONTOUR_CHAMP_FORT = 2;
/** Filet entre deux lignes d'une liste. */
export const FILET = 1;

/** La police suffit à donner la graisse : jamais de `fontWeight`. */
export const TYPOGRAPHIE = {
  compteur: { fontFamily: POLICE_SEMIBOLD, fontSize: 112, lineHeight: 112, letterSpacing: -3 },
  rapport: { fontFamily: POLICE_SEMIBOLD, fontSize: 80, lineHeight: 84, letterSpacing: -2 },
  /** `rapport` sur un écran de moins de `LARGEUR_PETIT_ECRAN`. */
  rapportPetitEcran: { fontFamily: POLICE_SEMIBOLD, fontSize: 68, lineHeight: 72, letterSpacing: -2 },
  boutonCycle: { fontFamily: POLICE_SEMIBOLD, fontSize: 34, lineHeight: 40 },
  titre: { fontFamily: POLICE_SEMIBOLD, fontSize: 28, lineHeight: 34 },
  valeur: { fontFamily: POLICE_SEMIBOLD, fontSize: 22, lineHeight: 28 },
  titreSection: { fontFamily: POLICE_SEMIBOLD, fontSize: 20, lineHeight: 26 },
  corps: { fontFamily: POLICE_MEDIUM, fontSize: 17, lineHeight: 24 },
  petit: { fontFamily: POLICE_MEDIUM, fontSize: 15, lineHeight: 21 },
  onglet: { fontFamily: POLICE_MEDIUM, fontSize: 13, lineHeight: 16 },
  graduation: { fontFamily: POLICE_MEDIUM, fontSize: 13, lineHeight: 16 },
} as const;
export type VarianteTexte = keyof typeof TYPOGRAPHIE;

/**
 * Agrandissement maximal de ce qui est déjà grand : très gros chiffres et titres (BUG-035). Pour les titres, la part
 * liée à `fontScale` garde `titre` > `titreSection` > `corps` à toutes les tailles. Absent : le texte suit le téléphone.
 */
const AGRANDISSEMENTS: Partial<Record<VarianteTexte, { max: number; part?: number }>> = {
  compteur: { max: 1.3 },
  rapport: { max: 1.3 },
  rapportPetitEcran: { max: 1.3 },
  boutonCycle: { max: 1.3 },
  titre: { max: 1.3, part: 0.65 },
  titreSection: { max: 1.75, part: 0.875 },
};

/** @param fontScale agrandissement demandé par le téléphone */
export function agrandissementMax(variante: VarianteTexte, fontScale: number): number | undefined {
  const plafond = AGRANDISSEMENTS[variante];
  return plafond && Math.max(plafond.max, (plafond.part ?? 0) * fontScale);
}

export const ESPACES = { esp1: 4, esp2: 8, esp3: 12, esp4: 16, esp5: 20, esp6: 24, esp7: 32, esp8: 48 } as const;
export const MARGE_ECRAN = 20;
export const ECART_SECTIONS = 28;
/** Marge au-dessus et au-dessous du texte d'un rang de liste (planche 013 à 015). */
export const MARGE_RANG = 10;

export const RAYONS = { grand: 32, groupe: 24, scanner: 20, commande: 16, petit: 12 } as const;

/** Photo d'un quad en tête de sa fiche, rognée au centre. */
export const FORMAT_PHOTO = 16 / 9;

export const HAUTEURS = {
  /** Zone tactile minimale : bouton de mode, segment, lien. */
  zoneTactile: 48,
  /** Bouton, champ, ligne. */
  commande: 56,
  scanner: 64,
  onglets: 68,
  cycle: 112,
} as const;

/** Graduation du rapport poussée/poids (planche 016 à 018) : traits posés sur `ligne`, comptée depuis le haut. */
export const GRADUATION = {
  hauteur: 28,
  ligne: 19,
  trait: { largeur: 1.5, hauteur: 8 },
  seuil: { largeur: 2, hauteur: 14, haut: 9 },
  plage: { hauteur: 4, haut: 21, rayon: 2 },
  repere: { largeur: 4, hauteur: 22, haut: 5, rayon: 2 },
  nombre: 48,
} as const;

/** Cadre de visée du scanner. Posé sur l'image de la caméra, il garde ses couleurs dans les deux thèmes. */
export const VISEUR = { cote: 260, coteMin: 180, trait: 6, contour: 10, encre: '#FFFFFF', fond: '#000000' } as const;

/** Case à cocher ; toute sa ligne est tactile. */
export const CASE = { cote: 28, rayon: 8, contour: 2 } as const;

/** Aperçu de la planche de QR codes : du papier et de l'encre, dans les deux thèmes. */
export const APERCU_PLANCHE = { largeur: 150, papier: '#FFFFFF', encre: '#000000' } as const;

/** Courbe des mesures de résistance (planche 028), dans un cadre de 320 × 110 étiré à la largeur de l'écran. */
export const COURBE = {
  largeur: 320,
  hauteur: 110,
  axe: { y: 100, marge: 4, trait: 1.5 },
  /** Place de la plus grande valeur, comptée depuis le haut. */
  haut: 10,
  marge: 12,
  trait: 2.5,
  /** Au-delà de `nombreMax` mesures, de gros points se toucheraient et cacheraient le tracé. */
  point: { rayon: 5, petit: 2.5, nombreMax: 12 },
} as const;

/** Derrière une question posée par-dessus l'écran, dans les deux thèmes. */
export const VOILE = 'rgba(0, 0, 0, 0.6)';

/** Icône de l'appli dans « À propos » : même arrondi que `docs/design/logo-a-v2.svg`, dans les deux thèmes. */
export const LOGO = { cote: 64, rayon: 16 } as const;

export const ICONES = { texte: 20, barre: 24, bloc: 40 } as const;

/** À partir de cet agrandissement du texte, les valeurs passent sous leur libellé et les segments s'empilent. */
export const POLICE_AGRANDIE = 1.3;
/** En dessous de cette largeur : petit écran. */
export const LARGEUR_PETIT_ECRAN = 346;
