import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';

/**
 * Revient au build depuis un choix, un divers ou un ajout, un ou deux niveaux plus haut. Sans effet si cet écran
 * est déjà fermé (retour du téléphone pendant l'enregistrement) : c'est le build qui se fermerait.
 */
export function useFermer() {
  const router = useRouter();
  const ouvert = useRef(false);
  useEffect(() => {
    ouvert.current = true;
    return () => {
      ouvert.current = false;
    };
  }, []);
  return useCallback(() => {
    if (ouvert.current) router.dismissAll();
  }, [router]);
}
