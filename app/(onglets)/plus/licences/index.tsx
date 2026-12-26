import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SectionList, StyleSheet, View } from 'react-native';

import { cleLicence, groupesLicences, nommerLicences, type EntreeLicence } from '@/licences';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { CONTENU_ECRAN, Ecran } from '@/ui/composants/Ecran';
import { Rang } from '@/ui/composants/Rang';
import { Texte } from '@/ui/composants/Texte';
import { ESPACES } from '@/ui/theme';

/** Tout ce que l'appli embarque d'autres auteurs (054). Contenu embarqué : ni attente, ni erreur, ni réseau. */
export default function Licences() {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <Ecran
      liste
      retour={<BoutonNavigation icone="chevron-left" texte={t('apropos.titre')} onPress={() => router.dismissTo('/plus/a-propos')} />}
    >
      <SectionList
        sections={groupesLicences()}
        keyExtractor={cleLicence}
        renderSectionHeader={({ section }) => (
          <Texte variante="titreSection" accessibilityRole="header" style={styles.groupe}>
            {t(`licences.groupe.${section.groupe}`)}
          </Texte>
        )}
        renderItem={({ item, index }) => <RangLicence entree={item} filet={index > 0} />}
        ListHeaderComponent={
          <View style={styles.entete}>
            <Texte variante="titre" accessibilityRole="header">
              {t('licences.titre')}
            </Texte>
            <Texte couleur="texte2">{t('licences.intro')}</Texte>
          </View>
        }
        stickySectionHeadersEnabled={false}
        testID="liste-licences"
        contentContainerStyle={CONTENU_ECRAN}
      />
    </Ecran>
  );
}

function RangLicence({ entree, filet }: { entree: EntreeLicence; filet: boolean }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { nom, version } = entree;
  const licence = nommerLicences(entree, t('licences.conditions_google'));
  return (
    <Rang
      filet={filet}
      lecture={t('licences.ligne.a11y', { nom, version, licence })}
      onPress={() => router.navigate({ pathname: '/plus/licences/[cle]', params: { cle: cleLicence(entree) } })}
      gauche={
        <>
          <Texte>{nom}</Texte>
          <Texte variante="petit" couleur="texte2">
            {t('licences.ligne', { version, licence })}
          </Texte>
        </>
      }
    />
  );
}

const styles = StyleSheet.create({
  entete: { gap: ESPACES.esp2 },
  groupe: { paddingTop: ESPACES.esp6, paddingBottom: ESPACES.esp1 },
});
