import { useFocusEffect, useRouter, type Href } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, BackHandler, type ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { ajouterMesure, type MesureSaisie } from '@/batteries/resistances';
import type { BatterieAvecCycles } from '@/donnees/depots/batteries';
import { ouvrirDonnees } from '@/donnees/ouverture';
import { estProposable } from '@/domaine/batteries/etats';
import { fuseauDuTelephone } from '@/domaine/batteries/fuseau';
import { ELEMENTS_A_SAISIR_MAX } from '@/domaine/parametres';
import { controler, estCommencee, saisieDeDepart, type Saisie } from '@/ui/batteries/mesure';
import { lienResistance, LISTE_BATTERIES } from '@/ui/batteries/navigation';
import { useBatterie } from '@/ui/batteries/useBatterie';
import { useEcriture } from '@/ui/builds/useBuild';
import { useEncoreOuvert } from '@/ui/builds/useFermer';
import { ErreurLecture } from '@/ui/catalogue/ErreurLecture';
import { Bouton } from '@/ui/composants/Bouton';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { ChampDate } from '@/ui/composants/ChampDate';
import { ChampNumerique } from '@/ui/composants/ChampNumerique';
import { ControleSegmente } from '@/ui/composants/ControleSegmente';
import { Dialogue } from '@/ui/composants/Dialogue';
import { Ecran } from '@/ui/composants/Ecran';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { Texte } from '@/ui/composants/Texte';
import { formaterNombre } from '@/ui/nombres';
import { ESPACES, MARGE_ECRAN, POLICE_AGRANDIE } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';

const UNITE = 'mΩ';

/** Nouvelle mesure de résistance interne, lue sur le chargeur (BAT-6). */
export default function AjouterMesure() {
  const { t } = useTranslation();
  const { id, lues, batterie, illisible, enErreur, recharger } = useBatterie();
  const retourner = useRetour(lienResistance(id));

  if (lues && !batterie && !illisible) return <Revenir vers={LISTE_BATTERIES} />;
  // Gonflée, retirée ou illisible : aucune nouvelle mesure, l'écran précédent dit pourquoi.
  if (lues && !(batterie && estProposable(batterie.etat))) return <Revenir vers={lienResistance(id)} />;
  if (batterie) return <Formulaire batterie={batterie} onFin={retourner} onRefus={recharger} />;
  return (
    <Ecran sansOnglets retour={<BoutonNavigation icone="close" texte={t('commun.annuler')} onPress={retourner} />}>
      {enErreur && <ErreurLecture cle="bat.liste.erreur" onReessayer={recharger} />}
    </Ecran>
  );
}

/**
 * Referme le formulaire jusqu'à l'écran déjà ouvert dessous : `Redirect` en ouvrirait un second, et il faudrait deux
 * retours. Formulaire ouvert par son adresse, sans rien dessous : l'écran le remplace.
 */
function Revenir({ vers }: { vers: Href }) {
  const router = useRouter();
  const cible = useRef(vers);
  useFocusEffect(useCallback(() => router.dismissTo(cible.current), [router]));
  return null;
}

interface Props {
  batterie: BatterieAvecCycles;
  onFin: () => void;
  /** L'état a changé depuis l'ouverture : rien n'est enregistré. */
  onRefus: () => Promise<void>;
}

