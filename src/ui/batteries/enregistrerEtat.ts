import type { EtatBatterie } from '@/domaine/modele/batterie';
import { ouvrirDonnees } from '@/donnees/ouverture';
import { replanifierRappels } from '@/rappels';

/** Les rappels suivent l'état enregistré. Un échec est rattrapé à la prochaine ouverture ; le 027b le dira à l'écran. */
export const suivreRappels = () => void replanifierRappels().catch(() => {});

export async function enregistrerEtat(id: string, etat: EtatBatterie): Promise<void> {
  await (await ouvrirDonnees()).batteries.changerEtat(id, etat);
  suivreRappels();
}
