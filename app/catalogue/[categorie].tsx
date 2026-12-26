import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, StyleSheet, View } from 'react-native';

import type { CategoriePiece } from '@/catalogue/schema';
import { AucunePiece } from '@/ui/catalogue/AucunePiece';
import { ErreurLecture, PilotePasLu } from '@/ui/catalogue/ErreurLecture';
import { FiltreTaille } from '@/ui/catalogue/FiltreTaille';
import { estCategorie, piecesDeCategorie } from '@/ui/catalogue/listes';
import { RangPiece } from '@/ui/catalogue/RangPiece';
import { enregistrerTaille, lireTaille, type TailleQuad } from '@/ui/catalogue/taille';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { ChampRecherche } from '@/ui/composants/ChampRecherche';
import { CONTENU_ECRAN, Ecran } from '@/ui/composants/Ecran';
import { Lien } from '@/ui/composants/Lien';
import { Texte } from '@/ui/composants/Texte';
import { insecable } from '@/ui/nombres';
import { lienAjouter } from '@/ui/pieces/navigation';
import { usePieces, type PiecesLues } from '@/ui/pieces/usePieces';
import { ESPACES } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';

/** Pièces d'une catégorie : recherche, taille du quad, tri par nom. */
export default function CategorieCatalogue() {
  const { t } = useTranslation();
  const retourner = useRetour('/plus/catalogue');
  const { categorie } = useLocalSearchParams<{ categorie: string }>();
  const { etat, recharger } = usePieces();
  if (!estCategorie(categorie)) return <Redirect href="/plus/catalogue" />;
  return (
    <Ecran
      sansOnglets
      retour={<BoutonNavigation icone="chevron-left" texte={t('cat.titre')} onPress={retourner} />}
      liste={typeof etat === 'object'}
    >
      {typeof etat === 'object' && <Contenu {...etat} categorie={categorie} onReessayer={recharger} />}
      {etat === 'erreur' && <ErreurLecture cle="cat.erreur" onReessayer={recharger} />}
    </Ecran>
  );
}

interface PropsContenu extends PiecesLues {
  categorie: CategoriePiece;
  onReessayer: () => void;
}

function Contenu({ pieces, pilote, categorie, onReessayer }: PropsContenu) {
  const { t } = useTranslation();
  const router = useRouter();
  const [recherche, setRecherche] = useState('');
  const [taille, setTaille] = useState(lireTaille);
  const changerTaille = (choix: TailleQuad) => {
    setTaille(choix);
    enregistrerTaille(choix);
  };
  const liste = piecesDeCategorie(pieces, categorie, recherche, taille);
  const cherche = recherche.trim() !== '';
  const ajouter = () => router.navigate(lienAjouter(categorie, recherche));
  return (
    <FlatList
      data={liste}
      keyExtractor={({ piece }) => piece.id}
      renderItem={({ item, index }) => <RangPiece prete={item} filet={index > 0} />}
      ListHeaderComponent={
        <View style={styles.entete}>
          <Texte variante="titre" accessibilityRole="header" style={styles.titre}>
            {t(`cat.categorie.${categorie}`)}
          </Texte>
          <ChampRecherche libelle={t('cat.recherche')} valeur={recherche} onChangeValeur={setRecherche} />
          <FiltreTaille taille={taille} onChangeTaille={changerTaille}>
            {liste.length > 0 && (
              <Texte variante="petit" couleur="texte2" accessibilityLiveRegion="polite">
                {insecable(t('cat.nombre', { count: liste.length }))}
              </Texte>
            )}
          </FiltreTaille>
          {!pilote && <PilotePasLu onReessayer={onReessayer} />}
        </View>
      }
      ListEmptyComponent={
        <AucunePiece
          cherche={cherche}
          onAjouter={ajouter}
          onToutesTailles={taille === 'toutes' ? undefined : () => changerTaille('toutes')}
        />
      }
      ListFooterComponent={
        cherche && liste.length > 0 ? <Lien bouton texte={t('cat.liste.ajouter')} onPress={ajouter} /> : undefined
      }
      ListFooterComponentStyle={styles.fin}
      // Un appui sur une pièce compte même quand le clavier est ouvert.
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={CONTENU_ECRAN}
    />
  );
}

const styles = StyleSheet.create({
  entete: { gap: ESPACES.esp3, paddingBottom: ESPACES.esp2 },
  fin: { paddingTop: ESPACES.esp3 },
  // 16 entre le titre et le champ, comme à l'accueil : le champ ne bouge pas d'un écran à l'autre.
  titre: { marginBottom: ESPACES.esp4 - ESPACES.esp3 },
});
