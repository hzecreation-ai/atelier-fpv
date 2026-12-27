/**
 * Contrôle de tout le catalogue, joué par les tests (donc par la CI) : schéma, une catégorie
 * par fichier, identifiants uniques, version commune et unités plausibles.
 *
 * Les bornes ci-dessous ne sont PAS des règles métier : elles sont très larges et servent
 * seulement à attraper une faute de saisie ou d'unité (kg au lieu de g, mm au lieu de pouces).
 */
import { type CategoriePiece, type CodeReserve, type PieceCatalogue, schemaFichierCatalogue } from './schema';

type Bornes = readonly [min: number, max: number];

const POIDS_G: Readonly<Record<CategoriePiece, Bornes>> = {
  chassis: [2, 400],
  moteur: [1, 80],
  helice: [0.1, 15],
  esc: [1, 60],
  // Carte seule ; avec un ESC intégré, voir POIDS_FC_AVEC_ESC_G.
  fc: [1, 40],
  // Un pack Li-ion 6S4P de 16 000 mAh : 24 cellules de 70 g au plus, plus les câbles.
  batterie: [5, 2000],
  camera: [0.5, 60],
  vtx: [0.5, 60],
  recepteur: [0.2, 30],
};

/** Cartes tout-en-un et piles FC + ESC à poids unique (ADR 0011) : bien plus lourdes qu'une FC seule. */
const POIDS_FC_AVEC_ESC_G: Bornes = [1, 100];

function bornesPoids(categorie: CategoriePiece, roles: readonly string[] = []): Bornes {
  return categorie === 'fc' && roles.includes('esc') ? POIDS_FC_AVEC_ESC_G : POIDS_G[categorie];
}

/** Bornes par nom de champ : l'unité est dans le nom, donc valable dans toutes les catégories. */
const CHAMPS: Readonly<Record<string, Bornes>> = {
  helice_max_po: [1, 8],
  helice_conseillee_po: [1, 8],
  diametre_po: [1, 8],
  pas_po: [0.3, 8],
  pales: [2, 8],
  kv: [500, 45000],
  courant_max_a: [1, 90],
  courant_continu_a: [3, 120],
  courant_annonce_a: [3, 120],
  s: [1, 8],
  s_min: [1, 8],
  s_max: [1, 8],
  tension_v: [3, 36],
  tension_min_v: [2.5, 36],
  tension_max_v: [3, 60],
  capacite_mah: [150, 16000],
  // Bas prévu pour les Li-ion longue distance.
  c: [1, 250],
  c_max: [1, 250],
  // Un moteur de whoop pousse moins d'un gramme à 10 % des gaz.
  poussee_g: [0.1, 4000],
  courant_a: [0.05, 90],
  entraxe_mm: [5, 40],
  autres_entraxes_mm: [5, 40],
  entraxe_moteur_mm: [5, 40],
  autres_entraxes_moteur_mm: [5, 40],
  entraxes_pile_mm: [14, 40],
};

/** ESC et cartes de vol existent en 12S ; ailleurs, plus de 8S est sans doute une faute. */
const S_JUSQU_A_12: Readonly<Record<string, Bornes>> = { s_min: [1, 12], s_max: [1, 12] };

/** Bornes propres à une catégorie, quand elles diffèrent de `CHAMPS`. */
const CHAMPS_PAR_CATEGORIE: Readonly<Partial<Record<CategoriePiece, Readonly<Record<string, Bornes>>>>> = {
  esc: S_JUSQU_A_12,
  fc: S_JUSQU_A_12,
};

const bornesDe = (categorie: CategoriePiece, champ: string): Bornes | undefined =>
  CHAMPS_PAR_CATEGORIE[categorie]?.[champ] ?? CHAMPS[champ];

function horsBornes(valeur: number, [min, max]: Bornes): boolean {
  return valeur < min || valeur > max;
}

/** Parcourt les caractéristiques ; un nombre dans un tableau garde le nom du champ qui le contient. */
function valeursImplausibles(categorie: CategoriePiece, valeur: unknown, champ: string): string[] {
  if (typeof valeur === 'number') {
    const bornes = bornesDe(categorie, champ);
    return bornes && horsBornes(valeur, bornes) ? [`${champ} = ${valeur} hors de [${bornes.join(' ; ')}]`] : [];
  }
  if (Array.isArray(valeur)) return valeur.flatMap((v) => valeursImplausibles(categorie, v, champ));
  if (valeur !== null && typeof valeur === 'object') {
    return Object.entries(valeur).flatMap(([nom, v]) => valeursImplausibles(categorie, v, nom));
  }
  return [];
}

/**
 * Valeur du pilote hors des bornes ci-dessus : simple avertissement du formulaire (ticket 014), jamais un refus.
 * `champ` : `poids_g` ou une caractéristique ; `roles` : rôles intégrés de la carte. Champ sans borne : `false`.
 */
