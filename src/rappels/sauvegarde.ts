/** Rappel de sauvegarde mensuel planifié sur le téléphone (SAV-3, ticket 032, ADR 0008). */
import { fuseauDuTelephone, MS_PAR_JOUR, type Fuseau } from '@/domaine/batteries/fuseau';
import {
  joursDesRappels,
  lireRappelSauvegarde,
  momentDuRappel,
  type RappelEnPlace,
  type RappelSauvegarde,
} from '@/domaine/sauvegarde/rappel';
import type { Depots } from '@/donnees/depots';
import { ouvrirDonnees } from '@/donnees/ouverture';
import { estVisible } from '@/fonctions';
import { i18n } from '@/i18n';
import { formaterDateDuTelephone } from '@/ui/nombres';

import { attendre, estMuet, unParUn } from './attente';
import { aChaqueOuverture } from './chaqueOuverture';
import type { Planificateur } from './planificateur';
import { planificateurSauvegarde, type SansBatteries } from './planificateurExpo';

/** Jamais commun avec celui des batteries : chaque sorte ne lit, n'annule et ne remplace que les siens. */
export const PREFIXE_RAPPEL_SAUVEGARDE = 'rappel-sauvegarde:';

type DepotsUtiles = Pick<Depots, 'reglages' | 'sauvegarde'>;

export interface DependancesSauvegarde {
  ouvrirDonnees(): Promise<DepotsUtiles>;
  planificateur: Planificateur<SansBatteries>;
  maintenant(): Date;
  fuseau: Fuseau;
}

/** Ce que dit la base : choix, échéance, mention de l'onglet Plus. */
export async function lireRappelEnBase(
  { reglages, sauvegarde }: DepotsUtiles,
  maintenant: Date = new Date(),
  fuseau: Fuseau = fuseauDuTelephone,
): Promise<RappelSauvegarde> {
  const [reglage, derniere, creations] = await Promise.all([
    reglages.lire('rappel_sauvegarde'),
    reglages.lire('derniere_sauvegarde'),
    sauvegarde.datesDeCreation(),
  ]);
  return lireRappelSauvegarde({ reglage, derniere, creations }, maintenant, fuseau);
}

/** L'identifiant dit tout : ce qui est compté, et le jour local. */
const idDe = ({ reference, jour }: RappelEnPlace) =>
  `${PREFIXE_RAPPEL_SAUVEGARDE}${reference}:${new Date(jour * MS_PAR_JOUR).toISOString().slice(0, 10)}`;

function lireId(id: string): RappelEnPlace | null {
  const [, reference, date] = /^([^:]+):(\d{4}-\d{2}-\d{2})$/.exec(id.slice(PREFIXE_RAPPEL_SAUVEGARDE.length)) ?? [];
  const jour = Date.parse(date) / MS_PAR_JOUR;
  return Number.isNaN(jour) ? null : { reference, jour };
}

/** Les siens seulement, en attente sur le téléphone. */
const listerSiens = async (planificateur: DependancesSauvegarde['planificateur']) =>
  (await attendre(planificateur.lister(), 'telephone')).map(({ id }) => id).filter((id) => id.startsWith(PREFIXE_RAPPEL_SAUVEGARDE));

/** Rappels en place et voulus. Rien n'est écrit. */
async function calculer({ ouvrirDonnees: ouvrir, planificateur, maintenant, fuseau }: DependancesSauvegarde) {
  // La base d'abord : illisible, les rappels en place sont gardés.
  const depots = await attendre(ouvrir(), 'base');
  const rappel = await attendre(lireRappelEnBase(depots, maintenant(), fuseau), 'base');
  const ids = await listerSiens(planificateur);
  const enPlace = ids.map((id) => ({ id, lu: lireId(id) }));
  const jours = joursDesRappels(rappel, enPlace.flatMap(({ lu }) => lu ?? []), maintenant(), fuseau);
  return { rappel, enPlace, jours };
}

