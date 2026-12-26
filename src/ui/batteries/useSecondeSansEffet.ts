import { useCallback, useLayoutEffect, useRef } from 'react';

import type { BatterieAvecCycles } from '@/donnees/depots/batteries';
import { DELAI_DOUBLE_APPUI_MS } from '@/domaine/parametres';

type Ecrire = (operation: () => Promise<void>) => Promise<void>;

/**
 * La ligne « Chargée » qui apparaît ou disparaît déplace « +1 cycle », « -1 » et le bouton de charge : le second appui
 * d'un double appui tomberait sur un autre bouton (BUG-037). Pendant la seconde qui suit, `ecrireSiStable` ignore
 * l'appui, sans trace. Les boutons restent actifs : un lecteur d'écran n'annonce aucun changement.
 */
export function useSecondeSansEffet(batterie: BatterieAvecCycles | undefined, ecrire: Ecrire) {
  const depuis = useRef(-Infinity);
  const suspendre = useCallback(() => void (depuis.current = Date.now()), []);

  // À l'affichage du changement, pas à l'appui : l'écriture a pu durer.
  const id = batterie?.id;
  const chargee = batterie && batterie.chargee_depuis !== null;
  const affichee = useRef<string>(undefined);
  useLayoutEffect(() => {
    // Première lecture, ou autre batterie : rien n'a bougé sous le doigt. Sinon, c'est la charge qui vient de changer.
    if (id !== undefined && affichee.current === id) suspendre();
    affichee.current = id;
  }, [id, chargee, suspendre]);

  const ecrireSiStable = useCallback<Ecrire>(
    async (operation) => {
      // Valeur absolue : l'heure du téléphone a pu reculer.
      if (Math.abs(Date.now() - depuis.current) >= DELAI_DOUBLE_APPUI_MS) await ecrire(operation);
    },
    [ecrire],
  );
  return { ecrireSiStable, suspendre };
}
