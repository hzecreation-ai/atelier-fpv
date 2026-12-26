import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { nommerLicences, textesDe, trouverLicence } from '@/licences';
import { recomposer } from '@/licences/paragraphes';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Ecran } from '@/ui/composants/Ecran';
import { Texte } from '@/ui/composants/Texte';
import { ESPACES, FILET, stylesParApparence, useStyles } from '@/ui/theme';

/** Texte complet d'une licence, dans la langue de l'auteur. Un paragraphe par arrêt du lecteur d'écran. */
export default function TexteLicence() {
  const { t } = useTranslation();
  const router = useRouter();
  const styles = useStyles(STYLES);
  const entree = trouverLicence(useLocalSearchParams<{ cle: string }>().cle);
  if (!entree) return <Redirect href="/plus/licences" />;
  return (
    <Ecran
      retour={<BoutonNavigation icone="chevron-left" texte={t('licences.titre')} onPress={() => router.dismissTo('/plus/licences')} />}
    >
      <View>
        <Texte variante="titreSection" accessibilityRole="header">
          {entree.nom}
        </Texte>
        <Texte variante="petit" couleur="texte2" style={styles.version}>
          {t('licences.ligne', { version: entree.version, licence: nommerLicences(entree) })}
        </Texte>
        <View style={styles.origine}>
          <Texte>{t('licences.origine')}</Texte>
          {entree.sans_copyright && <Texte>{t('licences.sans_copyright')}</Texte>}
        </View>
        {textesDe(entree).map((texte, i) => (
          <View key={i} style={styles.texte}>
            {recomposer(texte).map((paragraphe, j) => (
              <Texte key={j} variante="petit">
                {paragraphe}
              </Texte>
            ))}
          </View>
        ))}
      </View>
    </Ecran>
  );
}

const STYLES = stylesParApparence(({ couleurs }) =>
  StyleSheet.create({
    version: { marginTop: ESPACES.esp1 },
    origine: { gap: ESPACES.esp2, paddingVertical: ESPACES.esp4 },
    // Un filet au-dessus de chaque texte : après la phrase d'origine, et entre deux licences.
    texte: { gap: ESPACES.esp3, paddingVertical: ESPACES.esp4, borderTopWidth: FILET, borderTopColor: couleurs.trait },
  }),
);
