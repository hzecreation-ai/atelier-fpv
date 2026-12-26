import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { abregerBatteries, rangerBatteries } from '@/domaine/batteries/quad';
import type { BuildResolu } from '@/domaine/modele/build';
import { quadResolu } from '@/quads';
import { ESPACES } from '@/ui/theme';

import { LISTE_BATTERIES } from '../batteries/navigation';
import { Lien } from '../composants/Lien';
import { Texte } from '../composants/Texte';
import { formaterNombre } from '../nombres';
import { cleAssociee, LigneBatterieQuad } from './LigneBatterieQuad';
import { lienBatteriesQuad, lienChoisirBatteries } from './navigation';
import type { BatteriesLues, FicheLue } from './quads';

/** Batteries associées, dans l'ordre d'affichage : le contrôle est refait à chaque lecture, jamais enregistré. */
export function preparerAssociees(resolu: BuildResolu, { toutes, associees }: BatteriesLues) {
  const associee = ({ id }: { id: string }) => associees.has(id);
  return rangerBatteries(resolu, { lignes: toutes.lignes.filter(associee), illisibles: toutes.illisibles.filter(associee) });
}

export const nombreBatteries = ({ toutes }: BatteriesLues) => toutes.lignes.length + toutes.illisibles.length;

/** « Mes batteries pour ce quad », dans la fiche. */
export function SectionBatteries({ quad, lecture, batteries }: Pick<FicheLue, 'quad' | 'lecture' | 'batteries'>) {
  const { t } = useTranslation();
  const router = useRouter();
  const lignes = useMemo(() => preparerAssociees(quadResolu(quad, lecture), batteries), [quad, lecture, batteries]);
  const visibles = abregerBatteries(lignes);
  return (
    <View>
      <Texte variante="titreSection" accessibilityRole="header">
        {t('quad.batteries.titre')}
      </Texte>
      {visibles.map((ligne, index) => (
        <LigneBatterieQuad key={cleAssociee(ligne)} ligne={ligne} maintenant={batteries.lueLe} filet={index > 0} />
      ))}
      {visibles.length < lignes.length && (
        <Lien bouton texte={t('quad.batteries.toutes', { n: formaterNombre(lignes.length) })} onPress={() => router.navigate(lienBatteriesQuad(quad.id))} />
      )}
      {nombreBatteries(batteries) === 0 ? <AucuneBatterie /> : <SuiteBatteries id={quad.id} associees={lignes.length > 0} />}
    </View>
  );
}

/** Aucune batterie enregistrée dans l'appli. */
export function AucuneBatterie() {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <View style={styles.suite}>
      <Texte couleur="texte2">{t('quad.batteries.aucune')}</Texte>
      <Lien texte={t('quad.batteries.aller')} onPress={() => router.dismissTo(LISTE_BATTERIES)} />
    </View>
  );
}

/** Ce que l'appli contrôle, ou l'invitation à choisir ; puis le choix. */
export function SuiteBatteries({ id, associees }: { id: string; associees: boolean }) {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <View style={styles.suite}>
      {associees ? (
        <Texte variante="petit" couleur="texte2">
          {t('quad.batteries.controle')}
        </Texte>
      ) : (
        <Texte couleur="texte2">{t('quad.batteries.vide')}</Texte>
      )}
      <Lien bouton texte={t('quad.batteries.choisir')} onPress={() => router.navigate(lienChoisirBatteries(id))} />
    </View>
  );
}

const styles = StyleSheet.create({ suite: { gap: ESPACES.esp1, marginTop: ESPACES.esp2 } });
