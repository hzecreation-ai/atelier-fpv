import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FlatList, StyleSheet, View } from 'react-native';

import { LISTE_BUILDS } from '@/ui/builds/navigation';
import { ErreurLecture, PasAJour } from '@/ui/catalogue/ErreurLecture';
import { Bouton } from '@/ui/composants/Bouton';
import { CONTENU_ECRAN, Ecran } from '@/ui/composants/Ecran';
import { EtatVide } from '@/ui/composants/EtatVide';
import { Lien } from '@/ui/composants/Lien';
import { Texte } from '@/ui/composants/Texte';
import { ICONE_ONGLET } from '@/ui/onglets';
import { LigneQuad } from '@/ui/quads/LigneQuad';
import { lienQuad } from '@/ui/quads/navigation';
import { lireQuads, type QuadAvecPieces } from '@/ui/quads/quads';
import { useLecture } from '@/ui/quads/useLecture';
import { ESPACES } from '@/ui/theme';

/** Liste des quads, par nom (QUAD-1). Un quad naît toujours d'un build. */
export default function Atelier() {
  const { t } = useTranslation();
  const router = useRouter();
  const { etat, perime, relire } = useLecture(lireQuads);
  const quads = typeof etat === 'object' ? etat.lu : undefined;
  const voirBuilds = () => router.navigate(LISTE_BUILDS);
  return (
    <Ecran titre={t('atelier.liste.titre')} liste={quads !== undefined && quads.length > 0} pied={perime ? <PasAJour onReessayer={() => void relire()} /> : undefined}>
      {etat === 'erreur' && <ErreurLecture cle="quad.erreur" onReessayer={() => void relire()} />}
      {quads?.length === 0 && (
        <View style={styles.vide}>
          <EtatVide icone={ICONE_ONGLET.atelier} texte={t('atelier.liste.vide')} />
          <Bouton texte={t('quad.liste.voir_builds')} onPress={voirBuilds} />
        </View>
      )}
      {quads && quads.length > 0 && <Liste quads={quads} onAjouter={voirBuilds} />}
    </Ecran>
  );
}

function Liste({ quads, onAjouter }: { quads: readonly QuadAvecPieces[]; onAjouter: () => void }) {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <FlatList
      data={quads}
      keyExtractor={({ quad }) => quad.id}
      renderItem={({ item, index }) => (
        <LigneQuad {...item} filet={index > 0} onPress={() => router.navigate(lienQuad(item.quad.id))} />
      )}
      ListHeaderComponent={
        <Texte variante="petit" couleur="texte2">
          {t('quad.poids.titre')}
        </Texte>
      }
      ListFooterComponent={
        <View style={styles.fin}>
          <Lien bouton texte={t('quad.liste.ajouter')} onPress={onAjouter} />
        </View>
      }
      contentContainerStyle={CONTENU_ECRAN}
    />
  );
}

const styles = StyleSheet.create({
  vide: { flexGrow: 1, gap: ESPACES.esp6 },
  fin: { paddingTop: ESPACES.esp3 },
});
