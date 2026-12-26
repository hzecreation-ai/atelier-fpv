import { replanifierRappels } from '@/rappels';

let dire: (() => void) | undefined;
/** Avis « rappels non mis à jour » en place : pages d'une batterie écartée, liste au premier plan. */
const avisEnPlace = { page: 0, liste: 0 };

/** Comment dire un échec au pilote ; `undefined` : plus rien n'est affiché. */
export const surEchecRappels = (action: (() => void) | undefined) => void (dire = action);

/** Dit un échec déjà connu, que plus aucune page ne dit. */
export const direEchecRappels = () => dire?.();

/** Tant que la page le dit elle-même, pas de bandeau : il cacherait la consigne de sécurité. Rend la fonction de fin. */
export function direDansLaPage(ou: keyof typeof avisEnPlace = 'page'): () => void {
  avisEnPlace[ou] += 1;
  return () => void (avisEnPlace[ou] -= 1);
}

/** `page` : la page le dit, ou va le dire. `page_fermee` : la page se ferme, elle ne compte plus. */
type Annonce = 'selon_ecran' | 'page' | 'page_fermee';

/** Remet les rappels en accord avec la base, sans rien faire attendre. La prochaine ouverture réessaie. */
export const suivreRappels = (annonce: Annonce = 'selon_ecran') =>
  void replanifierRappels().catch(() => {
    if (annonce === 'page' || avisEnPlace.liste > 0) return;
    if (annonce === 'page_fermee' || avisEnPlace.page === 0) dire?.();
  });
