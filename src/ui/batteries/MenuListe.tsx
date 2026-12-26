import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Fenetre } from '../composants/Dialogue';
import { ActionsMenu, BoutonMenu } from '../composants/Menu';
import { lienPlanche } from './navigation';

/** Bouton « … » de « Mes batteries » : ce qui se fait sur plusieurs batteries. Les marquages arrivent avec 027. */
export function MenuListe() {
  const { t } = useTranslation();
  const router = useRouter();
  const [ouvert, setOuvert] = useState(false);
  const fermer = () => setOuvert(false);
  return (
    <>
      <BoutonMenu lecture={t('bat.liste.menu.a11y')} onPress={() => setOuvert(true)} />
      {ouvert && (
        <Fenetre onFermer={fermer}>
          <ActionsMenu
            actions={[
              {
                texte: t('bat.planche.titre'),
                onPress: () => {
                  fermer();
                  router.push(lienPlanche());
                },
              },
            ]}
            onAnnuler={fermer}
          />
        </Fenetre>
      )}
    </>
  );
}
