import { useTranslation } from 'react-i18next';
import { FlatList, StyleSheet, View } from 'react-native';

import type { BatterieAvecCycles } from '@/donnees/depots/batteries';
import { BATTERIES_PAR_AJOUT_MAX } from '@/domaine/parametres';
import { ESPACES } from '@/ui/theme';

import { CONTENU_ECRAN } from '../composants/Ecran';
import { Lien } from '../composants/Lien';
import { LigneCase } from '../composants/Ligne';
import { Texte } from '../composants/Texte';
import { numeroInsecable } from '../textes';
import { compter, ecrireCaracteristiques, lireCaracteristiques } from './caracteristiques';

interface Props {
  titre: string;
  batteries: readonly BatterieAvecCycles[];
  /** Identifiants cochés, tous dans `batteries`. */
  cochees: ReadonlySet<string>;
  onChange: (cochees: ReadonlySet<string>) => void;
  /** Sous le titre, s'il y a des batteries à cocher. */
  aide?: string;
  /** Seconde ligne d'une batterie. Par défaut, ses caractéristiques. */
  detail?: (batterie: BatterieAvecCycles) => string;
  /** Batteries gonflées ou retirées, puis à l'état illisible, absentes de la liste : elle le dit. */
  masquees: number;
  illisibles: number;
  /** Affiché à la place des lignes s'il n'y a aucune batterie à proposer. */
  vide: string;
}

/** Plusieurs batteries à choisir (maquette 024 à 028, §4 et §6). À placer dans un `Ecran liste`, dont le pied porte l'action. */
export function ListeACocher({ titre, batteries, cochees, onChange, aide, detail, masquees, illisibles, vide }: Props) {
  const { t } = useTranslation();
  const toutes = cochees.size === batteries.length;
  const basculer = (id: string, cochee: boolean) => {
    const suite = new Set(cochees);
    if (cochee) suite.add(id);
    else suite.delete(id);
    onChange(suite);
  };
  return (
    <FlatList
      data={batteries}
      extraData={cochees}
      // Une série entière est là dès l'ouverture.
      initialNumToRender={BATTERIES_PAR_AJOUT_MAX}
      keyExtractor={({ id }) => id}
      renderItem={({ item, index }) => (
        <LigneCase
          filet={index > 0}
          libelle={numeroInsecable(item.numero)}
          detail={detail ? detail(item) : ecrireCaracteristiques(item)}
          lecture={`${t('bat.liste.ligne.a11y', { numero: item.numero })}, ${detail ? detail(item) : lireCaracteristiques(t, item)}`}
          cochee={cochees.has(item.id)}
          onChange={(cochee) => basculer(item.id, cochee)}
        />
      )}
      ListHeaderComponent={
        <View>
          <Texte variante="titre" accessibilityRole="header">
            {titre}
          </Texte>
          {aide !== undefined && batteries.length > 0 && <Texte style={styles.aide}>{aide}</Texte>}
          {batteries.length > 0 ? (
            <View style={styles.tout}>
              <Lien
                bouton
                texte={t(toutes ? 'bat.lot.rien' : 'bat.lot.tout')}
                onPress={() => onChange(new Set(toutes ? [] : batteries.map(({ id }) => id)))}
              />
            </View>
          ) : (
            <Texte style={styles.vide}>{vide}</Texte>
          )}
        </View>
      }
      ListFooterComponent={
        <View style={styles.notes}>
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
  );
}

const styles = StyleSheet.create({
  aide: { marginTop: ESPACES.esp2 },
  tout: { marginBottom: ESPACES.esp2 },
  vide: { marginTop: ESPACES.esp4 },
  notes: { marginTop: ESPACES.esp4, gap: ESPACES.esp2 },
});
