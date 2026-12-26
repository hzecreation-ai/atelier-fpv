import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { ouvrirDonnees } from '@/donnees/ouverture';
import { estVisible } from '@/fonctions';
import { remettrePieceAjoutee, retirerPieceAjoutee, type PiecePrete } from '@/pieces';
import { ErreurLecture, PilotePasLu } from '@/ui/catalogue/ErreurLecture';
import { FichePiece } from '@/ui/catalogue/FichePiece';
import { Bouton } from '@/ui/composants/Bouton';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Ecran } from '@/ui/composants/Ecran';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { Texte } from '@/ui/composants/Texte';
import { useConfirmation } from '@/ui/Confirmation';
import { lienModifier, lireDepuis, retourVers } from '@/ui/pieces/navigation';
import { usePieces } from '@/ui/pieces/usePieces';
import { ESPACES } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';

/** Fiche d'une pièce du catalogue ou du pilote, par son identifiant ; une pièce retirée s'ouvre aussi. */
export default function Piece() {
  const { t } = useTranslation();
  const { id, depuis } = useLocalSearchParams<{ id: string; depuis?: string }>();
  const { etat, recharger } = usePieces();
  const lues = typeof etat === 'object' ? etat : undefined;
  const prete = lues && (lues.pieces.lire('catalogue', id) ?? lues.pieces.lire('perso', id));
  // La fiche ramène à l'écran qui l'a ouverte ; sinon, à sa catégorie.
  const { adresse, libelle } = retourVers(lireDepuis(depuis) ?? prete?.piece.categorie ?? 'accueil');
  const retourner = useRetour(adresse);

  // Identifiant inconnu (lien périmé) : retour au catalogue. Base illisible : la pièce existe peut-être.
  if (lues?.pilote && !prete) return <Redirect href="/plus/catalogue" />;
  return (
    <Ecran sansOnglets retour={<BoutonNavigation icone="chevron-left" texte={t(libelle)} onPress={retourner} />}>
      {etat === 'erreur' && <ErreurLecture cle="cat.erreur" onReessayer={recharger} />}
      {lues && !prete && <ErreurLecture cle="perso.erreur" onReessayer={recharger} />}
      {prete && lues && (
        <>
          {!lues.pilote && <PilotePasLu onReessayer={recharger} />}
          <FichePiece prete={prete}>
            {lues.pilote && <Actions prete={prete} recharger={recharger} onRetiree={retourner} />}
          </FichePiece>
        </>
      )}
    </Ecran>
  );
}

interface PropsActions {
  prete: PiecePrete;
  recharger: () => Promise<void>;
  onRetiree: () => void;
}

function Actions({ prete, recharger, onRetiree }: PropsActions) {
  const { t } = useTranslation();
  const router = useRouter();
  const confirmer = useConfirmation();
  const [echec, setEchec] = useState(false);
  const enCours = useRef(false);
  const { id, retiree } = prete.piece;
  const modifier = () => router.navigate(lienModifier(id));

  const retirer = async () => {
    if (enCours.current) return; // deux appuis feraient deux retours en arrière
    enCours.current = true;
    setEchec(false);
    try {
      await retirerPieceAjoutee(await ouvrirDonnees(), id);
    } catch {
      setEchec(true);
      enCours.current = false;
      return;
    }
    await recharger();
    onRetiree();
    confirmer(t('perso.retiree'), async () => {
      await remettrePieceAjoutee(await ouvrirDonnees(), id);
      await recharger();
    });
  };

  if (prete.catalogue) return <Bouton variante="secondaire" texte={t('cat.fiche.corriger')} onPress={modifier} />;
  if (retiree) return null;
  return (
    <View style={styles.actions}>
      <Bouton variante="secondaire" texte={t('perso.modifier')} onPress={modifier} />
      <Bouton variante="secondaire" texte={t('perso.retirer')} onPress={() => void retirer()} />
      <Texte variante="petit" couleur="texte2">
        {t(estVisible('atelier') ? 'perso.retirer.aide' : 'perso.retirer.aide_sans_quad')}
      </Texte>
      {echec && <MessageChamp texte={t('commun.erreur_enregistrement')} />}
    </View>
  );
}

const styles = StyleSheet.create({ actions: { gap: ESPACES.esp3 } });
