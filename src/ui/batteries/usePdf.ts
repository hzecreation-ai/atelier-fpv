import { useNavigation } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { creerPdf, imprimerPdf, partagerPdf } from '@/qr/pdfExpo';
import { creerPlanche, type Etiquette } from '@/qr/planche';

import { compter } from './caracteristiques';

type Suite = (uri: string) => Promise<void>;

/** Crée le PDF à la demande, puis le partage ou l'imprime. `reessayer` n'existe qu'après un échec, et refait la même chose. */
export function usePdf(etiquettes: readonly Etiquette[]) {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [enCours, setEnCours] = useState(false);
  const [echec, setEchec] = useState<Suite>();
  const occupe = useRef(false);

  const lancer = async (suite: Suite) => {
    if (occupe.current) return; // double appui
    occupe.current = true;
    setEnCours(true);
    setEchec(undefined);
    try {
      const uri = await creerPdf(
        creerPlanche(etiquettes, {
          titre: t('bat.planche.pdf_titre', compter(etiquettes.length)),
          decoupe: t('bat.planche.decoupe'),
          trait: t('bat.planche.pdf_trait'),
        }),
      );
      // Aperçu quitté pendant la création : aucune fenêtre ne s'ouvre par-dessus un autre écran.
      if (navigation.isFocused()) await suite(uri);
    } catch {
      setEchec(() => suite);
    }
    occupe.current = false;
    setEnCours(false);
  };
  return {
    enCours,
    partager: () => void lancer(partagerPdf),
    imprimer: () => void lancer(imprimerPdf),
    reessayer: echec && (() => void lancer(echec)),
  };
}
