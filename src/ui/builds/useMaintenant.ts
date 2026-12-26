import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { minuit } from './dates';

/** Date du téléphone, mise à jour à minuit et au retour dans l'appli : « aujourd'hui » devient « hier ». */
export function useMaintenant(): Date {
  const [maintenant, setMaintenant] = useState(() => new Date());
  useEffect(() => {
    const actualiser = () => setMaintenant(new Date());
    const minuterie = setTimeout(actualiser, minuit(maintenant, 1) - maintenant.getTime());
    // Les minuteries dorment avec le téléphone.
    const ecoute = AppState.addEventListener('change', (etat) => {
      if (etat === 'active') actualiser();
    });
    return () => {
      clearTimeout(minuterie);
      ecoute.remove();
    };
  }, [maintenant]);
  return maintenant;
}
