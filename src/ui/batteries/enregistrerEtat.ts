import type { CleConfirmationEtat } from '@/domaine/batteries/etats';
import type { EtatBatterie } from '@/domaine/modele/batterie';
import { ouvrirDonnees } from '@/donnees/ouverture';
import { replanifierRappels } from '@/rappels';

/** Les rappels suivent l'état enregistré. Un échec est rattrapé à la prochaine ouverture ; le 027b le dira à l'écran. */
export const suivreRappels = () => void replanifierRappels().catch(() => {});

/** Rend la question à poser si rien n'a été écrit, sinon `null`. `confirmee` : la question acceptée par le pilote. */
export async function enregistrerEtat(id: string, etat: EtatBatterie, confirmee?: CleConfirmationEtat) {
  const question = await (await ouvrirDonnees()).batteries.changerEtat(id, etat, confirmee);
  if (question === null) suivreRappels();
  return question;
}
