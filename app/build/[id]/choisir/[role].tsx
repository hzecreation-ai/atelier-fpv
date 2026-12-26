import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, StyleSheet, useWindowDimensions, View } from 'react-native';

import type { CategoriePiece } from '@/catalogue/schema';
import type { PiecePrete } from '@/pieces';
import { EcranBuild } from '@/ui/builds/EcranBuild';
import { lienAjouterAuBuild, lienBuild, lienFicheBuild } from '@/ui/builds/navigation';
import { RangChoix } from '@/ui/builds/RangChoix';
import { estIntegrable } from '@/ui/builds/roles';
import { useChoix } from '@/ui/builds/useChoix';
import type { BuildOuvert } from '@/ui/builds/useBuild';
import { AucunePiece } from '@/ui/catalogue/AucunePiece';
import { FiltreTaille } from '@/ui/catalogue/FiltreTaille';
import { estCategorie, piecesDeCategorie } from '@/ui/catalogue/listes';
import { enregistrerTaille, lireTaille, type TailleQuad } from '@/ui/catalogue/taille';
import { Bouton } from '@/ui/composants/Bouton';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { ChampRecherche } from '@/ui/composants/ChampRecherche';
import { CONTENU_ECRAN, Ecran } from '@/ui/composants/Ecran';
import { Lien } from '@/ui/composants/Lien';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { Texte } from '@/ui/composants/Texte';
import { ESPACES, POLICE_AGRANDIE } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';

/** Choix de la pièce d'un rôle : même liste et même filtre que le catalogue. Un appui choisit et revient. */
export default function ChoisirPiece() {
  const { t } = useTranslation();
  const { id, role } = useLocalSearchParams<{ id: string; role: string }>();
  const retourner = useRetour(lienBuild(id));
  if (!estCategorie(role)) return <Redirect href={lienBuild(id)} />;
  const retour = <BoutonNavigation icone="close" texte={t('commun.annuler')} onPress={retourner} />;
  return <EcranBuild retour={retour}>{(ouvert) => <Contenu {...ouvert} role={role} retour={retour} />}</EcranBuild>;
}

function Contenu({ pieces, pret, role, retour }: BuildOuvert & { role: CategoriePiece; retour: ReactNode }) {
  const { t } = useTranslation();
  const router = useRouter();
  const [recherche, setRecherche] = useState('');
  const [taille, setTaille] = useState(lireTaille);
  const changerTaille = (choix: TailleQuad) => {
    setTaille(choix);
    enregistrerTaille(choix);
  };
  const { actuelle, choisir, retirer, echec } = useChoix(pret, role);
  const { id } = pret.build;
  const voir = useCallback((prete: PiecePrete) => router.push(lienFicheBuild(id, prete.piece.id)), [router, id]);
  const ajouter = () => router.push(lienAjouterAuBuild(id, role, recherche));

  const cherche = recherche.trim() !== '';
  const trouvees = piecesDeCategorie(pieces, role, recherche, taille);
  // Plus proposée, mais encore dans ce build : c'est ici que sa fiche s'ouvre et le dit.
  const retiree = !cherche && actuelle?.prete?.piece.retiree ? [actuelle.prete] : [];
  const boutonRetirer = actuelle && (
    <Bouton variante="secondaire" texte={t(`build.choix.retirer.${role}`)} onPress={retirer} />
  );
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
        data={[...retiree, ...trouvees]}
        keyExtractor={({ piece }) => piece.id}
        renderItem={({ item, index }) => (
          <RangChoix
            prete={item}
            filet={index > 0}
            dansCeBuild={item.piece.id === actuelle?.prete?.piece.id}
            onChoisir={choisir}
            onVoir={voir}
          />
        )}
        ListHeaderComponent={
          <View style={styles.entete}>
            <Texte variante="titre" accessibilityRole="header" style={styles.titre}>
              {t(`build.choix.titre.${role}`)}
            </Texte>
            <ChampRecherche libelle={t('cat.recherche')} valeur={recherche} onChangeValeur={setRecherche} />
            <FiltreTaille taille={taille} onChangeTaille={changerTaille}>
              <Lien bouton petit texte={t('build.choix.ma_piece')} onPress={ajouter} />
            </FiltreTaille>
            {estIntegrable(role) && (
              <Texte variante="petit" couleur="texte2">
                {t(`build.choix.rappel_${role}`)}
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
  // 16 entre le titre et le champ, comme au catalogue.
  titre: { marginBottom: ESPACES.esp4 - ESPACES.esp3 },
});
