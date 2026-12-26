import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SectionList, StyleSheet, View } from 'react-native';

import { AucunePiece } from '@/ui/catalogue/AucunePiece';
import { ErreurLecture, PilotePasLu } from '@/ui/catalogue/ErreurLecture';
import { compterParCategorie, resultatsParCategorie } from '@/ui/catalogue/listes';
import { RangPiece } from '@/ui/catalogue/RangPiece';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { ChampRecherche } from '@/ui/composants/ChampRecherche';
import { CONTENU_ECRAN, Ecran } from '@/ui/composants/Ecran';
import { Lien } from '@/ui/composants/Lien';
import { Rang } from '@/ui/composants/Rang';
import { Texte } from '@/ui/composants/Texte';
import { lienAjouter } from '@/ui/pieces/navigation';
import { usePieces, type PiecesLues } from '@/ui/pieces/usePieces';
import { ESPACES } from '@/ui/theme';

/** Accueil du catalogue : chercher partout, ou entrer par catégorie. */
export default function AccueilCatalogue() {
  const { t } = useTranslation();
  const router = useRouter();
  const { etat, recharger } = usePieces();
  const retour = (
    <BoutonNavigation icone="chevron-left" texte={t('plus.titre')} onPress={() => router.dismissTo('/plus')} />
  );
  return (
    <Ecran retour={retour} liste={typeof etat === 'object'}>
      {typeof etat === 'object' && <Contenu {...etat} onReessayer={recharger} />}
      {etat === 'erreur' && <ErreurLecture cle="cat.erreur" onReessayer={recharger} />}
    </Ecran>
  );
}

function Contenu({ pieces, pilote, onReessayer }: PiecesLues & { onReessayer: () => void }) {
  const { t } = useTranslation();
  const router = useRouter();
  const [recherche, setRecherche] = useState('');
  const cherche = recherche.trim() !== '';
  const sections = cherche ? resultatsParCategorie(pieces, recherche) : [];
  const ajouter = () => router.navigate(lienAjouter('accueil', recherche));
  return (
    <SectionList
      sections={sections}
      keyExtractor={({ piece }) => piece.id}
      renderSectionHeader={({ section }) => (
        <Texte variante="titreSection" accessibilityRole="header" style={styles.groupe}>
          {t(`cat.categorie.${section.categorie}`)}
        </Texte>
      )}
      renderItem={({ item, index }) => <RangPiece prete={item} filet={index > 0} depuis="accueil" />}
      ListHeaderComponent={
        <View style={styles.entete}>
          <Texte variante="titre" accessibilityRole="header">
            {t('cat.titre')}
          </Texte>
          <ChampRecherche libelle={t('cat.recherche')} valeur={recherche} onChangeValeur={setRecherche} />
          {!pilote && <PilotePasLu onReessayer={onReessayer} />}
          {!cherche && <Categories pieces={pieces} pilote={pilote} />}
        </View>
      }
      ListEmptyComponent={cherche ? <AucunePiece cherche onAjouter={ajouter} /> : undefined}
      ListFooterComponent={
        sections.length > 0 ? <Lien bouton texte={t('cat.liste.ajouter')} onPress={ajouter} /> : undefined
      }
      ListFooterComponentStyle={styles.fin}
      stickySectionHeadersEnabled={false}
      // Un appui sur une pièce compte même quand le clavier est ouvert.
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={CONTENU_ECRAN}
    />
  );
}

function Categories({ pieces, pilote }: Pick<PiecesLues, 'pieces' | 'pilote'>) {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <View>
      <MesPieces nombre={pilote ? pieces.mesPieces().length : undefined} />
      {compterParCategorie(pieces).map(({ categorie, nombre }) => {
        const nom = t(`cat.categorie.${categorie}`);
        return (
          <Rang
            key={categorie}
            filet
            lecture={`${nom}, ${t('cat.nombre', { count: nombre })}`}
            onPress={() => router.navigate({ pathname: '/catalogue/[categorie]', params: { categorie } })}
            gauche={<Texte>{nom}</Texte>}
            droite={<Texte couleur="texte2">{nombre}</Texte>}
          />
        );
      })}
    </View>
  );
}

/** `nombre` absent : pièces du pilote illisibles, l'écran suivant le dit. */
function MesPieces({ nombre }: { nombre?: number }) {
  const { t } = useTranslation();
  const router = useRouter();
  const titre = t('perso.titre');
  return (
    <Rang
      lecture={nombre === undefined ? titre : `${titre}, ${t('cat.nombre', { count: nombre })}`}
      onPress={() => router.navigate('/catalogue/mes-pieces')}
      gauche={<Texte fort>{titre}</Texte>}
      droite={nombre === undefined ? undefined : <Texte couleur="texte2">{nombre}</Texte>}
    />
  );
}

const styles = StyleSheet.create({
  fin: { paddingTop: ESPACES.esp3 },
  entete: { gap: ESPACES.esp4 },
  groupe: { paddingTop: ESPACES.esp6, paddingBottom: ESPACES.esp1 },
});
