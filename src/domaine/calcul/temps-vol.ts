import { lireLignes, pieceDuRole, type BuildResolu } from '../modele/build';
import type { DonneeManquante, Estimation, Explication } from '../modele/estimation';
import {
  CAPACITE_UTILISABLE,
  FACTEURS_STYLE_VOL,
  GRANDE_HELICE_DES_PO,
  HELICE_SANS_VOL_PUBLIE_PO,
  HELICE_WHOOP_SOUS_PO,
  MARGE_BASSE_SANS_VOL_PUBLIE,
  MARGE_TEMPS_VOL,
  NOMBRE_MOTEURS,
  PUISSANCE_STATIONNAIRE_W_PAR_KG,
  type StyleVol,
} from '../parametres';

import { chimieDuBuild, tensionsElement } from './chimie';
import { courantStationnaire, type CourantStationnaire } from './courant';
import { estPositif, sansBruit } from './nombres';
import { nombreUnites, poidsTotal } from './poids';

/** Temps de vol en minutes. L'écran affiche la fourchette (CAL-4) ; `valeur` est entre les deux, pas toujours au milieu. */
export interface TempsVol extends Estimation {
  /** Absente en même temps que `valeur`. */
  fourchette_min?: { basse: number; haute: number };
  /** Le quad est trop lourd pour décoller : voir `CourantStationnaire`. */
  alerte?: CourantStationnaire['alerte'];
}

/**
 * Temps de vol estimé (besoins §7, formule 4) :
 * capacité utilisable (Ah) ÷ (courant stationnaire × 4 × facteur de style) × 60 × `facteurCorrection`.
 * Sans courant lisible dans un tableau : repli par puissance moyenne par kilo, « tres_approximative »,
 * avec dans `manquants` ce qui a empêché le vrai calcul.
 *
 * Deux règles du ticket 040 (PO, 2026-12-25) :
 * - hélice de moins de `HELICE_WHOOP_SOUS_PO` : repli toujours, sans rien citer, car un tableau n'y changerait rien ;
 * - sinon, si la valeur centrale du repli dépasse le haut du tableau, elle devient le haut.
 * De 2 à 3 pouces, aucun vol publié (ticket 041-11) : bas de la fourchette plus bas, toujours « tres_approximative »,
 * et une note qui le dit.
 * Batterie Li-ion (ticket 041-14b) : repli à sa tension nominale ; temps lu dans un tableau au mieux « approchee »,
 * avec une note. Aucune note si aucun temps n'est calculé.
 * Les blocages de `courantStationnaire` (quad trop lourd, courant inconnu) passent avant.
 *
 * `facteurCorrection` : recalage par quad d'après les vols réels, en V2 (VOL-3).
 */
export function tempsVol(build: BuildResolu, style: StyleVol | undefined, facteurCorrection = 1): TempsVol {
  // Un style importé peut être inconnu : le facteur est alors absent.
  const facteur = style && FACTEURS_STYLE_VOL[style];
  if (!estPositif(facteur)) {
    return sansValeur({ cle: 'cal.temps_vol.style_manquant', parametres: {} });
  }
  if (!estPositif(facteurCorrection)) {
    return sansValeur({ cle: 'cal.temps_vol.correction_invalide', parametres: {} });
  }

  const poids = poidsTotal(build).avecBatterie;
  const batterie = lireBatterie(build);
  if (poids.valeur === undefined || 'manquants' in batterie) {
    const manquants = [...poids.manquants, ...('manquants' in batterie ? batterie.manquants : [])];
    return sansValeur({ cle: 'cal.temps_vol.manquant', parametres: {} }, sansDoublon(manquants));
  }

  if (batterie.quantite > 1) {
    // En série ou en parallèle ? Le modèle ne le dit pas. Rien ne manque : le calcul n'est pas prévu.
    return sansValeur({ cle: 'cal.temps_vol.plusieurs_batteries', parametres: {} });
  }

  // Un poids démesuré ou infime ne doit pas passer pour un quad qui ne vole pas.
  if (!estPositif(poids.valeur)) {
    return NON_CALCULABLE;
  }

  const courant = courantStationnaire(build);
  if (courant.lecture === 'au_dela_tableau' || courant.lecture === 'courant_inconnu') {
    return sansValeur(courant.explication, courant.manquants);
  }
  if (courant.alerte) {
    return { ...sansValeur(courant.explication), alerte: courant.alerte };
  }

  const { capacite_mah, s } = batterie;
  const utilisable_ah = (capacite_mah / 1000) * CAPACITE_UTILISABLE;
  const communs = { utilisable_pct: sansBruit(CAPACITE_UTILISABLE * 100), capacite_mah };

  const diametre_po = pieceDuRole(build, 'helice')?.caracteristiques.diametre_po;
  const taille = estPositif(diametre_po) && diametre_po >= GRANDE_HELICE_DES_PO ? 'grande_helice' : 'petite_helice';
  const puissance_w_kg = PUISSANCE_STATIONNAIRE_W_PAR_KG[taille] * facteur;
  const chimie = chimieDuBuild(build);
  const energie_wh = utilisable_ah * s * tensionsElement(chimie).nominale;
  const repli_min = (energie_wh / (puissance_w_kg * (poids.valeur / 1000))) * 60 * facteurCorrection;

  if (estPositif(diametre_po) && diametre_po < HELICE_WHOOP_SOUS_PO) {
    return enFourchette(repli_min, MARGE_TEMPS_VOL.repli, {
      qualite: 'tres_approximative',
      manquants: [],
      explication: {
        cle: 'cal.temps_vol.petite_helice',
        parametres: { ...communs, puissance_w_kg, diametre_po: HELICE_WHOOP_SOUS_PO },
      },
    });
  }

  const sansVolPublie =
    estPositif(diametre_po) && diametre_po >= HELICE_SANS_VOL_PUBLIE_PO.des && diametre_po < HELICE_SANS_VOL_PUBLIE_PO.sous;
  const notes: Explication[] = sansVolPublie ? [{ cle: 'cal.temps_vol.note_2_3_pouces', parametres: {} }] : [];

  if (courant.valeur !== undefined && courant.lecture) {
    const courant_moyen_a = courant.valeur * NOMBRE_MOTEURS * facteur;
    const parametres = { ...communs, courant_moyen_a, facteur };
    const marge = MARGE_TEMPS_VOL[courant.lecture];
    const margeRetenue = sansVolPublie ? { ...marge, bas: MARGE_BASSE_SANS_VOL_PUBLIE.tableau } : marge;
    const liIon = chimie === 'li_ion';
    if (liIon) {
      notes.push({ cle: 'cal.temps_vol.note_li_ion', parametres: {} });
    }
    const qualite = liIon && courant.qualite === 'exacte' ? 'approchee' : courant.qualite;
    const temps = enFourchette((utilisable_ah / courant_moyen_a) * 60 * facteurCorrection, margeRetenue, {
      qualite: sansVolPublie ? 'tres_approximative' : qualite,
      manquants: courant.manquants,
      explication: { cle: 'cal.temps_vol.tableau', parametres },
      ...(notes.length > 0 && { notes }),
    });
    return elargirAuRepli(temps, sansBruit(repli_min), parametres);
  }

  const margeRepli = sansVolPublie ? { ...MARGE_TEMPS_VOL.repli, bas: MARGE_BASSE_SANS_VOL_PUBLIE.repli } : MARGE_TEMPS_VOL.repli;
  return enFourchette(repli_min, margeRepli, {
    qualite: 'tres_approximative',
    manquants: courant.manquants,
    explication: { cle: 'cal.temps_vol.repli', parametres: { ...communs, puissance_w_kg } },
    ...(notes.length > 0 && { notes }),
  });
}

