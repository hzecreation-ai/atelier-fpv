import type { Fuseau } from '@/domaine/batteries/fuseau';
import { planifierRappels } from '@/domaine/batteries/rappels';
import type { Depots } from '@/donnees/depots';
import type { LigneIllisible } from '@/donnees/tables';
import { i18n } from '@/i18n';

import type { Planificateur } from './planificateur';

/** Distingue ces rappels des autres notifications de l'appli (rappel de sauvegarde, ticket 032). */
export const PREFIXE_RAPPEL_BATTERIE = 'rappel-batterie:';

export interface ResultatReplanification {
  /** `false` : le téléphone n'autorise pas les notifications, aucun rappel n'est planifié. */
  autorise: boolean;
  /** Nombre de notifications planifiées. */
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

async function replanifier(dependances: Dependances): Promise<ResultatReplanification> {
  const { ouvrirDonnees, planificateur, maintenant, fuseau } = dependances;
  // Tout est lu avant d'annuler : si la base ne répond pas, les rappels en place sont gardés.
  const { batteries, reglages } = await ouvrirDonnees();
  const { lignes, illisibles } = await batteries.lister();
  const reglage = await reglages.lire('jours_rappel_stockage');
  const autorise = await planificateur.estAutorise();
  const enPlace = (await planificateur.lister()).filter((id) => id.startsWith(PREFIXE_RAPPEL_BATTERIE));

  const rappels = autorise
    ? planifierRappels({
        batteries: lignes,
        maintenant: maintenant(),
        joursAvantRappel: reglage === null ? null : Number(reglage),
        fuseau,
      })
    : [];

  // Un échec n'empêche pas les opérations suivantes : mieux vaut un rappel de moins qu'aucun.
  const erreurs: unknown[] = [];
  const tenter = (operation: Promise<void>) => operation.catch((erreur: unknown) => void erreurs.push(erreur));

  for (const id of enPlace) await tenter(planificateur.annuler(id));
  for (const { type, moment, cleTitre, cleCorps, valeurs } of rappels) {
    await tenter(
      planificateur.planifier({
        id: `${PREFIXE_RAPPEL_BATTERIE}${type}:${moment}`,
        titre: i18n.t(cleTitre),
        corps: i18n.t(cleCorps, valeurs),
        moment: new Date(moment),
      }),
    );
  }
  if (erreurs.length > 0) throw erreurs[0];
  return { autorise, planifies: rappels.length, illisibles };
}

/**
 * Rend la fonction qui remet les rappels en accord avec la base. Une seule replanification à la
 * fois : deux en même temps pourraient laisser un rappel périmé ou en effacer un neuf. Un appel fait
 * pendant une replanification en attend une nouvelle, qui relira la base ; les appels suivants la partagent.
 */
export function creerReplanification(dependances: Dependances): () => Promise<ResultatReplanification> {
  let enCours: Promise<unknown> = Promise.resolve();
  let enAttente: Promise<ResultatReplanification> | null = null;

  return () => {
    enAttente ??= enCours.then(() => {
      enAttente = null;
      const resultat = replanifier(dependances);
      enCours = resultat.catch(() => undefined);
      return resultat;
    });
    return enAttente;
  };
}
