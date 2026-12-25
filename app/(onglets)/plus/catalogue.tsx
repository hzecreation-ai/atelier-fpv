import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SectionList, StyleSheet, View } from 'react-native';

import type { Catalogue } from '@/catalogue/chargeur';
import { AucunePiece } from '@/ui/catalogue/AucunePiece';
import { ErreurCatalogue } from '@/ui/catalogue/ErreurCatalogue';
import { compterParCategorie, resultatsParCategorie } from '@/ui/catalogue/listes';
import { RangPiece } from '@/ui/catalogue/RangPiece';
import { useCatalogue } from '@/ui/catalogue/useCatalogue';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { ChampRecherche } from '@/ui/composants/ChampRecherche';
import { CONTENU_ECRAN, Ecran } from '@/ui/composants/Ecran';
import { Rang } from '@/ui/composants/Rang';
import { Texte } from '@/ui/composants/Texte';
import { ESPACES } from '@/ui/theme';

/** Accueil du catalogue : chercher partout, ou entrer par catégorie. */
export default function AccueilCatalogue() {
  const { t } = useTranslation();
  const router = useRouter();
  const { catalogue, reessayer } = useCatalogue();
  const retour = (
    <BoutonNavigation icone="chevron-left" texte={t('plus.titre')} onPress={() => router.dismissTo('/plus')} />
  );
  return (
    <Ecran retour={retour} liste={catalogue !== null}>
      {catalogue ? <Contenu catalogue={catalogue} /> : <ErreurCatalogue onReessayer={reessayer} />}
    </Ecran>
  );
}

function Contenu({ catalogue }: { catalogue: Catalogue }) {
  const { t } = useTranslation();
  const [recherche, setRecherche] = useState('');
  const cherche = recherche.trim() !== '';
  return (
    <SectionList
      sections={cherche ? resultatsParCategorie(catalogue, recherche) : []}
      keyExtractor={(piece) => piece.id}
      renderSectionHeader={({ section }) => (
        <Texte variante="titreSection" accessibilityRole="header" style={styles.groupe}>
          {t(`cat.categorie.${section.categorie}`)}
        </Texte>
      )}
      renderItem={({ item, index }) => <RangPiece piece={item} filet={index > 0} depuisAccueil />}
      ListHeaderComponent={
        <View style={styles.entete}>
          <Texte variante="titre" accessibilityRole="header">
            {t('cat.titre')}
          </Texte>
          <ChampRecherche libelle={t('cat.recherche')} valeur={recherche} onChangeValeur={setRecherche} />
          {!cherche && <Categories catalogue={catalogue} />}
        </View>
      }
      ListEmptyComponent={cherche ? <AucunePiece /> : undefined}
      stickySectionHeadersEnabled={false}
      // Un appui sur une pièce compte même quand le clavier est ouvert.
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={CONTENU_ECRAN}
    />
  );
}

function Categories({ catalogue }: { catalogue: Catalogue }) {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <View>
      {compterParCategorie(catalogue).map(({ categorie, nombre }, index) => {
        const nom = t(`cat.categorie.${categorie}`);
        return (
          <Rang
            key={categorie}
            filet={index > 0}
            lecture={`${nom}, ${t('cat.nombre', { count: nombre })}`}
            onPress={() => router.push({ pathname: '/catalogue/[categorie]', params: { categorie } })}
            gauche={<Texte>{nom}</Texte>}
            droite={<Texte couleur="texte2">{nombre}</Texte>}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  entete: { gap: ESPACES.esp4 },
  groupe: { paddingTop: ESPACES.esp6, paddingBottom: ESPACES.esp1 },
});
