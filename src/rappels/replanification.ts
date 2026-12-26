import type { Fuseau } from '@/domaine/batteries/fuseau';
import { planifierRappels, textesSansDuree } from '@/domaine/batteries/rappels';
import type { Depots } from '@/donnees/depots';
import type { LigneIllisible } from '@/donnees/tables';
import { i18n } from '@/i18n';

import { creerEcartees, type Ecartees } from './ecartees';
import type { NotificationAPlanifier, NotificationEnPlace, Planificateur } from './planificateur';

/** Distingue ces rappels des autres notifications de l'appli (rappel de sauvegarde, ticket 032). */
export const PREFIXE_RAPPEL_BATTERIE = 'rappel-batterie:';

/**
 * Attente maximale de chaque réponse de la base ou du téléphone. Plus longue que la limite d'une
 * transaction bloquée (`DELAI_INACTIVITE_MS`), pour laisser la base se débloquer d'elle-même.
 */
export const DELAI_REPONSE_MS = 30_000;

type Source = 'base' | 'telephone';

export class ErreurSansReponse extends Error {
  constructor(readonly source: Source) {
    super(`Rappels abandonnés : aucune réponse ${source === 'base' ? 'de la base' : 'du téléphone'} après ${DELAI_REPONSE_MS / 1000} s.`);
    this.name = 'ErreurSansReponse';
  }
}

/** Le téléphone ne répond plus : chaque opération suivante attendrait aussi le délai entier. */
const estMuet = (erreur: unknown) => erreur instanceof ErreurSansReponse && erreur.source === 'telephone';

/**
 * Échoue avec `ErreurSansReponse` après le délai. `siAbandonnee` est alors appelé ; la fonction qu'il rend l'est à son
 * tour si l'opération finit ensuite.
 */
