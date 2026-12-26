/**
 * Saisie en cours d'un formulaire, gardée sur le téléphone jusqu'à l'enregistrement ou l'abandon (ADR 0013).
 * Elle est dans le stockage clé-valeur, hors de la base et de la sauvegarde.
 */
import Storage from 'expo-sqlite/kv-store';
import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import type { ZodType } from 'zod';

/** À augmenter si la forme d'une saisie change : les anciens brouillons sont alors effacés. */
const VERSION = 1;
const DELAI_MS = 300;

/** Aucune erreur de stockage n'est montrée : la saisie reste à l'écran. */
function tenter<T>(operation: () => T): T | undefined {
  try {
    return operation();
  } catch {
    return undefined;
  }
}

const effacer = (cle: string) => tenter(() => Storage.removeItemSync(cle));

const PREFIXE = 'brouillon.';
/** Une clé par formulaire : l'ajout, ou l'élément modifié. */
const PREFIXES = { batteries: `${PREFIXE}batterie.`, pieces: `${PREFIXE}piece.` } as const;
const clesDe = (prefixe: string) => (tenter(() => Storage.getAllKeysSync()) ?? []).filter((cle) => cle.startsWith(prefixe));

export const cleBrouillonBatterie = (id: string) => PREFIXES.batteries + id;
/** Après une suppression réussie. */
export const effacerBrouillonBatterie = (id: string) => effacer(cleBrouillonBatterie(id));

/** Saisies en cours, à annoncer avant un import. Un nouveau formulaire doit y ajouter sa sorte. */
export type NombreBrouillons = Record<keyof typeof PREFIXES, number>;
export const compterBrouillons = (): NombreBrouillons => ({
  batteries: clesDe(PREFIXES.batteries).length,
  pieces: clesDe(PREFIXES.pieces).length,
});
/** Après un import réussi : une saisie peut porter sur un élément qui n'existe plus. */
export const effacerBrouillons = () => clesDe(PREFIXE).forEach(effacer);

export interface Brouillon<S> {
  saisie: S;
  /** Ce que montrait le formulaire avant toute saisie ; absent des brouillons écrits avant cet ajout. */
  depart?: S;
}

/** `undefined` s'il n'y en a pas ; illisible ou d'une autre version, il est effacé. */
export function lireBrouillon<S>(cle: string, schema: ZodType<S>): Brouillon<S> | undefined {
  const texte = tenter(() => Storage.getItemSync(cle));
  if (!texte) return undefined;
  const contenu = tenter(() => JSON.parse(texte) as { version?: unknown; saisie?: unknown; depart?: unknown } | null);
  const lecture = contenu?.version === VERSION ? schema.safeParse(contenu.saisie) : undefined;
  if (lecture?.success) return { saisie: lecture.data, depart: schema.safeParse(contenu?.depart).data };
  effacer(cle);
  return undefined;
}

/**
 * Écrit la saisie 300 ms après la dernière frappe, et aussitôt quand l'appli passe en arrière-plan.
 * `depart` : valeurs à l'ouverture, gardées avec elle pour savoir, à la reprise, ce que le pilote a changé.
 * `saisie` vide : rien à garder, le brouillon est effacé. Rend la fonction qui l'efface pour de bon, à appeler
 * après un enregistrement réussi ou un abandon.
 */
export function useBrouillon<S>(cle: string, saisie: S | undefined, depart: S): () => void {
  const aEcrire = useRef<S | undefined>(undefined);
  const termine = useRef(false);
  const aLOuverture = useRef(depart);

  const ecrire = useCallback(() => {
    if (termine.current) return;
    const contenu = aEcrire.current;
    if (contenu === undefined) effacer(cle);
    else tenter(() => Storage.setItemSync(cle, JSON.stringify({ version: VERSION, saisie: contenu, depart: aLOuverture.current })));
  }, [cle]);

  useEffect(() => {
    aEcrire.current = saisie;
    const minuterie = setTimeout(ecrire, DELAI_MS);
    return () => clearTimeout(minuterie);
  }, [saisie, ecrire]);

  useEffect(() => {
    const ecoute = AppState.addEventListener('change', (etat) => {
      if (etat !== 'active') ecrire();
    });
    return () => {
      ecoute.remove();
      ecrire();
    };
  }, [ecrire]);

  return useCallback(() => {
    termine.current = true;
    effacer(cle);
  }, [cle]);
}
