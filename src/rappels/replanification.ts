import type { Fuseau } from '@/domaine/batteries/fuseau';
import { planifierRappels } from '@/domaine/batteries/rappels';
import type { Depots } from '@/donnees/depots';
import type { LigneIllisible } from '@/donnees/tables';
import { i18n } from '@/i18n';

import type { Planificateur } from './planificateur';

/** Distingue ces rappels des autres notifications de l'appli (rappel de sauvegarde, ticket 032). */
export const PREFIXE_RAPPEL_BATTERIE = 'rappel-batterie:';

/**
 * Attente maximale de chaque réponse de la base ou du téléphone. Plus longue que la limite d'une
 * transaction bloquée (`DELAI_INACTIVITE_MS`), pour laisser la base se débloquer d'elle-même.
 */
export const DELAI_REPONSE_MS = 30_000;

export class ErreurSansReponse extends Error {
  constructor() {
    super(`Rappels abandonnés : aucune réponse de la base ou du téléphone après ${DELAI_REPONSE_MS / 1000} s.`);
    this.name = 'ErreurSansReponse';
  }
}

/** Échoue avec `ErreurSansReponse` après le délai ; `siEnRetard` est appelé si l'opération finit ensuite. */
function attendre<T>(operation: Promise<T>, siEnRetard?: () => void): Promise<T> {
  return new Promise((resoudre, rejeter) => {
    let abandonnee = false;
    const minuterie = setTimeout(() => {
      abandonnee = true;
      rejeter(new ErreurSansReponse());
    }, DELAI_REPONSE_MS);
    const finir = (rendre: () => void) => {
      clearTimeout(minuterie);
      if (abandonnee) siEnRetard?.();
      else rendre();
    };
    operation.then(
      (valeur) => finir(() => resoudre(valeur)),
      (erreur: unknown) => finir(() => rejeter(erreur)),
    );
  });
}

export interface ResultatReplanification {
  /** `false` : les rappels sont tenus à jour, mais le téléphone ne les affiche pas ; l'écran doit le dire. */
  autorise: boolean;
  /** Nombre de rappels acceptés par le téléphone. */
  planifies: number;
  /** Batteries à l'état inconnu : elles n'ont **aucun** rappel, l'écran doit le dire. */
  illisibles: LigneIllisible[];
}

export interface Dependances {
  ouvrirDonnees(): Promise<Pick<Depots, 'batteries' | 'reglages'>>;
  planificateur: Planificateur;
  maintenant(): Date;
  fuseau: Fuseau;
}

async function replanifier(
  dependances: Dependances,
  siEcritureEnRetard: () => void,
): Promise<ResultatReplanification> {
  const { ouvrirDonnees, planificateur, maintenant, fuseau } = dependances;
  // Tout est lu avant d'écrire : si une lecture échoue, les rappels en place sont gardés.
  const { batteries, reglages } = await attendre(ouvrirDonnees());
  const { lignes, illisibles } = await attendre(batteries.lister());
  const reglage = await attendre(reglages.lire('jours_rappel_stockage'));
  const autorise = await attendre(planificateur.estAutorise());
  const enPlace = (await attendre(planificateur.lister())).filter((id) => id.startsWith(PREFIXE_RAPPEL_BATTERIE));

  // Même travail sans autorisation : si le pilote la rend sans rouvrir l'appli, ses rappels sont là.
  const rappels = planifierRappels({
    batteries: lignes,
    maintenant: maintenant(),
    joursAvantRappel: reglage === null ? null : Number(reglage),
    fuseau,
  });
  const voulus = rappels.map(({ type, moment, cleTitre, cleCorps, valeurs }) => ({
    id: `${PREFIXE_RAPPEL_BATTERIE}${type}:${moment}`,
    titre: i18n.t(cleTitre),
    corps: i18n.t(cleCorps, valeurs),
    moment: new Date(moment),
  }));
  const idsVoulus = new Set(voulus.map(({ id }) => id));

  // Un refus n'empêche pas les opérations suivantes : mieux vaut un rappel de moins qu'aucun.
  // Un téléphone muet, lui, arrête tout : chaque opération suivante attendrait aussi le délai entier.
  const refusAnnuler: unknown[] = [];
  const refusPlanifier: unknown[] = [];
  const tenter = async (operation: Promise<void>, refus: unknown[]): Promise<void> => {
    try {
      await attendre(operation, siEcritureEnRetard);
    } catch (erreur) {
      if (erreur instanceof ErreurSansReponse) throw erreur;
      refus.push(erreur);
    }
  };

  // Un rappel encore juste n'est jamais annulé, seulement remplacé : l'appli peut être fermée à tout
  // instant sans le perdre. Les périmés partent d'abord : pas de rappel de stockage pour une gonflée.
  for (const id of enPlace) if (!idsVoulus.has(id)) await tenter(planificateur.annuler(id), refusAnnuler);
  for (const rappel of voulus) await tenter(planificateur.planifier(rappel), refusPlanifier);
  // Sans autorisation, un téléphone peut refuser de planifier : attendu, `autorise` suffit à le dire.
  const erreurs = autorise ? [...refusAnnuler, ...refusPlanifier] : refusAnnuler;
  if (erreurs.length > 0) throw erreurs[0];
  return { autorise, planifies: voulus.length - refusPlanifier.length, illisibles };
}

/**
 * Rend la fonction qui remet les rappels en accord avec la base. Une seule replanification à la
 * fois : deux en même temps pourraient laisser un rappel périmé ou en effacer un neuf. Un appel fait
 * pendant une replanification en attend une nouvelle, qui relira la base ; les appels suivants la partagent.
 *
 * Une écriture abandonnée faute de réponse peut encore aboutir, et défaire ce que la replanification
 * suivante a fait : dans ce cas, une nouvelle est lancée pour remettre les rappels en ordre.
 *
 * `siFinie` reçoit l'issue de chacune, même de celles que personne n'attend, avant l'appelant.
 */
export function creerReplanification(
  dependances: Dependances,
  siFinie: (reussie: boolean) => void = () => {},
): () => Promise<ResultatReplanification> {
  let enCours: Promise<unknown> = Promise.resolve();
  let enAttente: Promise<ResultatReplanification> | null = null;
  let derniere = 0;

  function lancer(): Promise<ResultatReplanification> {
    enAttente ??= enCours.then(() => {
      enAttente = null;
      const numero = ++derniere;
      const resultat = replanifier(dependances, () => {
        if (derniere > numero) void lancer().catch(() => {});
      });
      enCours = resultat.then(
        () => siFinie(true),
        () => siFinie(false),
      );
      return resultat;
    });
    return enAttente;
  }
  return lancer;
}
