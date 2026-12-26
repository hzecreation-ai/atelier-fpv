import { useNavigation } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo } from 'react-native';

import { creerPdf, imprimerPdf, partagerPdf } from '@/qr/pdfExpo';
import { creerPlanche, type Etiquette } from '@/qr/planche';

import { compter } from './caracteristiques';

interface Action {
  suite: (uri: string) => Promise<void>;
  /** Message si le PDF est créé mais que la suite échoue. */
  echec: 'bat.planche.partage_impossible' | 'bat.planche.impression_impossible';
}
const PARTAGE: Action = { suite: partagerPdf, echec: 'bat.planche.partage_impossible' };
const IMPRESSION: Action = { suite: imprimerPdf, echec: 'bat.planche.impression_impossible' };

/** Crée le PDF à la demande, puis le partage ou l'imprime. `echec` : son message, et de quoi refaire la même action. */
export function usePdf(etiquettes: readonly Etiquette[]) {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [enCours, setEnCours] = useState(false);
  const [echec, setEchec] = useState<{ action: Action; texte: string }>();
  const occupe = useRef(false);

  const lancer = async (action: Action) => {
    if (occupe.current) return; // double appui
    occupe.current = true;
    setEnCours(true);
    setEchec(undefined);
    let cle: Action['echec'] | 'bat.planche.erreur' = 'bat.planche.erreur';
    try {
      const uri = await creerPdf(
        creerPlanche(etiquettes, {
          titre: t('bat.planche.pdf_titre', compter(etiquettes.length)),
          decoupe: t('bat.planche.decoupe'),
          trait: t('bat.planche.pdf_trait'),
        }),
      );
      // Aperçu quitté pendant la création : aucune fenêtre ne s'ouvre par-dessus un autre écran.
      cle = action.echec;
      if (navigation.isFocused()) await action.suite(uri);
    } catch {
      const texte = t(cle);
      setEchec({ action, texte });
      AccessibilityInfo.announceForAccessibility(texte);
    }
    occupe.current = false;
    setEnCours(false);
  };
  return {
    enCours,
    partager: () => void lancer(PARTAGE),
    imprimer: () => void lancer(IMPRESSION),
    echec: echec && { texte: echec.texte, reessayer: () => void lancer(echec.action) },
  };
}
