import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { texteRapport } from '@/ui/builds/resultats';
import { Bouton } from '@/ui/composants/Bouton';
import { BoutonFermer } from '@/ui/composants/BoutonFermer';
import { BoutonMode } from '@/ui/composants/BoutonMode';
import { ChampNumerique } from '@/ui/composants/ChampNumerique';
import { ControleSegmente } from '@/ui/composants/ControleSegmente';
import { Ecran } from '@/ui/composants/Ecran';
import { EtatVide } from '@/ui/composants/EtatVide';
import { Groupe } from '@/ui/composants/Groupe';
import { Lien } from '@/ui/composants/Lien';
import { Ligne } from '@/ui/composants/Ligne';
import { ETATS, MentionChargee, MentionEtat, type Etat } from '@/ui/composants/MentionEtat';
import { Texte } from '@/ui/composants/Texte';
import { formaterGrammes, lireNombre } from '@/ui/nombres';
import { ICONE_ONGLET } from '@/ui/onglets';
import { ESPACES } from '@/ui/theme';

const STYLES_VOL = ['calme', 'freestyle', 'course'] as const;
/** Valeurs d'exemple. La vraie limite de tension entrera dans `parametres.ts` au ticket 026. */
const EXEMPLE = { cycles: 41, poids_g: 1250, rapport: 7.4, jours: 3, tensionMax_v: 4.5 };

/**
 * Composants de base et essai au soleil (ticket 012). Visible en développement seulement,
 * rien n'y est enregistré ; écran retiré au ticket 026.
 */
export default function Demonstration() {
  const { t } = useTranslation();
  const router = useRouter();
  const [cycles, setCycles] = useState(EXEMPLE.cycles);
  const [tension, setTension] = useState('');
  const [styleVol, setStyleVol] = useState<(typeof STYLES_VOL)[number]>('freestyle');
  const tropHaute = (lireNombre(tension) ?? 0) > EXEMPLE.tensionMax_v;
  const sansEffet = () => {};

  return (
    <Ecran
      sansOnglets
      retour={<BoutonFermer onPress={() => router.back()} />}
      action={<BoutonMode />}
    >
      <View style={styles.section}>
        <Texte variante="compteur" accessibilityLiveRegion="polite" numberOfLines={1} style={styles.compteur}>
          {cycles}
        </Texte>
        <Bouton variante="cycle" texte={t('bat.fiche.bouton_cycle')} onPress={() => setCycles((n) => n + 1)} />
      </View>

      <Groupe>
        <Ligne libelle={t('cal.role.batterie')} valeur={formaterGrammes(EXEMPLE.poids_g)} />
        <Ligne filet libelle={t('cal.qualite.exacte')} valeur={`${texteRapport(EXEMPLE.rapport)}:1`} />
        <Ligne filet libelle={t('cal.manquant.prix_centimes')} valeur={t('cal.qualite.manquante')} onPress={sansEffet} />
      </Groupe>
      <Lien texte={t('cal.lien.origine')} onPress={sansEffet} />

      <View style={styles.section}>
        {(Object.keys(ETATS) as Etat[]).map((etat) => (
          <MentionEtat key={etat} etat={etat} />
        ))}
        <MentionChargee jours={EXEMPLE.jours} />
      </View>

      <ChampNumerique
        libelle={t('bat.fiche.tension_repos')}
        unite={t('bat.fiche.tension_repos.unite')}
        valeur={tension}
        onChangeValeur={setTension}
        erreur={tropHaute ? t('bat.fiche.tension_repos.erreur') : undefined}
      />

      <ControleSegmente
        libelle={t('cal.style_vol.a11y')}
        choix={STYLES_VOL.map((valeur) => ({ valeur, texte: t(`cal.style_vol.${valeur}`) }))}
        valeur={styleVol}
        onChangeValeur={setStyleVol}
      />

      <View style={styles.section}>
        <Bouton texte={t('bat.stockage.marquer')} onPress={sansEffet} />
        <Bouton variante="secondaire" texte={t('bat.stockage.marquee_stockage')} onPress={sansEffet} />
        <Bouton
          texte={t('bat.stockage.marquer')}
          raisonDesactive={t('bat.etat.gonflee.badge')}
          onPress={sansEffet}
        />
      </View>

      <EtatVide icone={ICONE_ONGLET.batteries} texte={t('bat.liste.vide')} />
    </Ecran>
  );
}

const styles = StyleSheet.create({
  section: { gap: ESPACES.esp3 },
  compteur: { textAlign: 'center' },
});
