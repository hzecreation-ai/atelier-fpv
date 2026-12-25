import { Tabs } from 'expo-router/js-tabs';

import { BarreOnglets } from '@/ui/BarreOnglets';
import { ONGLETS, ongletVisible } from '@/ui/onglets';
import { useThemeAtelier } from '@/ui/theme';

export default function Onglets() {
  const { couleurs } = useThemeAtelier();
  return (
    <Tabs
      tabBar={(props) => <BarreOnglets {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: couleurs.fond } }}
    >
      {ONGLETS.map((onglet) => (
        <Tabs.Protected key={onglet.nom} guard={ongletVisible(onglet)}>
          <Tabs.Screen name={onglet.nom} />
        </Tabs.Protected>
      ))}
    </Tabs>
  );
}
