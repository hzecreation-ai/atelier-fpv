import { estProposable, type CleConfirmationEtat } from '@/domaine/batteries/etats';
import type { EtatBatterie } from '@/domaine/modele/batterie';
import { ouvrirDonnees } from '@/donnees/ouverture';
import { noterEtat } from '@/rappels';

import { suivreRappels } from '../rappels/suivre';

export { suivreRappels };

/** Rend la question à poser si rien n'a été écrit, sinon `null`. `confirmee` : la question acceptée par le pilote. */
export async function enregistrerEtat(id: string, etat: EtatBatterie, confirmee?: CleConfirmationEtat) {
  const question = await (await ouvrirDonnees()).batteries.changerEtat(id, etat, confirmee);
  if (question !== null) return question;
  noterEtat(id, etat);
  // Gonflée ou retirée : la page va le dire, un bandeau cacherait la consigne de sécurité (PO, 2026-12-26).
  suivreRappels(estProposable(etat) ? 'selon_ecran' : 'page');
  return null;
}
