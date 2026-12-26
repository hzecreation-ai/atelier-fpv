import { useTranslation } from 'react-i18next';
import { Linking, StyleSheet, View } from 'react-native';

import { COMPTES } from '@/sauvegarde/comptes';
import { ESPACES } from '@/ui/theme';

import { Bouton } from '../composants/Bouton';
import { Icone } from '../composants/Icone';
import { Texte } from '../composants/Texte';
import { useAutorisation } from '../rappels/useAutorisation';
import { lignesApres, type LigneBatterie } from './etatsBatteries';
import { ManquesApres } from './ManquesDuFichier';
import { Page, stylesPage } from './Page';
import { TexteNomme } from './TexteNomme';
import type { Bilan } from './useImport';

/** « Import terminé » : les nombres, puis seulement ce qui demande une action (maquettes 031 à 033, §4.4). */
export function PageBilan({ bilan, onTermine }: { bilan: Bilan; onTermine: () => void }) {
  const { t } = useTranslation();
  const { fichier, etats, infosGardees, photosPerdues, chargee } = bilan;
  const lignes = etats && lignesApres(etats, t);
  return (
    <Page sansOnglets titre={t('sauvegarde.apres.titre')}>
      <Texte couleur="texte2">
        {COMPTES.map((compte) => t(`sauvegarde.apres.compte.${compte}`, { count: fichier.fichier[compte] })).join(', ')}
      </Texte>
      {lignes && lignes.presentes.length > 0 && <Batteries lignes={lignes.presentes} />}
      {infosGardees && <Texte>{t('sauvegarde.apres.refaire')}</Texte>}
      {lignes && lignes.disparues.length > 0 && <Batteries lignes={lignes.disparues} />}
      <ManquesApres analyse={fichier.analyse} />
      {photosPerdues > 0 && <Texte>{t('sauvegarde.apres.photos', { count: photosPerdues })}</Texte>}
      {fichier.fichier.batteries > 0 && <Texte>{t('sauvegarde.apres.charge')}</Texte>}
      <View style={stylesPage.boutons}>
        {chargee && <Notifications />}
        <Bouton texte={t('sauvegarde.apres.termine')} onPress={onTermine} />
      </View>
    </Page>
  );
}

function Batteries({ lignes }: { lignes: LigneBatterie[] }) {
  return (
    <View style={stylesPage.boutons}>
      {lignes.map(({ cle, nom, texte }) => (
        <View key={cle} style={styles.batterie}>
          <Icone nom="alert" couleur="orange" />
          <View style={styles.texte}>
            <TexteNomme nom={nom} texte={texte} />
          </View>
        </View>
      ))}
    </View>
  );
}

/** Sans notifications, le rappel d'une batterie restée chargée serait muet. */
function Notifications() {
  const { t } = useTranslation();
  const { autorisation, demander } = useAutorisation();
  if (autorisation === null || autorisation === 'accordee' || autorisation === 'inconnue') return null;
  return (
    <>
      <Texte>{t('sauvegarde.apres.notifications')}</Texte>
      {autorisation === 'a_demander' ? (
        <Bouton variante="secondaire" texte={t('sauvegarde.rappel.autoriser')} onPress={() => void demander()} />
      ) : (
        <Bouton
          variante="secondaire"
          texte={t('commun.ouvrir_reglages')}
          onPress={() => void Linking.openSettings().catch(() => {})}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  batterie: { flexDirection: 'row', gap: ESPACES.esp2 },
  texte: { flex: 1 },
});
