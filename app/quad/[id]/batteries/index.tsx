import { Redirect, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, StyleSheet } from 'react-native';

import { quadResolu } from '@/quads';
import { ErreurLecture, PasAJour } from '@/ui/catalogue/ErreurLecture';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { CONTENU_ECRAN, Ecran } from '@/ui/composants/Ecran';
import { Texte } from '@/ui/composants/Texte';
import { cleAssociee, LigneBatterieQuad } from '@/ui/quads/LigneBatterieQuad';
import { lienQuad, LISTE_QUADS } from '@/ui/quads/navigation';
import { lireBatteriesDuQuad } from '@/ui/quads/quads';
import { AucuneBatterie, nombreBatteries, preparerAssociees, SuiteBatteries } from '@/ui/quads/SectionBatteries';
import { useLecture } from '@/ui/quads/useLecture';
import { ESPACES } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';

/** Toutes les batteries d'un quad (QUAD-4), quand la fiche n'en montre qu'une partie. */
export default function BatteriesDuQuad() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const retourner = useRetour(lienQuad(id));
  const { etat, perime, relire } = useLecture(useCallback(() => lireBatteriesDuQuad(id), [id]));
  const lu = typeof etat === 'object' ? etat.lu : undefined;
  const lignes = useMemo(() => lu && preparerAssociees(quadResolu(lu.quad, lu.lecture), lu.batteries), [lu]);
  if (lu === null) return <Redirect href={LISTE_QUADS} />;
  return (
    <Ecran
      sansOnglets
      liste={lu !== undefined}
      retour={<BoutonNavigation icone="chevron-left" texte={lu?.quad.nom ?? t('cal.nav.retour')} onPress={retourner} />}
      pied={perime ? <PasAJour onReessayer={() => void relire()} /> : undefined}
    >
      {etat === 'erreur' && <ErreurLecture cle="quad.erreur" onReessayer={() => void relire()} />}
      {lu && lignes && (
        <FlatList
          data={lignes}
          keyExtractor={cleAssociee}
          renderItem={({ item, index }) => <LigneBatterieQuad ligne={item} maintenant={lu.batteries.lueLe} filet={index > 0} />}
          ListHeaderComponent={
            <Texte variante="titre" accessibilityRole="header" style={styles.titre}>
              {t('quad.batteries.titre')}
            </Texte>
          }
          ListFooterComponent={
            nombreBatteries(lu.batteries) === 0 ? <AucuneBatterie /> : <SuiteBatteries id={id} associees={lignes.length > 0} />
          }
          contentContainerStyle={CONTENU_ECRAN}
        />
      )}
    </Ecran>
  );
}

const styles = StyleSheet.create({ titre: { marginBottom: ESPACES.esp2 } });
