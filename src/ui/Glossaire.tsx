import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { estVisible } from '@/fonctions';
import { ESPACES } from '@/ui/theme';

import { Ecran } from './composants/Ecran';
import { Groupe } from './composants/Groupe';
import { Icone } from './composants/Icone';
import { Texte } from './composants/Texte';

/** Ordre de la maquette 058, §3. La batterie gonflée suit, à part. */
const SECTIONS = {
  pieces: ['build', 'fc', 'esc', 'vtx', 'pile', 'entraxe'],
  chiffres: ['kv', 'pas', 'poussee_poids', 'tableau_poussee'],
  batteries: ['s', 'mah', 'c', 'types', 'cycle', 'resistance_interne', 'tension_stockage'],
} as const;

/** Coupe « Mot : définition » au premier « : ». Seule sur sa ligne, la définition prend une majuscule. */
function couper(texte: string) {
  const [, mot = texte, definition = ''] = /^(.+?)\s:\s(.+)$/s.exec(texte) ?? [];
  return { mot, definition: definition.charAt(0).toUpperCase() + definition.slice(1) };
}

/** Page « Glossaire » (058), ouverte depuis Plus ou depuis un build. Tout se lit sans appui. */
export function Glossaire({ retour, sansOnglets }: { retour: ReactNode; sansOnglets?: boolean }) {
  const { t } = useTranslation();
  const texteDe = (cle: (typeof SECTIONS)[keyof typeof SECTIONS][number]) =>
    // Le texte complet cite « +1 cycle », bouton absent tant que les batteries sont cachées.
    t(cle === 'cycle' && !estVisible('batteries') ? 'glossaire.cycle_sans_batterie' : `glossaire.${cle}`);
  return (
    <Ecran sansOnglets={sansOnglets} retour={retour}>
      <Texte variante="titre" accessibilityRole="header">
        {t('glossaire.titre')}
      </Texte>
      {(['pieces', 'chiffres', 'batteries'] as const).map((section) => (
        <View key={section} style={styles.section}>
          <Texte variante="titreSection" accessibilityRole="header">
            {t(`glossaire.section.${section}`)}
          </Texte>
          {SECTIONS[section].map((cle) => (
            <Entree key={cle} texte={texteDe(cle)} />
          ))}
          {section === 'batteries' && (
            <Groupe>
              <Entree texte={t('glossaire.batterie_gonflee')} danger />
            </Groupe>
          )}
        </View>
      ))}
    </Ecran>
  );
}

/** Un seul arrêt du lecteur d'écran, avec le texte complet. */
function Entree({ texte, danger = false }: { texte: string; danger?: boolean }) {
  const { mot, definition } = couper(texte);
  return (
    <View accessible accessibilityLabel={texte} style={styles.entree}>
      <View style={styles.mot}>
        {danger && <Icone nom="batterie_gonflee" taille="barre" couleur="rouge" />}
        <Texte fort couleur={danger ? 'rouge' : 'texte'} style={styles.libelle}>
          {mot}
        </Texte>
      </View>
      <Texte couleur={danger ? 'texte' : 'texte2'}>{definition}</Texte>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: ESPACES.esp4 },
  entree: { gap: ESPACES.esp1 },
  mot: { flexDirection: 'row', alignItems: 'center', gap: ESPACES.esp2 },
  libelle: { flexShrink: 1 },
});
