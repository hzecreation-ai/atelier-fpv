/**
 * Contrôle de tout le catalogue, joué par les tests (donc par la CI) : schéma, une catégorie
 * par fichier, identifiants uniques, version commune et unités plausibles.
 *
 * Les bornes ci-dessous ne sont PAS des règles métier : elles sont très larges et servent
 * seulement à attraper une faute de saisie ou d'unité (kg au lieu de g, mm au lieu de pouces).
 */
import { type CategoriePiece, type PieceCatalogue, schemaFichierCatalogue } from './schema';

type Bornes = readonly [min: number, max: number];

const POIDS_G: Readonly<Record<CategoriePiece, Bornes>> = {
  chassis: [2, 400],
  moteur: [1, 80],
  helice: [0.1, 15],
  esc: [1, 60],
  // Carte seule ; avec un ESC intégré, voir POIDS_FC_AVEC_ESC_G.
  fc: [1, 40],
  batterie: [5, 700],
  camera: [0.5, 60],
  vtx: [0.5, 60],
  recepteur: [0.2, 30],
};

/** Cartes tout-en-un et piles FC + ESC à poids unique (ADR 0011) : bien plus lourdes qu'une FC seule. */
const POIDS_FC_AVEC_ESC_G: Bornes = [1, 100];

function bornesPoids(piece: PieceCatalogue): Bornes {
  const avecEsc = piece.categorie === 'fc' && piece.caracteristiques.roles_integres?.includes('esc');
  return avecEsc ? POIDS_FC_AVEC_ESC_G : POIDS_G[piece.categorie];
}

/** Bornes par nom de champ : l'unité est dans le nom, donc valable dans toutes les catégories. */
const CHAMPS: Readonly<Record<string, Bornes>> = {
  helice_max_po: [1, 8],
  helice_conseillee_po: [1, 8],
  diametre_po: [1, 8],
  pas_po: [0.3, 8],
  pales: [2, 8],
  kv: [800, 45000],
  courant_max_a: [1, 90],
  courant_continu_a: [3, 120],
  s: [1, 8],
  s_min: [1, 8],
  s_max: [1, 8],
  tension_v: [3, 36],
  tension_min_v: [2.5, 36],
  tension_max_v: [3, 60],
  capacite_mah: [150, 6000],
  c: [5, 250],
  // Un moteur de whoop pousse moins d'un gramme à 10 % des gaz.
  poussee_g: [0.1, 4000],
  courant_a: [0.05, 90],
  entraxe_mm: [5, 40],
  entraxe_moteur_mm: [5, 40],
  autres_entraxes_moteur_mm: [5, 40],
  entraxes_pile_mm: [14, 40],
};

function horsBornes(valeur: number, [min, max]: Bornes): boolean {
  return valeur < min || valeur > max;
}

/** Parcourt les caractéristiques ; un nombre dans un tableau garde le nom du champ qui le contient. */
function valeursImplausibles(valeur: unknown, champ: string): string[] {
  if (typeof valeur === 'number') {
    const bornes = CHAMPS[champ];
    return bornes && horsBornes(valeur, bornes) ? [`${champ} = ${valeur} hors de [${bornes.join(' ; ')}]`] : [];
  }
  if (Array.isArray(valeur)) return valeur.flatMap((v) => valeursImplausibles(v, champ));
  if (valeur !== null && typeof valeur === 'object') {
    return Object.entries(valeur).flatMap(([nom, v]) => valeursImplausibles(v, nom));
  }
  return [];
}

