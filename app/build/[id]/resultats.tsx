import { useRouter } from 'expo-router';
import { useMemo, useRef, type ComponentRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, StyleSheet, View, type ScrollView, type Text } from 'react-native';

import type { StyleVol } from '@/domaine/parametres';
import { ouvrirDonnees } from '@/donnees/ouverture';
import { garderPoussee } from '@/pieces';
import { BlocCompatibilite, RappelCompatibilite } from '@/ui/builds/BlocCompatibilite';
import { BlocRapport, PousseeSaisie } from '@/ui/builds/BlocRapport';
import { BlocTemps } from '@/ui/builds/BlocTemps';
import { BlocPoids, BlocPrix } from '@/ui/builds/BlocTotal';
import { preparerCompatibilite } from '@/ui/builds/compatibilite';
import { EcranBuild } from '@/ui/builds/EcranBuild';
import { lienBuild, lienChoisirCompare, lienOrigine, lienPoussee } from '@/ui/builds/navigation';
import { calculerResultats } from '@/ui/builds/resultats';
import { useBuild, useEcriture, type BuildOuvert } from '@/ui/builds/useBuild';
import { Bouton } from '@/ui/composants/Bouton';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Ecran } from '@/ui/composants/Ecran';
import { Groupe } from '@/ui/composants/Groupe';
import { Lien } from '@/ui/composants/Lien';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { Texte } from '@/ui/composants/Texte';
import { ESPACES, FILET, stylesParApparence, useStyles } from '@/ui/theme';

/** Résultats d'un build : des estimations, recalculées à chaque changement. */
export default function ResultatsBuild() {
  const { t } = useTranslation();
  const { id } = useBuild();
  const router = useRouter();
  // Aux pièces de ce build, même ouvert depuis une comparaison ; le bouton du téléphone, lui, y ramène.
  const retourner = () => router.dismissTo(lienBuild(id));
  const retour = <BoutonNavigation icone="chevron-left" texte={t('cal.nav.pieces')} onPress={retourner} />;
  return (
    <EcranBuild retour={retour}>
      {(ouvert) => <Contenu {...ouvert} retour={retour} retourner={retourner} />}
    </EcranBuild>
  );
}

function Contenu({ ligneBuild, pret, retour, retourner }: BuildOuvert & { retour: ReactNode; retourner: () => void }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { id, relire } = useBuild();
  const { echec, ecrire } = useEcriture();
  const resultats = useMemo(() => calculerResultats(pret), [pret]);
  const { vide, rapport, poids, prix, affichageTemps, piecesAChoisir } = resultats;
  const compatibilite = useMemo(() => preparerCompatibilite(pret), [pret]);
  const style = pret.build.style_vol;

  const defilement = useRef<ComponentRef<typeof ScrollView>>(null);
  const titreCompatibilite = useRef<ComponentRef<typeof Text>>(null);
  const hautCompatibilite = useRef(0);
  const allerCompatibilite = () => {
    defilement.current?.scrollTo({ y: hautCompatibilite.current });
    if (titreCompatibilite.current) AccessibilityInfo.sendAccessibilityEvent(titreCompatibilite.current, 'focus');
  };

  const saisir = () => router.push(lienPoussee(id));
  const garder = () =>
    void ecrire(async () => {
      await garderPoussee(await ouvrirDonnees(), id);
      await relire();
    });
  const changerStyle = (style_vol: StyleVol) => {
    if (style_vol === style) return;
    void ecrire(async () => {
      await (await ouvrirDonnees()).builds.modifier(id, { style_vol });
      await relire();
    });
  };

  /** Sans aucun chiffre, il n'y a rien à expliquer. */
  const avecChiffre =
    [rapport, poids.avecBatterie, prix].some(({ valeur }) => valeur !== undefined) || affichageTemps.cas === 'fourchette';
  return (
    <Ecran
      sansOnglets
      retour={retour}
      refDefilement={defilement}
      pied={echec ? <MessageChamp texte={t('commun.erreur_enregistrement')} /> : undefined}
    >
      <View>
        <Texte variante="titre" accessibilityRole="header">
          {ligneBuild.nom}
        </Texte>
        {!vide && compatibilite.rappel && (
          <RappelCompatibilite rappel={compatibilite.rappel} onPress={allerCompatibilite} />
        )}
      </View>
      {vide ? (
        <View style={styles.vide}>
          <Texte>{t('cal.vide')}</Texte>
          <Bouton texte={t('cal.bouton.choisir_pieces')} onPress={retourner} />
          {/* La valeur reste, même quand la dernière pièce est partie. */}
          <PousseeSaisie resultats={resultats} onSaisir={saisir} onGarder={garder} />
        </View>
      ) : (
        <>
          <BlocRapport resultats={resultats} onChoisirPieces={retourner} onSaisir={saisir} onGarder={garder} />
          <View style={styles.chiffres}>
            <Groupe>
              <BlocTemps affichage={affichageTemps} style={style} onChangeStyle={changerStyle} />
              <Suite>
                <BlocPoids poids={poids} />
              </Suite>
              <Suite>
                <BlocPrix prix={prix} seul={piecesAChoisir} />
              </Suite>
            </Groupe>
            {avecChiffre && <Lien bouton texte={t('cal.lien.origine')} onPress={() => router.push(lienOrigine(id))} />}
          </View>
          <BlocCompatibilite
            compatibilite={compatibilite}
            refTitre={titreCompatibilite}
            onLayout={({ nativeEvent }) => {
              hautCompatibilite.current = nativeEvent.layout.y;
            }}
          />
          <Bouton variante="secondaire" texte={t('build.comparer')} onPress={() => router.push(lienChoisirCompare(id))} />
        </>
      )}
    </Ecran>
  );
}

/** Bloc suivant du groupe, sous un filet. */
function Suite({ children }: { children: ReactNode }) {
  return <View style={useStyles(STYLES).suite}>{children}</View>;
}

const styles = StyleSheet.create({ vide: { gap: ESPACES.esp4 }, chiffres: { gap: ESPACES.esp2 } });

const STYLES = stylesParApparence(({ couleurs }) =>
  StyleSheet.create({
    suite: {
      marginTop: ESPACES.esp4,
      paddingTop: ESPACES.esp4,
      borderTopWidth: FILET,
      borderTopColor: couleurs.trait,
    },
  }),
);
