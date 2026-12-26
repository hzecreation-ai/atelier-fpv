import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FlatList, StyleSheet, View } from 'react-native';

import type { Pieces } from '@/pieces';
import { ErreurLecture } from '@/ui/catalogue/ErreurLecture';
import { trierParNom } from '@/ui/catalogue/listes';
import { RangPiece } from '@/ui/catalogue/RangPiece';
import { Bouton } from '@/ui/composants/Bouton';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { CONTENU_ECRAN, Ecran } from '@/ui/composants/Ecran';
import { EtatVide } from '@/ui/composants/EtatVide';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { Texte } from '@/ui/composants/Texte';
import { insecable } from '@/ui/nombres';
import { ICONE_ONGLET } from '@/ui/onglets';
import { lienAjouter } from '@/ui/pieces/navigation';
import { usePieces } from '@/ui/pieces/usePieces';
import { ESPACES } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';

/** Pièces ajoutées et pièces corrigées par le pilote. */
export default function MesPieces() {
  const { t } = useTranslation();
  const router = useRouter();
  const retourner = useRetour('/plus/catalogue');
  const { etat, recharger } = usePieces();
  const pieces = typeof etat === 'object' && etat.pilote ? etat.pieces : undefined;
  const ajouter = <Bouton texte={t('perso.ajouter')} onPress={() => router.navigate(lienAjouter('mes-pieces'))} />;
  const remplie = pieces !== undefined && pieces.mesPieces().length > 0;
  return (
    <Ecran
      sansOnglets
      retour={<BoutonNavigation icone="chevron-left" texte={t('cat.titre')} onPress={retourner} />}
      liste={remplie}
      pied={remplie ? ajouter : undefined}
    >
      {remplie && <Liste pieces={pieces} />}
      {pieces && !remplie && (
        <>
          <Entete illisibles={pieces.illisibles} />
          <View style={styles.vide}>
            <EtatVide icone={ICONE_ONGLET.atelier} titre={t('perso.vide.titre')} texte={t('perso.vide.texte')} />
          </View>
          {ajouter}
        </>
      )}
      {!pieces && etat !== 'chargement' && (
        <>
          <Entete illisibles={0} />
          <ErreurLecture cle="perso.erreur" onReessayer={recharger} />
        </>
      )}
    </Ecran>
  );
}

function Liste({ pieces }: { pieces: Pieces }) {
  return (
    <FlatList
      data={trierParNom(pieces.mesPieces())}
      keyExtractor={({ piece }) => piece.id}
      renderItem={({ item, index }) => <RangPiece prete={item} filet={index > 0} depuis="mes-pieces" />}
      ListHeaderComponent={<Entete illisibles={pieces.illisibles} />}
      ListHeaderComponentStyle={styles.enteteListe}
      contentContainerStyle={CONTENU_ECRAN}
    />
  );
}

function Entete({ illisibles }: { illisibles: number }) {
  const { t } = useTranslation();
  return (
    <View style={styles.entete}>
      <Texte variante="titre" accessibilityRole="header">
        {t('perso.titre')}
      </Texte>
      {illisibles > 0 && <MessageChamp avertissement texte={insecable(t('perso.illisible', { count: illisibles }))} />}
    </View>
  );
}

const styles = StyleSheet.create({
  entete: { gap: ESPACES.esp3 },
  enteteListe: { paddingBottom: ESPACES.esp3 },
  vide: { paddingVertical: ESPACES.esp8 },
});
