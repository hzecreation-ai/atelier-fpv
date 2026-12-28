/**
 * Rappels sur les batteries restées chargées (BAT-5, D12, architecture §9, ADR 0008).
 *
 * Fonctions pures : elles disent quoi planifier, `src/rappels` (ticket 027) s'en charge
 * en annulant puis replanifiant tout à chaque changement et à chaque ouverture.
 */
import type { Batterie } from '../modele/batterie';
import {
  HEURE_LIMITE_RAPPEL_STOCKAGE,
  HEURE_RAPPEL_STOCKAGE,
  HEURES_FUTUR_TOLEREES,
  JOURS_AVANT_RAPPEL_STOCKAGE,
  JOURS_AVANT_RAPPEL_STOCKAGE_MAX,
  JOURS_CHARGE_AFFICHES_MAX,
  JOURS_RAPPELS_PLANIFIES,
} from '../parametres';
import { estProposable } from './etats';
import { MS_PAR_HEURE, type Fuseau } from './fuseau';

export type BatterieARappeler = Pick<Batterie, 'id' | 'etat' | 'chargee_depuis'>;

/** `gonflee` : rappel à part, car parler de stockage inciterait à remettre la batterie en charge. */
export type TypeRappel = 'stockage' | 'gonflee';

type CleTitreRappel = 'bat.stockage.notif.titre' | 'bat.gonflee.notif.titre';

type CleCorpsRappel =
  | 'bat.stockage.notif.une'
  | 'bat.stockage.notif.plusieurs'
  | 'bat.stockage.notif.une_un_jour'
  | 'bat.stockage.notif.plusieurs_un_jour'
  | 'bat.stockage.notif.une_sans_date'
  | 'bat.stockage.notif.plusieurs_sans_date'
  | 'bat.gonflee.notif.une'
  | 'bat.gonflee.notif.plusieurs';

export interface RappelBatteries {
  type: TypeRappel;
  /** Moment de la notification, ISO 8601 en UTC. Répétée : la première fois seulement. */
  moment: string;
  /** Heure locale, de 0 à 23, d'une notification répétée chaque jour sans fin ; `null` : elle ne sonne qu'une fois. */
  heureQuotidienne: number | null;
  cleTitre: CleTitreRappel;
  cleCorps: CleCorpsRappel;
  /**
   * Valeurs à insérer dans le texte. `jours` est la durée de la batterie chargée le plus
   * récemment : la phrase reste ainsi vraie pour toutes les batteries du groupe. `null` si l'une
   * d'elles n'a pas de date de charge fiable, ou est chargée depuis plus de 60 jours (BUG-005) :
   * le texte ne cite alors aucune durée. Toujours `null` pour les gonflées : leur texte, répété tel
   * quel chaque jour, doit rester vrai.
   */
  valeurs: { n: number; jours: number | null };
  batterieIds: string[];
}

