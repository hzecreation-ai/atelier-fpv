import { useIsFocused } from 'expo-router';
import { useEffect } from 'react';
import { BackHandler } from 'react-native';

/**
 * Bouton retour du téléphone, repris par l'écran tant qu'il est au premier plan. Une notification touchée peut poser
 * un autre écran dessus : c'est alors à lui de répondre. `undefined` : retour normal.
 */
export function useRetourTelephone(action: (() => void) | undefined): void {
  const devant = useIsFocused();
  useEffect(() => {
    if (!devant || !action) return;
    const ecoute = BackHandler.addEventListener('hardwareBackPress', () => {
      action();
      return true;
    });
    return () => ecoute.remove();
  });
}
