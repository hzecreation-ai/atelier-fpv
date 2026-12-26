import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { CHIMIES_BATTERIE, type ChimieBatterie } from '@/domaine/modele/batterie';
import { ESPACES } from '@/ui/theme';

import { LigneChoix } from '../composants/Ligne';
import { RangFerme } from '../composants/RangFerme';
import { Texte } from '../composants/Texte';

interface Props {
  /** `null` : « Je ne sais pas ». */
  chimie: ChimieBatterie | null;
  onChange: (chimie: ChimieBatterie | null) => void;
  /** Correction d'une batterie dont le catalogue connaît le type : pas de « Je ne sais pas », ni l'aide qui en parle. */
  connu?: boolean;
  /** Présentation de la ligne repliée : voir `RangFerme`. */
  filet?: boolean;
  discret?: boolean;
}

const CHOIX = [...CHIMIES_BATTERIE, null];

/** Type de batterie, donné par le pilote et jamais deviné : un appui ouvre les choix, un second choisit et referme. */
export function ChoixType({ chimie, onChange, connu, filet, discret }: Props) {
  const { t } = useTranslation();
  const [ouvert, setOuvert] = useState(false);
  const nom = (choix: ChimieBatterie | null) => t(`bat.chimie.${choix ?? 'inconnu'}`);
  const libelle = t('bat.chimie.libelle');
  if (!ouvert) {
    return <RangFerme filet={filet} discret={discret} libelle={libelle} valeur={nom(chimie)} onPress={() => setOuvert(true)} />;
  }
  return (
    <View style={styles.bloc}>
      <Texte variante="petit" couleur="texte2">
        {libelle}
      </Texte>
      <View accessibilityRole="radiogroup" accessibilityLabel={libelle}>
        {(connu ? CHIMIES_BATTERIE : CHOIX).map((choix, index) => (
          <LigneChoix
            key={choix ?? 'inconnu'}
            libelle={nom(choix)}
            filet={index > 0}
            choisie={choix === chimie}
            onPress={() => {
              setOuvert(false);
              onChange(choix);
            }}
          />
        ))}
      </View>
      {!connu && (
        <Texte variante="petit" couleur="texte2">
          {t('bat.chimie.aide')}
        </Texte>
      )}
    </View>
  );
}

const styles = StyleSheet.create({ bloc: { gap: ESPACES.esp2, paddingVertical: ESPACES.esp3 } });
