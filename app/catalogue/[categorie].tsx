import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, StyleSheet, View } from 'react-native';

import type { Catalogue } from '@/catalogue/chargeur';
import type { CategoriePiece } from '@/catalogue/schema';
import { AucunePiece } from '@/ui/catalogue/AucunePiece';
import { ErreurCatalogue } from '@/ui/catalogue/ErreurCatalogue';
import { FiltreTaille } from '@/ui/catalogue/FiltreTaille';
import { estCategorie, piecesDeCategorie } from '@/ui/catalogue/listes';
import { RangPiece } from '@/ui/catalogue/RangPiece';
import { enregistrerTaille, lireTaille, type TailleQuad } from '@/ui/catalogue/taille';
import { useCatalogue } from '@/ui/catalogue/useCatalogue';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { ChampRecherche } from '@/ui/composants/ChampRecherche';
import { CONTENU_ECRAN, Ecran } from '@/ui/composants/Ecran';
import { Texte } from '@/ui/composants/Texte';
import { insecable } from '@/ui/nombres';
import { ESPACES } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';

/** Pièces d'une catégorie : recherche, taille du quad, tri par nom. */
export default function CategorieCatalogue() {
  const { t } = useTranslation();
  const retourner = useRetour('/plus/catalogue');
  const { categorie } = useLocalSearchParams<{ categorie: string }>();
  const { catalogue, reessayer } = useCatalogue();
  if (!estCategorie(categorie)) return <Redirect href="/plus/catalogue" />;
  return (
    <Ecran
      sansOnglets
      retour={<BoutonNavigation icone="chevron-left" texte={t('cat.titre')} onPress={retourner} />}
      liste={catalogue !== null}
    >
      {catalogue ? (
        <Contenu catalogue={catalogue} categorie={categorie} />
      ) : (
        <ErreurCatalogue onReessayer={reessayer} />
      )}
    </Ecran>
  );
}

function Contenu({ catalogue, categorie }: { catalogue: Catalogue; categorie: CategoriePiece }) {
  const { t } = useTranslation();
  const [recherche, setRecherche] = useState('');
  const [taille, setTaille] = useState(lireTaille);
  const changerTaille = (choix: TailleQuad) => {
    setTaille(choix);
    enregistrerTaille(choix);
  };
  const pieces = piecesDeCategorie(catalogue, categorie, recherche, taille);
  return (
    <FlatList
      data={pieces}
      keyExtractor={(piece) => piece.id}
      renderItem={({ item, index }) => <RangPiece piece={item} filet={index > 0} />}
      ListHeaderComponent={
        <View style={styles.entete}>
          <Texte variante="titre" accessibilityRole="header" style={styles.titre}>
            {t(`cat.categorie.${categorie}`)}
          </Texte>
          <ChampRecherche libelle={t('cat.recherche')} valeur={recherche} onChangeValeur={setRecherche} />
          <FiltreTaille taille={taille} onChangeTaille={changerTaille}>
            {pieces.length > 0 && (
              <Texte variante="petit" couleur="texte2" accessibilityLiveRegion="polite">
                {insecable(t('cat.nombre', { count: pieces.length }))}
              </Texte>
            )}
          </FiltreTaille>
        </View>
      }
      ListEmptyComponent={
        <AucunePiece onToutesTailles={taille === 'toutes' ? undefined : () => changerTaille('toutes')} />
      }
      // Un appui sur une pièce compte même quand le clavier est ouvert.
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={CONTENU_ECRAN}
    />
  );
}

const styles = StyleSheet.create({
  entete: { gap: ESPACES.esp3, paddingBottom: ESPACES.esp1 },
  // 16 entre le titre et le champ, comme à l'accueil : le champ ne bouge pas d'un écran à l'autre.
  titre: { marginBottom: ESPACES.esp4 - ESPACES.esp3 },
});
