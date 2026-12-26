import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { Batterie } from '@/domaine/modele/batterie';

import { Bouton } from '../composants/Bouton';
import { Fenetre, Question } from '../composants/Dialogue';
import { ActionsMenu, BoutonMenu } from '../composants/Menu';
import { Texte } from '../composants/Texte';
import { numeroInsecable } from '../textes';
import { couperQuestion } from './question';

interface Props {
  batterie: Pick<Batterie, 'numero' | 'etat'>;
  /** Absent si la batterie est écartée : elle n'est plus proposée à l'impression. */
  onImprimer?: () => void;
  onModifier: () => void;
  /** Rend `true` si la suppression est refusée : la batterie a un historique. */
  onSupprimer: () => Promise<boolean>;
  onRetirer: () => void;
}

/** Bouton « … » de la fiche. Menu, question et refus se suivent dans la même fenêtre. */
export function MenuBatterie({ batterie: { numero: numeroSaisi, etat }, onImprimer, onModifier, onSupprimer, onRetirer }: Props) {
  const { t } = useTranslation();
  const numero = numeroInsecable(numeroSaisi);
  const [ouvert, setOuvert] = useState<'menu' | 'question' | 'refus'>();
  const fermer = () => setOuvert(undefined);
  const puis = (action: () => void) => () => {
    fermer();
    action();
  };
  const supprimer = async () => setOuvert((await onSupprimer()) ? 'refus' : undefined);
  return (
    <>
      <BoutonMenu lecture={t('bat.fiche.menu.a11y')} onPress={() => setOuvert('menu')} />
      {ouvert && (
        <Fenetre onFermer={fermer}>
          {ouvert === 'menu' && (
            <ActionsMenu
              actions={[
                ...(onImprimer ? [{ texte: t('bat.fiche.imprimer_qr'), onPress: puis(onImprimer) }] : []),
                { texte: t('bat.modifier'), onPress: puis(onModifier) },
                { texte: t('bat.supprimer'), onPress: () => setOuvert('question') },
              ]}
              onAnnuler={fermer}
            />
          )}
          {ouvert === 'question' && (
            <Question
              {...couperQuestion(t(etat === 'gonflee' ? 'bat.supprimer.question_gonflee' : 'bat.supprimer.question', { numero }), numero)}
              renoncer={{ texte: t('commun.annuler'), onPress: fermer }}
              confirmer={{ texte: t('bat.supprimer'), onPress: () => void supprimer() }}
            />
          )}
          {ouvert === 'refus' &&
            (etat === 'retiree' ? (
              <>
                <Texte variante="titreSection" accessibilityRole="header">
                  {t('bat.supprimer.refusee')}
                </Texte>
                <Bouton texte={t('commun.fermer')} onPress={fermer} />
              </>
            ) : (
              <Question
                question={t('bat.supprimer.refusee')}
                detail={t(etat === 'gonflee' ? 'bat.supprimer.refusee_aide_gonflee' : 'bat.supprimer.refusee_aide')}
                renoncer={{ texte: t('commun.annuler'), onPress: fermer }}
                confirmer={{ texte: t('bat.supprimer.retirer'), onPress: puis(onRetirer) }}
              />
            ))}
        </Fenetre>
      )}
    </>
  );
}
