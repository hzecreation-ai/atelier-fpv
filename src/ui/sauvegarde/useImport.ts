import { useCallback, useEffect, useRef, useState } from 'react';

import { ouvrirDonnees } from '@/donnees/ouverture';
import { importerPhotos } from '@/photos';
import { noterImport, replanifierRappels } from '@/rappels';
import { replanifierRappelSauvegarde } from '@/rappels/sauvegarde';
import type { EtatsCompares } from '@/sauvegarde/etats';
import { importerSauvegarde } from '@/sauvegarde/import';

import { effacerBrouillons } from '../brouillon';
import { deposerFichier, fichierDepose, type FichierChoisi, type FichierLu } from './fichierChoisi';

export interface Bilan {
  fichier: FichierLu;
  /** `null` : états de ce téléphone illisibles, rien n'a pu être comparé. */
  etats: EtatsCompares | null;
  /** Ce téléphone en savait plus que le fichier : sauvegarde à refaire. */
  infosGardees: boolean;
  /** Photos du fichier que ce téléphone n'a pas gardées. */
  photosPerdues: number;
  /** Une batterie encore utilisée est marquée chargée : elle a besoin d'un rappel. */
  chargee: boolean;
}

export type EtapeImport =
  | { nom: 'refus'; cle: Extract<FichierChoisi, { etat: 'refuse' }>['cle'] }
  | { nom: 'confirmation' | 'import' | 'echec'; fichier: FichierLu }
  | { nom: 'bilan'; bilan: Bilan };

const premiereEtape = (choix: FichierChoisi): EtapeImport =>
  choix.etat === 'refuse' ? { nom: 'refus', cle: choix.cle } : { nom: 'confirmation', fichier: choix };

/** Seul endroit qui remplace les données du pilote. Lève une erreur si rien n'a été remplacé. */
async function remplacer(fichier: FichierLu): Promise<Bilan> {
  const { analyse, comparaison } = fichier;
  const { photos, donnees } = analyse.sauvegarde;
  let photosPerdues = 0;
  let chargee = false;
  const { etats, infosGardees } = await importerPhotos(photos, async (cheminsPhotos) => {
    photosPerdues = [...cheminsPhotos.values()].filter((chemin) => chemin === null).length;
    const importees = await importerSauvegarde(await ouvrirDonnees(), analyse, {
      cheminsPhotos,
      maintenant: new Date().toISOString(),
      piloteAvertiBaseIllisible: comparaison.situation === 'base_illisible',
    });
    const gardes = new Map(importees.etats?.gardes.map(({ id, ici }) => [id, ici]));
    // État d'après l'import : celui de ce téléphone quand il est plus grave que celui du fichier.
    const batteries = donnees.batteries.map(({ id, etat, chargee_depuis }) => ({ id, etat: gardes.get(id) ?? etat, chargee_depuis }));
    chargee =
      importees.chargesGardees.length > 0 ||
      batteries.some(({ etat, chargee_depuis }) => chargee_depuis !== null && etat !== 'retiree');
    // Dès que la base est écrite, sans attendre le rangement des photos (ticket 052).
    noterImport(batteries);
    // Échec sans message : les rappels sont refaits à la prochaine ouverture de l'appli.
    void replanifierRappels().catch(() => {});
    void replanifierRappelSauvegarde().catch(() => {});
    return importees;
  });
  // Après la réussite seulement, et même si la page a été fermée entre-temps.
  effacerBrouillons();
  return { fichier, etats, infosGardees, photosPerdues, chargee };
}

/** Déroulé de l'import : confirmer, remplacer, puis dire ce qui s'est passé. `null` : aucun fichier choisi. */
export function useImport() {
  const [etape, setEtape] = useState<EtapeImport | null>(() => {
    const choix = fichierDepose();
    return choix && premiereEtape(choix);
  });
  const occupe = useRef(false);
  // Le fichier peut être gros : il n'est pas gardé en mémoire après la page.
  useEffect(() => () => deposerFichier(null), []);

  const ouvrir = useCallback((choix: FichierChoisi) => setEtape(premiereEtape(choix)), []);

  const importer = async (fichier: FichierLu) => {
    if (occupe.current) return; // double appui
    occupe.current = true;
    setEtape({ nom: 'import', fichier });
    try {
      setEtape({ nom: 'bilan', bilan: await remplacer(fichier) });
    } catch {
      setEtape({ nom: 'echec', fichier });
    }
    occupe.current = false;
  };

  return { etape, ouvrir, importer };
}
