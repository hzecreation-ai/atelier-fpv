import type { TFunction } from 'i18next';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { ESPACES, POLICE_AGRANDIE } from '@/ui/theme';

import { Texte } from '../composants/Texte';
import { formaterDixieme, formaterGrammes, formaterPrix, insecable } from '../nombres';
import { DonneeManquante } from './Manques';
import type { Resultats } from './resultats';

interface Props {
  titre: string;
  detail?: string;
  /** Absente : « Donnée manquante ». */
  valeur?: string;
  qualite?: string;
  /** Sous la ligne, en pleine largeur. */
  children?: ReactNode;
}

/** Un total : libellé et détail à gauche, valeur à droite ; la valeur passe dessous quand la police est agrandie. */
export function BlocTotal({ titre, detail, valeur, qualite, children }: Props) {
  const { t } = useTranslation();
  const empile = useWindowDimensions().fontScale >= POLICE_AGRANDIE;
  const lecture = [titre, valeur ?? t('commun.donnee_manquante'), qualite, detail].filter((mot) => mot !== undefined);
  return (
    <View style={styles.bloc}>
      <View accessible accessibilityLabel={lecture.join(', ')} style={empile ? styles.empile : styles.ligne}>
        <View style={!empile && styles.gauche}>
          <Texte couleur="texte2">{titre}</Texte>
          {detail !== undefined && (
            <Texte variante="petit" couleur="texte2">
              {detail}
            </Texte>
          )}
        </View>
        <View style={!empile && styles.droite}>
          {valeur === undefined ? <DonneeManquante /> : <Texte variante="valeur">{valeur}</Texte>}
          {qualite !== undefined && (
            <Texte variante="petit" couleur="texte2">
              {qualite}
            </Texte>
          )}
        </View>
      </View>
      {children}
    </View>
  );
}

/** Poids total avec batterie. Un rôle vide non compté se lit sans déplier. */
export function BlocPoids({ poids }: Pick<Resultats, 'poids'>) {
  const { t } = useTranslation();
  const { avecBatterie, sansBatterie } = poids;
  const titre = t('cal.poids.titre');
  if (avecBatterie.valeur === undefined || sansBatterie.valeur === undefined) return <BlocTotal titre={titre} />;
  return (
    <BlocTotal
      titre={titre}
      detail={insecable(t('cal.poids.detail', { g: formaterDixieme(sansBatterie.valeur) }))}
      valeur={formaterGrammes(avecBatterie.valeur)}
      qualite={t(`cal.qualite.${avecBatterie.qualite}`)}
    >
      <NonComptes poids={poids} />
    </BlocTotal>
  );
}

/** « Non comptés dans le poids… : récepteur » ; rien si tout est compté. */
export const texteNonComptes = (t: TFunction, { rolesNonComptes }: Resultats['poids']) =>
  rolesNonComptes.length === 0
    ? undefined
    : `${t('cal.poids.non_comptes')} ${rolesNonComptes.map((role) => t(`cal.role.${role}`)).join(', ')}`;

export function NonComptes({ poids }: Pick<Resultats, 'poids'>) {
  const { t } = useTranslation();
  const texte = texteNonComptes(t, poids);
  return texte === undefined ? null : <Texte variante="petit">{texte}</Texte>;
}

/** Pièces sans prix, une par rôle : quatre moteurs sont une seule pièce sans prix. */
export const nombreSansPrix = ({ manquants }: Resultats['prix']) => new Set(manquants.map(({ role }) => role)).size;

/** Prix total : seulement ceux que le pilote a entrés. `seul` : build incomplet, « Donnée manquante » suffit. */
export function BlocPrix({ prix, seul }: Pick<Resultats, 'prix'> & { seul: boolean }) {
  const { t } = useTranslation();
  const titre = t('cal.prix.titre');
  if (prix.valeur === undefined) {
    return (
      <BlocTotal titre={titre}>
        {!seul && <Texte variante="petit" couleur="texte2">{`${t('cal.prix.manquant')} ${t('cal.prix.aide')}`}</Texte>}
      </BlocTotal>
    );
  }
  return (
    <BlocTotal
      titre={titre}
      detail={prix.incomplet ? insecable(t('cal.prix.sans_prix', { count: nombreSansPrix(prix) })) : undefined}
      valeur={formaterPrix(prix.valeur)}
    />
  );
}

const styles = StyleSheet.create({
  bloc: { gap: ESPACES.esp2 },
  ligne: { flexDirection: 'row', justifyContent: 'space-between', gap: ESPACES.esp4 },
  empile: { gap: ESPACES.esp1 },
  gauche: { flex: 1 },
  droite: { flexShrink: 1, maxWidth: '66%', alignItems: 'flex-end' },
});