function attendre<T>(operation: Promise<T>, source: Source, siAbandonnee?: () => () => void): Promise<T> {
  return new Promise((resoudre, rejeter) => {
    let siEnRetard: (() => void) | undefined;
    let abandonnee = false;
    const minuterie = setTimeout(() => {
      abandonnee = true;
      siEnRetard = siAbandonnee?.();
      rejeter(new ErreurSansReponse(source));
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
  /** `false` : les rappels sont tenus à jour, mais le téléphone ne les affiche pas ; l'écran doit le dire. `null` : non vérifié. */
  autorise: boolean | null;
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

const PREFIXE_STOCKAGE = `${PREFIXE_RAPPEL_BATTERIE}stockage:`;
const estDeStockage = ({ id }: NotificationEnPlace) => id.startsWith(PREFIXE_STOCKAGE);
/** Lu dans l'identifiant : la date rendue par le téléphone dépend de la plateforme. */
const momentDe = ({ id }: NotificationEnPlace) => new Date(id.slice(PREFIXE_STOCKAGE.length));

/**
 * Remet les rappels en accord avec la base, en trois étapes (ticket 052) :
 * 1. s'il y a une batterie écartée, les rappels de stockage en place ne la comptent plus, **avant** de lire la base ;
 * 2. mise à jour complète ;
 * 3. si l'étape 2 échoue, ce qui parle encore d'une batterie écartée est annulé : perdre un rappel est moins grave que
 *    conseiller de remettre une gonflée sur le chargeur.
 */
async function replanifier(
  { ouvrirDonnees, planificateur, maintenant, fuseau }: Dependances,
  ecartees: Ecartees,
  siEcritureEnRetard: () => void,
): Promise<ResultatReplanification> {
  const passage = ecartees.commencer();
  const compteUneEcartee = ({ batteries }: NotificationEnPlace) => batteries?.some(ecartees.estEcartee) === true;

  const listerEnPlace = async () => {
    const enPlace = (await attendre(planificateur.lister(), 'telephone')).filter(({ id }) => id.startsWith(PREFIXE_RAPPEL_BATTERIE));
    passage.lireTelephone(enPlace.filter(estDeStockage).flatMap(({ batteries }) => batteries ?? []));
    return enPlace;
  };
  const ecrire = (operation: Promise<void>, batterieIds: readonly string[] = []) =>
    attendre(operation, 'telephone', () => {
      const aboutir = ecartees.suspendre(batterieIds);
      return () => {
        aboutir();
        siEcritureEnRetard();
      };
    });
  const annuler = (id: string) => ecrire(planificateur.annuler(id));
  const planifier = (rappel: NotificationAPlanifier) => ecrire(planificateur.planifier(rappel), rappel.batteries);
  // Un refus n'empêche pas les opérations suivantes : mieux vaut un rappel de moins qu'aucun. Un téléphone muet, lui,
  // arrête tout.
  const tenter = async (operation: Promise<unknown>, refus: unknown[] = []): Promise<void> => {
    try {
      await operation;
    } catch (erreur) {
      if (estMuet(erreur)) throw erreur;
      refus.push(erreur);
    }
  };

  /** Étape 1. Un refus ou un rappel sans liste attend la suite : la mise à jour complète peut encore tout régler. */
  const corriger = async () => {
    const fautifs = (await listerEnPlace())
      .filter((rappel) => estDeStockage(rappel) && compteUneEcartee(rappel))
      .sort((a, b) => a.id.localeCompare(b.id));
    for (const rappel of fautifs) {
      const moment = momentDe(rappel);
      const batteries = (rappel.batteries ?? []).filter((id) => !ecartees.estEcartee(id));
      if (batteries.length === 0 || !(moment.getTime() > maintenant().getTime())) {
        await tenter(annuler(rappel.id));
        continue;
      }
      const { cleTitre, cleCorps, valeurs } = textesSansDuree(batteries.length);
      // Remplacé sur place, jamais annulé d'abord : l'appli peut être fermée à tout instant.
      await tenter(planifier({ id: rappel.id, titre: i18n.t(cleTitre), corps: i18n.t(cleCorps, valeurs), moment, batteries }));
    }
  };

  /** Étape 3. Rend les refus : ces rappels-là sont encore en place. */
  const annulerFautifs = async (): Promise<unknown[]> => {
    if (!passage.aCorriger()) return [];
    const enPlace = (await listerEnPlace()).filter(estDeStockage);
    const refus: unknown[] = [];
    for (const rappel of enPlace) {
      // Sans liste, on ne sait pas qui il compte : peut-être une batterie écartée.
      const fautif = rappel.batteries === null ? ecartees.quelquUne() : compteUneEcartee(rappel);
      if (fautif) await tenter(annuler(rappel.id), refus);
    }
    return refus;
  };

  /** Étape 2. Rend aussi le nombre de rappels refusés sans que ce soit une erreur. */
  const mettreAJour = async (): Promise<ResultatReplanification & { refuses: number }> => {
    // Tout est lu avant d'écrire : si une lecture échoue, les rappels en place sont gardés.
    const { batteries, reglages } = await attendre(ouvrirDonnees(), 'base');
    const { lignes, illisibles } = await attendre(batteries.lister(), 'base');
    passage.lireBase(lignes);
    const reglage = await attendre(reglages.lire('jours_rappel_stockage'), 'base');
    // Illisible, elle n'empêche pas de tenir les rappels à jour : l'écran dit « non vérifié ».
    const autorise = await attendre(planificateur.estAutorise(), 'telephone').catch(() => null);
    const enPlace = await listerEnPlace();

    // Même travail sans autorisation : si le pilote la rend sans rouvrir l'appli, ses rappels sont là.
    const rappels = planifierRappels({
      batteries: lignes,
      maintenant: maintenant(),
      joursAvantRappel: reglage === null ? null : Number(reglage),
      fuseau,
    });
    const voulus = rappels.map(({ type, moment, cleTitre, cleCorps, valeurs, batterieIds }) => ({
      id: `${PREFIXE_RAPPEL_BATTERIE}${type}:${moment}`,
      titre: i18n.t(cleTitre),
      corps: i18n.t(cleCorps, valeurs),
      moment: new Date(moment),
      batteries: batterieIds,
    }));
    const idsVoulus = new Set(voulus.map(({ id }) => id));

    const refusAnnuler: unknown[] = [];
    const refusPlanifier: unknown[] = [];
    // Un rappel encore juste n'est jamais annulé, seulement remplacé : l'appli peut être fermée à tout
    // instant sans le perdre. Les périmés partent d'abord : pas de rappel de stockage pour une gonflée.
    for (const { id } of enPlace) if (!idsVoulus.has(id)) await tenter(annuler(id), refusAnnuler);
    for (const rappel of voulus) await tenter(planifier(rappel), refusPlanifier);
    // Sans autorisation, un téléphone peut refuser de planifier : attendu, `autorise` suffit à le dire.
    const erreurs = autorise === false ? refusAnnuler : [...refusAnnuler, ...refusPlanifier];
    if (erreurs.length > 0) throw erreurs[0];
    return { autorise, planifies: voulus.length - refusPlanifier.length, illisibles, refuses: refusPlanifier.length };
  };

  // Liste refusée : la mise à jour complète la redemandera.
  if (passage.aCorriger()) await tenter(corriger());
  let issue: Awaited<ReturnType<typeof mettreAJour>>;
  try {
    issue = await mettreAJour();
  } catch (erreur) {
    // L'erreur rendue reste la première ; le téléphone peut à son tour ne plus répondre.
    if (!estMuet(erreur)) await annulerFautifs().catch(() => {});
    throw erreur;
  }
  const { refuses, ...resultat } = issue;
  // Refus attendu faute d'autorisation : l'ancien rappel est resté, et sonnerait si le pilote la rend.
  const restes = refuses > 0 ? await annulerFautifs() : [];
  if (restes.length > 0) throw restes[0];
  passage.reussir();
  return resultat;
}

/**
 * Rend la fonction qui remet les rappels en accord avec la base. Une seule replanification à la
 * fois : deux en même temps pourraient laisser un rappel périmé ou en effacer un neuf. Un appel fait
 * pendant une replanification en attend une nouvelle, qui relira la base ; les appels suivants la partagent.
 *
 * Une écriture abandonnée faute de réponse peut encore aboutir, et défaire ce que la replanification
 * suivante a fait : dans ce cas, une nouvelle est lancée pour remettre les rappels en ordre.
 *
 * `ecartees` : batteries que les anciens rappels de stockage ne doivent plus compter.
 * `siFinie` reçoit l'issue de chacune, même de celles que personne n'attend, avant l'appelant.
 */
export function creerReplanification(
  dependances: Dependances,
  siFinie: (reussie: boolean) => void = () => {},
  ecartees: Ecartees = creerEcartees(),
): () => Promise<ResultatReplanification> {
  let enCours: Promise<unknown> = Promise.resolve();
  let enAttente: Promise<ResultatReplanification> | null = null;
  let derniere = 0;

  function lancer(): Promise<ResultatReplanification> {
    enAttente ??= enCours.then(() => {
      enAttente = null;
      const numero = ++derniere;
      const resultat = replanifier(dependances, ecartees, () => {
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
