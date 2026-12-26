import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';

import { Ligne } from '../composants/Ligne';
import { formaterNombre, formaterUnite } from '../nombres';
import { type EtatResistances, useResistances } from './useResistances';

/**
 * Valeur à l'écran et au lecteur d'écran. Une panne ne doit pas ressembler à « aucune mesure », ni une ancienne
 * valeur passer pour la dernière : la date d'une mesure abîmée peut être illisible.
 */
function decrire(t: TFunction, etat: EtatResistances): { valeur?: string; lectureValeur?: string } {
  if (etat === 'chargement') return {};
  if (etat === 'erreur') return { valeur: t('bat.ri.ligne_erreur') };
  const [derniere] = etat.lignes;
  const abimee = etat.illisibles.length > 0;
  if (!derniere) return abimee ? { valeur: t('bat.ri.ligne_illisible') } : {};
  const valeur = formaterUnite(derniere.valeur_totale_mohm, 'mΩ');
  const lectureValeur = t('bat.ri.milliohms.a11y', { valeur: formaterNombre(derniere.valeur_totale_mohm) });
  if (!abimee) return { valeur, lectureValeur };
  return {
    valeur: t('bat.ri.derniere_lisible', { valeur }),
    lectureValeur: t('bat.ri.derniere_lisible', { valeur: lectureValeur }),
  };
}

/** Ligne « Résistance interne » de la fiche, avec la dernière valeur mesurée, sans avis sur elle. */
export function LigneResistance({ batterieId, onPress }: { batterieId: string; onPress: () => void }) {
  const { t } = useTranslation();
  const { etat } = useResistances(batterieId);
  return <Ligne filet libelle={t('bat.ri.titre')} {...decrire(t, etat)} onPress={onPress} />;
}
