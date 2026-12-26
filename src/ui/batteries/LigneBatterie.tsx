import type { ReactNode } from 'react';
import type { TFunction } from 'i18next';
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

/** Nombre à lire et forme du pluriel. Deux suffit : à 1 000 000, i18next chercherait une forme « many » absente. */
const compter = (nombre: number) => ({ count: Math.min(nombre, 2), n: formaterNombre(nombre) });

/**
 * « Batterie B-05, Bonne, Chargée aujourd'hui, Verte, 6 éléments, … » : tout ce que la ligne affiche, l'état et la
 * charge d'abord. Une partie absente disparaît avec sa virgule.
 */
function lireBatterie(t: TFunction, { numero, nom, s, capacite_mah, c, nombre_cycles }: BatterieAvecCycles, etat: string, charge?: string) {
  return [
    t('bat.liste.ligne.a11y', { numero }),
    etat,
    charge,
    nom,
    t('bat.liste.ligne.elements.a11y', compter(s)),
    t('bat.liste.ligne.capacite.a11y', compter(capacite_mah)),
    c !== null && t('bat.liste.ligne.taux.a11y', { n: formaterNombre(c) }),
    t('bat.liste.ligne.cycles.a11y', compter(nombre_cycles)),
  ]
    .filter(Boolean)
    .join(', ');
}

interface Props {
  batterie: BatterieAvecCycles;
  maintenant: Date;
  filet: boolean;
}

/** Une batterie : numéro, caractéristiques, état et charge à gauche ; cycles à droite, dessous si la police est agrandie. */
export function LigneBatterie({ batterie, maintenant, filet }: Props) {
  const { t } = useTranslation();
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
      lecture={lireBatterie(t, batterie, t(ETATS[etat].cle), charge ? texteChargee(t, charge.jours) : undefined)}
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

/** Batterie dont l'état ne se lit plus : encore chargée ou non, et qu'il faut la regarder. Rien d'autre n'est affirmé. */
export function LigneIllisible({ batterie, maintenant, filet }: Omit<Props, 'batterie'> & { batterie: BatterieIllisible }) {
  const { t } = useTranslation();
  const charge = dureeDeCharge(batterie.chargee_depuis, maintenant, fuseauDuTelephone);
  const lecture = [
    t('bat.liste.ligne.a11y', { numero: batterie.numero }),
    t('bat.illisible.titre'),
    charge && texteChargee(t, charge.jours),
  ];
  const texte = t('bat.illisible.texte');
  return (
    <Rang
      haut
      filet={filet}
      lecture={`${lecture.filter(Boolean).join(', ')}. ${texte}`}
      gauche={
        <>
          <Texte variante="valeur">{batterie.numero}</Texte>
          <Mentions>
            <MentionIllisible />
            {charge && <MentionChargee jours={charge.jours} />}
            <Texte variante="petit">{texte}</Texte>
          </Mentions>
        </>
      }
    />
  );
}

const Mentions = ({ children }: { children: ReactNode }) => <View style={styles.mentions}>{children}</View>;

const styles = StyleSheet.create({ mentions: { gap: ESPACES.esp1, marginTop: ESPACES.esp2 } });
