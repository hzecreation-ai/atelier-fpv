import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { ESPACES } from '@/ui/theme';

import { Icone } from '../composants/Icone';
import { Texte } from '../composants/Texte';
import { texteManque, type Manque } from './resultats';

/** « Donnée manquante », avec son icône : jamais 0 ni un tiret. `grand` : à la place du rapport. */
export function DonneeManquante({ grand = false }: { grand?: boolean }) {
  const { t } = useTranslation();
  return (
    <View style={styles.mention}>
      <Icone nom="help-circle-outline" taille={grand ? 'barre' : 'texte'} couleur="gris" />
      <Texte variante={grand ? 'valeur' : 'corps'} fort couleur="gris" style={styles.texte}>
        {t('commun.donnee_manquante')}
      </Texte>
    </View>
  );
}

const PUCE = '•';

/** Ce qui manque, une donnée par ligne. `titre` : « Il manque : », quand aucun texte ne l'annonce déjà. */
export function ListeManques({ manques, titre = false }: { manques: readonly Manque[]; titre?: boolean }) {
  const { t } = useTranslation();
  if (manques.length === 0) return null;
  return (
    <View style={styles.liste}>
      {titre && <Texte variante="petit">{t('cal.manquant.titre')}</Texte>}
      {manques.map((manque) => {
        const texte = texteManque(t, manque);
        return (
          <View key={`${manque.role} ${manque.donnee} ${manque.nom ?? ''}`} style={styles.ligne}>
            <Texte variante="petit" accessible={false} importantForAccessibility="no">
              {PUCE}
            </Texte>
            <Texte variante="petit" style={styles.texte}>
              {texte}
            </Texte>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  mention: { flexDirection: 'row', alignItems: 'center', gap: ESPACES.esp2 },
  liste: { gap: ESPACES.esp1 },
  ligne: { flexDirection: 'row', gap: ESPACES.esp2 },
  texte: { flexShrink: 1 },
});
