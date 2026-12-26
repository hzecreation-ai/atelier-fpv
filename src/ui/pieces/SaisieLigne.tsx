import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { ESPACES, POLICE_AGRANDIE } from '@/ui/theme';

import { CHIMIES_BATTERIE } from '@/domaine/modele/batterie';
import { ChoixType } from '../batteries/ChoixType';
import type { Caracteristique, Unite } from '../catalogue/caracteristiques';
import { Champ } from '../composants/Champ';
import { LigneCase, LigneChoix } from '../composants/Ligne';
import { Texte } from '../composants/Texte';
import { enDebutDeLigne } from '../textes';
import { ListeEntraxes } from './ListeEntraxes';
import { COCHEE } from './saisie';

interface Props {
  ligne: Caracteristique;
  valeurs: readonly string[];
  onChange: (valeurs: string[]) => void;
  enErreur: boolean;
  actifAuDepart: boolean;
  /** Trait au-dessus d'une case à cocher ou du type de batterie : ils se présentent comme les lignes repliées. */
  filet: boolean;
  /** Correction d'une pièce du catalogue : voir `RangFerme`. */
  discret: boolean;
  /** Correction : le catalogue a une valeur pour cette ligne. */
  connue: boolean;
}

/** « pouces » n'a pas de clé seule : c'est le mot qui suit le nombre dans « 5 pouces », après une espace insécable. */
const texteUnite = (unite: Unite, t: TFunction) =>
  unite === 'po' ? t('cal.taille_helice.po', { taille: 2 }).split(/\s/).slice(1).join(' ') : unite;

/** Champs d'une caractéristique, selon sa nature. */
export function SaisieLigne({ ligne, valeurs, onChange, enErreur, actifAuDepart, filet, discret, connue }: Props) {
  const { t } = useTranslation();
  const empile = useWindowDimensions().fontScale >= POLICE_AGRANDIE;
  const { saisie } = ligne;
  const libelle = t(ligne.libelle);

  switch (saisie.type) {
    case 'nombre':
    case 'texte':
      return (
        <Champ
          numerique
          libelle={libelle}
          unite={saisie.type === 'nombre' && saisie.unite ? texteUnite(saisie.unite, t) : undefined}
          valeur={valeurs[0] ?? ''}
          onChangeValeur={(texte) => onChange([texte])}
          enErreur={enErreur}
          actifAuDepart={actifAuDepart}
        />
      );
    case 'case':
      return (
        <LigneCase
          libelle={libelle}
          filet={filet}
          cochee={valeurs[0] === COCHEE}
          onChange={(cochee) => onChange(cochee ? [COCHEE] : [])}
        />
      );
    case 'chimie':
      return (
        <ChoixType
          filet={filet}
          discret={discret}
          connu={connue}
          chimie={CHIMIES_BATTERIE.find((chimie) => chimie === valeurs[0]) ?? null}
          onChange={(chimie) => onChange(chimie ? [chimie] : [])}
        />
      );
    case 'plage': {
      const [min = '', max = ''] = valeurs;
      const borne = (nom: string, valeur: string, changer: (texte: string) => void, actif: boolean) => (
        <View style={!empile && styles.borne}>
          <Champ
            numerique
            libelle={nom}
            lecture={`${libelle}, ${nom}`}
            unite={texteUnite(saisie.unite, t)}
            valeur={valeur}
            onChangeValeur={changer}
            enErreur={enErreur}
            actifAuDepart={actif}
          />
        </View>
      );
      return (
        <View style={styles.bloc}>
          <Texte>{libelle}</Texte>
          <View style={[styles.bornes, !empile && styles.enLigne]}>
            {borne(t('perso.champ.minimum'), min, (texte) => onChange([texte, max]), actifAuDepart)}
            {borne(t('perso.champ.maximum'), max, (texte) => onChange([min, texte]), false)}
          </View>
        </View>
      );
    }
    case 'entraxes':
      return (
        <View style={styles.bloc}>
          <Texte>{libelle}</Texte>
          <ListeEntraxes
            libelle={libelle}
            valeurs={valeurs}
            onChange={onChange}
            plusieurs={saisie.liste !== undefined}
            enErreur={enErreur}
            actifAuDepart={actifAuDepart}
          />
        </View>
      );
    case 'choix':
      return (
        <View style={styles.bloc}>
          <Texte>{libelle}</Texte>
          <View {...(!saisie.plusieurs && { accessibilityRole: 'radiogroup', accessibilityLabel: libelle })}>
            {saisie.options.map(({ valeur, libelle: cle }, index) => {
              const commun = { libelle: enDebutDeLigne(t(cle)), filet: index > 0 };
              const choisi = valeurs.includes(valeur);
              return saisie.plusieurs ? (
                <LigneCase
                  key={valeur}
                  {...commun}
                  cochee={choisi}
                  onChange={(cochee) => onChange(cochee ? [...valeurs, valeur] : valeurs.filter((v) => v !== valeur))}
                />
              ) : (
                // Un second appui enlève le choix : la donnée redevient absente.
                <LigneChoix key={valeur} {...commun} choisie={choisi} onPress={() => onChange(choisi ? [] : [valeur])} />
              );
            })}
          </View>
        </View>
      );
  }
}

const styles = StyleSheet.create({
  bloc: { gap: ESPACES.esp2 },
  bornes: { gap: ESPACES.esp3 },
  enLigne: { flexDirection: 'row' },
  borne: { flex: 1 },
});
