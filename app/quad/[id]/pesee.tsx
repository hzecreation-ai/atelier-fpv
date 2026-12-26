import { Redirect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';

import { semblePeseAvecBatterie } from '@/domaine/calcul/pesee';
import { useEcriture } from '@/ui/builds/useBuild';
import { useEncoreOuvert } from '@/ui/builds/useFermer';
import { ErreurLecture } from '@/ui/catalogue/ErreurLecture';
import { Bouton } from '@/ui/composants/Bouton';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { ChampNumerique } from '@/ui/composants/ChampNumerique';
import { Ecran } from '@/ui/composants/Ecran';
import { Lien } from '@/ui/composants/Lien';
import { MentionEtat } from '@/ui/composants/MentionEtat';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { Texte } from '@/ui/composants/Texte';
import { ecrireSaisie, formaterDixieme } from '@/ui/nombres';
import { preparerFiche } from '@/ui/quads/fiche';
import { lienQuad, LISTE_QUADS } from '@/ui/quads/navigation';
import { lirePesee, peserQuad, retirerPesee, texteEcart } from '@/ui/quads/pesee';
import { lireQuad, type QuadAvecPieces } from '@/ui/quads/quads';
import { NonComptes } from '@/ui/quads/Totaux';
import { useDepart } from '@/ui/quads/useLecture';
import { ESPACES } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';

const GRAMMES = 'g';

/** Ce que dit la balance, sans batterie (QUAD-2). L'écart avec le calcul suit la frappe. */
export default function PeseeQuad() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const retourner = useRetour(lienQuad(id));
  const { depart, enErreur, relire } = useDepart(useCallback(() => lireQuad(id), [id]));
  if (depart?.lu) return <Saisie {...depart.lu} retourner={retourner} />;
  if (depart) return <Redirect href={LISTE_QUADS} />;
  return (
    <Ecran sansOnglets retour={<BoutonNavigation icone="close" texte={t('commun.annuler')} onPress={retourner} />}>
      {enErreur && <ErreurLecture cle="quad.erreur" onReessayer={() => void relire()} />}
    </Ecran>
  );
}

function Saisie({ quad, lecture, retourner }: QuadAvecPieces & { retourner: () => void }) {
  const { t } = useTranslation();
  const encoreOuvert = useEncoreOuvert();
  const { echec, ecrire } = useEcriture();
  const { id, poids_pese_g } = quad;
  const [texte, setTexte] = useState(poids_pese_g === null ? '' : ecrireSaisie(poids_pese_g));
  /** Après un premier essai refusé, jusqu'à la frappe suivante. */
  const [refusee, setRefusee] = useState(false);
  const { valeur, erreur } = lirePesee(texte);
  const poids = preparerFiche(quad, lecture).totaux?.poids;
  const calcule_g = poids?.sansBatterie.valeur;
  /** Proche du calculé avec batterie : l'écart serait surtout le poids de la batterie, il n'est donc pas montré. */
  const suspecte = poids !== undefined && valeur !== undefined && semblePeseAvecBatterie(valeur, poids);

  const fermer = () => {
    if (encoreOuvert()) retourner();
  };
  const enregistrer = () => {
    if (valeur === undefined) {
      setRefusee(true);
      AccessibilityInfo.announceForAccessibility(t(erreur));
      return;
    }
    void ecrire(() => peserQuad(id, valeur), fermer);
  };

  return (
    <Ecran
      sansOnglets
      retour={<BoutonNavigation icone="close" texte={t('commun.annuler')} onPress={retourner} />}
      pied={
        <View style={styles.pied}>
          {echec && <MessageChamp texte={t('commun.erreur_enregistrement')} />}
          <Bouton texte={t('quad.pesee.enregistrer')} onPress={enregistrer} />
        </View>
      }
    >
      <Texte variante="titre" accessibilityRole="header">
        {t('quad.pesee.titre')}
      </Texte>
      <View style={styles.saisie}>
        <ChampNumerique
          libelle={t('quad.pesee.champ')}
          unite={GRAMMES}
          valeur={texte}
          onChangeValeur={(saisi) => {
            setTexte(saisi);
            setRefusee(false);
          }}
          erreur={refusee && erreur !== undefined ? t(erreur) : undefined}
          actifAuDepart
        />
        {!suspecte && poids !== undefined && valeur !== undefined && calcule_g !== undefined && (
          <>
            <NonComptes roles={poids.rolesNonComptes} />
            <Texte fort accessibilityLiveRegion="polite">
              {texteEcart(t, valeur, calcule_g)}
            </Texte>
          </>
        )}
        {suspecte && poids.avecBatterie.valeur !== undefined && (
          <View style={styles.avis}>
            <MentionEtat etat="controle_orange" />
            <Texte accessibilityLiveRegion="polite">
              {t('quad.pesee.avec_batterie', { poids: formaterDixieme(poids.avecBatterie.valeur) })}
            </Texte>
          </View>
        )}
        <Texte variante="petit" couleur="texte2">
          {t('quad.pesee.aide')}
        </Texte>
        {poids_pese_g !== null && (
          <Lien bouton texte={t('quad.pesee.retirer')} onPress={() => void ecrire(() => retirerPesee(id), fermer)} />
        )}
      </View>
    </Ecran>
  );
}

const styles = StyleSheet.create({
  pied: { gap: ESPACES.esp3 },
  saisie: { gap: ESPACES.esp3 },
  avis: { gap: ESPACES.esp1 },
});
