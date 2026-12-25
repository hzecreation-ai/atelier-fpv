import type { ReactNode } from 'react';
import { Circle, G, Path } from 'react-native-svg';

/**
 * Icônes de la planche validée (docs/design/identite-a-v2.html) sans équivalent dans
 * MaterialCommunityIcons. Cadre de 24 × 24, dessinées dans la couleur reçue.
 */
export const DESSINS = {
  /** Quad vu de dessus : quatre cercles et une croix. */
  atelier: (couleur) => (
    <G fill="none" stroke={couleur} strokeWidth="2">
      <Path d="M8.3 8.3l7.4 7.4M15.7 8.3l-7.4 7.4" />
      <Circle cx="6" cy="6" r="3.2" />
      <Circle cx="18" cy="6" r="3.2" />
      <Circle cx="6" cy="18" r="3.2" />
      <Circle cx="18" cy="18" r="3.2" />
    </G>
  ),
  /** Batterie aux flancs bombés, avec « ! ». */
  batterie_gonflee: (couleur) => (
    <Path
      fill={couleur}
      fillRule="evenodd"
      d="M9 1.5h6v2.5H9z M7 4.5h10c2.6 4 2.6 13.5 0 18H7c-2.6-4.5-2.6-14 0-18z M10.8 8h2.4v7h-2.4z M10.8 16.8h2.4v2.4h-2.4z"
    />
  ),
} satisfies Record<string, (couleur: string) => ReactNode>;
export type NomDessin = keyof typeof DESSINS;
