import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { ouvrirDonnees } from '@/donnees/ouverture';
import type { DelaiRappel } from '@/domaine/batteries/rappels';
import { JOURS_AVANT_RAPPEL_STOCKAGE_MAX } from '@/domaine/parametres';
import { ErreurLecture } from '@/ui/catalogue/ErreurLecture';
import { Bouton } from '@/ui/composants/Bouton';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Compteur } from '@/ui/composants/Compteur';
import { Ecran } from '@/ui/composants/Ecran';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { Texte } from '@/ui/composants/Texte';
import { DelaiNonRelu, RappelsCoupes } from '@/ui/rappels/AvisRappels';
import { suivreRappels } from '@/ui/rappels/suivre';
import { useAutorisation } from '@/ui/rappels/useAutorisation';
import { useDelaiRappel } from '@/ui/rappels/useDelaiRappel';
import { ESPACES } from '@/ui/theme';

/** Délai du rappel de stockage (BAT-5). Chaque appui enregistre. */
export default function RappelDeStockage() {
  const { t } = useTranslation();
  const router = useRouter();
  const rappels = useAutorisation();
  const { delai, setDelai, recharger } = useDelaiRappel();
  return (
    <Ecran retour={<BoutonNavigation icone="chevron-left" texte={t('reglages.titre')} onPress={() => router.dismissTo('/plus')} />}>
      <Texte variante="titre" accessibilityRole="header">
        {t('bat.rappel.reglage')}
      </Texte>
      <RappelsCoupes {...rappels} />
      {delai === 'erreur' && <ErreurLecture cle="bat.rappel.reglage.erreur" onReessayer={() => void recharger()} />}
      {typeof delai === 'object' && <Reglage delai={delai} onChange={setDelai} />}
    </Ecran>
  );
}

function Reglage({ delai, onChange }: { delai: DelaiRappel; onChange: (delai: DelaiRappel) => void }) {
  const { t } = useTranslation();
  const [echec, setEchec] = useState(false);
  /** Dernier délai en base, et celui que le pilote veut : des appuis rapides n'écrivent que le dernier. */
  const enBase = useRef(delai);
  const voulu = useRef(delai);
  const enCours = useRef(false);

  const choisir = async (jours: number) => {
    voulu.current = { jours, illisible: false };
    setEchec(false);
    onChange(voulu.current);
    if (enCours.current) return;
    enCours.current = true;
    enBase.current = delai;
    try {
      while (enBase.current !== voulu.current) {
        const choix = voulu.current;
        await (await ouvrirDonnees()).reglages.ecrire('jours_rappel_stockage', String(choix.jours));
        enBase.current = choix;
      }
    } catch {
      voulu.current = enBase.current;
      onChange(enBase.current);
      setEchec(true);
    }
    enCours.current = false;
    if (enBase.current !== delai) suivreRappels();
  };

  return (
    <>
      {delai.illisible && (
        <View style={styles.champ}>
          <DelaiNonRelu />
          <Bouton
            variante="secondaire"
            texte={t('bat.rappel.reglage.garder', { jours: delai.jours })}
            onPress={() => void choisir(delai.jours)}
          />
        </View>
      )}
      <View style={styles.champ}>
        <Compteur
          libelle={t('bat.rappel.reglage.delai')}
          valeur={delai.jours}
          affichage={t('bat.rappel.reglage.jours', { count: delai.jours, n: delai.jours })}
          min={1}
          max={JOURS_AVANT_RAPPEL_STOCKAGE_MAX}
          onChange={(jours) => void choisir(jours)}
          lectureMoins={t('bat.rappel.reglage.moins.a11y')}
          lecturePlus={t('bat.rappel.reglage.plus.a11y')}
        />
        {echec && <MessageChamp texte={t('bat.rappel.reglage.erreur_ecriture')} />}
      </View>
      <Texte>{t('bat.stockage.reglage.aide')}</Texte>
      <Texte>{t('bat.rappel.reglage.heure')}</Texte>
      <Texte variante="petit" couleur="texte2">
        {t('glossaire.tension_stockage')}
      </Texte>
    </>
  );
}

const styles = StyleSheet.create({ champ: { gap: ESPACES.esp3 } });
