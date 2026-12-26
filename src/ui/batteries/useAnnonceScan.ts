import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, type HostInstance } from 'react-native';

import type { BatterieAvecCycles } from '@/donnees/depots/batteries';
import { fuseauDuTelephone } from '@/domaine/batteries/fuseau';
import { dureeDeCharge } from '@/domaine/batteries/liste';

import { useEncoreOuvert } from '../builds/useFermer';
import { ETATS, texteChargee } from '../composants/MentionEtat';
import { compter } from './caracteristiques';

/** Le téléphone place d'abord son curseur en haut du nouvel écran : avant ce délai, il le reprendrait. */
const DELAI_OUVERTURE_MS = 600;

/**
 * Fiche ouverte par le scanner : le lecteur d'écran dit de quelle batterie il s'agit et se place sur « +1 cycle »
 * (maquette §8.4). Gonflée ou retirée : il se place sur l'avertissement, dit avant le numéro. Une seule fois.
 * Rend la référence à poser sur l'élément visé.
 */
export function useAnnonceScan(batterie: BatterieAvecCycles, maintenant: Date) {
  const { t } = useTranslation();
  const { scan } = useLocalSearchParams<{ scan?: string }>();
  const encoreOuvert = useEncoreOuvert();
  const cible = useRef<HostInstance>(null);
  const dite = useRef(false);
  useEffect(() => {
    if (scan === undefined || dite.current) return;
    dite.current = true;
    const { numero, etat, chargee_depuis, nombre_cycles } = batterie;
    const charge = dureeDeCharge(chargee_depuis, maintenant, fuseauDuTelephone);
    const phrase = [
      t('bat.liste.ligne.a11y', { numero }),
      t(ETATS[`batterie_${etat}`].cle),
      charge && texteChargee(t, charge.jours),
      t('bat.liste.ligne.cycles.a11y', compter(nombre_cycles)),
    ]
      .filter(Boolean)
      .join(', ');
    const aEcarter = etat === 'gonflee' || etat === 'retiree';
    const annonce = aEcarter ? `${t(`bat.scan.${etat}.resume`)} ${phrase}` : phrase;
    AccessibilityInfo.isScreenReaderEnabled().then(
      (lu) => {
        if (!lu) return;
        setTimeout(() => {
          if (!encoreOuvert()) return;
          if (cible.current) AccessibilityInfo.sendAccessibilityEvent(cible.current, 'focus');
          // À la suite : le déplacement du curseur ne doit pas la couper.
          AccessibilityInfo.announceForAccessibilityWithOptions(annonce, { queue: true });
        }, DELAI_OUVERTURE_MS);
      },
      () => {},
    );
  }, [scan, batterie, maintenant, t, encoreOuvert]);
  return cible;
}
