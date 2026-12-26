import Constants from 'expo-constants';
import { useFocusEffect } from 'expo-router';
import type { ParseKeys } from 'i18next';
import { useCallback, useRef, useState } from 'react';

import { chargerCatalogue } from '@/catalogue/chargeur';
import { ouvrirDonnees } from '@/donnees/ouverture';
import { lirePhotos } from '@/photos';
import type { Preparation, ResultatPreparation } from '@/sauvegarde/fichiers';
import { replanifierRappelSauvegarde } from '@/rappels/sauvegarde';
import { fichiersSauvegarde } from '@/sauvegarde/fichiersExpo';

/** Texte à afficher ; l'erreur du téléphone n'est jamais montrée. */
type Erreur = ParseKeys & `sauvegarde.${string}`;

export type Etape =
  | { nom: 'accueil'; erreur?: Erreur }
  | { nom: 'preparation' }
  /** Manques à lire avant le partage. */
  | { nom: 'incomplet'; preparation: Preparation; erreur?: Erreur }
  /** Affichée dès l'ouverture du partage : le pilote la trouve à son retour, même si le téléphone ne répond pas. */
  | { nom: 'arrivee'; preparation: Preparation; erreur?: Erreur };

/** Un catalogue illisible n'empêche pas de sauvegarder. */
function versionCatalogue(): string {
  try {
    return chargerCatalogue().versionCatalogue || 'inconnue';
  } catch {
    return 'inconnue';
  }
}

async function preparerFichier(): Promise<ResultatPreparation> {
  try {
    return await fichiersSauvegarde.preparer(await ouvrirDonnees(), {
      versionAppli: Constants.expoConfig?.version ?? 'inconnue',
      versionCatalogue: versionCatalogue(),
      photos: await lirePhotos(),
    });
  } catch (erreur) {
    return { etat: 'echec', erreur };
  }
}

/** Déroulé de l'export : préparer, montrer les manques, partager, puis demander si le fichier est arrivé (D32). */
export function useExport() {
  const [etape, setEtape] = useState<Etape>({ nom: 'accueil' });
  const courante = useRef<Preparation | null>(null);
  const dejaPartage = useRef(false);
  const enPreparation = useRef(false);
  const visite = useRef(0);

  /** Retour à l'accueil sans rien noter. Un fichier déjà partagé garde son délai. */
  const quitter = useCallback((erreur?: Erreur) => {
    if (courante.current) fichiersSauvegarde.abandonner(courante.current);
    courante.current = null;
    setEtape({ nom: 'accueil', erreur });
  }, []);

  useFocusEffect(
    useCallback(
      () => () => {
        visite.current++;
        // Pendant la préparation, il n'y a encore rien à abandonner : `preparer` le fait à la fin.
        if (!enPreparation.current) quitter();
      },
      [quitter],
    ),
  );

  const partager = async (preparation: Preparation) => {
    setEtape({ nom: 'arrivee', preparation });
    const { etat } = await fichiersSauvegarde.partager(preparation);
    // Écran quitté, ou réponse déjà donnée.
    if (courante.current !== preparation) return;
    if (etat === 'referme') {
      dejaPartage.current = true;
      setEtape({ nom: 'arrivee', preparation });
    } else if (etat === 'fichier_absent') {
      quitter();
      await preparer();
    } else if (etat === 'deja_en_cours') {
      setEtape({ nom: 'arrivee', preparation, erreur: 'sauvegarde.deja_en_cours' });
    } else if (dejaPartage.current) {
      setEtape({ nom: 'arrivee', preparation, erreur: 'sauvegarde.export.repartage_impossible' });
    } else if (preparation.manques.length > 0) {
      setEtape({ nom: 'incomplet', preparation, erreur: 'sauvegarde.export.partage_impossible' });
    } else {
      quitter('sauvegarde.export.partage_impossible');
    }
  };

  const preparer = async () => {
    if (enPreparation.current) return; // double appui
    enPreparation.current = true;
    setEtape({ nom: 'preparation' });
    const depart = visite.current;
    const resultat = await preparerFichier();
    enPreparation.current = false;
    if (depart !== visite.current) {
      if (resultat.etat === 'pret') fichiersSauvegarde.abandonner(resultat.preparation);
      quitter();
      return;
    }
    switch (resultat.etat) {
      case 'pret': {
        const { preparation } = resultat;
        courante.current = preparation;
        dejaPartage.current = false;
        if (preparation.manques.length > 0) setEtape({ nom: 'incomplet', preparation });
        else await partager(preparation);
        return;
      }
      case 'trop_gros':
        return quitter(resultat.cle);
      case 'partage_indisponible':
        return quitter('sauvegarde.export.partage_impossible');
      case 'deja_en_cours':
        return quitter('sauvegarde.deja_en_cours');
      case 'echec':
        return quitter('sauvegarde.export.echec');
    }
  };

  /** « Oui, il est enregistré » : seul endroit où la date est notée. Rend vrai si elle l'est. */
  const noter = async (preparation: Preparation): Promise<boolean> => {
    if (courante.current !== preparation) return false; // double appui
    try {
      await (await ouvrirDonnees()).reglages.ecrire('derniere_sauvegarde', preparation.exporteLe);
    } catch {
      if (courante.current === preparation) {
        setEtape({ nom: 'arrivee', preparation, erreur: 'sauvegarde.export.date_non_notee' });
      }
      return false;
    }
    // Échec sans message : il remplacerait « Sauvegarde notée ». La prochaine ouverture réessaie.
    void replanifierRappelSauvegarde().catch(() => {});
    if (courante.current !== preparation) return false;
    quitter();
    return true;
  };

  return { etape, preparer, partager, noter, quitter };
}
