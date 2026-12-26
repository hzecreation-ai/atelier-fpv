import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import type { BuildPret } from '@/pieces';
import { ESPACES, POLICE_AGRANDIE } from '@/ui/theme';

import { Bouton } from '../composants/Bouton';
import { Texte } from '../composants/Texte';
import { useDeclarerPied } from '../Confirmation';
import { formaterGrammes } from '../nombres';
import { RappelCompatibilite } from './BlocCompatibilite';
import { preparerCompatibilite } from './compatibilite';
import { calculerResultats, texteRapport } from './resultats';
import { rolesAChoisir } from './roles';
import { TexteAChoisir } from './TexteAChoisir';

/**
 * Sous la liste des pièces : poussée/poids et poids, qui suivent chaque changement. Une valeur absente n'est
 * pas montrée, l'écran des résultats dit pourquoi. Pas de temps de vol : il lui faudrait son rappel de sécurité.
 */
export function ResumeBuild({ pret, onVoir }: { pret: BuildPret; onVoir: () => void }) {
  const { t } = useTranslation();
  const declarerPied = useDeclarerPied();
  const empile = useWindowDimensions().fontScale >= POLICE_AGRANDIE;
  const { rapport, poids, vide, aVerifier } = useMemo(() => calculerResultats(pret), [pret]);
  const { rappel } = useMemo(() => preparerCompatibilite(pret), [pret]);
  const { avecBatterie } = poids;
  // Une seule mention pour les deux : la plus prudente, celle du rapport. Il n'existe jamais sans le poids.
  const { qualite } = rapport.valeur === undefined ? avecBatterie : rapport;
  return (
    <View style={styles.resume}>
      {!vide && rolesAChoisir(pret).length > 0 && <TexteAChoisir pret={pret} />}
      {rappel && <RappelCompatibilite rappel={rappel} />}
      {avecBatterie.valeur !== undefined && (
        <View>
          <View style={empile ? styles.empile : styles.valeurs}>
            {rapport.valeur !== undefined && (
              <Valeur libelle={t('cal.rapport.titre')} valeur={`${texteRapport(rapport.valeur)}:1`} />
            )}
            <Valeur
              libelle={t('cal.resume_compo.poids')}
              valeur={formaterGrammes(avecBatterie.valeur)}
              aDroite={!empile && rapport.valeur !== undefined}
            />
          </View>
          <Texte variante="petit" couleur="texte2">
            {t(`cal.qualite.${qualite}`)}
          </Texte>
          {rapport.valeur !== undefined && aVerifier && (
            <Texte variante="petit">{t('cal.poussee.saisie_a_verifier_court')}</Texte>
          )}
        </View>
      )}
      {/* Police agrandie : le résumé suit la liste, et la confirmation se pose au-dessus du bouton, avec la marge du bas (BUG-026). */}
      <View onLayout={empile ? ({ nativeEvent }) => declarerPied(nativeEvent.layout.height + ESPACES.esp6 + ESPACES.esp1) : undefined}>
        <Bouton texte={t('build.resultats')} onPress={onVoir} />
      </View>
    </View>
  );
}

function Valeur({ libelle, valeur, aDroite = false }: { libelle: string; valeur: string; aDroite?: boolean }) {
  return (
    <View accessible accessibilityLabel={`${libelle}, ${valeur}`} style={aDroite && styles.droite}>
      <Texte variante="petit" couleur="texte2">
        {libelle}
      </Texte>
      <Texte variante="valeur">{valeur}</Texte>
    </View>
  );
}

const styles = StyleSheet.create({
  resume: { gap: ESPACES.esp3 },
  valeurs: { flexDirection: 'row', justifyContent: 'space-between', gap: ESPACES.esp4 },
  empile: { gap: ESPACES.esp1 },
  droite: { alignItems: 'flex-end' },
});
