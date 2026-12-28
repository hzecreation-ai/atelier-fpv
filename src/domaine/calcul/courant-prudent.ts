import { type BuildResolu, pieceDuRole } from '../modele/build';
import type { ClasseQuad, DimensionsHelice, ProfilHelice } from '../modele/piece';
import { COURANT_PRUDENT, DIAMETRE_MAX_PAR_TAILLE_PO, DIAMETRE_WHOOP_SANS_ESSAI_PO } from '../parametres';

import { DIMENSIONS_HELICE, lireMesures, lireS, lireTableaux, plusFort } from './courant-max';
import { estPositif, sansBruit } from './nombres';
import { estVol3d, memeProfil } from './profil-helice';

export interface CourantPrudent {
  /** Courant d'UN moteur à accepter aussi avant de dire « ok » ; infini si l'essai le plus fort est incomparable. */
  courant_a: number;
  /** Dimensions de l'hélice du build qu'il faudrait connaître ; si la liste n'est pas vide, rien n'est calculé. */
  dimensionsManquantes: readonly (keyof DimensionsHelice)[];
  /** Hélice de vol 3D, aucun essai 3D retenu : rien n'est calculé, et une dimension de plus n'y changerait rien. */
  sansEssai3d?: true;
  /** Hélice plus grande que celles prévues pour le moteur et que celles des essais retenus : rien n'est calculé. */
  heliceTropGrande?: true;
  /** Moteur de whoop sans essai retenu, hélice au-dessus de sa plus petite taille annoncée : jamais de « ok » (071). */
  whoopPlusGrande?: true;
  /** Aucun essai retenu, et taille du moteur inconnue : le « ok » reste possible, avec une remarque. */
  moteurSansTaille?: true;
  /** Pas de l'hélice inconnu, compté au plafond de son effet : trop peu sûr pour un contrôle sans marge (BUG-022). */
  pasSuppose?: true;
}

/** Diamètres maximaux des tailles connues d'une pièce ; vide pour une pièce saisie par le pilote. */
export const diametresPrevus = (classes: readonly ClasseQuad[] | undefined): readonly number[] =>
  Array.isArray(classes) ? classes.map((classe) => DIAMETRE_MAX_PAR_TAILLE_PO[classe]).filter(estPositif) : [];

/** Plus grande hélice que la fiche d'un moteur de whoop couvre sans essai (071) ; `undefined` pour un autre moteur. */
function limiteWhoop_po(classes: readonly ClasseQuad[] | undefined): number | undefined {
  const limites = Array.isArray(classes) ? classes.map((classe) => DIAMETRE_WHOOP_SANS_ESSAI_PO[classe]).filter(estPositif) : [];
  return limites.length > 0 ? Math.min(...limites) : undefined;
}

/**
 * Hélice du build et tailles annoncées pour le moteur, dont seule la plus grande compte (PO, BUG-023). Un essai retenu
 * plus grand relève la limite jusqu'à son diamètre, sans marge (BUG-039) ; `essaye_po` vaut 0 sans essai. Sans
 * diamètre connu, les tailles de l'hélice le remplacent : il suffit qu'une seule convienne.
 */
function comparerAuMoteur(
  build: BuildResolu,
  essaye_po: number,
): 'convient' | 'trop_grande' | 'diametre_inconnu' | 'moteur_sans_taille' {
  const helice = pieceDuRole(build, 'helice');
  const max_po = plusFort(diametresPrevus(pieceDuRole(build, 'moteur')?.classes));
  if (max_po === 0) {
    return 'moteur_sans_taille';
  }
  const diametre_po = helice?.caracteristiques?.diametre_po;
  const possibles = estPositif(diametre_po) ? [diametre_po] : diametresPrevus(helice?.classes);
  if (possibles.length === 0) {
    return 'diametre_inconnu';
  }
  const limite_po = Math.max(max_po, sansBruit(essaye_po));
  return possibles.some((po) => sansBruit(po) <= limite_po) ? 'convient' : 'trop_grande';
}

/** L'essai égale ou dépasse l'hélice du build sur les trois dimensions. */
const couvre = (essai: Partial<DimensionsHelice>, helice: DimensionsHelice): boolean =>
  DIMENSIONS_HELICE.every((dimension) => {
    const mesure = essai[dimension];
    return estPositif(mesure) && sansBruit(mesure) >= sansBruit(helice[dimension]);
  });

const facteurPales = (pales: number, reference: number): number =>
  COURANT_PRUDENT.facteur_par_pale ** Math.max(0, pales - reference);

const estPetite = (diametre_po: number): boolean => diametre_po < COURANT_PRUDENT.petite_helice_sous_po;

/**
 * Petite hélice classique dont seul le pas manque (PO, BUG-022) : l'effet du pas étant plafonné, le pire cas se
 * calcule.
 */
const seulPasManque = (helice: Partial<DimensionsHelice> & ProfilHelice): boolean =>
  !estVol3d(helice) && estPositif(helice.diametre_po) && estPetite(helice.diametre_po) && estPositif(helice.pales) && !estPositif(helice.pas_po);

