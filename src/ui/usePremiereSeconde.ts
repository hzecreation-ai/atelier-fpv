import { useCallback, useState } from 'react';

import { DELAI_DOUBLE_APPUI_MS } from '@/domaine/parametres';

/**
 * Pour ce qui s'ouvre sous le doigt : `siLu(action)` ignore l'appui pendant la première seconde. Sinon le second appui
 * d'un double appui répondrait sans que le pilote ait lu. Le retour du téléphone, lui, marche tout de suite.
 */
export function usePremiereSeconde() {
  const [ouvertLe] = useState(() => Date.now());
  return useCallback(
    (action: () => void) => () => {
      // Valeur absolue : l'heure du téléphone a pu reculer.
      if (Math.abs(Date.now() - ouvertLe) >= DELAI_DOUBLE_APPUI_MS) action();
    },
    [ouvertLe],
  );
}
