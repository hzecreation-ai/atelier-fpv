import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { COMPTES, type Comptes } from '@/sauvegarde/comptes';
import { ESPACES, FILET, MARGE_RANG, POLICE_AGRANDIE, stylesParApparence, useStyles } from '@/ui/theme';

import { Texte } from '../composants/Texte';
import { formaterNombre } from '../nombres';

/** « Ce téléphone / Ce fichier ». Police agrandie : les colonnes s'empilent, chaque nombre dit d'où il vient. */
export function TableauComptes({ ici, fichier }: { ici: Comptes | null; fichier: Comptes }) {
  const { t } = useTranslation();
  const styles = useStyles(STYLES);
  const empile = useWindowDimensions().fontScale >= POLICE_AGRANDIE;
  const colonnes = [t('sauvegarde.import.ici'), t('sauvegarde.import.fichier')];
  return (
    <View>
      {!empile && (
        <View style={styles.rang} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <View style={styles.libelle} />
          <Texte variante="petit" couleur="texte2" style={[styles.nombre, styles.ici]}>
            {colonnes[0]}
          </Texte>
          <Texte variante="petit" couleur="texte2" style={[styles.nombre, styles.fichier]}>
            {colonnes[1]}
          </Texte>
        </View>
      )}
      {COMPTES.map((compte, position) => {
        const libelle = t(`sauvegarde.compte.${compte}`);
        // Base illisible : jamais un zéro, qui serait faux.
        const nombres = [ici ? formaterNombre(ici[compte]) : t('commun.donnee_manquante'), formaterNombre(fichier[compte])];
        return (
          <View
            key={compte}
            accessible
            accessibilityLabel={t('sauvegarde.compte.a11y', { libelle, ici: nombres[0], fichier: nombres[1] })}
            style={[empile ? styles.empile : styles.rang, (position > 0 || !empile) && styles.filet]}
          >
            {empile ? (
              <>
                <Texte fort>{libelle}</Texte>
                {nombres.map((nombre, i) => (
                  <Texte key={colonnes[i]}>{t('sauvegarde.compte.origine', { origine: colonnes[i], nombre })}</Texte>
                ))}
              </>
            ) : (
              <>
                <Texte style={styles.libelle}>{libelle}</Texte>
                <Texte variante={ici ? 'titreSection' : 'petit'} style={[styles.nombre, styles.ici]}>
                  {nombres[0]}
                </Texte>
                <Texte variante="titreSection" style={[styles.nombre, styles.fichier]}>
                  {nombres[1]}
                </Texte>
              </>
            )}
          </View>
        );
      })}
    </View>
  );
}

const STYLES = stylesParApparence(({ couleurs }) =>
  StyleSheet.create({
    rang: { flexDirection: 'row', alignItems: 'baseline', gap: ESPACES.esp2, paddingVertical: MARGE_RANG },
    empile: { gap: ESPACES.esp1, paddingVertical: MARGE_RANG },
    filet: { borderTopWidth: FILET, borderTopColor: couleurs.trait },
    libelle: { flex: 1 },
    nombre: { textAlign: 'right' },
    ici: { width: '32%' },
    fichier: { width: '24%' },
  }),
);
