import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { estVisible } from '@/fonctions';

import { Fenetre, Question } from '../composants/Dialogue';
import { ActionsMenu, BoutonMenu } from '../composants/Menu';

interface Props {
  nom: string;
  onRenommer: () => void;
  onDupliquer: () => void;
  onComparer: () => void;
  /** Absent : l'atelier est caché. */
  onValider?: () => void;
  onSupprimer: () => void;
}

/** Bouton « … » du build. La question remplace le menu dans la même fenêtre : l'iPhone n'en ouvre pas deux de suite. */
export function MenuBuild({ nom, onRenommer, onDupliquer, onComparer, onValider, onSupprimer }: Props) {
  const { t } = useTranslation();
  const [ouvert, setOuvert] = useState<'menu' | 'question'>();
  const fermer = () => setOuvert(undefined);
  const puis = (action: () => void) => () => {
    fermer();
    action();
  };
  const actions = [
    { texte: t('build.menu.renommer'), onPress: puis(onRenommer) },
    { texte: t('build.menu.dupliquer'), onPress: puis(onDupliquer) },
    { texte: t('build.comparer'), onPress: puis(onComparer) },
    ...(onValider ? [{ texte: t('cal.bouton.valider_quad'), onPress: puis(onValider) }] : []),
    { texte: t('build.menu.supprimer'), onPress: () => setOuvert('question') },
  ];
  return (
    <>
      <BoutonMenu lecture={t('build.menu.a11y')} onPress={() => setOuvert('menu')} />
      {ouvert && (
        <Fenetre onFermer={fermer}>
          {ouvert === 'menu' ? (
            <ActionsMenu actions={actions} onAnnuler={fermer} />
          ) : (
            <Question
              question={t(estVisible('atelier') ? 'build.supprimer.question' : 'build.supprimer.question_sans_quad', { nom })}
              renoncer={{ texte: t('commun.annuler'), onPress: fermer }}
              confirmer={{ texte: t('build.menu.supprimer'), onPress: puis(onSupprimer) }}
            />
          )}
        </Fenetre>
      )}
    </>
  );
}
