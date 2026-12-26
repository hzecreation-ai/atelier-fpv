import { Redirect, useRouter } from 'expo-router';
import { useCallback, useEffect, useState, type ReactNode } from 'react';

import { ErreurLecture } from '../catalogue/ErreurLecture';
import { Ecran } from '../composants/Ecran';
import { lienQuad, LISTE_QUADS } from './navigation';
import { lireQuad, type QuadAvecPieces } from './quads';
import { useLecture } from './useLecture';

interface Props {
  id: string;
  /** Barre du haut pendant l'attente ou l'erreur. */
  retour: ReactNode;
  /** Garde la première lecture : une saisie en part, une relecture ne doit pas la fermer. */
  saisie?: boolean;
  children: (lu: QuadAvecPieces) => ReactNode;
}

/** Attend le quad, puis montre `children`. Quad supprimé ou lien périmé : retour à la liste. */
export function EcranQuad({ id, retour, saisie = false, children }: Props) {
  const { etat, relire } = useLecture(useCallback(() => lireQuad(id), [id]));
  const [depart, setDepart] = useState<{ lu: QuadAvecPieces | null }>();
  if (depart === undefined && typeof etat === 'object') setDepart(etat);
  const montre = saisie && depart ? depart : etat;
  if (typeof montre === 'object') return montre.lu ? children(montre.lu) : <Redirect href={LISTE_QUADS} />;
  return (
    <Ecran sansOnglets retour={retour}>
      {montre === 'erreur' && <ErreurLecture cle="quad.erreur" onReessayer={() => void relire()} />}
    </Ecran>
  );
}

/** La pièce n'est plus sur la fiche : y revenir, sans en ouvrir une deuxième. */
export function RetourFiche({ id }: { id: string }) {
  const router = useRouter();
  useEffect(() => router.dismissTo(lienQuad(id)), [router, id]);
  return null;
}
