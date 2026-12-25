/**
 * Polices chargées au démarrage. Imports par sous-dossier : le paquet complet
 * embarquerait les 14 graisses de Figtree et tous les jeux d'icônes.
 */
import { Figtree_500Medium } from '@expo-google-fonts/figtree/500Medium';
import { Figtree_600SemiBold } from '@expo-google-fonts/figtree/600SemiBold';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { POLICE_MEDIUM, POLICE_SEMIBOLD } from './noms-polices';

export const POLICES = {
  [POLICE_MEDIUM]: Figtree_500Medium,
  [POLICE_SEMIBOLD]: Figtree_600SemiBold,
  ...MaterialCommunityIcons.font,
};
