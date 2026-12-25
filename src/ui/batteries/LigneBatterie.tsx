import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import type { BatterieAvecCycles, BatterieIllisible } from '@/donnees/depots/batteries';
import { fuseauDuTelephone } from '@/domaine/batteries/fuseau';
import { dureeDeCharge } from '@/domaine/batteries/liste';
import { ESPACES, POLICE_AGRANDIE } from '@/ui/theme';

import { ETATS, MentionChargee, MentionEtat, MentionIllisible, texteChargee } from '../composants/MentionEtat';
import { Rang } from '../composants/Rang';
import { Texte } from '../composants/Texte';
import { formaterNombre, formaterUnite } from '../nombres';

/** « Batterie B-07, Bonne, Chargée aujourd'hui, 42 cycles » ; sans charge, sa place disparaît. */
function useLecture() {
  const { t } = useTranslation();
  return ({ numero, nombre_cycles }: { numero: string; nombre_cycles: number }, etat: string, charge = '') =>
    t('bat.liste.ligne.a11y', { numero, etat, charge, count: nombre_cycles, n: formaterNombre(nombre_cycles) }).replace(', ,', ',');
}

interface Props {
  batterie: BatterieAvecCycles;
  maintenant: Date;
  filet: boolean;
}

/** Une batterie : numéro, caractéristiques, état et charge à gauche ; cycles à droite, dessous si la police est agrandie. */
export function LigneBatterie({ batterie, maintenant, filet }: Props) {
  const { t } = useTranslation();
  const lire = useLecture();
  const agrandie = useWindowDimensions().fontScale >= POLICE_AGRANDIE;
  const { numero, nom, s, capacite_mah, c, nombre_cycles } = batterie;
  const etat = `batterie_${batterie.etat}` as const;
  const charge = dureeDeCharge(batterie.chargee_depuis, maintenant, fuseauDuTelephone);
  const cycles = formaterNombre(nombre_cycles);
  const mot = t('bat.liste.cycles', { count: nombre_cycles });
  const caracteristiques = [`${s}S`, formaterUnite(capacite_mah, 'mAh'), c !== null && `${formaterNombre(c)}C`];
  return (
    <Rang
      haut
      filet={filet}
      lecture={lire(batterie, t(ETATS[etat].cle), charge ? texteChargee(t, charge.jours) : undefined)}
      gauche={
        <>
          <Texte variante="valeur">{numero}</Texte>
          {nom !== null && <Texte numberOfLines={2}>{nom}</Texte>}
          <Texte variante="petit" couleur="texte2">
            {caracteristiques.filter(Boolean).join(' · ')}
          </Texte>
          <Mentions>
            <MentionEtat etat={etat} />
            {charge && <MentionChargee jours={charge.jours} />}
          </Mentions>
        </>
      }
      droite={
        agrandie ? (
          <Texte variante="petit">{`${cycles} ${mot}`}</Texte>
        ) : (
          <>
            <Texte variante="valeur" numberOfLines={1}>
              {cycles}
            </Texte>
            <Texte variante="petit" couleur="texte2">
              {mot}
            </Texte>
          </>
        )
      }
    />
  );
}

/** Batterie dont l'état ne se lit plus : rien n'est affirmé d'elle, sauf qu'il faut la regarder. */
export function LigneIllisible({ batterie, filet }: { batterie: BatterieIllisible; filet: boolean }) {
  const { t } = useTranslation();
  const lire = useLecture();
  const texte = t('bat.illisible.texte');
  return (
    <Rang
      haut
      filet={filet}
      lecture={`${lire(batterie, t('bat.illisible.titre'))}. ${texte}`}
      gauche={
        <>
          <Texte variante="valeur">{batterie.numero}</Texte>
          <Mentions>
            <MentionIllisible />
            <Texte variante="petit">{texte}</Texte>
          </Mentions>
        </>
      }
    />
  );
}

const Mentions = ({ children }: { children: ReactNode }) => <View style={styles.mentions}>{children}</View>;

const styles = StyleSheet.create({ mentions: { gap: ESPACES.esp1, marginTop: ESPACES.esp2 } });
