import { useCameraPermissions } from 'expo-camera';
import { useIsFocused, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, AppState, Linking, StyleSheet, useWindowDimensions, View } from 'react-native';

import { identifierScan } from '@/batteries/scan';
import { ouvrirDonnees } from '@/donnees/ouverture';
import { estVisible } from '@/fonctions';
import { lienAjouterEtiquette, lienBatterieScannee, lienEtat, LISTE_BATTERIES } from '@/ui/batteries/navigation';
import { Viseur } from '@/ui/batteries/Viseur';
import { useEncoreOuvert } from '@/ui/builds/useFermer';
import { ErreurLecture } from '@/ui/catalogue/ErreurLecture';
import { Bouton } from '@/ui/composants/Bouton';
import { BoutonMode } from '@/ui/composants/BoutonMode';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Ecran } from '@/ui/composants/Ecran';
import { Lien } from '@/ui/composants/Lien';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { Texte } from '@/ui/composants/Texte';
import { ESPACES, POLICE_AGRANDIE } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';
import { vibrer } from '@/ui/vibrer';

type Etape = { type: 'viser' } | { type: 'inconnue'; code: string } | { type: 'panne' } | { type: 'base' };

/**
 * Lit le QR code d'une batterie et ouvre sa fiche (BAT-3). Il se fait remplacer par l'écran suivant : le retour mène
 * à la liste, jamais à une caméra qui relirait aussitôt la même étiquette.
 */
export default function Scanner() {
  const { t } = useTranslation();
  const router = useRouter();
  const retourner = useRetour(LISTE_BATTERIES);
  const encoreOuvert = useEncoreOuvert();
  const agrandie = useWindowDimensions().fontScale >= POLICE_AGRANDIE;
  const auPremierPlan = useIsFocused();
  const [permission, demander, relirePermission] = useCameraPermissions();
  const [etape, setEtape] = useState<Etape>({ type: 'viser' });
  const [etranger, setEtranger] = useState(false);
  const [lampe, setLampe] = useState(false);
  /** Une lecture à la fois ; reste vrai une fois le code reconnu : la caméra le relit plusieurs fois par seconde. */
  const occupe = useRef(false);

  // Question du téléphone, posée une seule fois ; ensuite, seuls ses réglages peuvent changer la réponse.
  const aDemander = permission?.status === 'undetermined';
  useEffect(() => {
    if (aDemander) demander().catch(() => setEtape({ type: 'panne' }));
  }, [aDemander, demander]);
  // Au retour des réglages.
  useEffect(() => {
    const ecoute = AppState.addEventListener('change', (etat) => {
      if (etat === 'active') relirePermission().catch(() => {});
    });
    return () => ecoute.remove();
  }, [relirePermission]);

  const viser = () => {
    occupe.current = false;
    setEtranger(false);
    setLampe(false);
    setEtape({ type: 'viser' });
  };
  const lire = async (contenu: string) => {
    if (occupe.current) return;
    occupe.current = true;
    try {
      const scan = await identifierScan(contenu, ouvrirDonnees);
      if (!encoreOuvert()) return;
      if (scan.type === 'etranger') {
        setEtranger(true);
        occupe.current = false;
      } else if (scan.type === 'inconnue') {
        setEtape(scan);
        AccessibilityInfo.announceForAccessibility(t('bat.scan.inconnu'));
      } else {
        vibrer();
        router.replace(scan.type === 'trouvee' ? lienBatterieScannee(scan.id) : lienEtat(scan.id));
      }
    } catch {
      setEtape({ type: 'base' });
    }
  };

  const refusee = permission !== null && !permission.granted && !aDemander;
  const vise = etape.type === 'viser' && !refusee;
  // Petit écran, police agrandie : la place va d'abord à l'image, le lien passe dessous.
  const consigneVisible = !(agrandie && etranger);
  const choisir = { texte: t('bat.scan.liste'), onPress: retourner };
  const lienListe = (
    <View style={styles.centre}>
      <Lien {...choisir} />
    </View>
  );
  return (
    <Ecran
      sansOnglets
      retour={<BoutonNavigation icone="close" texte={t('commun.fermer')} iconeSeule={agrandie} onPress={retourner} />}
      action={<BoutonMode />}
      pied={
        vise ? (
          <View style={styles.pied}>
            {permission?.granted && (
              <Bouton
                variante="secondaire"
                icone={lampe ? 'flashlight-off' : 'flashlight'}
                texte={t('bat.scan.lampe')}
                lecture={t(lampe ? 'bat.scan.lampe.eteindre_a11y' : 'bat.scan.lampe.allumer_a11y')}
                onPress={() => setLampe(!lampe)}
              />
            )}
            {!agrandie && lienListe}
          </View>
        ) : undefined
      }
    >
      {vise && (
        <>
          <View style={styles.consigne}>
            {consigneVisible && (
              <Texte variante="titreSection" accessibilityRole="header" style={styles.texteCentre}>
                {t('bat.scan.viser')}
              </Texte>
            )}
            {etranger && <MessageChamp avertissement texte={t('bat.scan.autre_code')} />}
          </View>
          {/* Sous un autre écran, la caméra resterait allumée. */}
          {permission?.granted && auPremierPlan && (
            <Viseur lampe={lampe} onLecture={(contenu) => void lire(contenu)} onPanne={() => setEtape({ type: 'panne' })} />
          )}
          {agrandie && lienListe}
        </>
      )}
      {etape.type === 'inconnue' && (
        <Blocage
          texte={t('bat.scan.inconnu')}
          // L'import est caché tant que la sauvegarde l'est.
          aide={estVisible('sauvegarde') ? t('bat.scan.inconnu.aide') : undefined}
          principal={{ texte: t('bat.scan.rescanner'), onPress: viser }}
          secondaire={{ texte: t('bat.scan.creer'), onPress: () => router.replace(lienAjouterEtiquette(etape.code)) }}
        />
      )}
      {etape.type === 'base' && <ErreurLecture cle="bat.liste.erreur" onReessayer={viser} />}
      {etape.type === 'panne' && (
        <Blocage
          texte={t('bat.scan.camera_erreur')}
          principal={{ texte: t('commun.reessayer'), onPress: viser }}
          secondaire={choisir}
        />
      )}
      {etape.type === 'viser' && refusee && (
        <Blocage
          texte={t('bat.scan.camera_refusee')}
          principal={{ texte: t('bat.scan.ouvrir_reglages'), onPress: () => void Linking.openSettings().catch(() => {}) }}
          secondaire={choisir}
        />
      )}
    </Ecran>
  );
}

interface Action {
  texte: string;
  onPress: () => void;
}

/** Ce qui empêche de continuer, et les deux façons d'en sortir. */
function Blocage({ texte, aide, principal, secondaire }: { texte: string; aide?: string; principal: Action; secondaire: Action }) {
  return (
    <View style={styles.blocage}>
      <Texte variante="titreSection" accessibilityRole="header">
        {texte}
      </Texte>
      {aide !== undefined && <Texte>{aide}</Texte>}
      <View style={styles.actions}>
        <Bouton {...principal} />
        <Bouton {...secondaire} variante="secondaire" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pied: { gap: ESPACES.esp2 },
  centre: { flexDirection: 'row', justifyContent: 'center' },
  consigne: { gap: ESPACES.esp3 },
  texteCentre: { textAlign: 'center' },
  blocage: { gap: ESPACES.esp2 },
  actions: { gap: ESPACES.esp3, marginTop: ESPACES.esp4 },
});