function verifierPiece(piece: PieceCatalogue, aujourdhui: string): string[] {
  const problemes = valeursImplausibles(piece.caracteristiques, '');
  const poids = bornesPoids(piece);
  if (horsBornes(piece.poids_g, poids)) {
    problemes.push(`poids_g = ${piece.poids_g} hors de [${poids.join(' ; ')}]`);
  }
  if (piece.source.verifie_le > aujourdhui) {
    problemes.push(`verifie_le = ${piece.source.verifie_le} est dans le futur`);
  }
  if (piece.categorie === 'chassis') {
    const { helice_max_po, helice_conseillee_po } = piece.caracteristiques;
    if (helice_max_po !== undefined && helice_conseillee_po !== undefined && helice_conseillee_po > helice_max_po) {
      problemes.push(`helice_conseillee_po = ${helice_conseillee_po} dépasse helice_max_po = ${helice_max_po}`);
    }
  }
  if (piece.categorie === 'moteur') {
    const { s_min = 1, s_max = Infinity, poussee = [] } = piece.caracteristiques;
    for (const { helice, s, tension_v, points } of poussee) {
      const tableau = `poussée ${helice.diametre_po}x${helice.pas_po}x${helice.pales} en ${s}S`;
      if (horsBornes(s, [s_min, s_max])) problemes.push(`${tableau} : hors de la plage S du moteur`);
      // 3,0 à 4,4 V par élément : au-delà, le S ou la tension du tableau est faux.
      if (tension_v !== undefined && horsBornes(tension_v / s, [3, 4.4])) {
        problemes.push(`${tableau} : ${tension_v} V ne correspond pas à ${s}S`);
      }
      const croissant = points.every(
        (p, i) => i === 0 || (p.poussee_g >= points[i - 1].poussee_g && p.courant_a >= points[i - 1].courant_a),
      );
      if (!croissant) problemes.push(`${tableau} : poussée ou courant qui baisse quand les gaz montent`);
    }
  }
  return problemes;
}

/**
 * Rend la liste des problèmes trouvés (vide si tout est bon).
 * @param fichiers contenu brut de chaque fichier de `donnees/`, rangé par catégorie attendue
 * @param aujourdhui date du jour, AAAA-MM-JJ
 */
export function verifierCatalogue(
  fichiers: Readonly<Record<CategoriePiece, unknown>>,
  aujourdhui: string,
): string[] {
  const problemes: string[] = [];
  const idsVus = new Set<string>();
  const versions = new Set<string>();

  for (const [categorie, contenu] of Object.entries(fichiers)) {
    const lecture = schemaFichierCatalogue.safeParse(contenu);
    if (!lecture.success) {
      problemes.push(...lecture.error.issues.map((i) => `${categorie} : ${i.path.join('.')} : ${i.message}`));
      continue;
    }
    versions.add(lecture.data.versionCatalogue);
    for (const piece of lecture.data.pieces) {
      if (piece.categorie !== categorie) {
        problemes.push(`${piece.id} : catégorie ${piece.categorie} dans le fichier ${categorie}`);
      }
      if (idsVus.has(piece.id)) problemes.push(`${piece.id} : identifiant en double`);
      idsVus.add(piece.id);
      problemes.push(...verifierPiece(piece, aujourdhui).map((p) => `${piece.id} : ${p}`));
    }
  }
  if (versions.size > 1) problemes.push(`versionCatalogue différentes : ${[...versions].join(', ')}`);
  return problemes;
}

/**
 * Marge avant d'avertir qu'un tableau de poussée dépasse `courant_max_a` : 10 %.
 * Les fiches arrondissent souvent le courant maximal et le donnent pour une autre hélice que
 * celle de l'essai ; un petit dépassement est donc normal. Choix d'outillage, pas une règle métier.
 */
const TOLERANCE_COURANT_MAX = 0.1;

/**
 * Points à relire à la source, NON bloquants : un fabricant peut réellement publier un essai
 * au-dessus du courant maximal de sa fiche. Suppose des fichiers valides (voir `verifierCatalogue`).
 */
export function avertissementsCatalogue(fichiers: Readonly<Record<CategoriePiece, unknown>>): string[] {
  const { pieces } = schemaFichierCatalogue.parse(fichiers.moteur);
  return pieces.flatMap((piece) => {
    if (piece.categorie !== 'moteur') return [];
    const { courant_max_a, poussee = [] } = piece.caracteristiques;
    if (courant_max_a === undefined) return [];
    return poussee
      .map(({ points }) => Math.max(...points.map((p) => p.courant_a)))
      .filter((courant) => courant > courant_max_a * (1 + TOLERANCE_COURANT_MAX))
      .map((courant) => `${piece.id} : essai à ${courant} A pour courant_max_a = ${courant_max_a}, à relire`);
  });
}
