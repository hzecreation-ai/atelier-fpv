import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { batteriesAProposer, mettreEnPages } from '@/domaine/batteries/planche';
import { textesEnDouble } from '@/qr/numero';
import type { Etiquette } from '@/qr/planche';
import { ApercuPlanche } from '@/ui/batteries/ApercuPlanche';
import { compter } from '@/ui/batteries/caracteristiques';
import { lienPlanche, lireIds } from '@/ui/batteries/navigation';
import { useBatteries } from '@/ui/batteries/useBatteries';
import { usePdf } from '@/ui/batteries/usePdf';
import { ErreurLecture } from '@/ui/catalogue/ErreurLecture';
import { Bouton } from '@/ui/composants/Bouton';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Ecran } from '@/ui/composants/Ecran';
import { Lien } from '@/ui/composants/Lien';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { Texte } from '@/ui/composants/Texte';
import { numeroInsecable } from '@/ui/textes';
import { ESPACES } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';

/** Aperçu de la planche, consignes d'impression et de découpe, puis partage ou impression du PDF. */
export default function ApercuDeLaPlanche() {
  const { t } = useTranslation();
  const { ids } = useLocalSearchParams<{ ids?: string }>();
  const retourner = useRetour(lienPlanche());
  const { etat, recharger } = useBatteries();

  const choisies = lireIds(ids);
  const batteries = typeof etat === 'object' ? batteriesAProposer(etat.lignes).proposees.filter(({ id }) => choisies.has(id)) : undefined;
  return (
    <Ecran
      sansOnglets
      retour={<BoutonNavigation icone="chevron-left" texte={t('bat.planche.titre')} onPress={retourner} />}
    >
      {etat === 'erreur' && <ErreurLecture cle="bat.liste.erreur" onReessayer={recharger} />}
      {batteries?.length === 0 && <Texte accessibilityRole="header">{t('bat.planche.vide')}</Texte>}
      {batteries && batteries.length > 0 && <Planche batteries={batteries} />}
    </Ecran>
  );
}

function Planche({ batteries }: { batteries: readonly Etiquette[] }) {
  const { t } = useTranslation();
  const { partager, imprimer, echec, enCours } = usePdf(batteries);
  const nombre = batteries.length;
  const doubles = textesEnDouble(batteries);
  // Espace insécable : « 2 » ne reste pas seul au bout de la ligne sur un petit écran.
  const pages = t('bat.planche.pages', compter(mettreEnPages(batteries).length)).replace(' ', '\u00A0');
  return (
    <View style={styles.bloc}>
      <Texte variante="titre" accessibilityRole="header">
        {`${t('bat.planche.resume', compter(nombre))} · ${pages}`}
      </Texte>
      <ApercuPlanche nombre={nombre} />
      {doubles.length > 0 && <MessageChamp avertissement texte={t('bat.planche.identiques', { etiquettes: doubles.map(numeroInsecable).join(', ') })} />}
      <View style={styles.consignes}>
        <Texte>{t('bat.planche.consigne')}</Texte>
        <Texte>{t('bat.planche.decoupe')}</Texte>
      </View>
      {echec && (
        <View>
          <MessageChamp texte={echec.texte} />
          <Lien bouton texte={t('commun.reessayer')} onPress={echec.reessayer} />
        </View>
      )}
      <View style={styles.boutons}>
        <Bouton texte={t('bat.planche.partager')} onPress={partager} enCours={enCours} />
        <Bouton variante="secondaire" texte={t('bat.planche.imprimer')} onPress={imprimer} enCours={enCours} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: ESPACES.esp6 },
  consignes: { gap: ESPACES.esp2 },
  boutons: { gap: ESPACES.esp3 },
});