/**
 * Temps lu dans le tableau, dont le haut monte jusqu'au repli s'il le dépasse strictement. La valeur
 * centrale et le bas restent ceux du tableau : un temps trop long pousserait à vider la batterie.
 */
function elargirAuRepli(temps: TempsVol, repli_min: number, parametres: Explication['parametres']): TempsVol {
  if (!temps.fourchette_min || !estPositif(repli_min) || repli_min <= temps.fourchette_min.haute) {
    return temps;
  }
  return {
    ...temps,
    qualite: 'tres_approximative',
    fourchette_min: { ...temps.fourchette_min, haute: repli_min },
    explication: { cle: 'cal.temps_vol.tableau_incertain', parametres: { ...parametres, repli_min } },
  };
}

interface BatterieLue {
  capacite_mah: number;
  s: number;
  quantite: number;
}

/** Données utiles de la batterie, ou ce qui empêche de les connaître. */
function lireBatterie(build: BuildResolu): BatterieLue | { manquants: DonneeManquante[] } {
  const ligne = lireLignes(build).lignes.find((l) => l.role === 'batterie');
  const piece = pieceDuRole(build, 'batterie');
  if (!ligne || !piece) {
    return { manquants: [{ role: 'batterie', donnee: 'piece' }] };
  }
  const { nom, caracteristiques } = piece;
  const { capacite_mah, s } = caracteristiques;
  const manquants: DonneeManquante[] = [];
  const quantite = nombreUnites(ligne);
  if (quantite === undefined) {
    manquants.push({ role: 'batterie', donnee: 'quantite', nom });
  }
  if (!estPositif(capacite_mah)) {
    manquants.push({ role: 'batterie', donnee: 'capacite_mah', nom });
  }
  if (!estPositif(s) || !Number.isInteger(s)) {
    manquants.push({ role: 'batterie', donnee: 's', nom });
  }
  return manquants.length === 0 && quantite && capacite_mah && s ? { capacite_mah, s, quantite } : { manquants };
}

/** Données lisibles, mais résultat nul, infini ou `NaN` (PO, ticket 038) : aucun chiffre, et rien à citer. */
const NON_CALCULABLE: TempsVol = {
  qualite: 'manquante',
  manquants: [],
  explication: { cle: 'cal.temps_vol.non_calculable', parametres: {} },
};

/** Ajoute la valeur et sa fourchette à l'estimation, si les trois nombres ont un sens. */
function enFourchette(minutes: number, marge: { bas: number; haut: number }, estimation: Estimation): TempsVol {
  const valeur = sansBruit(minutes);
  const basse = sansBruit(minutes * (1 - marge.bas));
  const haute = sansBruit(minutes * (1 + marge.haut));
  return [valeur, basse, haute].every(estPositif) ? { ...estimation, valeur, fourchette_min: { basse, haute } } : NON_CALCULABLE;
}

function sansValeur(explication: Explication, manquants: readonly DonneeManquante[] = []): TempsVol {
  return { qualite: 'manquante', manquants, explication };
}

/** Une batterie absente ou de quantité illisible manque au poids et à la capacité : citée une fois. */
function sansDoublon(manquants: readonly DonneeManquante[]): DonneeManquante[] {
  return manquants.filter((m, i) => manquants.findIndex((n) => n.role === m.role && n.donnee === m.donnee && n.nom === m.nom) === i);
}
