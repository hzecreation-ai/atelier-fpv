import { useFocusEffect } from 'expo-router';
import { createContext, use, useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import type { CategoriePiece } from '@/catalogue/schema';
import { ouvrirDonnees } from '@/donnees/ouverture';
import type { LigneBuild, LigneBuildPiece } from '@/donnees/types';
import type { BuildPret, PiecePrete, Pieces } from '@/pieces';

import { useConfirmation } from '../Confirmation';
import { usePieces } from '../pieces/usePieces';
import { remettreLigne } from './liste';
import { quantiteDe } from './roles';

interface Lu {
  build: LigneBuild;
  lignes: readonly LigneBuildPiece[];
}

export interface BuildOuvert {
  pieces: Pieces;
  ligneBuild: LigneBuild;
  /** Résolu une seule fois par changement ; le résumé et les résultats s'en servent aussi. */
  pret: BuildPret;
}

/** Une erreur porte la clé de son message. `absent` : supprimé, ou lien périmé. */
export type EtatBuild = 'chargement' | 'absent' | 'cat.erreur' | 'perso.erreur' | 'build.erreur' | BuildOuvert;

interface Partage {
  id: string;
  etat: EtatBuild;
  /** Nom à la première lecture : dit si le pilote l'a changé. */
  nomDepart?: string;
  /** Relit le build et ses lignes seulement. Ne lance jamais d'erreur : elle est dans l'état. */
  relire: () => Promise<void>;
  /** Relit aussi les pièces : après un ajout, ou pour « Réessayer ». */
  toutRelire: () => Promise<void>;
}

const Contexte = createContext<Partage | null>(null);

export function useBuild(): Partage {
  const partage = use(Contexte);
  if (!partage) throw new Error('useBuild hors de FournisseurBuild');
  return partage;
}

/** Build commun à ses écrans : un retour en arrière le montre aussitôt, à jour. */
export function FournisseurBuild({ id, children }: { id: string; children: ReactNode }) {
  const { etat: etatPieces, recharger } = usePieces();
  const [lecture, setLecture] = useState<Lu | 'chargement' | 'absent' | 'build.erreur'>('chargement');
  const [nomDepart, setNomDepart] = useState<string>();
  const derniere = useRef(0);

  const relire = useCallback(async () => {
    const numero = ++derniere.current;
    let lue: typeof lecture;
    try {
      const depots = await ouvrirDonnees();
      const build = await depots.builds.lire(id);
      if (build) setNomDepart((premier) => premier ?? build.nom);
      lue = build ? { build, lignes: await depots.builds.listerPieces(id) } : 'absent';
    } catch {
      lue = 'build.erreur';
    }
    // Une lecture plus récente est partie entre-temps : elle seule compte.
    if (numero === derniere.current) setLecture(lue);
  }, [id]);
  const toutRelire = useCallback(async () => {
    await Promise.all([relire(), recharger()]);
  }, [relire, recharger]);
  useFocusEffect(
    useCallback(() => {
      void relire();
    }, [relire]),
  );

  const etat = useMemo((): EtatBuild => {
    if (typeof lecture === 'string') return lecture;
    if (etatPieces === 'chargement') return etatPieces;
    if (etatPieces === 'erreur') return 'cat.erreur';
    // Avec les seules valeurs du catalogue, une correction du pilote serait ignorée sans le dire.
    if (!etatPieces.pilote) return 'perso.erreur';
    const { pieces } = etatPieces;
    return { pieces, ligneBuild: lecture.build, pret: pieces.resoudre(lecture.build, lecture.lignes) };
  }, [lecture, etatPieces]);

  const partage = useMemo(
    () => ({ id, etat, nomDepart, relire, toutRelire }),
    [id, etat, nomDepart, relire, toutRelire],
  );
  return <Contexte value={partage}>{children}</Contexte>;
}

/** Une écriture à la fois ; un échec est dit à l'écran, qui garde ce qu'il montrait. */
export function useEcriture() {
  const [echec, setEchec] = useState(false);
  const enCours = useRef(false);
  /**
   * `ensuite` : ferme l'écran. Un second appui est alors sans effet : il ferait deux retours en arrière.
   * Elle rend `false` si l'écran reste.
   */
  const ecrire = useCallback(async (operation: () => Promise<void>, ensuite?: () => void | false) => {
    if (enCours.current) return;
    enCours.current = true;
    setEchec(false);
    try {
      await operation();
    } catch {
      setEchec(true);
      enCours.current = false;
      return;
    }
    if (!ensuite || ensuite() === false) enCours.current = false;
  }, []);
  return { echec, ecrire, enCours: useCallback(() => enCours.current, []) };
}

/** Pose et retrait d'une pièce, avec « Annuler » (D19 : chaque geste est écrit aussitôt). */
export function useGestesBuild() {
  const { t } = useTranslation();
  const { id, relire } = useBuild();
  const confirmer = useConfirmation();

  const remettre = (ligne: LigneBuildPiece) => async () => {
    await remettreLigne(ligne);
    await relire();
  };
  return {
    /** `ancienne` : ligne remplacée, s'il y en a une. */
    poser: async (role: CategoriePiece, reference: PiecePrete['reference']) => {
      await (await ouvrirDonnees()).builds.poserPiece(id, { role, ...reference, quantite: quantiteDe(role) });
      await relire();
    },
    retirer: async (ligne: LigneBuildPiece) => {
      await (await ouvrirDonnees()).builds.retirerPiece(ligne.id);
      await relire();
    },
    /** À appeler une fois l'écran fermé : la confirmation se pose sur le build. */
    direRemplacee: (role: CategoriePiece, ancienne: LigneBuildPiece) => confirmer(t(`build.remplace.${role}`), remettre(ancienne)),
    direRetiree: (ligne: LigneBuildPiece, { resteEnQuittant = false } = {}) =>
      confirmer(t(`build.retire.${ligne.role}`), remettre(ligne), { lecture: t('build.retire.annuler.a11y'), resteEnQuittant }),
  };
}
