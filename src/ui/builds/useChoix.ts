import { useRouter } from 'expo-router';
import { useCallback } from 'react';

import type { CategoriePiece } from '@/catalogue/schema';
import type { BuildPret, PiecePrete } from '@/pieces';

import { useEcriture, useGestesBuild } from './useBuild';

/** Choisir ou retirer la pièce d'un rôle, puis revenir au build, avec « Annuler » s'il y en avait une. */
export function useChoix(pret: BuildPret, role: CategoriePiece) {
  const router = useRouter();
  const { echec, ecrire } = useEcriture();
  const { poser, retirer, direRemplacee, direRetiree } = useGestesBuild();
  const actuelle = pret.lignes.find(({ ligne }) => ligne.role === role);

  // Tous les écrans de choix sont au-dessus du build, un ou deux niveaux plus haut.
  const fermer = useCallback(() => router.dismissAll(), [router]);
  const choisir = useCallback(
    ({ piece, reference }: PiecePrete) => {
      if (piece.id === actuelle?.prete?.piece.id) return fermer();
      void ecrire(
        () => poser(role, reference),
        () => {
          fermer();
          if (actuelle) direRemplacee(role, actuelle.ligne);
        },
      );
    },
    [actuelle, role, ecrire, poser, direRemplacee, fermer],
  );
  const retirerPiece = () => {
    if (!actuelle) return;
    void ecrire(
      () => retirer(actuelle.ligne),
      () => {
        fermer();
        direRetiree(actuelle.ligne);
      },
    );
  };
  return { actuelle, choisir, retirer: retirerPiece, echec };
}
