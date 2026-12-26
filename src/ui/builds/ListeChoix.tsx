import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, StyleSheet, useWindowDimensions, View } from 'react-native';

import type { CategoriePiece } from '@/catalogue/schema';
import type { PiecePrete, Pieces } from '@/pieces';
import { ESPACES, POLICE_AGRANDIE } from '@/ui/theme';

import { AucunePiece } from '../catalogue/AucunePiece';
import { FiltreTaille } from '../catalogue/FiltreTaille';
import { piecesDeCategorie } from '../catalogue/listes';
import { enregistrerTaille, lireTaille, type TailleQuad } from '../catalogue/taille';
import { ChampRecherche } from '../composants/ChampRecherche';
import { CONTENU_ECRAN, Ecran } from '../composants/Ecran';
import { Lien } from '../composants/Lien';
import { MessageChamp } from '../composants/MessageChamp';
import { Texte } from '../composants/Texte';
import { RangChoix } from './RangChoix';

interface Props {
  retour: ReactNode;
  titre: string;
  /** Sous le titre, avant la recherche. */
  avis?: string;
  /** Sous le filtre. */
  rappel?: string;
  pieces: Pieces;
  role: CategoriePiece;
  /** Pièce déjà en place, et le mot qui le dit. */
  actuelle?: { ref_id: string; mention: string };
  /** En tête, sauf pendant une recherche : pièce en place qui n'est plus proposée. */
  retiree?: PiecePrete;
  /** Stables : la liste est longue. */
  onChoisir: (prete: PiecePrete) => void;
  onVoir: (prete: PiecePrete) => void;
  /** Reçoit le texte cherché, repris comme nom. */
  onAjouter: (recherche: string) => void;
  boutonRetirer?: ReactNode;
  echec: boolean;
}

/** Choix de la pièce d'un rôle, pour un build ou un quad : même liste, même recherche et même filtre que le catalogue. */
export function ListeChoix({ retour, titre, avis, rappel, pieces, role, actuelle, retiree, onChoisir, onVoir, onAjouter, boutonRetirer, echec }: Props) {
  const { t } = useTranslation();
  const [recherche, setRecherche] = useState('');
  const [taille, setTaille] = useState(lireTaille);
  const changerTaille = (choix: TailleQuad) => {
    setTaille(choix);
    enregistrerTaille(choix);
  };
  const ajouter = () => onAjouter(recherche);

  const cherche = recherche.trim() !== '';
  const trouvees = piecesDeCategorie(pieces, role, recherche, taille);
  // Fixe en bas, sauf en police agrandie : sur un petit écran, il ne laisserait plus de place aux pièces.
  const enBas = useWindowDimensions().fontScale < POLICE_AGRANDIE ? boutonRetirer : undefined;
  return (
    <Ecran
      sansOnglets
      liste
      retour={retour}
      pied={
        echec || enBas ? (
          <View style={styles.pied}>
            {echec && <MessageChamp texte={t('commun.erreur_enregistrement')} />}
            {enBas}
          </View>
        ) : undefined
      }
    >
      <FlatList
        data={[...(retiree && !cherche ? [retiree] : []), ...trouvees]}
        keyExtractor={({ piece }) => piece.id}
        renderItem={({ item, index }) => (
          <RangChoix
            prete={item}
            filet={index > 0}
            mention={item.piece.id === actuelle?.ref_id ? actuelle.mention : undefined}
            onChoisir={onChoisir}
            onVoir={onVoir}
          />
        )}
        ListHeaderComponent={
          <View style={styles.entete}>
            <Texte variante="titre" accessibilityRole="header" style={avis === undefined && styles.titre}>
              {titre}
            </Texte>
            {avis !== undefined && (
              <Texte variante="petit" couleur="texte2" style={styles.titre}>
                {avis}
              </Texte>
            )}
            <ChampRecherche libelle={t('cat.recherche')} valeur={recherche} onChangeValeur={setRecherche} />
            <FiltreTaille taille={taille} onChangeTaille={changerTaille}>
              <Lien bouton petit texte={t('build.choix.ma_piece')} onPress={ajouter} />
            </FiltreTaille>
            {rappel !== undefined && (
              <Texte variante="petit" couleur="texte2">
                {rappel}
              </Texte>
            )}
          </View>
        }
        ListFooterComponent={!enBas && boutonRetirer ? <View style={styles.fin}>{boutonRetirer}</View> : undefined}
        ListEmptyComponent={
          <AucunePiece
            cherche={cherche}
            onAjouter={ajouter}
            onToutesTailles={taille === 'toutes' ? undefined : () => changerTaille('toutes')}
          />
        }
        // Un appui sur une pièce compte même quand le clavier est ouvert.
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={CONTENU_ECRAN}
      />
    </Ecran>
  );
}

const styles = StyleSheet.create({
  entete: { gap: ESPACES.esp3, paddingBottom: ESPACES.esp1 },
  fin: { paddingTop: ESPACES.esp4 },
  pied: { gap: ESPACES.esp2 },
  // 16 avant le champ, comme au catalogue.
  titre: { marginBottom: ESPACES.esp4 - ESPACES.esp3 },
});
