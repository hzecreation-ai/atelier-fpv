import { replanifierRappels } from '@/rappels';

let dire: (() => void) | undefined;

/** Comment dire un échec au pilote ; `undefined` : plus rien n'est affiché. */
export const surEchecRappels = (action: (() => void) | undefined) => void (dire = action);

/**
 * Remet les rappels en accord avec la base, sans rien faire attendre. La prochaine ouverture réessaie.
 * `muet` : un échec n'est pas dit.
 */
export const suivreRappels = ({ muet = false } = {}) =>
  void replanifierRappels().catch(() => {
    if (!muet) dire?.();
  });
