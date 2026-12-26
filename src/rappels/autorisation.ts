/** Autorisation des notifications, demandée seulement par un appui du pilote (ADR 0008). */
import { getPermissionsAsync, requestPermissionsAsync } from 'expo-notifications';

import { planificateurExpo, planificateurSauvegarde } from './planificateurExpo';

/** `bloquee` : le téléphone ne pose plus la question, ou le canal des rappels est coupé ; il reste les réglages. */
export type Autorisation = 'accordee' | 'a_demander' | 'bloquee';

/** Une seule autorisation pour l'appli ; sur Android, chaque sorte de rappel a aussi son canal. */
export type SorteRappel = 'batteries' | 'sauvegarde';

/** Ne demande rien au pilote. */
export async function lireAutorisation(sorte: SorteRappel = 'batteries'): Promise<Autorisation> {
  // Crée aussi le canal : sans lui, Android 13 et plus n'affiche pas la demande.
  if (await (sorte === 'batteries' ? planificateurExpo : planificateurSauvegarde).estAutorise()) return 'accordee';
  const { granted, canAskAgain } = await getPermissionsAsync();
  return !granted && canAskAgain ? 'a_demander' : 'bloquee';
}

/** Affiche la demande du téléphone. L'autorisation obtenue est à relire ensuite. */
export async function demanderAutorisation(): Promise<void> {
  await requestPermissionsAsync();
}
