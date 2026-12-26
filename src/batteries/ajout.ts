/** Enregistrement des batteries ajoutées par le pilote (BAT-1). */
import { getRandomBytes } from 'expo-crypto';

import type { Depots } from '@/donnees/depots';
import type { NouvelleBatterie } from '@/donnees/depots/batteries';
import { genererCode } from '@/domaine/batteries/code';

/** Ce que les batteries d'un même ajout ont en commun. */
export type ModeleBatterie = Omit<NouvelleBatterie, 'code' | 'numero'>;

/** Une batterie par numéro, toutes ou aucune, chacune avec son propre code. */
export async function ajouterBatteries(
  depots: Pick<Depots, 'batteries'>,
  modele: ModeleBatterie,
  numeros: readonly string[],
): Promise<void> {
  const { lignes, illisibles } = await depots.batteries.lister();
  const codes = new Set([...lignes, ...illisibles].map(({ code }) => code));
  const batteries = numeros.map((numero) => {
    const code = genererCode(getRandomBytes, codes);
    codes.add(code);
    return { ...modele, numero, code };
  });
  await depots.batteries.creerSerie(batteries);
}
