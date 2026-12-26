import { useTranslation } from 'react-i18next';
import { Linking, StyleSheet, View } from 'react-native';

import type { BatterieAvecCycles } from '@/donnees/depots/batteries';
import { JOURS_AVANT_RAPPEL_STOCKAGE } from '@/domaine/parametres';
import type { Autorisation } from '@/rappels/autorisation';
import { ESPACES } from '@/ui/theme';

import { Icone } from '../composants/Icone';
import { Lien } from '../composants/Lien';
import { Texte } from '../composants/Texte';
import { useAutorisation } from './useAutorisation';
import { useDelaiRappel } from './useDelaiRappel';

function Avis({ texte }: { texte: string }) {
  return (
    <View style={styles.avis}>
      <Icone nom="help-circle-outline" couleur="gris" />
      <Texte variante="petit" fort style={styles.texte}>
        {texte}
      </Texte>
    </View>
  );
}

/** Le délai compté n'est pas celui que le pilote avait choisi. */
export function DelaiNonRelu() {
  const { t } = useTranslation();
  return <Avis texte={t('bat.rappel.reglage.illisible', { jours: JOURS_AVANT_RAPPEL_STOCKAGE })} />;
}

interface PropsCoupes {
  autorisation: Autorisation | null;
  demander: () => Promise<void>;
}

/** « Rappels coupés », avec le seul bouton qui peut les rétablir : la question du téléphone, ou ses réglages. */
export function RappelsCoupes({ autorisation, demander }: PropsCoupes) {
  const { t } = useTranslation();
  if (autorisation === null || autorisation === 'accordee') return null;
  return (
    <View>
      <Avis texte={t('bat.rappel.refuse')} />
      {autorisation === 'a_demander' ? (
        <Lien bouton texte={t('bat.rappel.demande.oui')} onPress={() => void demander()} />
      ) : (
        <Lien bouton texte={t('commun.ouvrir_reglages')} onPress={() => void Linking.openSettings().catch(() => {})} />
      )}
    </View>
  );
}

/** En tête de « Mes batteries » : ce qui empêche les rappels d'arriver comme le pilote l'attend. */
export function AvisRappels({ batteries }: { batteries: readonly BatterieAvecCycles[] }) {
  const rappels = useAutorisation();
  const { delai } = useDelaiRappel();
  // Une retirée n'a pas de rappel. Une gonflée a le sien.
  const attendus = batteries.some(({ etat, chargee_depuis }) => etat !== 'retiree' && chargee_depuis !== null);
  return (
    <>
      {typeof delai === 'object' && delai.illisible && <DelaiNonRelu />}
      {attendus && <RappelsCoupes {...rappels} />}
    </>
  );
}

const styles = StyleSheet.create({
  avis: { flexDirection: 'row', gap: ESPACES.esp2 },
  texte: { flex: 1 },
});
