/** Les quatre onglets de l'appli, dans l'ordre d'affichage (architecture §10). */
import { estVisible, type Fonction } from '@/fonctions';

import type { NomIcone } from './composants/Icone';

export type NomOnglet = 'batteries' | 'builds' | 'atelier' | 'plus';

interface Onglet {
  /** Nom du fichier dans `app/(onglets)`. */
  nom: NomOnglet;
  icone: NomIcone;
  /** Fonction dont dépend l'onglet ; sans fonction, il est toujours là. */
  fonction?: Fonction;
}

export const ONGLETS: readonly Onglet[] = [
  { nom: 'batteries', icone: 'battery-outline', fonction: 'batteries' },
  { nom: 'builds', icone: 'tune-variant', fonction: 'calculateur' },
  { nom: 'atelier', icone: 'quadcopter', fonction: 'atelier' },
  { nom: 'plus', icone: 'dots-horizontal' },
];

export const ICONE_ONGLET = Object.fromEntries(ONGLETS.map(({ nom, icone }) => [nom, icone])) as Record<
  NomOnglet,
  NomIcone
>;

/** Un onglet dont la fonction n'est pas encore visible n'apparaît pas (ADR 0010). */
export const ongletVisible = ({ fonction }: Onglet) => fonction === undefined || estVisible(fonction);

/** Onglet d'ouverture : le premier visible, « Plus » à défaut. */
export const premierOnglet = (): NomOnglet => ONGLETS.find(ongletVisible)?.nom ?? 'plus';
