import { Redirect } from 'expo-router';
import type { ReactNode } from 'react';

import { ErreurLecture } from '../catalogue/ErreurLecture';
import { Ecran } from '../composants/Ecran';
import { LISTE_BUILDS } from './navigation';
import { useBuild, type BuildOuvert } from './useBuild';

/**
 * Attend le build, puis montre `children`. Erreur : son message et « Réessayer », jamais un build affiché
 * avec les seules valeurs du catalogue. `retour` : barre du haut pendant l'attente ou l'erreur.
 */
export function EcranBuild({ retour, children }: { retour: ReactNode; children: (ouvert: BuildOuvert) => ReactNode }) {
  const { etat, toutRelire } = useBuild();
  if (typeof etat === 'object') return children(etat);
  if (etat === 'absent') return <Redirect href={LISTE_BUILDS} />;
  return (
    <Ecran sansOnglets retour={retour}>
      {etat !== 'chargement' && <ErreurLecture cle={etat} onReessayer={() => void toutRelire()} />}
    </Ecran>
  );
}
