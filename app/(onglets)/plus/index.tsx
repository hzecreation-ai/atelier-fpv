import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { estVisible } from '@/fonctions';
import { Ecran } from '@/ui/composants/Ecran';
import { Groupe } from '@/ui/composants/Groupe';
import { Ligne, LigneChoix } from '@/ui/composants/Ligne';
import { Texte } from '@/ui/composants/Texte';
import { formaterDateCourte } from '@/ui/nombres';
import { useDelaiRappel } from '@/ui/rappels/useDelaiRappel';
import { useDerniereSauvegarde } from '@/ui/sauvegarde/useDerniereSauvegarde';
import { APPARENCES, ESPACES, useThemeAtelier } from '@/ui/theme';

export default function Plus() {
  const { t } = useTranslation();
  const router = useRouter();
  const { apparence, changerApparence } = useThemeAtelier();
  const calculateur = estVisible('calculateur');
  const sauvegarde = estVisible('sauvegarde');
  return (
    <Ecran titre={t('plus.titre')}>
      <Groupe>
        {calculateur && <Ligne libelle={t('cat.titre')} onPress={() => router.navigate('/plus/catalogue')} />}
        {sauvegarde && <LigneSauvegarde filet={calculateur} />}
        {/* Pas `push` : deux appuis rapides ouvriraient deux pages. */}
        <Ligne libelle={t('glossaire.titre')} filet={calculateur || sauvegarde} onPress={() => router.navigate('/plus/glossaire')} />
        <Ligne libelle={t('apropos.titre')} filet onPress={() => router.navigate('/plus/a-propos')} />
      </Groupe>
      <View style={styles.section}>
        <Texte variante="titreSection" accessibilityRole="header">
          {t('reglages.titre')}
        </Texte>
        <Groupe>
          <Texte variante="petit" couleur="texte2">
            {t('reglages.apparence.titre')}
          </Texte>
          <View accessibilityRole="radiogroup" accessibilityLabel={t('reglages.apparence.titre')}>
            {APPARENCES.map((choix, index) => (
              <LigneChoix
                key={choix}
                libelle={t(`reglages.apparence.${choix}`)}
                filet={index > 0}
                choisie={choix === apparence}
                onPress={() => changerApparence(choix)}
              />
            ))}
          </View>
        </Groupe>
        {estVisible('batteries') && (
          <Groupe>
            <LigneRappel />
          </Groupe>
        )}
      </View>
      {__DEV__ && (
        <Groupe>
          <Ligne libelle={t('plus.demo')} onPress={() => router.navigate('/demonstration')} />
        </Groupe>
      )}
    </Ecran>
  );
}

/** À droite, « À faire » ou « À refaire » à l'échéance ; sinon la date de la dernière sauvegarde, s'il y en a une. */
function LigneSauvegarde({ filet }: { filet: boolean }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { etat } = useDerniereSauvegarde();
  const lu = etat === undefined || etat === 'erreur' ? undefined : etat;
  const date = lu?.derniere ? formaterDateCourte(lu.derniere) : undefined;
  return (
    <Ligne
      libelle={t('sauvegarde.titre')}
      filet={filet}
      valeur={lu?.rappel.repere ? t(`sauvegarde.ligne.${lu.rappel.repere}`) : date}
      onPress={() => router.navigate('/plus/sauvegarde')}
    />
  );
}

/** À droite, le délai compté par les rappels. */
function LigneRappel() {
  const { t } = useTranslation();
  const router = useRouter();
  const { delai } = useDelaiRappel();
  return (
    <Ligne
      libelle={t('bat.rappel.reglage')}
      valeur={typeof delai === 'object' ? t('bat.rappel.reglage.jours', { count: delai.jours, n: delai.jours }) : undefined}
      onPress={() => router.navigate('/plus/rappel')}
    />
  );
}

const styles = StyleSheet.create({ section: { gap: ESPACES.esp3 } });
