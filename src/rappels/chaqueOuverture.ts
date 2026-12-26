import { AppState } from 'react-native';

/**
 * Lance `replanifier` maintenant, puis à chaque retour au premier plan : Android garde l'appli ouverte des jours
 * entiers, et l'heure du téléphone a pu être corrigée entre-temps (ticket 037). Échec sans message, rien n'étant
 * affiché ici : la prochaine ouverture réessaie. Rend la fonction qui arrête ce suivi.
 */
export function aChaqueOuverture(replanifier: () => Promise<unknown>): () => void {
  const lancer = () => void replanifier().catch(() => {});
  lancer();
  const abonnement = AppState.addEventListener('change', (etat) => {
    if (etat === 'active') lancer();
  });
  return () => abonnement.remove();
}
