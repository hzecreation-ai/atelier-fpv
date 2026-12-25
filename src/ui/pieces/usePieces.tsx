import { useFocusEffect } from 'expo-router';
import { createContext, use, useCallback, useMemo, useRef, useState, type ReactNode } from 'react';

import { chargerCatalogue, type Catalogue } from '@/catalogue/chargeur';
import type { Depots } from '@/donnees/depots';
import { ouvrirDonnees } from '@/donnees/ouverture';
import { chargerPieces, type Pieces } from '@/pieces';

export interface PiecesLues {
  catalogue: Catalogue;
  pieces: Pieces;
  /** Faux : base illisible. Le catalogue est montré seul, sans les pièces ni les corrections du pilote. */
  pilote: boolean;
}

/** `chargement` : première lecture, trop brève pour un indicateur. `erreur` : catalogue illisible. */
export type EtatPieces = 'chargement' | 'erreur' | PiecesLues;

interface Partage {
  etat: EtatPieces;
  /** Relit tout ; à appeler après chaque écriture. Ne lance jamais d'erreur : elle est dans l'état. */
  recharger: () => Promise<void>;
}

const Contexte = createContext<Partage>({ etat: 'chargement', recharger: async () => {} });

const SANS_PILOTE = { piecesPerso: { lireToutes: async () => [] } } as unknown as Pick<Depots, 'piecesPerso'>;

async function lire(): Promise<EtatPieces> {
  let catalogue: Catalogue;
  try {
    catalogue = chargerCatalogue();
  } catch {
    return 'erreur';
  }
  try {
    return { catalogue, pieces: await chargerPieces(await ouvrirDonnees(), catalogue), pilote: true };
  } catch {
    return { catalogue, pieces: await chargerPieces(SANS_PILOTE, catalogue), pilote: false };
  }
}

/** Pièces communes à tous les écrans : un retour en arrière les montre aussitôt, à jour. */
export function FournisseurPieces({ children }: { children: ReactNode }) {
  const [etat, setEtat] = useState<EtatPieces>('chargement');
  const derniere = useRef(0);
  const recharger = useCallback(async () => {
    const numero = ++derniere.current;
    const lu = await lire();
    // Une lecture plus récente est partie entre-temps : elle seule compte.
    if (numero === derniere.current) setEtat(lu);
  }, []);
  const partage = useMemo(() => ({ etat, recharger }), [etat, recharger]);
  return <Contexte value={partage}>{children}</Contexte>;
}

/** Catalogue, pièces ajoutées et corrections, relus chaque fois que l'écran s'ouvre ou revient. */
export function usePieces(): Partage {
  const partage = use(Contexte);
  const { recharger } = partage;
  useFocusEffect(
    useCallback(() => {
      void recharger();
    }, [recharger]),
  );
  return partage;
}
