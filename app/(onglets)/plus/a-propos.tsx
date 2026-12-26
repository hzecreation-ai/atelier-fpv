import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Platform, StyleSheet, View } from 'react-native';

import type { Catalogue } from '@/catalogue/chargeur';
import { compterParSource } from '@/catalogue/sources';
import { estVisible } from '@/fonctions';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Ecran } from '@/ui/composants/Ecran';
import { Lien } from '@/ui/composants/Lien';
import { Ligne } from '@/ui/composants/Ligne';
import { Texte } from '@/ui/composants/Texte';
import { usePieces } from '@/ui/pieces/usePieces';
import { ESPACES, LOGO } from '@/ui/theme';

/** D'où viennent les chiffres, et jusqu'où leur faire confiance (033a). Tout se lit sans appui. */
export default function APropos() {
  const { t } = useTranslation();
  const router = useRouter();
  const { etat } = usePieces();
  const { name: nom, version } = Constants.expoConfig ?? {};
  return (
    <Ecran retour={<BoutonNavigation icone="chevron-left" texte={t('plus.titre')} onPress={() => router.dismissTo('/plus')} />}>
      <View style={styles.section}>
        <Image source={require('../../../assets/images/icon.png')} style={styles.logo} accessible={false} />
        <View>
          <Texte variante="titre" accessibilityRole="header">
            {nom}
          </Texte>
          {version !== undefined && <Texte couleur="texte2">{t('apropos.version', { version })}</Texte>}
        </View>
      </View>
      <Section titre={t('apropos.estimations.titre')}>
        <Texte>{t('apropos.estimations.texte')}</Texte>
        <Texte>{t('apropos.estimations.securite')}</Texte>
      </Section>
      <Section titre={t('apropos.batteries.titre')}>
        {estVisible('batteries') && <Texte>{t('apropos.batteries.rappels')}</Texte>}
        <Texte>{t('glossaire.batterie_gonflee')}</Texte>
      </Section>
      <Section titre={t('apropos.catalogue.titre')}>
        <Texte>{t('apropos.catalogue.texte')}</Texte>
        {typeof etat === 'object' && <Nombres catalogue={etat.catalogue} />}
        {estVisible('calculateur') && (
          <Lien bouton texte={t('apropos.catalogue.voir')} onPress={() => router.navigate('/plus/catalogue')} />
        )}
      </Section>
      {/* iPhone : la base peut partir dans iCloud, la phrase y serait fausse. À étendre une fois BUG-001 corrigé, pas avant. */}
      {Platform.OS === 'android' && (
        <Section titre={t('apropos.donnees.titre')}>
          <Texte>{t('apropos.donnees.texte')}</Texte>
          {/* Même quand les batteries sont cachées : ML Kit est embarqué. Android seulement, l'iPhone lit les codes sans lui (059a). */}
          <Texte>{t('apropos.donnees.mlkit')}</Texte>
        </Section>
      )}
      <Ligne libelle={t('licences.titre')} filet onPress={() => router.navigate('/plus/licences')} />
    </Ecran>
  );
}

function Section({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Texte variante="titreSection" accessibilityRole="header">
        {titre}
      </Texte>
      {children}
    </View>
  );
}

function Nombres({ catalogue }: { catalogue: Catalogue }) {
  const { t } = useTranslation();
  const { total, fabricant, boutique, mesure_porteur: mesurees } = compterParSource(catalogue);
  const phrases = [t('apropos.catalogue.nombres', { n: total, fabricant, boutique, version: catalogue.versionCatalogue })];
  if (mesurees > 0) phrases.push(t('apropos.catalogue.mesurees', { count: mesurees }));
  return <Texte couleur="texte2">{phrases.join(' ')}</Texte>;
}

const styles = StyleSheet.create({
  section: { gap: ESPACES.esp3 },
  logo: { width: LOGO.cote, height: LOGO.cote, borderRadius: LOGO.rayon },
});
