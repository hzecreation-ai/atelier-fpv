import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { ESPACES } from '@/ui/theme';

import { Bouton } from '../composants/Bouton';
import { BoutonFermer } from '../composants/BoutonFermer';
import { Icone } from '../composants/Icone';
import { MessageChamp } from '../composants/MessageChamp';
import { Texte } from '../composants/Texte';
import { formaterDateDuTelephone, formaterHeureDuTelephone } from '../nombres';
import { BlocPertes } from './BlocPertes';
import { lignesAvant } from './etatsBatteries';
import type { FichierLu } from './fichierChoisi';
import { LignesFiletees } from './LignesFiletees';
import { ManquesAvant } from './ManquesDuFichier';
import { Page, stylesPage } from './Page';
import { TableauComptes } from './TableauComptes';
import { TexteNomme } from './TexteNomme';
import { TitreBloc } from './TitreBloc';
import type { useExport } from './useExport';

interface Props {
  fichier: FichierLu;
  exporter: Pick<ReturnType<typeof useExport>, 'etape' | 'preparer'>;
  /** Sauvegarde de ce téléphone notée depuis cette page. */
  dejaSauve: 'complet' | 'incomplet' | null;
  onImporter: () => void;
  onFermer: () => void;
}

/** Ce que l'import va changer, puis les boutons : il faut passer devant les pertes pour les atteindre. Rien n'est encore écrit. */
export function PageConfirmation({ fichier, exporter: { etape, preparer }, dejaSauve, onImporter, onFermer }: Props) {
  const { t } = useTranslation();
  const { analyse, comparaison } = fichier;
  const { exporteLe } = analyse.sauvegarde;
  const etats = comparaison.situation === 'base_illisible' ? [] : lignesAvant(comparaison.etats, t);
  const incomplet = analyse.trouves.length + analyse.dejaNotes.length > 0;
  // Une saisie en cours n'entre pas dans une sauvegarde, et une base illisible n'en permet aucune : rien à proposer.
  const proposerSauvegarde = comparaison.situation === 'pertes' && dejaSauve === null;
  const enPreparation = etape.nom === 'preparation';
  const erreur = etape.nom === 'accueil' ? etape.erreur : undefined;
  return (
    <Page sansOnglets titre={t('sauvegarde.import.titre')} retour={<BoutonFermer onPress={onFermer} />}>
      <View style={stylesPage.serre}>
        <Texte couleur="texte2">
          {t('sauvegarde.import.date', {
            date: formaterDateDuTelephone(exporteLe),
            heure: formaterHeureDuTelephone(exporteLe),
          })}
        </Texte>
        {fichier.dateFuture && <MessageChamp avertissement texte={t('sauvegarde.import.date_a_verifier')} />}
      </View>
      <ManquesAvant analyse={analyse} />
      {fichier.vide && <MessageChamp avertissement texte={t('sauvegarde.import.fichier_vide')} />}
      <TableauComptes ici={fichier.ici} fichier={fichier.fichier} />
      {etats.length > 0 && (
        <View>
          <TitreBloc avertissement texte={t('sauvegarde.import.etats_titre')} />
          <LignesFiletees>
            {etats.map(({ cle, nom, texte }) => (
              <TexteNomme key={cle} nom={nom} texte={texte} />
            ))}
          </LignesFiletees>
        </View>
      )}
      <BlocPertes comparaison={comparaison} brouillons={fichier.brouillons} />
      <View style={stylesPage.boutons}>
        {dejaSauve !== null && <DejaSauve complet={dejaSauve === 'complet'} />}
        {proposerSauvegarde && (
          <>
            <Bouton
              texte={t(enPreparation ? 'sauvegarde.export.en_cours' : 'sauvegarde.import.sauver_avant')}
              onPress={() => void preparer()}
              enCours={enPreparation}
            />
            {erreur && <MessageChamp texte={t(erreur)} />}
          </>
        )}
        <Bouton
          variante={proposerSauvegarde ? 'secondaire' : 'principal'}
          texte={t(incomplet ? 'sauvegarde.import.bouton_reste' : 'sauvegarde.import.bouton')}
          onPress={onImporter}
          enCours={enPreparation}
        />
      </View>
    </Page>
  );
}

function DejaSauve({ complet }: { complet: boolean }) {
  const { t } = useTranslation();
  return (
    <View style={styles.dejaSauve}>
      <Icone nom={complet ? 'check-circle-outline' : 'alert'} couleur={complet ? 'vert' : 'orange'} />
      <Texte style={styles.texte}>{t(complet ? 'sauvegarde.import.deja_sauve' : 'sauvegarde.import.deja_sauve_incomplet')}</Texte>
    </View>
  );
}

const styles = StyleSheet.create({
  dejaSauve: { flexDirection: 'row', gap: ESPACES.esp2 },
  texte: { flex: 1 },
});
