import type { Fuseau } from '@/domaine/batteries/fuseau';
import { planifierRappels, textesSansDuree } from '@/domaine/batteries/rappels';
import type { Depots } from '@/donnees/depots';
import type { LigneIllisible } from '@/donnees/tables';
import { i18n } from '@/i18n';

import { attendre, estMuet, unParUn } from './attente';
import { creerEcartees, type Ecartees } from './ecartees';
import type { NotificationAPlanifier, NotificationEnPlace, Planificateur } from './planificateur';

export { DELAI_REPONSE_MS, ErreurSansReponse } from './attente';

/** Distingue ces rappels des autres notifications de l'appli (rappel de sauvegarde, ticket 032). */
export const PREFIXE_RAPPEL_BATTERIE = 'rappel-batterie:';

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

const PREFIXE_GONFLEE = `${PREFIXE_RAPPEL_BATTERIE}gonflee:`;
/** Un seul rappel, répété chaque jour : son identifiant n'a pas de date (BUG-040). */
export const ID_RAPPEL_GONFLEES = `${PREFIXE_GONFLEE}quotidien`;
/** Rappels datés de la version précédente, à remplacer par le quotidien. */
const estAncienDeGonflee = ({ id }: NotificationEnPlace) => id.startsWith(PREFIXE_GONFLEE) && id !== ID_RAPPEL_GONFLEES;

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
  // arrête tout. Rend `false` après un refus.
  const tenter = async (operation: Promise<unknown>, refus: unknown[] = []): Promise<boolean> => {
    try {
      await operation;
      return true;
    } catch (erreur) {
      if (estMuet(erreur)) throw erreur;
      refus.push(erreur);
      return false;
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
    const voulus = rappels.map(({ type, moment, heureQuotidienne, cleTitre, cleCorps, valeurs, batterieIds }) => ({
      id: type === 'gonflee' ? ID_RAPPEL_GONFLEES : `${PREFIXE_STOCKAGE}${moment}`,
      titre: i18n.t(cleTitre),
      corps: i18n.t(cleCorps, valeurs),
      moment: new Date(moment),
      heureQuotidienne,
      batteries: batterieIds,
    }));
    const idsVoulus = new Set(voulus.map(({ id }) => id));

    const refusAnnuler: unknown[] = [];
    const refusPlanifier: unknown[] = [];
    // Un rappel encore juste n'est jamais annulé, seulement remplacé : l'appli peut être fermée à tout
    // instant sans le perdre. Les périmés partent d'abord : pas de rappel de stockage pour une gonflée.
    // Seule exception, les anciens rappels datés d'une gonflée : gardés jusqu'à ce que le quotidien soit accepté.
    const aRemplacer = idsVoulus.has(ID_RAPPEL_GONFLEES) ? enPlace.filter(estAncienDeGonflee) : [];
    for (const rappel of enPlace) {
      if (!idsVoulus.has(rappel.id) && !aRemplacer.includes(rappel)) await tenter(annuler(rappel.id), refusAnnuler);
    }
    for (const rappel of voulus) {
      const accepte = await tenter(planifier(rappel), refusPlanifier);
      if (!accepte || rappel.id !== ID_RAPPEL_GONFLEES) continue;
      for (const { id } of aRemplacer) await tenter(annuler(id), refusAnnuler);
    }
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
 * Rend la fonction qui remet les rappels en accord avec la base, une à la fois (`unParUn`).
 *
 * `ecartees` : batteries que les anciens rappels de stockage ne doivent plus compter.
 */
export const creerReplanification = (
  dependances: Dependances,
  siFinie?: (reussie: boolean) => void,
  ecartees: Ecartees = creerEcartees(),
): (() => Promise<ResultatReplanification>) =>
  unParUn((siEcritureEnRetard) => replanifier(dependances, ecartees, siEcritureEnRetard), siFinie);
