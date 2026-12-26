import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { estVisible } from '@/fonctions';

import { couperQuestion } from '../batteries/question';
import { Bouton } from '../composants/Bouton';
import { ChampDate } from '../composants/ChampDate';
import { Fenetre, Question } from '../composants/Dialogue';
import { ActionsMenu, BoutonMenu } from '../composants/Menu';
import { MessageChamp } from '../composants/MessageChamp';
import { ecrireJour } from '../nombres';

/** AAAA-MM-JJ après le jour du téléphone. */
export const estFuture = (jour: string) => jour > ecrireJour(new Date());

interface Props {
  nom: string;
  /** AAAA-MM-JJ, ou vide. */
  date: string;
  onRenommer: () => void;
  /** Enregistre aussitôt ; rend `false` en cas d'échec. */
  onChangerDate: (jour: string) => Promise<boolean>;
  onSupprimer: () => void;
}

/** Bouton « … » de la fiche. La date et la question remplacent le menu dans la même fenêtre : l'iPhone n'en ouvre pas deux de suite. */
export function MenuQuad({ nom, date, onRenommer, onChangerDate, onSupprimer }: Props) {
  const { t } = useTranslation();
  const [ouvert, setOuvert] = useState<'menu' | 'date' | 'question'>();
  const [jour, setJour] = useState(date);
  const [echec, setEchec] = useState(false);
  const fermer = () => setOuvert(undefined);
  const puis = (action: () => void) => () => {
    fermer();
    action();
  };
  const ouvrirDate = () => {
    setJour(date);
    setEchec(false);
    setOuvert('date');
  };
  const changer = async (choisi: string) => {
    setJour(choisi);
    setEchec(false);
    if (!estFuture(choisi)) setEchec(!(await onChangerDate(choisi)));
  };
  return (
    <>
      <BoutonMenu lecture={t('quad.menu.a11y')} onPress={() => setOuvert('menu')} />
      {ouvert && (
        <Fenetre onFermer={fermer}>
          {ouvert === 'menu' && (
            <ActionsMenu
              actions={[
                { texte: t('build.menu.renommer'), onPress: puis(onRenommer) },
                { texte: t('quad.menu.date'), onPress: ouvrirDate },
                { texte: t('quad.menu.supprimer'), onPress: () => setOuvert('question') },
              ]}
              onAnnuler={fermer}
            />
          )}
          {ouvert === 'date' && (
            <>
              <ChampDate
                libelle={t('quad.champ.date')}
                effacer={t('bat.ajout.achat_effacer')}
                jour={jour}
                onChange={(choisi) => void changer(choisi)}
                erreur={estFuture(jour) ? t('quad.date.future') : undefined}
              />
              {echec && <MessageChamp texte={t('commun.erreur_enregistrement')} />}
              <Bouton variante="secondaire" texte={t('commun.fermer')} onPress={fermer} />
            </>
          )}
          {ouvert === 'question' && (
            <Question
              {...couperQuestion(t(estVisible('batteries') ? 'quad.supprimer.question' : 'quad.supprimer.question_sans_batterie', { nom }), nom)}
              renoncer={{ texte: t('commun.annuler'), onPress: fermer }}
              confirmer={{ texte: t('quad.menu.supprimer'), onPress: puis(onSupprimer) }}
            />
          )}
        </Fenetre>
      )}
    </>
  );
}
