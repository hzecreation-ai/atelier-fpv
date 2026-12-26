import { useRouter } from 'expo-router';
import { useEffect, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, BackHandler, StyleSheet, View } from 'react-native';

import { Bouton } from '@/ui/composants/Bouton';
import { BoutonFermer } from '@/ui/composants/BoutonFermer';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Ecran } from '@/ui/composants/Ecran';
import { Lien } from '@/ui/composants/Lien';
import { MentionEtat } from '@/ui/composants/MentionEtat';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { Texte } from '@/ui/composants/Texte';
import { useConfirmation } from '@/ui/Confirmation';
import { formaterDateDuTelephone } from '@/ui/nombres';
import { ListeManques } from '@/ui/sauvegarde/ListeManques';
import { useDerniereSauvegarde, type EtatSauvegarde } from '@/ui/sauvegarde/useDerniereSauvegarde';
import { useExport, type Etape } from '@/ui/sauvegarde/useExport';
import { ESPACES } from '@/ui/theme';

/** Sauvegarder ses données dans un fichier (031c). L'import (031d) et le rappel (032) s'ajouteront dessous. */
export default function Sauvegarde() {
  const { t } = useTranslation();
  const router = useRouter();
  const confirmer = useConfirmation();
  const { etat, recharger } = useDerniereSauvegarde();
  const { etape, preparer, partager, noter, quitter } = useExport();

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

  if (etape.nom === 'incomplet') {
    return (
      <Page key="incomplet" titre={t('sauvegarde.titre')} retour={<BoutonFermer onPress={() => quitter()} />}>
        <View style={styles.serre}>
          <MentionEtat etat="controle_orange" />
          <Texte>{t('sauvegarde.export.incomplet')}</Texte>
          <ListeManques manques={etape.preparation.manques} />
        </View>
        <Bouton texte={t('sauvegarde.export.partager')} onPress={() => void partager(etape.preparation)} />
        {etape.erreur && <MessageChamp texte={t(etape.erreur)} />}
      </Page>
    );
  }

  if (etape.nom === 'arrivee') {
    const { preparation, erreur } = etape;
    const oui = async () => {
      if (!(await noter(preparation))) return;
      await recharger();
      confirmer(t('sauvegarde.export.notee'));
    };
    return (
      <Page titre={t('sauvegarde.export.arrivee_titre')} retour={<BoutonFermer onPress={() => quitter()} />}>
        <Texte>{t('sauvegarde.export.arrivee_texte')}</Texte>
        <Texte variante="petit" couleur="texte2">
          {preparation.nomFichier}
        </Texte>
        <View style={styles.boutons}>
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

  return (
    <Page
      titre={t('sauvegarde.titre')}
      retour={<BoutonNavigation icone="chevron-left" texte={t('plus.titre')} onPress={() => router.dismissTo('/plus')} />}
    >
      {etat !== undefined && <Accueil etat={etat} etape={etape} onSauvegarder={() => void preparer()} />}
    </Page>
  );
}

function Page({ titre, retour, children }: { titre: string; retour: ReactNode; children: ReactNode }) {
  return (
    // `key` : chaque page commence en haut, sans garder le défilement de la précédente. Même titre : la clé est sur `Page`.
    <Ecran key={titre} retour={retour}>
      <View style={styles.page}>
        <Texte variante="titre" accessibilityRole="header">
          {titre}
        </Texte>
        {children}
      </View>
    </Ecran>
  );
}

interface PropsAccueil {
  etat: EtatSauvegarde | 'erreur';
  etape: Extract<Etape, { nom: 'accueil' | 'preparation' }>;
  onSauvegarder: () => void;
}

function Accueil({ etat, etape, onSauvegarder }: PropsAccueil) {
  const { t } = useTranslation();
  const vide = etat !== 'erreur' && etat.vide;
  const enPreparation = etape.nom === 'preparation';
  const erreur = etape.nom === 'accueil' ? etape.erreur : undefined;
  return (
    <>
      <View style={styles.serre}>
        {/* Base illisible : ne pas écrire qu'aucune sauvegarde n'est notée. */}
        {etat !== 'erreur' && <Derniere date={etat.derniere} future={etat.future} />}
        {!vide && <Texte couleur="texte2">{t('sauvegarde.contenu')}</Texte>}
      </View>
      <View style={styles.boutons}>
        <Bouton
          texte={t(enPreparation ? 'sauvegarde.export.en_cours' : 'sauvegarde.export.bouton')}
          onPress={onSauvegarder}
          enCours={enPreparation}
          raisonDesactive={vide ? t('sauvegarde.export.rien') : undefined}
        />
        {erreur && <MessageChamp texte={t(erreur)} />}
        {!vide && (
          <Texte variante="petit" couleur="texte2">
            {t('sauvegarde.export.aide')}
          </Texte>
        )}
      </View>
    </>
  );
}

function Derniere({ date, future }: { date: string | null; future: boolean }) {
  const { t } = useTranslation();
  if (date === null) return <Texte fort>{t('sauvegarde.aucune')}</Texte>;
  return (
    <Texte fort>
      {t(future ? 'sauvegarde.derniere_a_verifier' : 'sauvegarde.derniere', { date: formaterDateDuTelephone(date) })}
    </Texte>
  );
}

const styles = StyleSheet.create({
  page: { gap: ESPACES.esp5 },
  serre: { gap: ESPACES.esp2 },
  boutons: { gap: ESPACES.esp3 },
  centre: { flexDirection: 'row', justifyContent: 'center' },
});
