import '@/i18n';

import { useFonts } from 'expo-font';
import { NavigationBar } from 'expo-navigation-bar';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';

import { estVisible } from '@/fonctions';
import { nettoyerPhotos, viderCachePhotos } from '@/photos';
import { suivreOuvertures } from '@/rappels';
import { suivreOuverturesSauvegarde } from '@/rappels/sauvegarde';
import { fichiersSauvegarde } from '@/sauvegarde/fichiersExpo';
import { FournisseurConfirmation } from '@/ui/Confirmation';
import { FournisseurPieces } from '@/ui/pieces/usePieces';
import { EchecRappels } from '@/ui/rappels/EchecRappels';
import { OuvertureParRappel } from '@/ui/rappels/OuvertureParRappel';
import { ThemeAtelier, useThemeAtelier } from '@/ui/theme';
import { POLICES } from '@/ui/theme/polices';

// L'écran de lancement reste jusqu'à ce que les polices soient prêtes. Un échec ici est sans conséquence.
SplashScreen.preventAutoHideAsync().catch(() => {});

/** Où mène un lien direct vers un écran caché ; sans `redirectTo`, il donnerait un écran vide. */
const PAGE_PLUS = { name: '(onglets)', params: { screen: 'plus' } };

export default function RootLayout() {
  const [policesChargees, erreurPolices] = useFonts(POLICES);
  // Police illisible : l'appli s'ouvre quand même, avec celle du téléphone.
  if (!policesChargees && !erreurPolices) return null;
  return (
    <ThemeAtelier>
      <FournisseurPieces>
        <FournisseurConfirmation>
          <EchecRappels />
          <Navigation />
        </FournisseurConfirmation>
      </FournisseurPieces>
    </ThemeAtelier>
  );
}

function Navigation() {
  const { apparence, couleurs } = useThemeAtelier();
  const nuit = apparence === 'nuit';
  // Icônes claires sur fond sombre, et l'inverse, quel que soit le réglage du téléphone.
  const icones = nuit ? 'light' : 'dark';
  const theme = nuit ? DarkTheme : DefaultTheme;

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);
  // Sauvegardes laissées par un arrêt brutal de l'appli.
  useEffect(() => fichiersSauvegarde.nettoyer(), []);
  // Photos retirées dont le délai d'« Annuler » n'a pas pu finir, et copies de travail.
  useEffect(() => {
    viderCachePhotos();
    void nettoyerPhotos();
  }, []);
  useEffect(() => {
    // Fond de la fenêtre, visible un instant derrière les écrans (clavier, changement d'écran).
    SystemUI.setBackgroundColorAsync(couleurs.fond).catch(() => {});
  }, [couleurs.fond]);
  // Batteries cachées : rien à rappeler, et le téléphone n'a pas à préparer de notifications.
  useEffect(() => (estVisible('batteries') ? suivreOuvertures() : undefined), []);
  // Cachée, la sauvegarde retire les rappels qu'une version précédente a pu planifier.
  useEffect(suivreOuverturesSauvegarde, []);

  return (
    <ThemeProvider
      value={{ ...theme, colors: { ...theme.colors, background: couleurs.fond, card: couleurs.surface, text: couleurs.texte } }}
    >
      <Stack screenOptions={{ headerShown: false, animation: 'none', contentStyle: { backgroundColor: couleurs.fond } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(onglets)" />
        <Stack.Protected guard={estVisible('calculateur')} redirectTo={PAGE_PLUS}>
          <Stack.Screen name="catalogue/[categorie]" />
          <Stack.Screen name="catalogue/piece/[id]" />
          <Stack.Screen name="catalogue/mes-pieces" />
          {/* Le glissement de retour de l'iPhone fermerait le formulaire sans demander. */}
          <Stack.Screen name="catalogue/ajouter" options={{ gestureEnabled: false }} />
          <Stack.Screen name="catalogue/modifier/[id]" options={{ gestureEnabled: false }} />
          <Stack.Screen name="build/[id]" />
        </Stack.Protected>
        <Stack.Protected guard={estVisible('atelier')} redirectTo={PAGE_PLUS}>
          <Stack.Screen name="quad/[id]/index" />
          <Stack.Screen name="quad/[id]/pesee" />
          {/* Un glissement quitterait les notes avant la fin de leur enregistrement. */}
          <Stack.Screen name="quad/[id]/notes" options={{ gestureEnabled: false }} />
          <Stack.Screen name="quad/[id]/historique" />
          <Stack.Screen name="quad/[id]/piece/[piece]" />
          <Stack.Screen name="quad/[id]/choisir/[role]" />
          <Stack.Screen name="quad/[id]/voir/[voir]" />
          {/* Un glissement fermerait ces saisies sans demander. */}
          <Stack.Screen name="quad/[id]/ajouter/[role]" options={{ gestureEnabled: false }} />
          <Stack.Screen name="quad/[id]/corriger/[piece]" options={{ gestureEnabled: false }} />
          <Stack.Screen name="quad/[id]/divers" options={{ gestureEnabled: false }} />
        </Stack.Protected>
        <Stack.Protected guard={estVisible('atelier') && estVisible('batteries')} redirectTo={PAGE_PLUS}>
          <Stack.Screen name="quad/[id]/batteries/index" />
          <Stack.Screen name="quad/[id]/batteries/choisir" />
        </Stack.Protected>
        <Stack.Protected guard={estVisible('batteries')} redirectTo={PAGE_PLUS}>
          <Stack.Screen name="batteries/ajouter" options={{ gestureEnabled: false }} />
          <Stack.Screen name="batteries/scanner" />
          <Stack.Screen name="batteries/marquer/[sens]" />
          <Stack.Screen name="batteries/planche/index" />
          <Stack.Screen name="batteries/planche/apercu" />
          <Stack.Screen name="batteries/[id]/index" />
          <Stack.Screen name="batteries/[id]/etat" />
          <Stack.Screen name="batteries/[id]/resistance/index" />
          <Stack.Screen name="batteries/[id]/resistance/ajouter" options={{ gestureEnabled: false }} />
          <Stack.Screen name="batteries/[id]/modifier" options={{ gestureEnabled: false }} />
        </Stack.Protected>
        <Stack.Protected guard={estVisible('sauvegarde')} redirectTo={PAGE_PLUS}>
          {/* Un glissement ne doit pas quitter un import en cours. */}
          <Stack.Screen name="sauvegarde/importer" options={{ gestureEnabled: false }} />
        </Stack.Protected>
        <Stack.Protected guard={__DEV__} redirectTo={PAGE_PLUS}>
          <Stack.Screen name="demonstration" />
        </Stack.Protected>
      </Stack>
      <OuvertureParRappel />
      <StatusBar style={icones} />
      <NavigationBar style={icones} />
    </ThemeProvider>
  );
}
