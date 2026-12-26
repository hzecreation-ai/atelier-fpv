/** Rappels « batteries restées chargées » planifiés sur le téléphone (BAT-5, architecture §9, ADR 0008). */
import { AppState } from 'react-native';

import { fuseauDuTelephone } from '@/domaine/batteries/fuseau';
import { ouvrirDonnees } from '@/donnees/ouverture';

import { creerEcartees } from './ecartees';
import { planificateurExpo } from './planificateurExpo';
import { creerReplanification } from './replanification';

export type { ResultatReplanification } from './replanification';

let aJour = true;
const ecoutes = new Set<() => void>();

/** `false` : la dernière mise à jour a échoué, un ancien rappel peut encore sonner. */
export const rappelsAJour = () => aJour;

/** Appelle `ecoute` après chaque mise à jour, réussie ou non. Rend la fonction qui arrête ce suivi. */
export function suivreMisesAJour(ecoute: () => void): () => void {
  ecoutes.add(ecoute);
  return () => void ecoutes.delete(ecoute);
}

const ecartees = creerEcartees();

/**
 * Nouvel état d'une batterie, ou toutes les batteries après un import. À appeler dès que la base est écrite, juste avant
 * `replanifierRappels` et sans rien attendre entre les deux : ses anciens rappels sont corrigés même si la base ne se
 * lit plus (ticket 052).
 */
export const { noterEtat, noterImport } = ecartees;

/**
 * À appeler après chaque changement qui touche les rappels : « chargée », « stockage », « +1 », « -1 »,
 * état, suppression, nombre de jours, import, autorisation accordée. Toujours **après** la fin de
 * `enTransaction`, jamais dedans : la lecture de la base y attendrait la transaction elle-même.
 * Ne demande jamais l'autorisation ; échoue si la base ou le téléphone refuse, ou ne répond pas
 * (jusqu'à 30 s par réponse) : aucun bouton ne doit attendre la fin.
 */
export const replanifierRappels = creerReplanification(
  {
    ouvrirDonnees,
    planificateur: planificateurExpo,
    maintenant: () => new Date(),
    fuseau: fuseauDuTelephone,
  },
  (reussie) => {
    aJour = reussie;
    ecoutes.forEach((ecoute) => ecoute());
  },
  ecartees,
);

/**
 * Replanifie maintenant, puis à chaque retour au premier plan : Android garde l'appli ouverte des
 * jours entiers, et l'heure du téléphone a pu être corrigée entre-temps (ticket 037).
 * Rend la fonction qui arrête ce suivi.
 */
export function suivreOuvertures(): () => void {
  // Échec sans message, rien n'étant affiché ici : la prochaine ouverture réessaie.
  const replanifier = () => void replanifierRappels().catch(() => {});
  replanifier();
  const abonnement = AppState.addEventListener('change', (etat) => {
    if (etat === 'active') replanifier();
  });
  return () => abonnement.remove();
}