interface Echeance {
  id: string;
  /** `null` si la date de charge n'est pas fiable. */
  jourCharge: number | null;
  /** Premier jour où la batterie figure dans un rappel. */
  jourRappel: number;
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

export interface DelaiRappel {
  jours: number;
  /** Réglé par le pilote, mais illisible ou hors limites : l'écran doit le dire. */
  illisible: boolean;
}

/** Délai à afficher, le même que celui des rappels. `reglage` : texte en base, `null` si jamais réglé. */
export function lireDelaiRappel(reglage: string | null): DelaiRappel {
  const nombre = reglage === null ? null : Number(reglage);
  const jours = joursAvantRappelValides(nombre);
  return { jours, illisible: nombre !== null && jours !== nombre };
}

/**
 * Échéance d'une batterie : `chargee_depuis` + X jours du calendrier, à la même heure locale.
 * Après 21 h, le rappel attend le lendemain (pas de notification la nuit).
 * `null` si la batterie n'est pas chargée.
 *
 * Date illisible, ou à plus de 24 h dans le futur (horloge du téléphone déréglée, ticket 037) :
 * la batterie est déjà échue, donc rappelée au prochain créneau de 18 h. La date n'est pas ramenée
 * à `maintenant` : le rappel serait repoussé à chaque ouverture de l'appli.
 */
function calculerEcheance(
  batterie: BatterieARappeler,
  joursAvantRappel: number,
  maintenant_ms: number,
  fuseau: Fuseau,
): Echeance | null {
  if (batterie.chargee_depuis === null) return null;
  const chargee_ms = Date.parse(batterie.chargee_depuis);
  if (
    Number.isNaN(chargee_ms) ||
    chargee_ms > maintenant_ms + HEURES_FUTUR_TOLEREES * MS_PAR_HEURE
  ) {
    return { id: batterie.id, jourCharge: null, jourRappel: -Infinity, instant_ms: -Infinity };
  }

  const charge = fuseau.versLocal(chargee_ms);
  const jourEcheance = charge.jour + joursAvantRappel;
  const tropTard = charge.heure_ms > HEURE_LIMITE_RAPPEL_STOCKAGE * MS_PAR_HEURE;
  return {
    id: batterie.id,
    jourCharge: charge.jour,
    jourRappel: tropTard ? jourEcheance + 1 : jourEcheance,
    instant_ms: fuseau.versInstant({ jour: jourEcheance, heure_ms: charge.heure_ms }),
  };
}

function choisirTextesStockage(n: number, jours: number | null): Pick<RappelBatteries, 'cleTitre' | 'cleCorps'> {
  const nombre = n === 1 ? 'une' : 'plusieurs';
  const cleTitre = 'bat.stockage.notif.titre';
  if (jours === null) return { cleTitre, cleCorps: `bat.stockage.notif.${nombre}_sans_date` };
  return {
    cleTitre,
    cleCorps:
      jours === 1 ? `bat.stockage.notif.${nombre}_un_jour` : `bat.stockage.notif.${nombre}`,
  };
}

/** Rappel de stockage en place dont on retire des batteries : sans relire la base, aucune durée n'est sûre (ticket 052). */
export function textesSansDuree(n: number): Pick<RappelBatteries, 'cleTitre' | 'cleCorps' | 'valeurs'> {
  return { ...choisirTextesStockage(n, null), valeurs: { n, jours: null } };
}

function planifierStockage(
  echeances: readonly Echeance[],
  maintenant_ms: number,
  fuseau: Fuseau,
): RappelBatteries[] {
  if (echeances.length === 0) return [];

  const premierJour = Math.max(
    fuseau.versLocal(maintenant_ms).jour,
    Math.min(...echeances.map((e) => e.jourRappel)),
  );

  const rappels: RappelBatteries[] = [];
  // Seul le créneau d'aujourd'hui peut être passé : un jour de marge suffit.
  for (let jour = premierJour; jour <= premierJour + JOURS_RAPPELS_PLANIFIES; jour += 1) {
    if (rappels.length === JOURS_RAPPELS_PLANIFIES) break;

    const echues = echeances.filter((e) => e.jourRappel <= jour);
    const moment_ms = Math.max(
      fuseau.versInstant({ jour, heure_ms: HEURE_RAPPEL_STOCKAGE * MS_PAR_HEURE }),
      ...echues.map((e) => e.instant_ms),
    );
    if (moment_ms <= maintenant_ms) continue;

    const n = echues.length;
    // Différence de jours du calendrier : un changement d'heure ne la fausse pas.
    const durees = echues
      .flatMap((e) => (e.jourCharge === null ? [] : [jour - e.jourCharge]))
      .filter((duree) => duree <= JOURS_CHARGE_AFFICHES_MAX);
    const jours = durees.length < n ? null : Math.min(...durees);
    rappels.push({
      type: 'stockage',
      moment: new Date(moment_ms).toISOString(),
      heureQuotidienne: null,
      ...choisirTextesStockage(n, jours),
      valeurs: { n, jours },
      batterieIds: echues.map((e) => e.id),
    });
  }
  return rappels;
}

/**
 * Gonflées encore chargées (BUG-040) : une seule notification pour toutes, chaque jour à 18 h et sans fin, dès le
 * prochain créneau. Ni le délai réglé ni la date de charge ne comptent : le danger n'attend pas.
 */
function planifierGonflees(gonflees: readonly BatterieARappeler[], maintenant_ms: number, fuseau: Fuseau): RappelBatteries[] {
  const chargees = gonflees.filter(({ chargee_depuis }) => chargee_depuis !== null);
  if (chargees.length === 0) return [];

  const { jour } = fuseau.versLocal(maintenant_ms);
  const creneau = (j: number) => fuseau.versInstant({ jour: j, heure_ms: HEURE_RAPPEL_STOCKAGE * MS_PAR_HEURE });
  const moment_ms = creneau(jour) > maintenant_ms ? creneau(jour) : creneau(jour + 1);
  const n = chargees.length;
  return [
    {
      type: 'gonflee',
      moment: new Date(moment_ms).toISOString(),
      heureQuotidienne: HEURE_RAPPEL_STOCKAGE,
      cleTitre: 'bat.gonflee.notif.titre',
      cleCorps: n === 1 ? 'bat.gonflee.notif.une' : 'bat.gonflee.notif.plusieurs',
      valeurs: { n, jours: null },
      batterieIds: chargees.map(({ id }) => id),
    },
  ];
}

/**
 * Notifications à planifier, par ordre de première date. Une batterie retirée, ou dont l'état est inconnu, n'en
 * déclenche aucune. Gonflées : voir `planifierGonflees`. Stockage : au plus une par jour à partir de la première
 * échéance, avec toutes les batteries déjà échues, sur 7 jours de rappel au plus.
 *
 * - Heure : 18 h, ou l'heure de l'échéance si elle tombe entre 18 h et 21 h
 *   (jamais de rappel avant X jours complets).
 * - Échéance déjà passée, ou date de charge non fiable : rappel au prochain créneau à venir,
 *   jamais dans le passé.
 * - Les 7 jours partent du premier rappel et non d'aujourd'hui, sinon un délai réglé
 *   à 7 jours ne laisserait presque aucune relance tant que l'appli n'est pas rouverte.
 */
export function planifierRappels(options: {
  batteries: readonly BatterieARappeler[];
  maintenant: Date;
  /** Réglage du pilote ; `null` s'il n'a rien réglé. */
  joursAvantRappel: number | null;
  fuseau: Fuseau;
}): RappelBatteries[] {
  const { batteries, maintenant, fuseau } = options;
  const joursAvantRappel = joursAvantRappelValides(options.joursAvantRappel);

  const maintenant_ms = maintenant.getTime();
  const echeances = batteries
    .filter(({ etat }) => estProposable(etat))
    .map((batterie) => calculerEcheance(batterie, joursAvantRappel, maintenant_ms, fuseau))
    .filter((echeance) => echeance !== null);

  return [
    ...planifierStockage(echeances, maintenant_ms, fuseau),
    ...planifierGonflees(
      batteries.filter(({ etat }) => etat === 'gonflee'),
      maintenant_ms,
      fuseau,
    ),
  ].sort((a, b) => Date.parse(a.moment) - Date.parse(b.moment));
}
