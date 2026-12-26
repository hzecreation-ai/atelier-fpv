import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { replanifierRappels } from '@/rappels';
import { type Autorisation, demanderAutorisation, lireAutorisation } from '@/rappels/autorisation';

/** Autorisation des notifications, relue au retour dans l'appli. `null` : pas encore lue, ou illisible. */
export function useAutorisation() {
  const [autorisation, setAutorisation] = useState<Autorisation | null>(null);

  useEffect(() => {
    let present = true;
    const lire = () =>
      void lireAutorisation().then(
        (lue) => present && setAutorisation(lue),
        () => {},
      );
    lire();
    const ecoute = AppState.addEventListener('change', (etat) => {
      if (etat === 'active') lire();
    });
    return () => {
      present = false;
      ecoute.remove();
    };
  }, []);

  const demander = async () => {
    try {
      setAutorisation(await demanderAutorisation());
      await replanifierRappels();
    } catch {
      // Le bouton reste : le pilote peut réessayer, ou les rappels suivront à la prochaine ouverture.
    }
  };
  return { autorisation, demander };
}
