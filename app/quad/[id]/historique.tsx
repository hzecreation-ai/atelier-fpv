import { Redirect, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { SectionList, StyleSheet, View } from 'react-native';

import type { Lecture } from '@/donnees/tables';
import type { LigneQuadHistorique } from '@/donnees/types';
import { ErreurLecture, PasAJour } from '@/ui/catalogue/ErreurLecture';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { CONTENU_ECRAN, Ecran } from '@/ui/composants/Ecran';
import { Texte } from '@/ui/composants/Texte';
import { preparerHistorique, rangerParAnnee } from '@/ui/quads/historique';
import { ChangementsIllisibles, LigneHistorique } from '@/ui/quads/LigneHistorique';
import { lienQuad, LISTE_QUADS } from '@/ui/quads/navigation';
import { lireHistorique } from '@/ui/quads/quads';
import { useLecture } from '@/ui/quads/useLecture';
import { ESPACES, stylesParApparence, useStyles } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';

/** Tous les changements d'un quad, le plus récent d'abord, par année. Rien ne s'y modifie. */
export default function HistoriqueQuad() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const retourner = useRetour(lienQuad(id));
  const { etat, perime, relire } = useLecture(useCallback(() => lireHistorique(id), [id]));
  const lu = typeof etat === 'object' ? etat.lu : undefined;
  if (lu === null) return <Redirect href={LISTE_QUADS} />;
  const retour = <BoutonNavigation icone="chevron-left" texte={lu?.quad.nom ?? t('cal.nav.retour')} onPress={retourner} />;
  if (lu) return <Contenu lecture={lu.lecture} retour={retour} pied={perime ? <PasAJour onReessayer={() => void relire()} /> : undefined} />;
  return (
    <Ecran sansOnglets retour={retour}>
      {etat === 'erreur' && <ErreurLecture cle="quad.erreur" onReessayer={() => void relire()} />}
    </Ecran>
  );
}

function Contenu({ lecture, retour, pied }: { lecture: Lecture<LigneQuadHistorique>; retour: ReactNode; pied: ReactNode }) {
  const { t } = useTranslation();
  const styles = useStyles(STYLES);
  const { sections, nombre, illisibles } = useMemo(() => {
    const { lignes, illisibles } = preparerHistorique(t, lecture);
    return { sections: rangerParAnnee(lignes), nombre: lignes.length + illisibles, illisibles };
  }, [t, lecture]);
  return (
    <Ecran sansOnglets liste retour={retour} pied={pied}>
      <SectionList
        sections={sections}
        keyExtractor={({ id }) => id}
        renderItem={({ item, index }) => <LigneHistorique ligne={item} sousAnnee filet={index > 0} />}
        renderSectionHeader={({ section: { annee } }) => (
          <Texte variante="titreSection" accessibilityRole="header" style={styles.annee}>
            {Number.isFinite(annee) ? String(annee) : t('quad.date_inconnue')}
          </Texte>
        )}
        // L'année reste en titre pendant le défilement.
        stickySectionHeadersEnabled
        ListHeaderComponent={
          <View style={styles.entete}>
            <Texte variante="titre" accessibilityRole="header">
              {t('quad.historique.titre')}
            </Texte>
            <Texte couleur="texte2">{t('quad.historique.nombre', { count: nombre })}</Texte>
          </View>
        }
        ListFooterComponent={<ChangementsIllisibles nombre={illisibles} />}
        contentContainerStyle={CONTENU_ECRAN}
      />
    </Ecran>
  );
}

const STYLES = stylesParApparence(({ couleurs }) =>
  StyleSheet.create({
    entete: { gap: ESPACES.esp1, paddingBottom: ESPACES.esp4 },
    // Opaque : les lignes passent dessous.
    annee: { backgroundColor: couleurs.fond, paddingVertical: ESPACES.esp2 },
  }),
);
