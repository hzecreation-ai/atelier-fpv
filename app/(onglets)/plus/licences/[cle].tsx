import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FlatList, StyleSheet, View } from 'react-native';

import { nommerLicences, textesDe, trouverLicence } from '@/licences';
import { couper, recomposer } from '@/licences/paragraphes';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { CONTENU_ECRAN, Ecran } from '@/ui/composants/Ecran';
import { Texte } from '@/ui/composants/Texte';
import { ESPACES, FILET, stylesParApparence, useStyles } from '@/ui/theme';

/** Au-delà, les paragraphes suivants sont dessinés au défilement : ML Kit en a plus de 1 500. */
const PREMIERS = 200;

type Place = 'debut' | 'suite' | 'colle';

/** Le nom du code repris est un titre pour le lecteur d'écran : il permet de passer d'un texte au suivant. */
const enLignes = ({ titre, contenu }: { titre?: string; contenu: string }): { texte: string; place: Place; titre?: boolean }[] => {
  const corps = recomposer(contenu).flatMap((paragraphe) => couper(paragraphe).map((texte, i) => ({ texte, place: (i === 0 ? 'suite' : 'colle') as Place })));
  const lignes = titre === undefined ? corps : [{ texte: titre, place: 'suite' as Place, titre: true }, ...corps];
  return lignes.map((ligne, i) => (i === 0 ? { ...ligne, place: 'debut' } : ligne));
};

/** Texte complet d'une licence, dans la langue de l'auteur. Un paragraphe par arrêt du lecteur d'écran. */
export default function TexteLicence() {
  const { t } = useTranslation();
  const router = useRouter();
  const styles = useStyles(STYLES);
  const entree = trouverLicence(useLocalSearchParams<{ cle: string }>().cle);
  if (!entree) return <Redirect href="/plus/licences" />;
  return (
    <Ecran
      liste
      retour={<BoutonNavigation icone="chevron-left" texte={t('licences.titre')} onPress={() => router.dismissTo('/plus/licences')} />}
    >
      <FlatList
        data={textesDe(entree).flatMap(enLignes)}
        keyExtractor={(_, i) => String(i)}
        initialNumToRender={PREMIERS}
        contentContainerStyle={CONTENU_ECRAN}
        testID="texte-licence"
        renderItem={({ item: { texte, place, titre } }) => (
          <View style={styles[place]}>
            <Texte variante="petit" accessibilityRole={titre ? 'header' : undefined}>
              {texte}
            </Texte>
          </View>
        )}
        ListHeaderComponent={
          <View>
            <Texte variante="titreSection" accessibilityRole="header">
              {entree.nom}
            </Texte>
            <Texte variante="petit" couleur="texte2" style={styles.version}>
              {t('licences.ligne', { version: entree.version, licence: nommerLicences(entree, t('licences.conditions_google')) })}
            </Texte>
            <View style={styles.origine}>
              <Texte>{t('licences.origine')}</Texte>
              {entree.sans_copyright && <Texte>{t('licences.sans_copyright')}</Texte>}
            </View>
          </View>
        }
      />
    </Ecran>
  );
}

const STYLES = stylesParApparence(({ couleurs }) =>
  StyleSheet.create({
    version: { marginTop: ESPACES.esp1 },
    origine: { gap: ESPACES.esp2, paddingTop: ESPACES.esp4 },
    // Un filet au-dessus de chaque texte : après la phrase d'origine, et entre deux licences.
    debut: { marginTop: ESPACES.esp4, paddingTop: ESPACES.esp4, borderTopWidth: FILET, borderTopColor: couleurs.trait },
    suite: { paddingTop: ESPACES.esp3 },
    colle: {},
  }),
);
