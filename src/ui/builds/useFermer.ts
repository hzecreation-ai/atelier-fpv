import { useNavigation, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';

/** Dit si l'écran existe encore : un retour du téléphone a pu le fermer pendant un enregistrement. */
export function useEncoreOuvert(): () => boolean {
  const ouvert = useRef(false);
  useEffect(() => {
    ouvert.current = true;
    return () => {
      ouvert.current = false;
    };
  }, []);
  return useCallback(() => ouvert.current, []);
}

/**
 * Revient au build depuis un choix, un divers ou un ajout, un ou deux niveaux plus haut ; à la validation en quad si
 * le choix en vient, avec le nom et la date déjà saisis. Sans effet si cet écran est déjà fermé : c'est le build qui
 * se fermerait.
 */
export function useFermer() {
  const router = useRouter();
  const navigation = useNavigation();
  const encoreOuvert = useEncoreOuvert();
  return useCallback(() => {
    if (!encoreOuvert()) return;
    const routes = navigation.getState()?.routes ?? [];
    const validation = routes.findLastIndex(({ name }) => name === 'valider');
    if (validation === -1) router.dismissAll();
    else router.dismiss(routes.length - 1 - validation);
  }, [router, navigation, encoreOuvert]);
}
