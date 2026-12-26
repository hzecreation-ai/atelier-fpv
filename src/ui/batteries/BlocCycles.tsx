import type { ReactNode, Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { type HostInstance, StyleSheet, useWindowDimensions, View } from 'react-native';

import type { BatterieAvecCycles } from '@/donnees/depots/batteries';
import { ESPACES, POLICE_AGRANDIE } from '@/ui/theme';

import { Bouton } from '../composants/Bouton';
import { Texte } from '../composants/Texte';
import { formaterNombre } from '../nombres';
import { compter } from './caracteristiques';
import { texteDernierCycle } from './dernierCycle';

interface Props {
  /** « +1 cycle », pour y placer le lecteur d'écran. */
  refAjouter?: Ref<HostInstance>;
  batterie: BatterieAvecCycles;
  maintenant: Date;
  onAjouter: () => void;
  onRetirer: () => void;
  /** Bouton de charge, à côté de « -1 ». */
  children?: ReactNode;
}

/** Compteur, « +1 cycle » et « -1 ». Gonflée ou retirée : compteur réduit et « Noter un vol déjà fait ». */
export function BlocCycles({ refAjouter, batterie, maintenant, onAjouter, onRetirer, children }: Props) {
  const { t } = useTranslation();
  const agrandie = useWindowDimensions().fontScale >= POLICE_AGRANDIE;
  const { numero, etat, nombre_cycles, dernier_cycle_le } = batterie;
  const nombre = compter(nombre_cycles);
  const aEcarter = etat === 'gonflee' || etat === 'retiree';
  // Quatre chiffres en très grand dépasseraient un petit écran : un compteur coupé donnerait un nombre faux.
  // Police agrandie : « +1 cycle » doit rester visible sans défiler.
  const grandCompteur = nombre_cycles < 1000 && !agrandie ? 'compteur' : 'rapport';
  const dernier = texteDernierCycle(dernier_cycle_le, maintenant, t);
  const dateDernier = dernier !== undefined && (
    <Texte variante="petit" couleur="texte2" style={styles.centre}>
      {dernier}
    </Texte>
  );
  return (
    <View style={styles.bloc}>
      <View>
        <View accessible accessibilityLabel={t('bat.liste.ligne.cycles.a11y', nombre)} style={styles.compteur}>
          <Texte variante={aEcarter ? 'titre' : grandCompteur} numberOfLines={1} adjustsFontSizeToFit>
            {formaterNombre(nombre_cycles)}
          </Texte>
          <Texte variante={aEcarter ? 'corps' : agrandie ? 'petit' : 'titreSection'}>{t('bat.fiche.cycles')}</Texte>
        </View>
        {!agrandie && dateDernier}
      </View>
      {aEcarter ? (
        <View style={styles.aide}>
          <Bouton variante="secondaire" texte={t('bat.fiche.vol_deja_fait')} onPress={onAjouter} />
          <Texte variante="petit" couleur="texte2">
            {t(`bat.fiche.vol_deja_fait.aide_${etat}`)}
          </Texte>
        </View>
      ) : (
        <Bouton
          ref={refAjouter}
          variante="cycle"
          texte={t('bat.fiche.bouton_cycle')}
          lecture={t('bat.fiche.bouton_cycle.a11y', { nom: numero, ...nombre })}
          onPress={onAjouter}
        />
      )}
      <View style={[styles.duo, agrandie && styles.empile]}>
        <View style={!agrandie && styles.moitie}>
          <Bouton
            variante="secondaire"
            texte={t('bat.fiche.moins_un')}
            lecture={t('bat.fiche.moins_un.a11y')}
            raisonDesactive={nombre_cycles === 0 ? t('bat.fiche.moins_un.aucun') : undefined}
            onPress={onRetirer}
          />
        </View>
        {children && <View style={!agrandie && styles.charge}>{children}</View>}
      </View>
      {agrandie && dateDernier}
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: ESPACES.esp3 },
  compteur: { alignItems: 'center' },
  centre: { textAlign: 'center' },
  aide: { gap: ESPACES.esp2 },
  duo: { flexDirection: 'row', gap: ESPACES.esp3 },
  empile: { flexDirection: 'column' },
  moitie: { flex: 1 },
  // « Marquer en stockage » sur une ligne, à la même hauteur que « -1 » (057).
  charge: { flex: 1.25 },
});
