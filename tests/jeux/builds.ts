/**
 * Build d'exemple pour les tests du moteur (valeurs inventées, faciles à additionner).
 *
 * Poids : 120,5 + 4 × 32,5 + 4 × 4,1 + 15,2 + 8,3 + 9 + 7,6 + 1,5 + 2 × 6 = 320,5 g sans batterie,
 * + 210 = 530,5 g avec batterie.
 * Prix : 55 + 4 × 22 + 4 × 1 + 60 + 50 + 25 + 35 + 15 + 32 = 364 €.
 */
import type { BuildResolu, LigneBuild, RoleBuild } from '@/domaine/modele/build';
import type { PieceHelice, PieceMoteur, TableauPoussee } from '@/domaine/modele/piece';

/** Tableau de poussée d'un moteur ; `null` : pas de mesure à plein gaz. */
export function tableau(
  diametre_po: number,
  pas_po: number,
  pales: number,
  s: number,
  pleinGaz_g: number | null,
): TableauPoussee {
  const points = [{ gaz_pct: 50, poussee_g: 600, courant_a: 9 }];
  if (pleinGaz_g !== null) {
    points.push({ gaz_pct: 100, poussee_g: pleinGaz_g, courant_a: 40 });
  }
  return { helice: { diametre_po, pas_po, pales }, s, points };
}

export function moteur(poussee?: readonly TableauPoussee[]): PieceMoteur {
  return {
    id: 'mot', categorie: 'moteur', nom: 'Moteur 2207', poids_g: 32.5, prix_centimes: 2200,
    caracteristiques: { taille: '2207', kv: 1950, poussee },
  };
}

export function helice(diametre_po?: number, pas_po?: number, pales?: number): PieceHelice {
  return {
    id: 'hel', categorie: 'helice', nom: 'Hélice 5 pouces', poids_g: 4.1, prix_centimes: 100,
    caracteristiques: { diametre_po, pas_po, pales },
  };
}

const lignes: readonly LigneBuild[] = [
  { role: 'chassis', quantite: 1, piece: { id: 'cha', categorie: 'chassis', nom: 'Châssis', poids_g: 120.5, prix_centimes: 5500, caracteristiques: {} } },
  { role: 'moteur', quantite: 4, piece: moteur([tableau(5.1, 3.6, 3, 6, 1650)]) },
  { role: 'helice', quantite: 4, piece: helice(5.1, 3.6, 3) },
  { role: 'esc', quantite: 1, piece: { id: 'esc', categorie: 'esc', nom: 'ESC', poids_g: 15.2, prix_centimes: 6000, caracteristiques: {} } },
  { role: 'fc', quantite: 1, piece: { id: 'fc', categorie: 'fc', nom: 'FC', poids_g: 8.3, prix_centimes: 5000, caracteristiques: {} } },
  { role: 'camera', quantite: 1, piece: { id: 'cam', categorie: 'camera', nom: 'Caméra', poids_g: 9, prix_centimes: 2500, caracteristiques: {} } },
  { role: 'vtx', quantite: 1, piece: { id: 'vtx', categorie: 'vtx', nom: 'VTX', poids_g: 7.6, prix_centimes: 3500, caracteristiques: {} } },
  { role: 'recepteur', quantite: 1, piece: { id: 'rec', categorie: 'recepteur', nom: 'Récepteur', poids_g: 1.5, prix_centimes: 1500, caracteristiques: {} } },
  { role: 'batterie', quantite: 1, piece: { id: 'bat', categorie: 'batterie', nom: 'Lipo 6S', poids_g: 210, prix_centimes: 3200, caracteristiques: { s: 6, capacite_mah: 1300, c: 100 } } },
  { role: 'divers', quantite: 2, libelle_divers: 'Sangle', poids_divers_g: 6 },
];

export function buildComplet(modifs: Partial<BuildResolu> = {}): BuildResolu {
  return { id: 'b1', nom: 'Build de test', lignes, ...modifs };
}

/** Build d'exemple sans les lignes des rôles donnés. */
export function buildSans(...roles: RoleBuild[]): BuildResolu {
  return buildComplet({ lignes: lignes.filter((l) => !roles.includes(l.role)) });
}

/** Build d'exemple dont un champ de la pièce d'un rôle est remplacé. */
export function buildAvecPiece(role: RoleBuild, modifs: object): BuildResolu {
  return buildComplet({
    lignes: lignes.map((l) => (l.role === role && l.role !== 'divers' ? ({ ...l, piece: { ...l.piece, ...modifs } } as LigneBuild) : l)),
  });
}

/**
 * Le même build avec une carte tout-en-un (FC + ESC + VTX + récepteur) à la place des quatre pièces.
 *
 * Poids : 120,5 + 4 × 32,5 + 4 × 4,1 + 14,5 + 9 + 2 × 6 = 302,4 g sans batterie, + 210 = 512,4 g avec.
 * Prix : 55 + 4 × 22 + 4 × 1 + 120 + 25 + 32 = 324 €.
 */
export function buildAio(caracteristiques: object = { roles_integres: ['esc', 'vtx', 'recepteur'], courant_continu_a: 45 }): BuildResolu {
  const aio = { id: 'aio', categorie: 'fc', nom: 'AIO', poids_g: 14.5, prix_centimes: 12000, caracteristiques } as const;
  const autres = lignes.filter((l) => !['fc', 'esc', 'vtx', 'recepteur'].includes(l.role));
  return buildComplet({ lignes: [...autres, { role: 'fc', quantite: 1, piece: aio }] });
}
