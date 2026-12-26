import { type BuildResolu, pieceDuRole } from '../modele/build';
import type { DimensionsHelice, PointPoussee, ProfilHelice, TableauPoussee } from '../modele/piece';

import { estPositif, sansBruit } from './nombres';
import { memeProfil } from './profil-helice';

export const DIMENSIONS_HELICE: readonly (keyof DimensionsHelice)[] = ['diametre_po', 'pas_po', 'pales'];

export interface CourantMaxMoteur {
  /** Courant maximal d'UN moteur, en ampères. */
  courant_a: number;
  /**
   * « tableau » : plein gaz mesuré avec l'hélice et le S du build. « fiche » : chiffre approché, sans
   * lien avec cette hélice. « minimum » : le vrai maximum est sans doute plus élevé.
   */
  source: 'tableau' | 'fiche' | 'minimum';
  /** Faux si ce courant ne suffit pas à dire « ok » ; il peut toujours justifier une alerte. */
  okPossible: boolean;
}

/** Essai d'un moteur, relu : `s` absent s'il est illisible. */
interface Essai {
  s?: number;
  /** « autre » aussi si le profil diffère. « inconnue » : une dimension manque d'un côté, et aucune des autres ne diffère. */
  helice: 'meme' | 'autre' | 'inconnue';
  memeProfil: boolean;
  /** Courants lisibles, à n'importe quel pourcentage de gaz. */
  mesures_a: readonly number[];
  /** Courants à 100 % de gaz ; vide si l'un d'eux est illisible, car il est peut-être le plus fort. */
  pleinGaz_a: readonly number[];
}

/** Le plus élevé, ou 0 sans aucune valeur : tout courant lisible est positif. */
export const plusFort = (valeurs: readonly number[]): number => Math.max(0, ...valeurs);

export const lireS = (s: unknown): number | undefined =>
  typeof s === 'number' && Number.isInteger(s) && s > 0 ? s : undefined;

type HeliceLue = Partial<DimensionsHelice> & ProfilHelice;

/** Compare l'hélice du build et celle de l'essai (PO, ticket 038, règle 4 ; profil : ticket 048, règle 5). */
function comparerHelices(voulue: HeliceLue | undefined, essai: HeliceLue | undefined): Essai['helice'] {
  if (!memeProfil(voulue, essai)) {
    return 'autre';
  }
  const avis = DIMENSIONS_HELICE.map((dimension) => {
    const [a, b] = [voulue?.[dimension], essai?.[dimension]];
    if (!estPositif(a) || !estPositif(b)) {
      return 'inconnue';
    }
    return sansBruit(a) === sansBruit(b) ? 'meme' : 'autre';
  });
  return avis.find((a) => a === 'autre') ?? avis.find((a) => a === 'inconnue') ?? 'meme';
}

/** Points d'un essai ; les types excluent un tableau abîmé, pas les données du pilote (base, import). */
const lirePoints = (tableau: TableauPoussee): readonly PointPoussee[] =>
  Array.isArray(tableau?.points) ? tableau.points : [];

/** Courants lisibles d'un essai, à n'importe quel pourcentage de gaz. */
export const lireMesures = (tableau: TableauPoussee): readonly number[] =>
  lirePoints(tableau).map((p) => p?.courant_a).filter(estPositif);

/** Essais publiés d'un moteur, éventuellement abîmés. */
export const lireTableaux = (poussee: unknown): readonly TableauPoussee[] =>
  Array.isArray(poussee) ? (poussee as TableauPoussee[]) : [];

function lireEssai(tableau: TableauPoussee, helice: HeliceLue | undefined): Essai {
  const points = lirePoints(tableau);
  const pleinGaz_a = points.filter((p) => p?.gaz_pct === 100).map((p) => p.courant_a);
  return {
    s: lireS(tableau?.s),
    helice: comparerHelices(helice, tableau?.helice),
    memeProfil: memeProfil(helice, tableau?.helice),
    mesures_a: lireMesures(tableau),
    pleinGaz_a: pleinGaz_a.every(estPositif) ? pleinGaz_a : [],
  };
}

/**
 * Courant maximal d'un moteur (PO, 2026-12-25, règle générale du ticket 004 ; besoins §12, H3).
 * Une alerte peut s'appuyer sur un minimum, un « ok » jamais :
 * 1. départ : plein gaz du tableau exact (même hélice, même S) ; sinon la fiche, relevée par les
 *    essais avec une autre hélice au même S ou moins ;
 * 2. fiche qui ne couvre pas le S du build (`ficheCouvre`, BUG-008) : elle n'est qu'un minimum ;
 * 3. mesure plus forte avec la même hélice, au même S ou moins : elle l'emporte, comme minimum ;
 * 4. S d'un essai illisible : ses mesures ne prouvent rien, mais empêchent un « ok » si elles
 *    atteignent la fiche, ou si elles dépassent le tableau exact ou, pour une autre hélice, la fiche
 *    (ticket 038, règle 7) ;
 * 5. S du build inconnu : la fiche ne vaut peut-être pas pour ce build, jamais de « ok » (ticket 038, règle 3) ;
 * 6. hélice impossible à comparer, au même S ou moins : l'essai relève la fiche comme une autre hélice,
 *    mais empêche un « ok » s'il l'atteint, ou s'il dépasse le tableau exact (ticket 038, règle 4).
 * 7. fiche, et un essai sans aucun courant lisible, quel que soit son S : jamais de « ok » (BUG-007).
 * Un essai avec plus de S que le build ne prouve rien. Une hélice plus gourmande que celles des essais
 * est vue à part, par `courantPrudent` (BUG-007). `undefined` si rien n'est connu.
 */
