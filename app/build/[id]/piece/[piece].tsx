import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import type { PiecePrete } from '@/pieces';
import { EcranBuild } from '@/ui/builds/EcranBuild';
import { lienBuild } from '@/ui/builds/navigation';
import { useBuild, type BuildOuvert } from '@/ui/builds/useBuild';
import { useChoix } from '@/ui/builds/useChoix';
import { FichePiece } from '@/ui/catalogue/FichePiece';
import { Bouton } from '@/ui/composants/Bouton';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Ecran } from '@/ui/composants/Ecran';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { lienModifier } from '@/ui/pieces/navigation';
import { ESPACES } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';

/** Fiche d'une pièce ouverte pendant un choix : la lire, puis la choisir. */
export default function PieceAChoisir() {
  const { t } = useTranslation();
  const { id, piece } = useLocalSearchParams<{ id: string; piece: string }>();
  const { etat } = useBuild();
  const retourner = useRetour(lienBuild(id));
  const prete =
    typeof etat === 'object' ? (etat.pieces.lire('catalogue', piece) ?? etat.pieces.lire('perso', piece)) : undefined;
  if (typeof etat === 'object' && !prete) return <Redirect href={lienBuild(id)} />;
  const retour = (
    <BoutonNavigation
      icone="chevron-left"
      texte={prete ? t(`build.choix.titre.${prete.piece.categorie}`) : t('cal.liste.titre')}
      onPress={retourner}
    />
  );
  return (
    <EcranBuild retour={retour}>
      {(ouvert) => prete && <Contenu {...ouvert} prete={prete} retour={retour} />}
    </EcranBuild>
  );
}

function Contenu({ pret, prete, retour }: BuildOuvert & { prete: PiecePrete; retour: ReactNode }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { piece, catalogue } = prete;
  const { actuelle, choisir, echec } = useChoix(pret, piece.categorie);
  // Une pièce retirée ne se choisit plus ; celle du build y est déjà.
  const aChoisir = !piece.retiree && actuelle?.prete?.piece.id !== piece.id;
  return (
    <Ecran
      sansOnglets
      retour={retour}
      pied={
        aChoisir ? (
          <View style={styles.pied}>
            {echec && <MessageChamp texte={t('commun.erreur_enregistrement')} />}
            <Bouton texte={t('build.choix.valider')} onPress={() => choisir(prete)} />
          </View>
        ) : undefined
      }
    >
      <FichePiece prete={prete}>
        {(catalogue || !piece.retiree) && (
          <Bouton
            variante="secondaire"
            texte={t(catalogue ? 'cat.fiche.corriger' : 'perso.modifier')}
            onPress={() => router.navigate(lienModifier(piece.id))}
          />
        )}
      </FichePiece>
    </Ecran>
  );
}

const styles = StyleSheet.create({ pied: { gap: ESPACES.esp2 } });
