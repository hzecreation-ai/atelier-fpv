import { Stack } from 'expo-router';

import { estVisible } from '@/fonctions';
import { useThemeAtelier } from '@/ui/theme';

/** Écrans de l'onglet « Plus » qui gardent la barre d'onglets. */
export default function NavigationPlus() {
  const { couleurs } = useThemeAtelier();
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'none', contentStyle: { backgroundColor: couleurs.fond } }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="glossaire" />
      <Stack.Screen name="a-propos" />
      <Stack.Screen name="licences/index" />
      <Stack.Screen name="licences/[cle]" />
      <Stack.Protected guard={estVisible('calculateur')} redirectTo="index">
        <Stack.Screen name="catalogue" />
      </Stack.Protected>
      <Stack.Protected guard={estVisible('batteries')} redirectTo="index">
        <Stack.Screen name="rappel" />
      </Stack.Protected>
      <Stack.Protected guard={estVisible('sauvegarde')} redirectTo="index">
        <Stack.Screen name="sauvegarde" />
      </Stack.Protected>
    </Stack>
  );
}
