import { replanifierRappels } from '@/rappels';

let dire: (() => void) | undefined;
/** Avis « rappels non mis à jour » en place dans les pages d'une batterie écartée. */
let avisEnPlace = 0;

/** Comment dire un échec au pilote ; `undefined` : plus rien n'est affiché. */
export const surEchecRappels = (action: (() => void) | undefined) => void (dire = action);

/** Tant que la page le dit elle-même, pas de bandeau : il cacherait la consigne de sécurité. Rend la fonction de fin. */
export function direDansLaPage(): () => void {
  avisEnPlace += 1;
  return () => void (avisEnPlace -= 1);
}

/** `page` : la page le dit, ou va le dire. `bandeau` : toujours, la page se ferme. */
type Annonce = 'selon_ecran' | 'page' | 'bandeau';

/** Remet les rappels en accord avec la base, sans rien faire attendre. La prochaine ouverture réessaie. */
export const suivreRappels = (annonce: Annonce = 'selon_ecran') =>
  void replanifierRappels().catch(() => {
    if (annonce === 'bandeau' || (annonce === 'selon_ecran' && avisEnPlace === 0)) dire?.();
  });
