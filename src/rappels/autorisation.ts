/** Autorisation des notifications, demandée seulement par un appui du pilote (ADR 0008). */
import { getPermissionsAsync, requestPermissionsAsync } from 'expo-notifications';

import { planificateurExpo } from './planificateurExpo';

/** `bloquee` : le téléphone ne pose plus la question, ou le canal des rappels est coupé ; il reste les réglages. */
export type Autorisation = 'accordee' | 'a_demander' | 'bloquee';

/** Ne demande rien au pilote. */
export async function lireAutorisation(): Promise<Autorisation> {
  // Crée aussi le canal : sans lui, Android 13 et plus n'affiche pas la demande.
  if (await planificateurExpo.estAutorise()) return 'accordee';
  const { granted, canAskAgain } = await getPermissionsAsync();
  return !granted && canAskAgain ? 'a_demander' : 'bloquee';
}

/** Affiche la demande du téléphone, puis rend l'autorisation obtenue. */
export async function demanderAutorisation(): Promise<Autorisation> {
  await requestPermissionsAsync();
  return lireAutorisation();
}
