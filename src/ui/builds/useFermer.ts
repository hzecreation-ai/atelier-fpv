import { useRouter } from 'expo-router';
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
 * Revient au build depuis un choix, un divers ou un ajout, un ou deux niveaux plus haut. Sans effet si cet écran
 * est déjà fermé : c'est le build qui se fermerait.
 */
export function useFermer() {
  const router = useRouter();
  const encoreOuvert = useEncoreOuvert();
  return useCallback(() => {
    if (encoreOuvert()) router.dismissAll();
  }, [router, encoreOuvert]);
}
