import { type BuildResolu, pieceDuRole } from '../modele/build';
import type { DimensionsHelice } from '../modele/piece';
import { COURANT_PRUDENT } from '../parametres';

import { DIMENSIONS_HELICE, lireMesures, lireS, lireTableaux, plusFort } from './courant-max';
import { estPositif, sansBruit } from './nombres';

export interface CourantPrudent {
  /** Courant d'UN moteur à accepter aussi avant de dire « ok » ; infini si l'essai le plus fort est incomparable. */
  courant_a: number;
  /** Dimensions de l'hélice du build qu'il faudrait connaître ; si la liste n'est pas vide, rien n'est calculé. */
  dimensionsManquantes: readonly (keyof DimensionsHelice)[];
}

/** L'essai égale ou dépasse l'hélice du build sur les trois dimensions. */
const couvre = (essai: Partial<DimensionsHelice>, helice: DimensionsHelice): boolean =>
  DIMENSIONS_HELICE.every((dimension) => {
    const mesure = essai[dimension];
    return estPositif(mesure) && sansBruit(mesure) >= sansBruit(helice[dimension]);
  });

const facteurPales = (pales: number, reference: number): number =>
  COURANT_PRUDENT.facteur_par_pale ** Math.max(0, pales - reference);

/** De combien l'hélice du build peut dépasser le courant d'un essai ; une dimension plus petite ne retire rien. */
function facteurHelice(helice: DimensionsHelice, essai: Partial<DimensionsHelice>): number {
  const { diametre_po, pas_po, pales } = essai;
  if (!estPositif(diametre_po) || !estPositif(pas_po) || !estPositif(pales)) {
    return Number.POSITIVE_INFINITY;
  }
  const petite = helice.diametre_po < COURANT_PRUDENT.petite_helice_sous_po;
  const plafondPas = petite ? COURANT_PRUDENT.facteur_pas_max_petite_helice : Number.POSITIVE_INFINITY;
  return (
    facteurPales(helice.pales, pales) *
    Math.max(1, helice.diametre_po / diametre_po) ** COURANT_PRUDENT.exposant_diametre *
    Math.min(plafondPas, Math.max(1, helice.pas_po / pas_po))
  );
}

/**
 * Courant prudent quand celui du moteur vient de sa fiche (PO, BUG-007) : l'hélice du build demande
 * peut-être plus que celles des essais. Il ne sert qu'à refuser un « ok », jamais à alerter ni à afficher.
 * 1. Essais retenus : au S du build ou plus, avec un courant lisible.
 * 2. Un même essai égale ou dépasse l'hélice en diamètre, en pas et en pales : la fiche suffit.
 * 3. Sinon : l'essai le plus fort, ramené au S du build, corrigé des dimensions qui le dépassent.
 * 4. Aucun essai retenu, donc aucun essai utilisable (`courantMaxMoteur` refuse déjà les autres cas) : la fiche suffit jusqu'à 3 pales, puis augmente à chaque pale.
 */
export function courantPrudent(build: BuildResolu, fiche_a: number): CourantPrudent {
  const helice: Partial<DimensionsHelice> = pieceDuRole(build, 'helice')?.caracteristiques ?? {};
  const s = lireS(pieceDuRole(build, 'batterie')?.caracteristiques?.s) ?? 0;
  const essais = lireTableaux(pieceDuRole(build, 'moteur')?.caracteristiques?.poussee).flatMap((tableau) => {
    const [sEssai, courant_a] = [lireS(tableau?.s), plusFort(lireMesures(tableau))];
    return sEssai !== undefined && sEssai >= s && courant_a > 0
      ? [{ helice: tableau.helice ?? {}, courant_a: (courant_a * s) / sEssai }]
      : [];
  });

  const utiles = essais.length > 0 ? DIMENSIONS_HELICE : (['pales'] as const);
  const dimensionsManquantes = utiles.filter((dimension) => !estPositif(helice[dimension]));
  if (dimensionsManquantes.length > 0) {
    return { courant_a: Number.POSITIVE_INFINITY, dimensionsManquantes };
  }
  const connue = helice as DimensionsHelice;
  if (essais.length === 0) {
    return { courant_a: fiche_a * facteurPales(connue.pales, COURANT_PRUDENT.pales_sans_essai), dimensionsManquantes };
  }
  if (essais.some((essai) => couvre(essai.helice, connue))) {
    return { courant_a: fiche_a, dimensionsManquantes };
  }
  // Arrondi pour comparer seulement : arrondir la valeur elle-même refuserait un ESC juste à la limite.
  const maximum_a = sansBruit(plusFort(essais.map((essai) => essai.courant_a)));
  const plusForts = essais.filter((essai) => sansBruit(essai.courant_a) === maximum_a);
  const prudent_a = plusFort(plusForts.map((essai) => essai.courant_a * facteurHelice(connue, essai.helice)));
  return { courant_a: Math.max(fiche_a, prudent_a), dimensionsManquantes };
}
