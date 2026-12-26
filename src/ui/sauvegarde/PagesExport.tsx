import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, BackHandler, StyleSheet, View } from 'react-native';

import type { Preparation } from '@/sauvegarde/fichiers';

import { Bouton } from '../composants/Bouton';
import { BoutonFermer } from '../composants/BoutonFermer';
import { Lien } from '../composants/Lien';
import { MentionEtat } from '../composants/MentionEtat';
import { MessageChamp } from '../composants/MessageChamp';
import { Texte } from '../composants/Texte';
import { ListeManques } from './ListeManques';
import { Page, stylesPage } from './Page';
import type { Etape, useExport } from './useExport';

/** Annonce chaque étape de l'export, et ramène à la page de départ avec le bouton du téléphone. */
export function useAnnonceExport({ etape, quitter }: Pick<ReturnType<typeof useExport>, 'etape' | 'quitter'>) {
  const { t } = useTranslation();
  useEffect(() => {
    if (etape.nom === 'accueil') return;
    const titres = {
      preparation: 'sauvegarde.export.en_cours',
      incomplet: 'sauvegarde.export.incomplet',
      arrivee: 'sauvegarde.export.arrivee_titre',
    } as const;
    AccessibilityInfo.announceForAccessibility(t(titres[etape.nom]));
    if (etape.nom === 'preparation') return; // le bouton du téléphone quitte l'écran
    const ecoute = BackHandler.addEventListener('hardwareBackPress', () => {
      quitter();
      return true;
    });
    return () => ecoute.remove();
  }, [etape.nom, quitter, t]);
}

interface Props extends Pick<ReturnType<typeof useExport>, 'partager' | 'noter' | 'quitter'> {
  etape: Extract<Etape, { nom: 'incomplet' | 'arrivee' }>;
  /** La date vient d'être notée, après « Oui, il est enregistré ». */
  onNotee: (preparation: Preparation) => void;
  sansOnglets?: boolean;
}

/** Manques à lire avant le partage, puis « Ton fichier est bien arrivé ? ». */
export function PagesExport({ etape, partager, noter, quitter, onNotee, sansOnglets }: Props) {
  const { t } = useTranslation();
  const { preparation, erreur } = etape;
  const fermer = <BoutonFermer onPress={() => quitter()} />;
  if (etape.nom === 'incomplet') {
    return (
      <Page key="incomplet" titre={t('sauvegarde.titre')} retour={fermer} sansOnglets={sansOnglets}>
        <View style={stylesPage.serre}>
          <MentionEtat etat="controle_orange" />
          <Texte>{t('sauvegarde.export.incomplet')}</Texte>
          <ListeManques manques={preparation.manques} />
        </View>
        <Bouton texte={t('sauvegarde.export.partager')} onPress={() => void partager(preparation)} />
        {erreur && <MessageChamp texte={t(erreur)} />}
      </Page>
    );
  }
  const oui = async () => {
    if (await noter(preparation)) onNotee(preparation);
  };
  return (
    <Page titre={t('sauvegarde.export.arrivee_titre')} retour={fermer} sansOnglets={sansOnglets}>
      <Texte>{t('sauvegarde.export.arrivee_texte')}</Texte>
      <Texte variante="petit" couleur="texte2">
        {preparation.nomFichier}
      </Texte>
      <View style={stylesPage.boutons}>
        {erreur && <MessageChamp texte={t(erreur)} />}
        <Bouton texte={t('sauvegarde.export.arrivee_oui')} onPress={() => void oui()} />
        <Bouton variante="secondaire" texte={t('sauvegarde.export.repartager')} onPress={() => void partager(preparation)} />
        <View style={styles.centre}>
          <Lien bouton texte={t('sauvegarde.export.plus_tard')} onPress={() => quitter()} />
        </View>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({ centre: { flexDirection: 'row', justifyContent: 'center' } });
