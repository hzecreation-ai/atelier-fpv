import { Redirect, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SectionList, StyleSheet, View } from 'react-native';

import { batteriesAEnlever, elementsPrevus } from '@/domaine/batteries/quad';
import { batteriesAProposer } from '@/domaine/batteries/planche';
import type { BatterieAvecCycles } from '@/donnees/depots/batteries';
import type { Retrait } from '@/donnees/depots/batteriesQuads';
import { quadResolu } from '@/quads';
import { compter, ecrireCaracteristiques, lireCaracteristiques } from '@/ui/batteries/caracteristiques';
import { ErreurLecture, PasAJour } from '@/ui/catalogue/ErreurLecture';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { CONTENU_ECRAN, Ecran } from '@/ui/composants/Ecran';
import { LigneCase } from '@/ui/composants/Ligne';
import { ETATS, MentionEtat, type Etat } from '@/ui/composants/MentionEtat';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { Texte } from '@/ui/composants/Texte';
import { lienQuad, LISTE_QUADS } from '@/ui/quads/navigation';
import { associerBatterie, enleverBatterie, lireBatteriesDuQuad, remettreBatterie } from '@/ui/quads/quads';
import { AucuneBatterie, nombreBatteries } from '@/ui/quads/SectionBatteries';
import { useLecture } from '@/ui/quads/useLecture';
import { numeroInsecable } from '@/ui/textes';
import { ESPACES } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';

interface Choix {
  id: string;
  numero: string;
  etat: Etat;
  detail: string;
  /** Détail, pour le lecteur d'écran. */
  lu: string;
  /** Gonflée, retirée ou état illisible, déjà sur ce quad : à enlever seulement. */
  aEnlever: boolean;
}
interface GroupeChoix {
  titre?: string;
  aide?: string;
  data: Choix[];
}

/**
 * « Choisir les batteries » d'un quad (QUAD-4) : chaque appui est enregistré. Gonflée, retirée ou état illisible : montrée
 * seulement si elle est déjà sur ce quad, pour l'enlever.
 */
