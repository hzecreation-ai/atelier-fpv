import { useLocalSearchParams, useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { ouvrirDonnees } from '@/donnees/ouverture';
import { demonter } from '@/quads/changements';
import { Bouton } from '@/ui/composants/Bouton';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Ecran } from '@/ui/composants/Ecran';
import { Lien } from '@/ui/composants/Lien';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { EcranQuad, RetourFiche } from '@/ui/quads/EcranQuad';
import { trouverMontee, type PieceMontee } from '@/ui/quads/fiche';
import { FicheMontee } from '@/ui/quads/FicheMontee';
import { lienChoisirPour, lienCorriger, lienDiversQuad, lienQuad } from '@/ui/quads/navigation';
import { useGesteQuad } from '@/ui/quads/useGestesQuad';
import { ESPACES } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';

/** Une pièce montée sur un quad : ses valeurs, puis la remplacer, la corriger ou la retirer. */
export default function PieceDuQuad() {
  const { t } = useTranslation();
  const { id, piece } = useLocalSearchParams<{ id: string; piece: string }>();
  const retourner = useRetour(lienQuad(id));
  const retour = (texte: string) => <BoutonNavigation icone="chevron-left" texte={texte} onPress={retourner} />;
  return (
    <EcranQuad id={id} retour={retour(t('cal.nav.retour'))}>
      {({ quad, lecture }) => {
        const montee = trouverMontee(lecture, piece);
        return montee ? <Contenu quadId={id} montee={montee} retour={retour(quad.nom)} /> : <RetourFiche id={id} />;
      }}
    </EcranQuad>
  );
}

function Contenu({ quadId, montee, retour }: { quadId: string; montee: PieceMontee; retour: ReactNode }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { echec, faire } = useGesteQuad(quadId);
  const { id, role, corrigeable } = montee;
  return (
    <Ecran sansOnglets retour={retour} pied={echec ? <MessageChamp texte={t('commun.erreur_enregistrement')} /> : undefined}>
      <FicheMontee montee={montee} />
      <View style={styles.boutons}>
        <Bouton
          texte={t(`quad.remplacer.${role}`)}
          onPress={() => router.navigate(role === 'divers' ? lienDiversQuad(quadId, { remplace: id }) : lienChoisirPour(quadId, role, id))}
        />
        {corrigeable && (
          <Bouton
            variante="secondaire"
            texte={t(role === 'divers' ? 'build.divers.modifier' : 'quad.piece.corriger')}
            onPress={() => router.navigate(role === 'divers' ? lienDiversQuad(quadId, { corrige: id }) : lienCorriger(quadId, id))}
          />
        )}
        <View style={styles.retirer}>
          <Lien bouton texte={t('quad.piece.retirer')} onPress={() => faire(async () => demonter(await ouvrirDonnees(), id, role))} />
        </View>
      </View>
    </Ecran>
  );
}

const styles = StyleSheet.create({
  boutons: { gap: ESPACES.esp3 },
  retirer: { flexDirection: 'row', justifyContent: 'center' },
});
