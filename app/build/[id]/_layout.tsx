import { Stack, useLocalSearchParams } from 'expo-router';

import { FournisseurBuild } from '@/ui/builds/useBuild';
import { useThemeAtelier } from '@/ui/theme';

/** Un lien direct vers un choix garde le build derrière lui. */
export const unstable_settings = { anchor: 'index' };

/** Écrans d'un build : ils partagent sa lecture. */
export default function NavigationBuild() {
  const { couleurs } = useThemeAtelier();
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <FournisseurBuild id={id}>
      <Stack screenOptions={{ headerShown: false, animation: 'none', contentStyle: { backgroundColor: couleurs.fond } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="choisir/[role]" />
        <Stack.Screen name="piece/[piece]" />
        {/* Le glissement de retour de l'iPhone fermerait le formulaire sans demander. */}
        <Stack.Screen name="ajouter/[role]" options={{ gestureEnabled: false }} />
        <Stack.Screen name="divers" options={{ gestureEnabled: false }} />
        <Stack.Screen name="glossaire" />
        <Stack.Screen name="resultats" />
        <Stack.Screen name="origine" />
        <Stack.Screen name="poussee" />
        {/* L'écran renvoie lui-même au build si l'atelier est caché. */}
        <Stack.Screen name="valider" />
        <Stack.Screen name="comparer/index" />
        <Stack.Screen name="comparer/[autre]" />
      </Stack>
    </FournisseurBuild>
  );
}
