/**
 * Rappels de mise en stockage (BAT-5, D12, architecture §9, ADR 0008).
 *
 * Fonctions pures : elles disent quoi planifier, `src/rappels` (ticket 027) s'en charge
 * en annulant puis replanifiant tout à chaque changement et à chaque ouverture.
 */
import type { Batterie } from '../modele/batterie';
import {
  HEURE_RAPPEL_STOCKAGE,
  JOURS_AVANT_RAPPEL_STOCKAGE,
  JOURS_AVANT_RAPPEL_STOCKAGE_MAX,
  JOURS_RAPPELS_PLANIFIES,
} from '../parametres';
import { MS_PAR_HEURE, type Fuseau } from './fuseau';

export type BatterieARappeler = Pick<Batterie, 'id' | 'etat' | 'chargee_depuis'>;

export interface RappelStockage {
  /** Moment de la notification, ISO 8601 en UTC. */
  moment: string;
  cleTitre: 'bat.stockage.notif.titre';
  cleCorps: 'bat.stockage.notif.une' | 'bat.stockage.notif.plusieurs';
  /**
   * Valeurs à insérer dans le texte. `jours` est la durée de la batterie chargée le plus
   * récemment : la phrase reste ainsi vraie pour toutes les batteries du groupe.
   */
  valeurs: { n: number; jours: number };
  batterieIds: string[];
}

interface Echeance {
  id: string;
  jourCharge: number;
  jourEcheance: number;
  instant_ms: number;
}

/** Rend le réglage s'il est un nombre entier de jours admis, sinon la valeur par défaut (D12). */
export function joursAvantRappelValides(reglage: number | null): number {
  return reglage !== null &&
    Number.isInteger(reglage) &&
    reglage >= 1 &&
    reglage <= JOURS_AVANT_RAPPEL_STOCKAGE_MAX
    ? reglage
    : JOURS_AVANT_RAPPEL_STOCKAGE;
}

/**
 * Échéance d'une batterie : `chargee_depuis` + X jours du calendrier, à la même heure locale.
 * `null` sans rappel à faire : batterie non chargée, retirée, ou date illisible.
 *
 * Une batterie gonflée garde son rappel : la laisser chargée est le cas le plus risqué
 * (point ouvert pour le PO, voir le ticket 010).
 */
function calculerEcheance(
  batterie: BatterieARappeler,
  joursAvantRappel: number,
  fuseau: Fuseau,
): Echeance | null {
  if (batterie.etat === 'retiree' || batterie.chargee_depuis === null) return null;
  const chargee_ms = Date.parse(batterie.chargee_depuis);
  if (Number.isNaN(chargee_ms)) return null;

  const charge = fuseau.versLocal(chargee_ms);
  const jourEcheance = charge.jour + joursAvantRappel;
  return {
    id: batterie.id,
    jourCharge: charge.jour,
    jourEcheance,
    instant_ms: fuseau.versInstant({ jour: jourEcheance, heure_ms: charge.heure_ms }),
  };
}

/**
 * Notifications à planifier : une par jour à partir de la première échéance, avec toutes les
 * batteries arrivées à échéance ce jour-là ou avant, sur 7 jours de rappel au plus.
 *
 * - Heure : `HEURE_RAPPEL_STOCKAGE`, ou plus tard si une batterie n'atteint son échéance
 *   que dans la soirée (jamais de rappel avant X jours complets).
 * - Échéance déjà passée : rappel au prochain créneau à venir, jamais dans le passé.
 * - Les 7 jours partent du premier rappel et non d'aujourd'hui, sinon un délai réglé
 *   à plus de 7 jours ne donnerait aucun rappel tant que l'appli n'est pas rouverte.
 */
export function planifierRappelsStockage(options: {
  batteries: readonly BatterieARappeler[];
  maintenant: Date;
  /** Réglage du pilote ; `null` s'il n'a rien réglé. */
  joursAvantRappel: number | null;
  fuseau: Fuseau;
}): RappelStockage[] {
  const { batteries, maintenant, fuseau } = options;
  const joursAvantRappel = joursAvantRappelValides(options.joursAvantRappel);
  const maintenant_ms = maintenant.getTime();

  const echeances = batteries
    .map((batterie) => calculerEcheance(batterie, joursAvantRappel, fuseau))
    .filter((echeance) => echeance !== null);
  if (echeances.length === 0) return [];

  const premierJour = Math.max(
    fuseau.versLocal(maintenant_ms).jour,
    Math.min(...echeances.map((e) => e.jourEcheance)),
  );

  const rappels: RappelStockage[] = [];
  // Seul le créneau d'aujourd'hui peut être passé : un jour de marge suffit.
  for (let jour = premierJour; jour <= premierJour + JOURS_RAPPELS_PLANIFIES; jour += 1) {
    if (rappels.length === JOURS_RAPPELS_PLANIFIES) break;

    const echues = echeances.filter((e) => e.jourEcheance <= jour);
    const moment_ms = Math.max(
      fuseau.versInstant({ jour, heure_ms: HEURE_RAPPEL_STOCKAGE * MS_PAR_HEURE }),
      ...echues.map((e) => e.instant_ms),
    );
    if (moment_ms <= maintenant_ms) continue;

    rappels.push({
      moment: new Date(moment_ms).toISOString(),
      cleTitre: 'bat.stockage.notif.titre',
      cleCorps: echues.length === 1 ? 'bat.stockage.notif.une' : 'bat.stockage.notif.plusieurs',
      valeurs: {
        n: echues.length,
        jours: Math.min(...echues.map((e) => jour - e.jourCharge)),
      },
      batterieIds: echues.map((e) => e.id),
    });
  }
  return rappels;
}
