import { useCallback, type ReactNode } from 'react';

import type { CategoriePiece } from '@/catalogue/schema';
import { ouvrirDonnees } from '@/donnees/ouverture';
import { monterPiece } from '@/quads/changements';
import type { PiecePrete, Pieces } from '@/pieces';

import { ErreurLecture } from '../catalogue/ErreurLecture';
import { Ecran } from '../composants/Ecran';
import { usePieces } from '../pieces/usePieces';
import { useGesteQuad } from './useGestesQuad';

/** Monte une pièce, à la place de `montee` s'il y en a une. La même pièce est acceptée : c'est une pièce neuve identique. */
export function useMonter(id: string, role: CategoriePiece, montee?: string) {
  const { echec, faire } = useGesteQuad(id);
  const monter = useCallback(
    ({ reference }: PiecePrete) => faire(async () => monterPiece(await ouvrirDonnees(), id, role, reference, montee)),
    [faire, id, role, montee],
  );
  return { echec, monter };
}

/** Geste proposé, en titre de la liste et sur le bouton d'une pièce. Le quad dit « batterie prévue », le build « la batterie ». */
export function cleChoix(role: CategoriePiece, remplace: boolean) {
  if (remplace) return `quad.remplacer.${role}` as const;
  return role === 'batterie' ? 'quad.choisir.batterie' : (`build.choix.titre.${role}` as const);
}

/** Attend les pièces, corrections du pilote comprises : sans elles, la copie serait fausse. */
export function AvecPieces({ retour, children }: { retour: ReactNode; children: (pieces: Pieces) => ReactNode }) {
  const { etat, recharger } = usePieces();
  if (typeof etat === 'object' && etat.pilote) return children(etat.pieces);
  return (
    <Ecran sansOnglets retour={retour}>
      {etat !== 'chargement' && (
        <ErreurLecture cle={etat === 'erreur' ? 'cat.erreur' : 'perso.erreur'} onReessayer={() => void recharger()} />
      )}
    </Ecran>
  );
}