export function estPeuPlausible(
  categorie: CategoriePiece,
  champ: string,
  valeur: unknown,
  roles?: readonly string[],
): boolean {
  if (champ === 'poids_g') return typeof valeur === 'number' && horsBornes(valeur, bornesPoids(categorie, roles));
  return valeursImplausibles(categorie, valeur, champ).length > 0;
}

type Caracteristiques = Readonly<Record<string, unknown>>;

/** Pièces auxquelles un code de réserve convient, d'après ce que dit son texte. */
type RegleReserve = {
  categories: readonly CategoriePiece[];
  /** Condition sur les valeurs dont parle le texte. */
  condition?: readonly [texte: string, verifie: (c: Caracteristiques, categorie: CategoriePiece) => boolean];
};

const avec = (champ: string) => [`demande ${champ}`, (c: Caracteristiques) => c[champ] !== undefined] as const;
const sans = (champ: string) => [`demande l'absence de ${champ}`, (c: Caracteristiques) => c[champ] === undefined] as const;

/** Réserves qui disent pourquoi le taux continu manque alors qu'un taux est publié (ticket 065). */
const MAXIMUM_SEUL = [
  'demande c_max, sans c',
  (c: Caracteristiques) => c.c_max !== undefined && c.c === undefined,
] as const;

const AVEC_PLAGE_S = ['moteur', 'esc', 'fc', 'camera', 'vtx'] as const;
const AVEC_ANTENNE = ['fc', 'vtx', 'recepteur'] as const;
const TOUTES = Object.keys(POIDS_G) as CategoriePiece[];

const RESERVES: Readonly<Record<CodeReserve, RegleReserve>> = {
  s_max_deduit: { categories: AVEC_PLAGE_S, condition: avec('s_max') },
  s_contradictoire: { categories: AVEC_PLAGE_S },
  s_max_ambigu: { categories: AVEC_PLAGE_S, condition: sans('s_max') },
  helice_rapprochee: { categories: ['moteur'], condition: avec('poussee') },
  kv_contradictoire: { categories: ['moteur'], condition: sans('kv') },
  courant_gamme: { categories: ['moteur'], condition: sans('courant_max_a') },
  courant_bref: { categories: ['moteur'], condition: avec('courant_max_a') },
  courant_autre_essai: { categories: ['moteur'], condition: avec('courant_max_a') },
  socle_a_verifier: { categories: ['moteur'] },
  pile_30_deconseillee: {
    categories: ['chassis'],
    condition: [
      'demande une pile de 30,5 mm',
      (c) => Array.isArray(c.entraxes_pile_mm) && c.entraxes_pile_mm.flat().includes(30.5),
    ],
  },
  poids_a_20g: { categories: ['batterie', 'chassis'] },
  poids_a_15g: { categories: ['batterie', 'chassis'] },
  poids_a_10g: { categories: ['batterie', 'chassis'] },
  pas_contradictoire: { categories: ['helice'], condition: avec('pas_po') },
  format_ambigu: { categories: ['camera', 'vtx'], condition: sans('format') },
  support_19: { categories: ['camera'] },
  alimentation: { categories: ['camera', 'vtx'] },
  autre_entraxe: {
    categories: ['moteur', 'esc', 'fc', 'vtx'],
    condition: [
      'demande entraxe_mm, sans autres_entraxes_mm',
      (c) => c.entraxe_mm !== undefined && c.autres_entraxes_mm === undefined,
    ],
  },
  entraxe_avec_support: { categories: ['esc', 'fc', 'vtx'], condition: avec('autres_entraxes_mm') },
  courant_esc_ambigu: {
    categories: ['esc', 'fc'],
    condition: [
      'demande un ESC, seul ou intégré, sans courant_continu_a',
      (c, categorie) =>
        c.courant_continu_a === undefined &&
        (categorie === 'esc' || (Array.isArray(c.roles_integres) && c.roles_integres.includes('esc'))),
    ],
  },
  decharge_max: { categories: ['batterie'], condition: MAXIMUM_SEUL },
  decharge_non_confirmee: { categories: ['batterie'], condition: MAXIMUM_SEUL },
  vtx_walksnail: { categories: ['camera'] },
  montage_croix: { categories: ['chassis'] },
  piece_arretee: { categories: TOUTES },
  poids_sans_nacelle: { categories: ['chassis'] },
  poids_approche: { categories: TOUTES },
  poids_sans_antenne: { categories: AVEC_ANTENNE },
  poids_avec_antenne: { categories: AVEC_ANTENNE },
  poids_sans_cable: { categories: ['moteur', 'esc', 'fc', 'camera', 'vtx', 'recepteur'] },
  poids_fil_court: { categories: ['moteur'] },
  poids_recepteur_seul: { categories: ['recepteur'] },
  poids_avec_tpu: { categories: ['chassis'] },
  poids_sans_tpu: { categories: ['chassis'] },
  poids_avec_dissipateur: { categories: ['esc', 'fc', 'vtx'] },
};

