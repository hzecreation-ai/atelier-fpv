import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { ESPACES, POLICE_AGRANDIE } from '@/ui/theme';

import { Champ } from '../composants/Champ';
import { Lien } from '../composants/Lien';

interface Props {
  /** Nom de la ligne, lu avec chaque champ. */
  libelle: string;
  /** Largeur, longueur, largeur, longueur… tels que tapés. */
  valeurs: readonly string[];
  onChange: (valeurs: string[]) => void;
  /** Plusieurs entraxes possibles ; une paire vidée ne compte pas. */
  plusieurs: boolean;
  enErreur: boolean;
  actifAuDepart: boolean;
}

/** Entraxes d'une carte, d'un moteur ou d'un châssis : une paire par ligne. */
export function ListeEntraxes({ libelle, valeurs, onChange, plusieurs, enErreur, actifAuDepart }: Props) {
  const { t } = useTranslation();
  const empile = useWindowDimensions().fontScale >= POLICE_AGRANDIE;
  const nombre = Math.max(1, Math.ceil(valeurs.length / 2));
  const textes = Array.from({ length: nombre * 2 }, (_, i) => valeurs[i] ?? '');
  const changer = (indice: number, texte: string) => onChange(textes.map((avant, i) => (i === indice ? texte : avant)));
  const champ = (indice: number) => {
    const cote = t(indice % 2 === 0 ? 'perso.champ.largeur' : 'perso.champ.longueur');
    const rang = nombre > 1 ? ` ${Math.floor(indice / 2) + 1}` : '';
    return (
      <View style={!empile && styles.cote}>
        <Champ
          numerique
          libelle={cote}
          lecture={`${libelle}${rang}, ${cote}`}
          unite={UNITE}
          valeur={textes[indice]}
          onChangeValeur={(texte) => changer(indice, texte)}
          enErreur={enErreur}
          actifAuDepart={actifAuDepart && indice === 0}
        />
      </View>
    );
  };
  return (
    <View style={styles.liste}>
      {Array.from({ length: nombre }, (_, i) => (
        <View key={i} style={[styles.paire, !empile && styles.enLigne]}>
          {champ(i * 2)}
          {champ(i * 2 + 1)}
        </View>
      ))}
      {plusieurs && textes.every((texte) => texte.trim() !== '') && (
        <Lien
          bouton
          petit
          texte={t('commun.ajouter')}
          lecture={`${t('commun.ajouter')}, ${libelle}`}
          onPress={() => onChange([...textes, '', ''])}
        />
      )}
    </View>
  );
}

const UNITE = 'mm';

const styles = StyleSheet.create({
  liste: { gap: ESPACES.esp3 },
  paire: { gap: ESPACES.esp3 },
  enLigne: { flexDirection: 'row' },
  cote: { flex: 1 },
});