/** De combien l'hélice du build peut dépasser le courant d'un essai ; une dimension plus petite ne retire rien. */
function facteurHelice(helice: DimensionsHelice, essai: Partial<DimensionsHelice>): number {
  const { diametre_po, pas_po, pales } = essai;
  if (!estPositif(diametre_po) || !estPositif(pas_po) || !estPositif(pales)) {
    return Number.POSITIVE_INFINITY;
  }
  const plafondPas = estPetite(helice.diametre_po) ? COURANT_PRUDENT.facteur_pas_max_petite_helice : Number.POSITIVE_INFINITY;
  return (
    facteurPales(helice.pales, pales) *
    Math.max(1, helice.diametre_po / diametre_po) ** COURANT_PRUDENT.exposant_diametre *
    Math.min(plafondPas, Math.max(1, helice.pas_po / pas_po))
  );
}

/**
 * Courant prudent quand celui du moteur vient de sa fiche (PO, BUG-007) : l'hélice du build demande
 * peut-être plus que celles des essais. Il ne sert qu'à refuser un « ok », jamais à alerter ni à afficher.
 * 1. Essais retenus : au S du build ou plus, avec un courant lisible et une hélice de même profil. Hélice de
 *    vol 3D sans essai retenu : jamais de « ok » (ticket 048).
 * 2. Hélice plus grande que celles prévues pour le moteur et que celles des essais retenus : jamais de « ok »
 *    (BUG-023, BUG-039). Moteur sans taille annoncée : pas de limite.
 * 3. Un même essai égale ou dépasse l'hélice en diamètre, en pas et en pales : la fiche suffit.
 * 4. Sinon : l'essai le plus fort, ramené au S du build, corrigé des dimensions qui le dépassent. Sous 2 pouces,
 *    un pas inconnu compte pour le plafond de son effet, et le résultat le signale (BUG-022).
 * 5. Hélice classique et aucun essai retenu, donc aucun essai classique utilisable (`courantMaxMoteur` refuse déjà
 *    les autres cas) : la fiche suffit jusqu'à 3 pales, puis augmente à chaque pale. Moteur de whoop : seulement
 *    jusqu'à sa plus petite taille annoncée, et le diamètre de l'hélice doit être connu (071).
 */
export function courantPrudent(build: BuildResolu, fiche_a: number): CourantPrudent {
  const helice: Partial<DimensionsHelice> & ProfilHelice = pieceDuRole(build, 'helice')?.caracteristiques ?? {};
  const s = lireS(pieceDuRole(build, 'batterie')?.caracteristiques?.s) ?? 0;
  const essais = lireTableaux(pieceDuRole(build, 'moteur')?.caracteristiques?.poussee).flatMap((tableau) => {
    const [sEssai, courant_a] = [lireS(tableau?.s), plusFort(lireMesures(tableau))];
    return sEssai !== undefined && sEssai >= s && courant_a > 0 && memeProfil(tableau.helice, helice)
      ? [{ helice: tableau.helice ?? {}, courant_a: (courant_a * s) / sEssai }]
      : [];
  });

  if (estVol3d(helice) && essais.length === 0) {
    return { courant_a: Number.POSITIVE_INFINITY, dimensionsManquantes: [], sansEssai3d: true };
  }
  const pirePas = essais.length > 0 && seulPasManque(helice);
  const utiles = essais.length > 0 ? DIMENSIONS_HELICE : (['pales'] as const);
  const dimensionsManquantes = pirePas ? [] : utiles.filter((dimension) => !estPositif(helice[dimension]));
  if (dimensionsManquantes.length > 0) {
    return { courant_a: Number.POSITIVE_INFINITY, dimensionsManquantes };
  }
  // Un pas infini donne le plafond de son effet, et aucun essai ne peut couvrir l'hélice.
  const connue = (pirePas ? { ...helice, pas_po: Number.POSITIVE_INFINITY } : helice) as DimensionsHelice;
  const taille = comparerAuMoteur(build, plusFort(essais.map((essai) => essai.helice.diametre_po).filter(estPositif)));
  if (taille === 'trop_grande') {
    // Le pas supposé reste signalé : la décharge le demande avant de parler de la taille.
    return { courant_a: Number.POSITIVE_INFINITY, dimensionsManquantes, heliceTropGrande: true, ...(pirePas && { pasSuppose: true }) };
  }
  if (essais.length === 0) {
    const limite_po = limiteWhoop_po(pieceDuRole(build, 'moteur')?.classes);
    if (taille === 'diametre_inconnu' || (limite_po !== undefined && !estPositif(helice.diametre_po))) {
      return { courant_a: Number.POSITIVE_INFINITY, dimensionsManquantes: ['diametre_po'] };
    }
    return {
      courant_a: fiche_a * facteurPales(connue.pales, COURANT_PRUDENT.pales_sans_essai),
      dimensionsManquantes,
      ...(taille === 'moteur_sans_taille' && { moteurSansTaille: true }),
      ...(limite_po !== undefined && sansBruit(connue.diametre_po) > limite_po && { whoopPlusGrande: true }),
    };
  }
  if (essais.some((essai) => couvre(essai.helice, connue))) {
    return { courant_a: fiche_a, dimensionsManquantes };
  }
  // Arrondi pour comparer seulement : arrondir la valeur elle-même refuserait un ESC juste à la limite.
  const maximum_a = sansBruit(plusFort(essais.map((essai) => essai.courant_a)));
  const plusForts = essais.filter((essai) => sansBruit(essai.courant_a) === maximum_a);
  const prudent_a = plusFort(plusForts.map((essai) => essai.courant_a * facteurHelice(connue, essai.helice)));
  return { courant_a: Math.max(fiche_a, prudent_a), dimensionsManquantes, ...(pirePas && { pasSuppose: true }) };
}
