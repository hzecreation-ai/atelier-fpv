import { useRouter, type Href } from 'expo-router';

/**
 * Revient à l'écran précédent, tel qu'il était (recherche, défilement), comme le bouton du téléphone.
 * Écran ouvert par un lien, sans rien derrière lui : va à `aDefaut`.
 */
export function useRetour(aDefaut: Href) {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace(aDefaut));
}