function Formulaire({ batterie: { id, s }, onFin, onRefus }: Props) {
  const { t } = useTranslation();
  const [saisie, setSaisie] = useState(() => saisieDeDepart(s, new Date()));
  const [tentative, setTentative] = useState(false);
  const [question, setQuestion] = useState(false);
  const { echec, ecrire, enCours } = useEcriture();
  const encoreOuvert = useEncoreOuvert();
  const defilement = useRef<ComponentRef<typeof ScrollView>>(null);
  const places = useRef<{ champs: number; lignes: number[] }>({ champs: 0, lignes: [] });
  const agrandie = useWindowDimensions().fontScale >= POLICE_AGRANDIE;

  const controle = controler(saisie, new Date());
  const changer = (changement: Partial<Saisie>) => setSaisie({ ...saisie, ...changement });
  const erreur = (rang: number) => {
    const cle = tentative ? controle.erreurs[rang] : undefined;
    return cle && t(cle);
  };

  const annuler = () => {
    if (enCours()) return; // l'enregistrement va fermer l'écran
    if (estCommencee(saisie)) setQuestion(true);
    else onFin();
  };
  useEffect(() => {
    const ecoute = BackHandler.addEventListener('hardwareBackPress', () => {
      annuler();
      return true;
    });
    return () => ecoute.remove();
  });

  const enregistrer = (mesure: MesureSaisie) => {
    let faite = false;
    void ecrire(
      async () => {
        faite = await ajouterMesure(await ouvrirDonnees(), id, mesure, new Date(), fuseauDuTelephone);
        if (!faite) await onRefus();
      },
      () => {
        if (!faite) return false;
        if (encoreOuvert()) onFin();
      },
    );
  };
  const valider = () => {
    if (controle.mesure) return enregistrer(controle.mesure);
    setTentative(true);
    const premiere = controle.erreurs.findIndex(Boolean);
    if (premiere >= 0) {
      const { champs, lignes } = places.current;
      defilement.current?.scrollTo({ y: Math.max(0, champs + (lignes[premiere] ?? 0) - MARGE_ECRAN) });
    }
    const cle = controle.erreurs[premiere] ?? controle.erreurJour;
    if (cle) AccessibilityInfo.announceForAccessibility(t(cle));
  };

  const somme = controle.somme !== undefined && (
    <Texte
      variante="titreSection"
      accessibilityLiveRegion="polite"
      accessibilityLabel={t('bat.ri.somme.a11y', { valeur: formaterNombre(controle.somme) })}
    >
      {t('bat.ri.somme', { valeur: formaterNombre(controle.somme) })}
    </Texte>
  );
  return (
    <Ecran
      sansOnglets
      refDefilement={defilement}
      retour={<BoutonNavigation icone="close" texte={t('commun.annuler')} onPress={annuler} />}
      pied={
        <View style={styles.pied}>
          {/* Fixe, donc visible clavier ouvert. Police agrandie : il ne laisserait plus de place aux champs. */}
          {!agrandie && somme}
          {echec && <MessageChamp texte={t('commun.erreur_enregistrement')} />}
          <Bouton texte={t('bat.ri.enregistrer')} onPress={valider} />
        </View>
      }
    >
      <View style={styles.formulaire}>
        <Texte variante="titre" accessibilityRole="header">
          {t('bat.ri.ajouter')}
        </Texte>
        {s <= ELEMENTS_A_SAISIR_MAX && (
          <ControleSegmente
            libelle={t('bat.ri.titre')}
            choix={[
              { valeur: 'total', texte: t('bat.ri.total') },
              { valeur: 'par_element', texte: t('bat.ri.par_element') },
            ]}
            valeur={saisie.mode}
            onChangeValeur={(mode) => {
              setTentative(false);
              changer({ mode });
            }}
          />
        )}
        <View style={styles.champs} onLayout={({ nativeEvent }) => void (places.current.champs = nativeEvent.layout.y)}>
          {saisie.mode === 'total' ? (
            <View style={styles.pleine}>
              <ChampNumerique
                libelle={t('bat.ri.total')}
                unite={UNITE}
                lectureUnite={t('bat.ri.unite.a11y')}
                valeur={saisie.total}
                onChangeValeur={(total) => changer({ total })}
                erreur={erreur(0)}
              />
            </View>
          ) : (
            saisie.elements.map((texte, rang) => (
              <View
                key={rang}
                style={agrandie ? styles.pleine : styles.moitie}
                onLayout={({ nativeEvent }) => void (places.current.lignes[rang] = nativeEvent.layout.y)}
              >
                <ChampNumerique
                  libelle={t('bat.ri.element', { n: rang + 1 })}
                  unite={UNITE}
                  lectureUnite={t('bat.ri.unite.a11y')}
                  valeur={texte}
                  onChangeValeur={(valeur) => changer({ elements: saisie.elements.map((avant, i) => (i === rang ? valeur : avant)) })}
                  erreur={erreur(rang)}
                />
              </View>
            ))
          )}
        </View>
        {agrandie && somme}
        <ChampDate
          libelle={t('bat.ri.date')}
          jour={saisie.jour}
          onChange={(jour) => changer({ jour })}
          erreur={controle.erreurJour && t(controle.erreurJour)}
        />
      </View>
      {question && (
        <Dialogue
          question={t('perso.abandon')}
          renoncer={{ texte: t('perso.abandon.non'), onPress: () => setQuestion(false) }}
          confirmer={{ texte: t('perso.abandon.oui'), onPress: onFin }}
        />
      )}
    </Ecran>
  );
}

const styles = StyleSheet.create({
  formulaire: { gap: ESPACES.esp5 },
  champs: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: ESPACES.esp4 },
  pleine: { width: '100%' },
  moitie: { width: '48%' },
  pied: { gap: ESPACES.esp3 },
});
