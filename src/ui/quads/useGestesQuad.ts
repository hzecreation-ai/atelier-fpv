import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import type { Changement } from '@/quads/changements';

import { useEcriture } from '../builds/useBuild';
import { useEncoreOuvert } from '../builds/useFermer';
import { useConfirmation } from '../Confirmation';
import { cleChangement } from './historique';
import { lienQuad } from './navigation';
import { annulerChangement, prevenirQuads } from './quads';

/** Dit un changement pendant 6 s, avec « Annuler » si l'ancienne pièce peut revenir. */
export function useDireChangement() {
  const { t } = useTranslation();
  const confirmer = useConfirmation();
  return useCallback(
    (changement: Changement) => {
      const { annulation, avant, apres } = changement;
      confirmer(
        t(cleChangement(changement)) as string,
        annulation ? () => annulerChangement(annulation) : undefined,
        avant && !apres ? { lecture: t('build.retire.annuler.a11y') } : {},
      );
    },
    [t, confirmer],
  );
}

/** Revient à la fiche, d'où qu'on soit. Sans effet si le téléphone a déjà fermé cet écran ; la fiche est relue. */
export function useFermerQuad(id: string) {
  const router = useRouter();
  const encoreOuvert = useEncoreOuvert();
  return useCallback(() => {
    if (encoreOuvert()) router.dismissTo(lienQuad(id));
    prevenirQuads();
  }, [router, encoreOuvert, id]);
}

/** Un geste sur la fiche, fait depuis un autre écran : une seule écriture, puis retour à la fiche, qui le dit. */
export function useGesteQuad(id: string) {
  const { echec, enCours, ecrire } = useEcriture();
  const fermer = useFermerQuad(id);
  const dire = useDireChangement();
  /** `geste` rend le changement à dire, ou rien pour une correction. */
  const faire = useCallback(
    (geste: () => Promise<Changement | void>) => {
      let changement: Changement | void;
      void ecrire(
        async () => {
          changement = await geste();
        },
        () => {
          fermer();
          if (changement) dire(changement);
        },
      );
    },
    [ecrire, fermer, dire],
  );
  return { echec, enCours, faire };
}