export function courantMaxMoteur(build: BuildResolu): CourantMaxMoteur | undefined {
  const moteur = pieceDuRole(build, 'moteur')?.caracteristiques;
  const helice = pieceDuRole(build, 'helice')?.caracteristiques;
  const s = lireS(pieceDuRole(build, 'batterie')?.caracteristiques?.s);
  const essais = lireTableaux(moteur?.poussee).map((tableau) => lireEssai(tableau, helice));

  const auPlusMemeS = essais.filter((e) => s !== undefined && e.s !== undefined && e.s <= s);
  const memeHelice = auPlusMemeS.filter((e) => e.helice === 'meme');
  const autre_a = plusFort(auPlusMemeS.filter((e) => e.helice === 'autre').flatMap((e) => e.mesures_a));
  const douteux_a = plusFort(auPlusMemeS.filter((e) => e.helice === 'inconnue').flatMap((e) => e.mesures_a));
  const mesure_a = plusFort(memeHelice.flatMap((e) => e.mesures_a));
  const exact_a = plusFort(memeHelice.filter((e) => e.s === s).flatMap((e) => e.pleinGaz_a));
  const sansS = essais.filter((e) => e.s === undefined);
  const sansS_a = plusFort(sansS.flatMap((e) => e.mesures_a));
  const sansSProche_a = plusFort(sansS.filter((e) => e.helice !== 'autre').flatMap((e) => e.mesures_a));
  const annonce_a = moteur?.courant_max_a;

  // Une donnée illisible ne crée jamais de « ok », à n'importe quel S ; une liste vide n'est pas illisible.
  const poussee: unknown = moteur?.poussee;
  const essaiIllisible =
    (poussee !== undefined && poussee !== null && !Array.isArray(poussee)) || essais.some((e) => e.mesures_a.length === 0);

  let retenu: Omit<CourantMaxMoteur, 'okPossible'> | undefined;
  let contredit = false;
  if (exact_a > 0) {
    retenu = mesure_a > exact_a ? { courant_a: mesure_a, source: 'minimum' } : { courant_a: exact_a, source: 'tableau' };
    contredit = plusFort([douteux_a, sansS_a]) > exact_a;
  } else if (estPositif(annonce_a)) {
    const fiche_a = plusFort([annonce_a, autre_a, douteux_a]);
    const minimum = mesure_a >= fiche_a || !ficheCouvre(s, lireS(moteur?.s_max), essais);
    retenu = { courant_a: plusFort([fiche_a, mesure_a]), source: minimum ? 'minimum' : 'fiche' };
    contredit =
      essaiIllisible || plusFort([douteux_a, sansSProche_a]) >= plusFort([annonce_a, autre_a]) || sansS_a > fiche_a;
  } else if (mesure_a > 0) {
    retenu = { courant_a: mesure_a, source: 'minimum' };
  }
  if (!retenu) {
    return undefined;
  }
  const okPossible = s !== undefined && retenu.source !== 'minimum' && !contredit;
  return { ...retenu, okPossible };
}

/**
 * La fiche vaut-elle pour le S du build ? Non s'il dépasse le `s_max` du moteur, ou si tous les essais
 * à considérer ont moins d'éléments : son chiffre peut alors valoir pour une hélice plus petite
 * (PO, BUG-008). À considérer : les essais avec l'hélice du build, ou impossible à comparer ; à défaut,
 * tous ceux du moteur. Un essai d'un autre profil (vol 3D ou classique, ticket 048) ne prouve rien pour
 * cette hélice : il est laissé de côté, comme un essai au S illisible ; sans aucun essai, la fiche vaut.
 */
function ficheCouvre(s: number | undefined, sMax: number | undefined, essais: readonly Essai[]): boolean {
  if (s === undefined) {
    return true; // non vérifiable : la source reste la fiche, mais `okPossible` est faux
  }
  if (sMax !== undefined && s > sMax) {
    return false;
  }
  const lisibles = essais.flatMap((e) => (e.s === undefined || !e.memeProfil ? [] : [{ s: e.s, helice: e.helice }]));
  const proches = lisibles.filter((e) => e.helice !== 'autre');
  const aConsiderer = proches.length > 0 ? proches : lisibles;
  return aConsiderer.length === 0 || aConsiderer.some((e) => e.s >= s);
}
