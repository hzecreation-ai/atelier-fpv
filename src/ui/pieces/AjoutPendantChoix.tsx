import { useState } from 'react';

import type { CategoriePiece } from '@/catalogue/schema';
import type { PieceAjoutee, Pieces } from '@/pieces';

import { lireBrouillon } from '../brouillon';
import { Formulaire } from './Formulaire';
import { pieceAjoutee, SAISIE_VIDE, schemaSaisie } from './saisie';

/** Le même que depuis le catalogue : une saisie interrompue se retrouve d'un côté comme de l'autre (ADR 0013). */
const CLE_BROUILLON = 'brouillon.piece.ajout';

interface Props {
  pieces: Pieces;
  role: CategoriePiece;
  /** Texte cherché, repris tel que tapé. */
  nom: string;
  /**
   * Ajoute la pièce et la pose, ensemble. Sa catégorie a pu changer dans le formulaire : elle ne va que dans son
   * propre rôle. Rend ce qu'il reste à faire une fois enregistré.
   */
  enregistrer: (piece: PieceAjoutee) => Promise<() => void>;
  onAbandon: () => void;
}

/** Ajout d'une pièce pendant le choix d'un build ou d'un quad : elle est aussitôt posée. */
export function AjoutPendantChoix({ pieces, role, nom, enregistrer, onAbandon }: Props) {
  const [brouillon, setBrouillon] = useState(() => lireBrouillon(CLE_BROUILLON, schemaSaisie)?.saisie);
  return (
    <Formulaire
      // Un brouillon abandonné laisse la place au formulaire demandé.
      key={brouillon ? 'brouillon' : 'neuf'}
      depart={{ ...SAISIE_VIDE, nom, categorie: role }}
      brouillon={brouillon}
      cleBrouillon={CLE_BROUILLON}
      pieces={pieces}
      poidsActif={!brouillon && nom.trim() !== ''}
      onEnregistrer={(saisie, controle) => enregistrer(pieceAjoutee(saisie, controle))}
      onAbandon={() => (brouillon && nom.trim() !== '' ? setBrouillon(undefined) : onAbandon())}
    />
  );
}
