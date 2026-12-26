import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import type { PiecePrete } from '@/pieces';
import { FichePiece } from '@/ui/catalogue/FichePiece';
import { Bouton } from '@/ui/composants/Bouton';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Ecran } from '@/ui/composants/Ecran';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { lienModifier } from '@/ui/pieces/navigation';
import { AvecPieces, useMonter } from '@/ui/quads/AvecPieces';
import { lienQuad } from '@/ui/quads/navigation';
import { ESPACES } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';

/** Fiche d'une pièce ouverte pendant un choix pour un quad : la lire, puis la monter. */
export default function PieceAMonter() {
  const { t } = useTranslation();
  const { id, voir, montee } = useLocalSearchParams<{ id: string; voir: string; montee?: string }>();
  const retourner = useRetour(lienQuad(id));
  const retour = <BoutonNavigation icone="chevron-left" texte={t('cal.nav.retour')} onPress={retourner} />;
  return (
    <AvecPieces retour={retour}>
      {(pieces) => {
        const prete = pieces.lire('catalogue', voir) ?? pieces.lire('perso', voir);
        return prete ? <Contenu id={id} prete={prete} montee={montee} retour={retour} /> : <Redirect href={lienQuad(id)} />;
      }}
    </AvecPieces>
  );
}

function Contenu({ id, prete, montee, retour }: { id: string; prete: PiecePrete; montee?: string; retour: ReactNode }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { piece, catalogue } = prete;
  const { categorie } = piece;
  const { echec, monter } = useMonter(id, categorie, montee);
  return (
    <Ecran
      sansOnglets
      retour={retour}
      pied={
        // Une pièce retirée ne se choisit plus.
        piece.retiree ? undefined : (
          <View style={styles.pied}>
            {echec && <MessageChamp texte={t('commun.erreur_enregistrement')} />}
            <Bouton
              texte={t(montee === undefined ? `build.choix.titre.${categorie}` : `quad.remplacer.${categorie}`)}
              onPress={() => monter(prete)}
            />
          </View>
        )
      }
    >
      <FichePiece prete={prete}>
        {(catalogue || !piece.retiree) && (
          <Bouton
            variante="secondaire"
            texte={t(catalogue ? 'cat.fiche.corriger' : 'perso.modifier')}
            onPress={() => router.push(lienModifier(piece.id))}
          />
        )}
      </FichePiece>
    </Ecran>
  );
}

const styles = StyleSheet.create({ pied: { gap: ESPACES.esp2 } });
