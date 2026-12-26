import { Redirect, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SectionList, StyleSheet, View } from 'react-native';

import { elementsPrevus } from '@/domaine/batteries/quad';
import { batteriesAProposer } from '@/domaine/batteries/planche';
import type { BatterieAvecCycles } from '@/donnees/depots/batteries';
import { quadResolu } from '@/quads';
import { compter, ecrireCaracteristiques, lireCaracteristiques } from '@/ui/batteries/caracteristiques';
import { ErreurLecture } from '@/ui/catalogue/ErreurLecture';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { CONTENU_ECRAN, Ecran } from '@/ui/composants/Ecran';
import { LigneCase } from '@/ui/composants/Ligne';
import { ETATS, MentionEtat } from '@/ui/composants/MentionEtat';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { Texte } from '@/ui/composants/Texte';
import { lienQuad, LISTE_QUADS } from '@/ui/quads/navigation';
import { associerBatterie, lireBatteriesDuQuad } from '@/ui/quads/quads';
import { AucuneBatterie, nombreBatteries } from '@/ui/quads/SectionBatteries';
import { useLecture } from '@/ui/quads/useLecture';
import { ESPACES } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';

/** « Choisir les batteries » d'un quad (QUAD-4) : chaque appui est enregistré. Ni gonflée, ni retirée, ni état illisible. */
export default function ChoisirBatteries() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const retourner = useRetour(lienQuad(id));
  const { etat, relire } = useLecture(useCallback(() => lireBatteriesDuQuad(id), [id]));
  const [echec, setEchec] = useState(false);
  const lu = typeof etat === 'object' ? etat.lu : undefined;
  const { sections, masquees } = useMemo(() => {
    const { proposees, masquees } = batteriesAProposer(lu?.batteries.toutes.lignes ?? []);
    const prevu = lu ? elementsPrevus(quadResolu(lu.quad, lu.lecture)) : undefined;
    const groupes: { titre?: string; data: BatterieAvecCycles[] }[] =
      prevu === undefined
        ? [{ data: proposees }]
        : [
            { titre: t('quad.batteries.meme_s', { s: prevu }), data: proposees.filter(({ s }) => s === prevu) },
            { titre: t('quad.batteries.autres'), data: proposees.filter(({ s }) => s !== prevu) },
          ];
    return { sections: groupes.filter(({ data }) => data.length > 0), masquees };
  }, [t, lu]);
  if (lu === null) return <Redirect href={LISTE_QUADS} />;

  const basculer = async (batterieId: string, cochee: boolean) => {
    try {
      await associerBatterie(id, batterieId, cochee);
      setEchec(false);
    } catch {
      setEchec(true);
    }
    await relire();
  };
  const illisibles = lu?.batteries.toutes.illisibles.length ?? 0;
  return (
    <Ecran
      sansOnglets
      liste={lu !== undefined}
      retour={<BoutonNavigation icone="chevron-left" texte={lu?.quad.nom ?? t('cal.nav.retour')} onPress={retourner} />}
      pied={echec ? <MessageChamp texte={t('commun.erreur_enregistrement')} /> : undefined}
    >
      {etat === 'erreur' && <ErreurLecture cle="quad.erreur" onReessayer={() => void relire()} />}
      {lu && (
        <SectionList
          sections={sections}
          extraData={lu.batteries}
          keyExtractor={(batterie) => batterie.id}
          stickySectionHeadersEnabled={false}
          renderSectionHeader={({ section: { titre } }) =>
            titre === undefined ? null : (
              <Texte variante="titreSection" accessibilityRole="header" style={styles.groupe}>
                {titre}
              </Texte>
            )
          }
          renderItem={({ item, index }) => {
            const etatBatterie = `batterie_${item.etat}` as const;
            return (
              <LigneCase
                filet={index > 0}
                libelle={item.numero}
                detail={ecrireCaracteristiques(item)}
                mention={<MentionEtat etat={etatBatterie} />}
                lecture={`${t('bat.liste.ligne.a11y', { numero: item.numero })}, ${t(ETATS[etatBatterie].cle)}, ${lireCaracteristiques(t, item)}`}
                cochee={lu.batteries.associees.has(item.id)}
                onChange={(cochee) => void basculer(item.id, cochee)}
              />
            );
          }}
          ListHeaderComponent={
            <Texte variante="titre" accessibilityRole="header">
              {t('quad.batteries.choisir')}
            </Texte>
          }
          ListFooterComponent={
            <View style={styles.notes}>
              {nombreBatteries(lu.batteries) === 0 && <AucuneBatterie />}
              {masquees > 0 && (
                <Texte variante="petit" couleur="texte2">
                  {t('bat.liste.masquees.info')}
                </Texte>
              )}
              {illisibles > 0 && (
                <Texte variante="petit" couleur="texte2">
                  {t('bat.lot.illisibles', compter(illisibles))}
                </Texte>
              )}
            </View>
          }
          contentContainerStyle={CONTENU_ECRAN}
        />
      )}
    </Ecran>
  );
}

const styles = StyleSheet.create({
  groupe: { marginTop: ESPACES.esp5 },
  notes: { marginTop: ESPACES.esp4, gap: ESPACES.esp2 },
});
