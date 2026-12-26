import { replanifierRappels } from '@/rappels';

let dire: (() => void) | undefined;

/** Comment dire un échec au pilote ; `undefined` : plus rien n'est affiché. */
export const surEchecRappels = (action: (() => void) | undefined) => void (dire = action);

/** Remet les rappels en accord avec la base, sans rien faire attendre. Un échec est dit ; la prochaine ouverture réessaie. */
export const suivreRappels = () => void replanifierRappels().catch(() => dire?.());
