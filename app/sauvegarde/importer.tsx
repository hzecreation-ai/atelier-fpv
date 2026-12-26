import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo } from 'react-native';

import { Bouton } from '@/ui/composants/Bouton';
import { BoutonFermer } from '@/ui/composants/BoutonFermer';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { Texte } from '@/ui/composants/Texte';
import { Page } from '@/ui/sauvegarde/Page';
import { PageBilan } from '@/ui/sauvegarde/PageBilan';
import { PageConfirmation } from '@/ui/sauvegarde/PageConfirmation';
import { PagesExport, useAnnonceExport } from '@/ui/sauvegarde/PagesExport';
import { useChoixFichier } from '@/ui/sauvegarde/useChoixFichier';
import { useExport } from '@/ui/sauvegarde/useExport';
import { useImport } from '@/ui/sauvegarde/useImport';
import { useRetour } from '@/ui/useRetour';
import { useRetourTelephone } from '@/ui/useRetourTelephone';

const TITRES = {
  refus: 'sauvegarde.import.refus_titre',
  confirmation: 'sauvegarde.import.titre',
  import: 'sauvegarde.import.en_cours',
  echec: 'sauvegarde.import.echec_titre',
  bilan: 'sauvegarde.apres.titre',
} as const;

/** Import d'une sauvegarde (031d), hors des onglets : pendant le remplacement, aucun geste ne quitte la page. */
export default function Importer() {
  const { t } = useTranslation();
  const fermer = useRetour('/plus/sauvegarde');
  const { etape, ouvrir, importer } = useImport();
  const { enLecture, dejaEnCours, choisir } = useChoixFichier();
  const exporter = useExport();
  const [dejaSauve, setDejaSauve] = useState<'complet' | 'incomplet' | null>(null);
  useAnnonceExport(exporter);

  const nom = etape?.nom;
  useEffect(() => {
    if (nom === undefined) return;
    AccessibilityInfo.announceForAccessibility(t(TITRES[nom]));
  }, [nom, t]);
  // Un import en cours ne se quitte pas.
  useRetourTelephone(nom === 'import' ? () => {} : undefined);

  // Adresse ouverte sans fichier choisi.
  if (etape === null) return <Redirect href="/plus/sauvegarde" />;

  const titre = t(TITRES[etape.nom]);
  switch (etape.nom) {
    case 'refus': {
      const autreFichier = async () => {
        const choix = await choisir();
        if (choix === 'annule') fermer();
        else if (choix) ouvrir(choix);
      };
      return (
        <Page sansOnglets titre={titre} retour={<BoutonFermer onPress={fermer} />}>
          <Texte>{t(etape.cle)}</Texte>
          <Bouton
            texte={t(enLecture ? 'sauvegarde.import.lecture' : 'sauvegarde.import.autre_fichier')}
            onPress={() => void autreFichier()}
            enCours={enLecture}
          />
          {dejaEnCours && <MessageChamp texte={t('sauvegarde.deja_en_cours')} />}
        </Page>
      );
    }
    case 'confirmation':
      if (exporter.etape.nom === 'incomplet' || exporter.etape.nom === 'arrivee') {
        return (
          <PagesExport
            {...exporter}
            etape={exporter.etape}
            sansOnglets
            onNotee={({ manques }) => setDejaSauve(manques.length > 0 ? 'incomplet' : 'complet')}
          />
        );
      }
      return (
        <PageConfirmation
          fichier={etape.fichier}
          exporter={exporter}
          dejaSauve={dejaSauve}
          onImporter={() => void importer(etape.fichier)}
          onFermer={fermer}
        />
      );
    case 'import':
      return (
        <Page sansOnglets titre={titre}>
          <Texte>{t('sauvegarde.import.en_cours_aide')}</Texte>
        </Page>
      );
    case 'echec':
      return (
        <Page sansOnglets titre={titre} retour={<BoutonFermer onPress={fermer} />}>
          <Texte>{t('sauvegarde.import.echec')}</Texte>
          <Bouton texte={t('commun.reessayer')} onPress={() => void importer(etape.fichier)} />
        </Page>
      );
    case 'bilan':
      return <PageBilan bilan={etape.bilan} onTermine={fermer} />;
  }
}
