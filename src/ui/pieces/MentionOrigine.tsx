import type { ParseKeys } from 'i18next';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import type { PiecePrete } from '@/pieces';
import { ESPACES, type Couleur } from '@/ui/theme';

import { Icone, type NomIcone } from '../composants/Icone';
import { Texte } from '../composants/Texte';

interface Mention {
  cle: ParseKeys;
  icone?: NomIcone;
  couleur?: Couleur;
}

/** D'où viennent les valeurs montrées ; rien pour une pièce du catalogue telle quelle. */
export function mentionDe({ origine, caracteristiquesRefusees }: PiecePrete): Mention | undefined {
  if (caracteristiquesRefusees) return { cle: 'perso.mention.a_verifier', icone: 'alert', couleur: 'orange' };
  if (origine === 'corrigee') return { cle: 'perso.mention.corrigee', icone: 'pencil-outline' };
  return origine === 'perso' ? { cle: 'perso.mention.ajoutee' } : undefined;
}

export function MentionOrigine({ prete }: { prete: PiecePrete }) {
  const { t } = useTranslation();
  const mention = mentionDe(prete);
  if (!mention) return null;
  const { cle, icone, couleur } = mention;
  return (
    <View style={styles.mention}>
      {icone && <Icone nom={icone} couleur={couleur} />}
      <Texte variante="petit" fort couleur={couleur} style={styles.mot}>
        {t(cle)}
      </Texte>
    </View>
  );
}

const styles = StyleSheet.create({
  mention: { flexDirection: 'row', alignItems: 'center', gap: ESPACES.esp2 },
  mot: { flexShrink: 1 },
});
