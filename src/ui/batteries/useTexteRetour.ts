import { useRoute } from 'expo-router';
import { useNavigationState } from 'expo-router/react-navigation';
import { useTranslation } from 'react-i18next';

/** Bouton retour : « Batteries », ou « Retour » si un rappel a ouvert l'écran par-dessus autre chose. */
export function useTexteRetour(): string {
  const { t } = useTranslation();
  const { key } = useRoute();
  const dessous = useNavigationState(({ routes }) => routes[routes.findIndex((route) => route.key === key) - 1]?.name);
  return t(dessous === undefined || dessous === '(onglets)' ? 'bat.liste.titre' : 'cal.nav.retour');
}
