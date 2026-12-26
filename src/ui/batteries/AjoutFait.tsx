import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';

import type { Batterie } from '@/domaine/modele/batterie';
import { ESPACES } from '@/ui/theme';

import { Bouton } from '../composants/Bouton';
import { Ecran } from '../composants/Ecran';
import { Texte } from '../composants/Texte';
import { numeroInsecable } from '../textes';
import { usePremiereSeconde } from '../usePremiereSeconde';
import { useRetourTelephone } from '../useRetourTelephone';
import { lienPlanche } from './navigation';

interface Props {
  /** Batteries qui viennent d'être créées : une seule (061), ou une série (025). */
  creees: readonly Pick<Batterie, 'id' | 'numero'>[];
  onPlusTard: () => void;
}

/** Après l'enregistrement : la suite logique, leurs QR codes, est à un appui. */
export function AjoutFait({ creees, onPlusTard }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const [{ numero }] = creees;
  const seule = creees.length === 1;
  const titre = (affiche: string) => (seule ? t('bat.ajout.faite', { numero: affiche }) : t('bat.ajout.serie_faite', { n: creees.length }));
  const lu = titre(numero);
  useEffect(() => AccessibilityInfo.announceForAccessibility(lu), [lu]);

  useRetourTelephone(onPlusTard);
  // Les boutons arrivent sous le doigt qui vient d'enregistrer.
  const siLu = usePremiereSeconde();
  return (
    <Ecran
      sansOnglets
      pied={
        <View style={styles.boutons}>
          {/* À la place de cet écran : le retour de la planche mène à la liste. */}
          <Bouton
            texte={t(seule ? 'bat.ajout.creer_qr' : 'bat.ajout.creer_planche')}
            onPress={siLu(() => router.replace(lienPlanche(creees.map(({ id }) => id))))}
          />
          <Bouton variante="secondaire" texte={t('bat.ajout.plus_tard')} onPress={siLu(onPlusTard)} />
        </View>
      }
    >
      <View style={styles.bloc}>
        <Texte variante="titre" accessibilityRole="header" accessibilityLabel={lu}>
          {titre(numeroInsecable(numero))}
        </Texte>
        <Texte>{t(seule ? 'bat.ajout.une_suite' : 'bat.ajout.serie_suite')}</Texte>
      </View>
    </Ecran>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: ESPACES.esp2 },
  boutons: { gap: ESPACES.esp3 },
});
