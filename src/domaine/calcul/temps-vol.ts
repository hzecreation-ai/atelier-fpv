import type { BuildResolu } from '../modele/build';
import type { DonneeManquante, Estimation, Explication } from '../modele/estimation';
import {
  CAPACITE_UTILISABLE,
  FACTEURS_STYLE_VOL,
  MARGE_TEMPS_VOL,
  NOMBRE_MOTEURS,
  PUISSANCE_VOL_CALME_W_PAR_KG,
  TENSION_NOMINALE_ELEMENT_V,
  type StyleVol,
} from '../parametres';

import { courantStationnaire, type CourantStationnaire } from './courant';
import { estPositif, sansBruit } from './nombres';
import { poidsTotal } from './poids';

/** Temps de vol en minutes. L'écran affiche la fourchette (CAL-4) ; `valeur` en est le centre. */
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

  const courant = courantStationnaire(build);
  if (courant.alerte) {
    return { ...sansValeur(courant.explication), alerte: courant.alerte };
  }

  const { capacite_mah, s } = batterie;
  const utilisable_ah = (capacite_mah / 1000) * CAPACITE_UTILISABLE;
  const communs = { utilisable_pct: sansBruit(CAPACITE_UTILISABLE * 100), capacite_mah };

  if (courant.valeur !== undefined) {
    const courant_moyen_a = courant.valeur * NOMBRE_MOTEURS * facteur;
    return {
      ...enFourchette((utilisable_ah / courant_moyen_a) * 60 * facteurCorrection, MARGE_TEMPS_VOL.tableau),
      qualite: courant.qualite,
      manquants: courant.manquants,
      explication: { cle: 'cal.temps_vol.tableau', parametres: { ...communs, courant_moyen_a, facteur } },
    };
  }

  const puissance_w_kg = (PUISSANCE_VOL_CALME_W_PAR_KG * facteur) / FACTEURS_STYLE_VOL.calme;
  const energie_wh = utilisable_ah * s * TENSION_NOMINALE_ELEMENT_V;
  const puissance_w = puissance_w_kg * (poids.valeur / 1000);
  return {
    ...enFourchette((energie_wh / puissance_w) * 60 * facteurCorrection, MARGE_TEMPS_VOL.repli),
    qualite: 'tres_approximative',
    manquants: courant.manquants,
    explication: { cle: 'cal.temps_vol.repli', parametres: { ...communs, puissance_w_kg } },
  };
}

/** Capacité et nombre d'éléments de la batterie, ou ce qui empêche de les connaître. */
function lireBatterie(build: BuildResolu): { capacite_mah: number; s: number } | { manquants: DonneeManquante[] } {
  const ligne = build.lignes.find((l) => l.role === 'batterie');
  if (!ligne) {
    return { manquants: [{ role: 'batterie', donnee: 'piece' }] };
  }
  const { nom, caracteristiques } = ligne.piece;
  const { capacite_mah, s } = caracteristiques;
  const manquants: DonneeManquante[] = [];
  // Deux batteries : en série ou en parallèle ? Le modèle ne le dit pas, le résultat serait faux.
  if (ligne.quantite !== 1) {
    manquants.push({ role: 'batterie', donnee: 'quantite', nom });
  }
  if (!estPositif(capacite_mah)) {
    manquants.push({ role: 'batterie', donnee: 'capacite_mah', nom });
  }
  if (!estPositif(s) || !Number.isInteger(s)) {
    manquants.push({ role: 'batterie', donnee: 's', nom });
  }
  return manquants.length === 0 && estPositif(capacite_mah) && estPositif(s) ? { capacite_mah, s } : { manquants };
}

function enFourchette(minutes: number, marge: number): Pick<TempsVol, 'valeur' | 'fourchette_min'> {
  return {
    valeur: sansBruit(minutes),
    fourchette_min: { basse: sansBruit(minutes * (1 - marge)), haute: sansBruit(minutes * (1 + marge)) },
  };
}

function sansValeur(explication: Explication, manquants: readonly DonneeManquante[] = []): TempsVol {
  return { qualite: 'manquante', manquants, explication };
}

/** Une batterie absente ou de quantité illisible manque au poids et à la capacité : citée une fois. */
function sansDoublon(manquants: readonly DonneeManquante[]): DonneeManquante[] {
  return manquants.filter((m, i) => manquants.findIndex((n) => n.role === m.role && n.donnee === m.donnee && n.nom === m.nom) === i);
}
