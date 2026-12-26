import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Fenetre } from '../composants/Dialogue';
import { ActionsMenu, BoutonMenu } from '../composants/Menu';
import { lienLot, lienPlanche } from './navigation';

/** Bouton « … » de « Mes batteries » : ce qui se fait sur plusieurs batteries. */
export function MenuListe() {
  const { t } = useTranslation();
  const router = useRouter();
  const [ouvert, setOuvert] = useState(false);
  const fermer = () => setOuvert(false);
  const ouvrir = (lien: Href) => () => {
    fermer();
    router.navigate(lien);
  };
  return (
    <>
      <BoutonMenu lecture={t('bat.liste.menu.a11y')} onPress={() => setOuvert(true)} />
      {ouvert && (
        <Fenetre onFermer={fermer}>
          <ActionsMenu
            actions={[
              { texte: t('bat.planche.titre'), onPress: ouvrir(lienPlanche()) },
              { texte: t('bat.lot.charger'), onPress: ouvrir(lienLot('charger')) },
              { texte: t('bat.lot.stocker'), onPress: ouvrir(lienLot('stocker')) },
            ]}
            onAnnuler={fermer}
          />
        </Fenetre>
      )}
    </>
  );
}