export default function ChoisirBatteries() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const retourner = useRetour(lienQuad(id));
  const { etat, perime, relire } = useLecture(useCallback(() => lireBatteriesDuQuad(id), [id]));
  const [echec, setEchec] = useState(false);
  /** Dernier retrait de chaque batterie depuis l'ouverture : il peut être défait tant que l'écran reste ouvert. */
  const [retraits, setRetraits] = useState<ReadonlyMap<string, Retrait>>(new Map());
  const lu = typeof etat === 'object' ? etat.lu : undefined;
  const { sections, masquees, illisibles } = useMemo(() => {
    const { toutes, associees } = lu?.batteries ?? { toutes: { lignes: [], illisibles: [] }, associees: new Set<string>() };
    const deja = batteriesAEnlever(toutes, (batterie, etat) => {
      const retrait = retraits.get(batterie);
      return associees.has(batterie) || (retrait?.quadId === id && retrait.etat === etat);
    });
    const inconnues = deja.filter((ligne) => 'illisible' in ligne).length;
    const lisible = (batterie: BatterieAvecCycles, aEnlever = false): Choix => ({
      id: batterie.id,
      numero: batterie.numero,
      etat: `batterie_${batterie.etat}`,
      detail: ecrireCaracteristiques(batterie),
      lu: lireCaracteristiques(t, batterie),
      aEnlever,
    });
    const { proposees, masquees } = batteriesAProposer(toutes.lignes);
    const prevu = lu ? elementsPrevus(quadResolu(lu.quad, lu.lecture)) : undefined;
    const autres = t('quad.batteries.autres');
    const groupes: { titre?: string; data: BatterieAvecCycles[] }[] =
      prevu === undefined
        ? // Sous « Déjà sur ce quad », il faut un titre : on peut les ajouter, elles.
          [{ titre: deja.length > 0 ? autres : undefined, data: proposees }]
        : [
            { titre: t('quad.batteries.meme_s', { s: prevu }), data: proposees.filter(({ s }) => s === prevu) },
            { titre: autres, data: proposees.filter(({ s }) => s !== prevu) },
          ];
    const sections: GroupeChoix[] = [
      {
        titre: t('quad.batteries.deja'),
        aide: t('quad.batteries.deja_aide'),
        data: deja.map((ligne) => {
          if ('batterie' in ligne) return lisible(ligne.batterie, true);
          const texte = t('quad.batteries.etat_inconnu');
          return { id: ligne.illisible.id, numero: ligne.illisible.numero, etat: 'controle_orange', detail: texte, lu: texte, aEnlever: true };
        }),
      },
      ...groupes.map(({ titre, data }) => ({ titre, data: data.map((batterie) => lisible(batterie)) })),
    ];
    return {
      sections: sections.filter(({ data }) => data.length > 0),
      // Celles qui ne sont pas à l'écran.
      masquees: masquees - (deja.length - inconnues),
      illisibles: toutes.illisibles.length - inconnues,
    };
  }, [t, id, lu, retraits]);
  if (lu === null) return <Redirect href={LISTE_QUADS} />;

  const basculer = async ({ id: batterieId, aEnlever }: Choix, cochee: boolean) => {
    try {
      if (!cochee) {
        const retrait = await enleverBatterie(id, batterieId);
        if (retrait) setRetraits((avant) => new Map(avant).set(batterieId, retrait));
      } else {
        const retrait = retraits.get(batterieId);
        if (!aEnlever) await associerBatterie(id, batterieId);
        else if (retrait?.quadId === id) await remettreBatterie(retrait);
        // Sur le quad de nouveau : ce retrait ne compte plus.
        setRetraits((avant) => new Map([...avant].filter(([enlevee]) => enlevee !== batterieId)));
      }
      setEchec(false);
    } catch {
      setEchec(true);
    }
    await relire();
  };
  return (
    <Ecran
      sansOnglets
      liste={lu !== undefined}
      retour={<BoutonNavigation icone="chevron-left" texte={lu?.quad.nom ?? t('cal.nav.retour')} onPress={retourner} />}
      pied={
        echec || perime ? (
          <View style={styles.pied}>
            {echec && <MessageChamp texte={t('commun.erreur_enregistrement')} />}
            {perime && <PasAJour onReessayer={() => void relire()} />}
          </View>
        ) : undefined
      }
    >
      {etat === 'erreur' && <ErreurLecture cle="quad.erreur" onReessayer={() => void relire()} />}
      {lu && (
        <SectionList
          sections={sections}
          extraData={lu.batteries}
          keyExtractor={(batterie) => batterie.id}
          stickySectionHeadersEnabled={false}
          renderSectionHeader={({ section: { titre, aide } }) =>
            titre === undefined ? null : (
              <View style={styles.groupe}>
                <Texte variante="titreSection" accessibilityRole="header">
                  {titre}
                </Texte>
                {aide !== undefined && (
                  <Texte variante="petit" couleur="texte2">
                    {aide}
                  </Texte>
                )}
              </View>
            )
          }
          renderItem={({ item, index }) => (
            <LigneCase
              filet={index > 0}
              libelle={numeroInsecable(item.numero)}
              detail={item.detail}
              mention={<MentionEtat etat={item.etat} />}
              lecture={`${t('bat.liste.ligne.a11y', { numero: item.numero })}, ${t(ETATS[item.etat].cle)}, ${item.lu}`}
              cochee={lu.batteries.associees.has(item.id)}
              onChange={(cochee) => void basculer(item, cochee)}
            />
          )}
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
  groupe: { marginTop: ESPACES.esp5, gap: ESPACES.esp1 },
  pied: { gap: ESPACES.esp2 },
  notes: { marginTop: ESPACES.esp4, gap: ESPACES.esp2 },
});
