import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import type { PoidsTotal } from '@/domaine/calcul/poids';
import type { LigneQuad } from '@/donnees/types';
import { ESPACES, POLICE_AGRANDIE } from '@/ui/theme';

import { DonneeManquante, ListeManques } from '../builds/Manques';
import { Lien } from '../composants/Lien';
import { MentionEtat } from '../composants/MentionEtat';
import { Texte } from '../composants/Texte';
import { formaterGrammes } from '../nombres';
import { lienPesee } from './navigation';
import { texteEcart, textePese } from './pesee';
import { NonComptes } from './Totaux';

interface Props {
  quad: Pick<LigneQuad, 'id' | 'poids_pese_g' | 'poids_pese_le'>;
  /** Absent : une pièce est illisible, un avis le dit déjà. */
  poids?: PoidsTotal;
  /** Une pièce a changé depuis la pesée : le poids reste, l'écart n'a plus de sens. */
  aVerifier: boolean;
}

/** Poids sans batterie : pesé et calculé, côte à côte, et leur écart. */
export function PoidsQuad({ quad, poids, aVerifier }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const empile = useWindowDimensions().fontScale >= POLICE_AGRANDIE;
  const pese_g = quad.poids_pese_g;
  const calcule = poids?.sansBatterie;
  return (
    <View style={styles.bloc}>
      <Texte couleur="texte2">{t('quad.poids.titre')}</Texte>
      <View style={empile ? styles.empile : styles.duo}>
        {pese_g !== null && (
          <Poids libelle={textePese(t, quad.poids_pese_le, aVerifier)} valeur={formaterGrammes(pese_g)} large={empile} />
        )}
        <Poids
          libelle={t('quad.poids.calcule')}
          valeur={calcule?.valeur === undefined ? undefined : formaterGrammes(calcule.valeur)}
          qualite={calcule && t(`cal.qualite.${calcule.qualite}`)}
          large={empile}
        />
      </View>
      {calcule !== undefined && calcule.valeur === undefined && <ListeManques titre manques={calcule.manquants} />}
      {poids !== undefined && calcule?.valeur !== undefined && <NonComptes roles={poids.rolesNonComptes} />}
      {pese_g !== null && !aVerifier && calcule?.valeur !== undefined && (
        <Texte fort>{texteEcart(t, pese_g, calcule.valeur)}</Texte>
      )}
      {pese_g !== null && aVerifier && (
        <View style={styles.avis}>
          <MentionEtat etat="controle_orange" />
          <Texte>{t('quad.poids.a_refaire')}</Texte>
        </View>
      )}
      <Lien
        bouton
        texte={t(pese_g === null ? 'quad.poids.entrer' : 'quad.poids.modifier')}
        onPress={() => router.navigate(lienPesee(quad.id))}
      />
    </View>
  );
}

interface PropsPoids {
  libelle: string;
  /** Absente : « Donnée manquante ». */
  valeur?: string;
  qualite?: string;
  /** Seul sur sa ligne. */
  large: boolean;
}

/** Un poids et le mot qui dit lequel, lus ensemble. */
function Poids({ libelle, valeur, qualite, large }: PropsPoids) {
  const { t } = useTranslation();
  const mention = valeur === undefined ? undefined : qualite;
  const lecture = [libelle, valeur ?? t('commun.donnee_manquante'), mention].filter((mot) => mot !== undefined);
  return (
    <View accessible accessibilityLabel={lecture.join(', ')} style={!large && styles.moitie}>
      <Texte variante="petit" couleur="texte2">
        {libelle}
      </Texte>
      {valeur === undefined ? <DonneeManquante /> : <Texte variante="valeur">{valeur}</Texte>}
      {mention !== undefined && (
        <Texte variante="petit" couleur="texte2">
          {mention}
        </Texte>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: ESPACES.esp2 },
  duo: { flexDirection: 'row', gap: ESPACES.esp4 },
  empile: { gap: ESPACES.esp3 },
  moitie: { flex: 1 },
  avis: { gap: ESPACES.esp1, marginTop: ESPACES.esp1 },
});