/** Codes qui se contredisent sur une même pièce. */
const RESERVES_CONTRAIRES: readonly (readonly [CodeReserve, CodeReserve])[] = [
  ['poids_sans_antenne', 'poids_avec_antenne'],
  ['poids_avec_tpu', 'poids_sans_tpu'],
  ['poids_sans_cable', 'poids_fil_court'],
  // Une seule marge est écrite sur la page.
  ['poids_a_10g', 'poids_a_15g'],
  ['poids_a_10g', 'poids_a_20g'],
  ['poids_a_15g', 'poids_a_20g'],
  ['decharge_max', 'decharge_non_confirmee'],
];

function problemesReserves({ categorie, caracteristiques, source: { reserves = [] } }: PieceCatalogue): string[] {
  const problemes = reserves.flatMap((code) => {
    const { categories, condition } = RESERVES[code];
    if (!categories.includes(categorie)) return [`réserve ${code} : impossible pour la catégorie ${categorie}`];
    return condition && !condition[1](caracteristiques, categorie) ? [`réserve ${code} : ${condition[0]}`] : [];
  });
  const contraires = RESERVES_CONTRAIRES.filter((paire) => paire.every((code) => reserves.includes(code)));
  return [...problemes, ...contraires.map((paire) => `réserves contraires : ${paire.join(' et ')}`)];
}

/** Moteurs et cartes : `autres_entraxes_mm` complète `entraxe_mm`, sans le répéter (16 × 19 = 19 × 16). */
function problemesEntraxes(piece: PieceCatalogue): string[] {
  if (!('autres_entraxes_mm' in piece.caracteristiques)) return [];
  const { entraxe_mm, autres_entraxes_mm = [] } = piece.caracteristiques;
  if (entraxe_mm === undefined) return ['autres_entraxes_mm demande entraxe_mm'];
  const cles = [entraxe_mm, ...autres_entraxes_mm].map((e) => [...e].sort((a, b) => a - b).join(' x '));
  return cles.filter((cle, i) => cles.indexOf(cle) < i).map((cle) => `autres_entraxes_mm : ${cle} en double`);
}

/**
 * Un nom qui dit « LiHV » ou « HV » ne va avec aucun autre type. Le type absent est accepté :
 * il se lit sur la page source et ne se déduit jamais du nom (ticket 041-19).
 */
function problemesType(piece: PieceCatalogue): string[] {
  if (piece.categorie !== 'batterie') return [];
  const { chimie } = piece.caracteristiques;
  const nomLihv = /(?<![a-z])(li-?)?hv(?![a-z])/i.test(piece.nom);
  return nomLihv && chimie !== undefined && chimie !== 'lihv' ? [`chimie = ${chimie}, mais le nom dit LiHV`] : [];
}

/** `c_max` remplace un taux continu inconnu, et une réserve l'explique au pilote (ticket 065). */
function problemesTauxMax(piece: PieceCatalogue): string[] {
  if (piece.categorie !== 'batterie' || piece.caracteristiques.c_max === undefined) return [];
  const { reserves = [] } = piece.source;
  return [
    ...(piece.caracteristiques.c === undefined ? [] : ["c_max demande l'absence de c"]),
    ...(reserves.includes('decharge_max') || reserves.includes('decharge_non_confirmee')
      ? []
      : ['c_max demande la réserve decharge_max ou decharge_non_confirmee']),
  ];
}

/**
 * `courant_annonce_a` remplace un courant continu par moteur non prouvé (ticket 066). La réserve exigée demande déjà un ESC,
 * seul ou intégré, sans `courant_continu_a`.
 */
function problemesCourantAnnonce({ caracteristiques, source: { reserves = [] } }: PieceCatalogue): string[] {
  return 'courant_annonce_a' in caracteristiques && !reserves.includes('courant_esc_ambigu')
    ? ['courant_annonce_a demande la réserve courant_esc_ambigu']
    : [];
}

function verifierPiece(piece: PieceCatalogue, aujourdhui: string): string[] {
  const problemes = valeursImplausibles(piece.categorie, piece.caracteristiques, '');
  const roles = piece.categorie === 'fc' ? piece.caracteristiques.roles_integres : undefined;
  const poids = bornesPoids(piece.categorie, roles);
  if (horsBornes(piece.poids_g, poids)) {
    problemes.push(`poids_g = ${piece.poids_g} hors de [${poids.join(' ; ')}]`);
  }
  problemes.push(...problemesEntraxes(piece), ...problemesReserves(piece), ...problemesType(piece));
  problemes.push(...problemesTauxMax(piece), ...problemesCourantAnnonce(piece));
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
