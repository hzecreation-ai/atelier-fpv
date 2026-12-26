import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, StyleSheet, useWindowDimensions, View } from 'react-native';

import { trierBatteries, type TriBatteries } from '@/domaine/batteries/liste';
import { LigneBatterie, LigneIllisible } from '@/ui/batteries/LigneBatterie';
import { lienBatterie, lienEtat, SCANNER } from '@/ui/batteries/navigation';
import { MenuListe } from '@/ui/batteries/MenuListe';
import { OutilsListe } from '@/ui/batteries/OutilsListe';
import { enregistrerTri, suivreTriParEtat, triDepart } from '@/ui/batteries/tri';
import { useBatteries } from '@/ui/batteries/useBatteries';
import { ErreurLecture } from '@/ui/catalogue/ErreurLecture';
import { Bouton } from '@/ui/composants/Bouton';
import { BoutonMode } from '@/ui/composants/BoutonMode';
import { CONTENU_ECRAN, Ecran } from '@/ui/composants/Ecran';
import { EtatVide } from '@/ui/composants/EtatVide';
import { Texte } from '@/ui/composants/Texte';
import { ICONE_ONGLET } from '@/ui/onglets';
import { AvisRappels } from '@/ui/rappels/AvisRappels';
import { useEchecEnPlace } from '@/ui/rappels/useEchecEnPlace';
import { ESPACES, HAUTEURS, POLICE_AGRANDIE } from '@/ui/theme';

/** « Mes batteries » (BAT-1, BAT-4, BAT-7). */
export default function Batteries() {
  const { t } = useTranslation();
  const router = useRouter();
  const { etat, recharger } = useBatteries();
  const [tri, setTri] = useState(triDepart);
  // Rappel de plusieurs gonflées : elles d'abord. Le tri choisi par le pilote reste gardé pour la prochaine ouverture.
  useEffect(() => suivreTriParEtat(() => setTri('etat')), []);
  const agrandie = useWindowDimensions().fontScale >= POLICE_AGRANDIE;
  const ajouter = () => router.navigate('/batteries/ajouter');
  const changerTri = (choix: TriBatteries) => {
    setTri(choix);
    enregistrerTri(choix);
  };

  const lues = typeof etat === 'object' ? etat : undefined;
  const echecRappels = useEchecEnPlace('liste', lues?.lignes.map(({ etat }) => etat));
  const vide = lues !== undefined && lues.lignes.length + lues.illisibles.length === 0;
  // Une batterie dont on ne sait plus si elle est gonflée passe avant tout, quel que soit le tri.
  const rangs = lues ? [...lues.illisibles, ...trierBatteries(lues.lignes, tri)] : [];
  const boutonAjouter = <Bouton texte={t('commun.ajouter')} onPress={ajouter} />;
  return (
    <Ecran
      titre={t('bat.liste.titre')}
      action={
        <View style={styles.actions}>
          <BoutonMode />
          {rangs.length > 0 && <MenuListe />}
        </View>
      }
      liste={rangs.length > 0}
      // Là même pendant la lecture ou après une erreur : c'est le geste du terrain. Liste vide : rien à scanner, et
      // la caméra serait demandée pour rien (057). Sa place reste, pour qu'« Ajouter » ne bouge pas ;
      // police agrandie, « Ajouter » la prend : sous la phrase, il sortirait d'un petit écran.
      pied={
        vide && agrandie ? (
          boutonAjouter
        ) : vide ? (
          <View testID="place-scanner" style={styles.placeScanner} />
        ) : (
          <Bouton
            scanner
            icone="qrcode-scan"
            texte={t('bat.liste.scanner')}
            // Pas `push` : deux appuis rapides ouvriraient deux scanners.
            onPress={() => router.navigate(SCANNER)}
          />
        )
      }
    >
      {etat === 'erreur' && <ErreurLecture cle="bat.liste.erreur" onReessayer={recharger} />}
      {vide && (
        <View style={styles.vide}>
          <EtatVide icone={ICONE_ONGLET.batteries} texte={t('bat.liste.vide')} />
          {!agrandie && boutonAjouter}
        </View>
      )}
      {lues && !vide && (
        <FlatList
          data={rangs}
          keyExtractor={({ id }) => id}
          renderItem={({ item, index }) =>
            'colonne' in item ? (
              <LigneIllisible batterie={item} maintenant={lues.lueLe} filet={index > 0} onPress={() => router.navigate(lienEtat(item.id))} />
            ) : (
              <LigneBatterie batterie={item} maintenant={lues.lueLe} filet={index > 0} onPress={() => router.navigate(lienBatterie(item.id))} />
            )
          }
          extraData={lues.lueLe}
          ListHeaderComponent={
            <View style={styles.tete}>
              <AvisRappels batteries={lues.lignes} echec={echecRappels} />
              <OutilsListe tri={tri} onChangeTri={changerTri} onAjouter={ajouter} />
            </View>
          }
          ListFooterComponent={
            <Texte variante="petit" couleur="texte2" style={styles.avertissement}>
              {t('bat.avertissement.general')}
            </Texte>
          }
          contentContainerStyle={CONTENU_ECRAN}
        />
      )}
    </Ecran>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', alignItems: 'center', gap: ESPACES.esp3 },
  tete: { gap: ESPACES.esp3, paddingBottom: ESPACES.esp2 },
  vide: { flexGrow: 1, gap: ESPACES.esp6 },
  placeScanner: { height: HAUTEURS.scanner },
  avertissement: { marginTop: ESPACES.esp4 },
});
