/** Adresses des écrans d'un build. */
import type { CategoriePiece } from '@/catalogue/schema';

export const LISTE_BUILDS = '/builds';

/** `nouveau` : créé à l'instant ; il s'efface si on le quitte sans rien y mettre. */
export const lienBuild = (id: string, nouveau = false) =>
  ({ pathname: '/build/[id]', params: { id, ...(nouveau && { nouveau: '1' }) } }) as const;

export const lienChoisir = (id: string, role: CategoriePiece) =>
  ({ pathname: '/build/[id]/choisir/[role]', params: { id, role } }) as const;

export const lienFicheBuild = (id: string, piece: string) =>
  ({ pathname: '/build/[id]/piece/[piece]', params: { id, piece } }) as const;

/** `nom` : texte cherché, repris tel que tapé. */
export const lienAjouterAuBuild = (id: string, role: CategoriePiece, nom: string) =>
  ({ pathname: '/build/[id]/ajouter/[role]', params: { id, role, nom } }) as const;

export const lienResultats = (id: string) => ({ pathname: '/build/[id]/resultats', params: { id } }) as const;

/** Les mêmes résultats, ouverts à « Compatibilité » depuis la validation (alertes ou contrôles non vérifiés), où leur retour ramène. */
export const lienAlertes = (id: string) => ({ pathname: '/build/[id]/resultats', params: { id, alertes: '1' } }) as const;

export const lienValider = (id: string) => ({ pathname: '/build/[id]/valider', params: { id } }) as const;

/** « D'où viennent ces chiffres ? » */
export const lienOrigine = (id: string) => ({ pathname: '/build/[id]/origine', params: { id } }) as const;

/** Ouvert par-dessus le build. */
export const lienGlossaire = (id: string) => ({ pathname: '/build/[id]/glossaire', params: { id } }) as const;

/** Choix d'un build à comparer. Par défaut : celui qui se place à côté de `id`. */
export const lienChoisirCompare = (id: string, change?: { garde: string; cote: 0 | 1 }) =>
  ({
    pathname: '/build/[id]/comparer',
    params: { id, ...(change && { garde: change.garde, cote: String(change.cote) }) },
  }) as const;

/** `id` : build d'où l'on vient ; il n'est plus à l'écran si les deux noms ont été changés. */
export const lienComparaison = (id: string, premier: string, autre: string) =>
  ({ pathname: '/build/[id]/comparer/[autre]', params: { id, premier, autre } }) as const;

export const lienPoussee = (id: string) => ({ pathname: '/build/[id]/poussee', params: { id } }) as const;

/** `ligne` absente : un nouveau divers. */
export const lienDivers = (id: string, ligne?: string) =>
  ({ pathname: '/build/[id]/divers', params: { id, ...(ligne !== undefined && { ligne }) } }) as const;
