import type { BuildResolu } from '../modele/build';
import type { Estimation } from '../modele/estimation';
import { SEUILS_POUSSEE_POIDS } from '../parametres';

import { sansBruit } from './nombres';
import { poidsTotal } from './poids';
import { pousseeMaxDuBuild } from './poussee';

/** Étiquettes du rapport poussée/poids ; texte affiché : `calcul.etiquette.<étiquette>`. */
export type EtiquettePousseePoids = 'insuffisant' | 'juste' | 'tranquille' | 'freestyle' | 'tres_nerveux';

export interface RapportPousseePoids extends Estimation {
  /** Absente si le rapport n'a pas pu être calculé. */
  etiquette?: EtiquettePousseePoids;
  /** « orange » : à signaler au pilote (décision A5 : seulement « insuffisant »). */
  niveau?: 'orange' | 'neutre';
}

/**
 * Étiquette d'un rapport (décision A5). Bornes exactes :
 * 2 → juste, 3 → tranquille, 5 → freestyle, 8 → freestyle (« plus de 8 » est strict).
 */
export function etiquettePousseePoids(rapport: number): EtiquettePousseePoids {
  if (rapport < SEUILS_POUSSEE_POIDS.juste_des) return 'insuffisant';
  if (rapport < SEUILS_POUSSEE_POIDS.tranquille_des) return 'juste';
  if (rapport < SEUILS_POUSSEE_POIDS.freestyle_des) return 'tranquille';
  if (rapport <= SEUILS_POUSSEE_POIDS.freestyle_jusqua) return 'freestyle';
  return 'tres_nerveux';
}

/**
 * Rapport poussée/poids (besoins §7, formule 3) : poussée maximale ÷ poids total batterie comprise.
 * La qualité est celle de la poussée, le poids étant exact ou manquant.
 */
export function rapportPousseePoids(build: BuildResolu): RapportPousseePoids {
  const poussee = pousseeMaxDuBuild(build);
  const poids = poidsTotal(build).avecBatterie;

  if (poussee.valeur === undefined || poids.valeur === undefined) {
    // Une même pièce absente (moteur, hélice) peut manquer aux deux calculs : on ne la cite qu'une fois.
    const manquants = [...poids.manquants];
    for (const m of poussee.manquants) {
      if (!manquants.some((n) => n.role === m.role && n.donnee === m.donnee)) {
        manquants.push(m);
      }
    }
    return { qualite: 'manquante', manquants, explication: { cle: 'calcul.rapport.manquant', parametres: {} } };
  }

  const valeur = sansBruit(poussee.valeur / poids.valeur);
  const etiquette = etiquettePousseePoids(valeur);
  return {
    valeur,
    qualite: poussee.qualite,
    manquants: poussee.manquants,
    explication: {
      cle: 'calcul.rapport.explication',
      parametres: { poussee_g: poussee.valeur, poids_g: poids.valeur },
    },
    etiquette,
    niveau: etiquette === 'insuffisant' ? 'orange' : 'neutre',
  };
}
