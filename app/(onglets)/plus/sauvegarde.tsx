import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Bouton } from '@/ui/composants/Bouton';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { Texte } from '@/ui/composants/Texte';
import { useConfirmation } from '@/ui/Confirmation';
import { formaterDateDuTelephone } from '@/ui/nombres';
import { BlocRappel } from '@/ui/sauvegarde/BlocRappel';
import { deposerFichier } from '@/ui/sauvegarde/fichierChoisi';
import { Page, stylesPage } from '@/ui/sauvegarde/Page';
import { PagesExport, useAnnonceExport } from '@/ui/sauvegarde/PagesExport';
import { TitreBloc } from '@/ui/sauvegarde/TitreBloc';
import { useChoixFichier } from '@/ui/sauvegarde/useChoixFichier';
import { useDerniereSauvegarde, type EtatSauvegarde } from '@/ui/sauvegarde/useDerniereSauvegarde';
import { useExport, type Etape } from '@/ui/sauvegarde/useExport';

/** Sauvegarder ses données dans un fichier (031c), ou en importer un (031d). Entre les deux, le rappel mensuel (032). */
export default function Sauvegarde() {
  const { t } = useTranslation();
  const router = useRouter();
  const confirmer = useConfirmation();
  const { etat, recharger } = useDerniereSauvegarde();
  const { etape, preparer, partager, noter, quitter } = useExport();
  useAnnonceExport({ etape, quitter });

  if (etape.nom === 'incomplet' || etape.nom === 'arrivee') {
    const notee = async () => {
      await recharger();
      confirmer(t('sauvegarde.export.notee'));
    };
    return <PagesExport etape={etape} partager={partager} noter={noter} quitter={quitter} onNotee={() => void notee()} />;
  }

  return (
    <Page
      titre={t('sauvegarde.titre')}
      retour={<BoutonNavigation icone="chevron-left" texte={t('plus.titre')} onPress={() => router.dismissTo('/plus')} />}
    >
      {etat !== undefined && (
        <>
          <Export etat={etat} etape={etape} onSauvegarder={() => void preparer()} />
          {etat !== 'erreur' && <BlocRappel etat={etat} recharger={recharger} />}
          <Import principal={etat !== 'erreur' && etat.vide} />
        </>
      )}
    </Page>
  );
}

interface PropsExport {
  etat: EtatSauvegarde | 'erreur';
  etape: Extract<Etape, { nom: 'accueil' | 'preparation' }>;
  onSauvegarder: () => void;
}

function Export({ etat, etape, onSauvegarder }: PropsExport) {
  const { t } = useTranslation();
  const vide = etat !== 'erreur' && etat.vide;
  const enPreparation = etape.nom === 'preparation';
  const erreur = etape.nom === 'accueil' ? etape.erreur : undefined;
  return (
    <>
      <View style={stylesPage.serre}>
        {/* Base illisible : ne pas écrire qu'aucune sauvegarde n'est notée. */}
        {etat !== 'erreur' && <Derniere date={etat.derniere} future={etat.future} />}
        {!vide && <Texte couleur="texte2">{t('sauvegarde.contenu')}</Texte>}
      </View>
      <View style={stylesPage.boutons}>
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

/** Choisir un fichier n'écrit rien : la page suivante montre ce qui change et demande de confirmer. */
function Import({ principal }: { principal: boolean }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { enLecture, dejaEnCours, choisir } = useChoixFichier();
  const importer = async () => {
    const choix = await choisir();
    if (choix === null || choix === 'annule') return;
    deposerFichier(choix);
    router.push('/sauvegarde/importer');
  };
  return (
    <View style={stylesPage.boutons}>
      <TitreBloc texte={t('sauvegarde.import.section')} />
      <Texte couleur="texte2">{t('sauvegarde.import.section_aide')}</Texte>
      <Bouton
        variante={principal ? 'principal' : 'secondaire'}
        texte={t(enLecture ? 'sauvegarde.import.lecture' : 'sauvegarde.import.choisir')}
        onPress={() => void importer()}
        enCours={enLecture}
      />
      {dejaEnCours && <MessageChamp texte={t('sauvegarde.deja_en_cours')} />}
    </View>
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