/** Écritures une par une ; `finir` échoue si l'une d'elles a été refusée. */
function essais(siEcritureEnRetard: () => void) {
  const refus: unknown[] = [];
  /** Un refus n'empêche pas les suivantes ; un téléphone muet arrête tout. */
  const tenter = async (operation: Promise<void>, attendu = false) => {
    try {
      await attendre(operation, 'telephone', () => siEcritureEnRetard);
    } catch (erreur) {
      if (estMuet(erreur)) throw erreur;
      if (!attendu) refus.push(erreur);
    }
  };
  const finir = () => {
    if (refus.length > 0) throw refus[0];
  };
  return { tenter, finir };
}

/**
 * Fonction cachée de nouveau : ses rappels sonneraient encore un an, sans réglage pour les arrêter. Ne lit pas la base,
 * et ne demande pas `estAutorise`, qui créerait le canal.
 */
async function retirer({ planificateur }: DependancesSauvegarde, siEcritureEnRetard: () => void): Promise<void> {
  const { tenter, finir } = essais(siEcritureEnRetard);
  for (const id of await listerSiens(planificateur)) await tenter(planificateur.annuler(id));
  finir();
}

async function replanifier(dependances: DependancesSauvegarde, siEcritureEnRetard: () => void): Promise<void> {
  const { planificateur, maintenant, fuseau } = dependances;
  const { rappel, enPlace, jours } = await calculer(dependances);
  // Crée aussi le canal, nécessaire avant de planifier. Illisible, elle n'empêche pas de tenir les rappels à jour.
  const autorise = await attendre(planificateur.estAutorise(), 'telephone').catch(() => null);

  const { tenter, finir } = essais(siEcritureEnRetard);
  const voulus = jours.map((jour) => ({ jour, id: idDe({ reference: rappel.reference, jour }) }));
  // Son heure vient de passer et le téléphone ne l'a pas encore affiché : il n'y en aura pas d'autre avant 30 jours.
  const enRetard = (lu: RappelEnPlace | null) =>
    rappel.actif && lu !== null && lu.reference === rappel.reference && momentDuRappel(lu.jour, fuseau) <= maintenant();
  for (const { id, lu } of enPlace) {
    if (!voulus.some((voulu) => voulu.id === id) && !enRetard(lu)) await tenter(planificateur.annuler(id));
  }
  const titre = i18n.t('sauvegarde.rappel.notif.titre');
  const corps =
    rappel.derniere === null
      ? i18n.t('sauvegarde.rappel.notif.aucune')
      : i18n.t('sauvegarde.rappel.notif.depuis', { date: formaterDateDuTelephone(rappel.derniere) });
  for (const { id, jour } of voulus) {
    // Sans autorisation, un téléphone peut refuser de planifier : l'écran dit que les notifications sont bloquées.
    await tenter(planificateur.planifier({ id, titre, corps, moment: momentDuRappel(jour, fuseau) }), autorise === false);
  }
  finir();
}

export const creerRappelSauvegarde = (dependances: DependancesSauvegarde): (() => Promise<void>) =>
  unParUn((siEcritureEnRetard) => (estVisible('sauvegarde') ? replanifier : retirer)(dependances, siEcritureEnRetard));

const DEPENDANCES: DependancesSauvegarde = {
  ouvrirDonnees,
  planificateur: planificateurSauvegarde,
  maintenant: () => new Date(),
  fuseau: fuseauDuTelephone,
};

/**
 * À appeler après une sauvegarde notée, un import, un changement de réglage, une autorisation accordée. Ne demande jamais
 * l'autorisation ; échoue si la base ou le téléphone refuse, ou ne répond pas : aucun bouton ne doit attendre la fin.
 * Fonction cachée : retire les siens au lieu de planifier.
 */
export const replanifierRappelSauvegarde = creerRappelSauvegarde(DEPENDANCES);

/** Moment du prochain rappel ; `null` s'il n'y en a pas. */
export async function lireProchainRappel(): Promise<Date | null> {
  const { jours } = await calculer(DEPENDANCES);
  return jours.length > 0 ? momentDuRappel(jours[0], fuseauDuTelephone) : null;
}

/** Au lancement et à chaque retour dans l'appli, sans message en cas d'échec : la prochaine ouverture réessaie. */
export const suivreOuverturesSauvegarde = () => aChaqueOuverture(replanifierRappelSauvegarde);
