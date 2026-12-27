import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { ouvrirDonnees } from '@/donnees/ouverture';
import { lirePhotos } from '@/photos';
import { comparerSauvegarde } from '@/sauvegarde/comparaison';
import { compter, estVide } from '@/sauvegarde/comptes';
import { fichiersSauvegarde } from '@/sauvegarde/fichiersExpo';
import type { AnalyseValide } from '@/sauvegarde/import';

import { compterBrouillons } from '../brouillon';
import type { FichierChoisi, FichierLu } from './fichierChoisi';

/** Base illisible : `null`, le pilote en sera averti. */
async function lireTelephone() {
  try {
    return await (await ouvrirDonnees()).sauvegarde.lireTout();
  } catch {
    return null;
  }
}

/** Lecture impossible : aucune photo n'est nommée, l'import reste possible. */
async function lirePhotosDuTelephone(): Promise<ReadonlyMap<string, string>> {
  try {
    return await lirePhotos();
  } catch {
    return new Map();
  }
}

async function comparer(analyse: AnalyseValide): Promise<FichierLu> {
  const photos = await lirePhotosDuTelephone();
  const contenu = await lireTelephone();
  const { donnees, exporteLe } = analyse.sauvegarde;
  return {
    etat: 'lu',
    analyse,
    comparaison: comparerSauvegarde(contenu, analyse, photos),
    ici: contenu && compter(contenu),
    fichier: compter(donnees),
    vide: estVide(donnees),
    dateFuture: Date.parse(exporteLe) > Date.now(),
    brouillons: compterBrouillons(),
  };
}

async function lireFichier(): Promise<FichierChoisi | 'annule' | 'deja_en_cours'> {
  const choix = await fichiersSauvegarde.choisir();
  switch (choix.etat) {
    case 'annule':
    case 'deja_en_cours':
      return choix.etat;
    case 'refuse':
      return { etat: 'refuse', cle: choix.refus };
    case 'echec':
      return { etat: 'refuse', cle: 'sauvegarde.import.lecture_impossible' };
    case 'lu':
      return comparer(choix.analyse);
  }
}

/** Choix d'un fichier à importer. N'écrit rien dans la base. */
export function useChoixFichier() {
  const [enLecture, setEnLecture] = useState(false);
  const [dejaEnCours, setDejaEnCours] = useState(false);
  const occupe = useRef(false);
  const visite = useRef(0);
  useFocusEffect(useCallback(() => () => void visite.current++, []));

  /** `null` : rien à faire, l'écran a été quitté, un choix est déjà ouvert ou une autre opération n'est pas finie. */
  const choisir = async (): Promise<FichierChoisi | 'annule' | null> => {
    if (occupe.current) return null; // double appui
    occupe.current = true;
    const depart = visite.current;
    setDejaEnCours(false);
    setEnLecture(true);
    const resultat = await lireFichier();
    occupe.current = false;
    setEnLecture(false);
    if (depart !== visite.current) return null;
    if (resultat !== 'deja_en_cours') return resultat;
    setDejaEnCours(true);
    return null;
  };

  return { enLecture, dejaEnCours, choisir };
}
