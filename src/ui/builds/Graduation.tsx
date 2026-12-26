import { StyleSheet, View } from 'react-native';

import type { EtiquettePousseePoids } from '@/domaine/calcul/rapport';
import { SEUILS_POUSSEE_POIDS } from '@/domaine/parametres';
import { ESPACES, GRADUATION, stylesParApparence, useStyles } from '@/ui/theme';

import { Texte } from '../composants/Texte';

/** Au-delà, le repère reste au bout. */
const MAX = 12;
const TRAITS = Array.from({ length: MAX * 2 + 1 }, (_, i) => i / 2);
const { juste_des, tranquille_des, freestyle_des, freestyle_jusqua } = SEUILS_POUSSEE_POIDS;
const SEUILS: readonly number[] = [juste_des, tranquille_des, freestyle_des, freestyle_jusqua];
const PLAGES: Readonly<Record<EtiquettePousseePoids, readonly [number, number]>> = {
  insuffisant: [0, juste_des],
  juste: [juste_des, tranquille_des],
  tranquille: [tranquille_des, freestyle_des],
  freestyle: [freestyle_des, freestyle_jusqua],
  tres_nerveux: [freestyle_jusqua, MAX],
};

const place = (valeur: number) => `${(Math.min(valeur, MAX) / MAX) * 100}%` as const;

/** Réglet de 0 à 12 sous le rapport, qui est écrit au-dessus : le lecteur d'écran l'ignore. */
export function Graduation({ rapport, etiquette }: { rapport: number; etiquette: EtiquettePousseePoids }) {
  const styles = useStyles(STYLES);
  const [debut, fin] = PLAGES[etiquette];
  return (
    <View
      testID="graduation"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.graduation}
    >
      <View style={styles.reglet}>
        {TRAITS.map((valeur) => (
          <View key={valeur} style={[SEUILS.includes(valeur) ? styles.seuil : styles.trait, { left: place(valeur) }]} />
        ))}
        <View style={[styles.plage, { left: place(debut), width: place(fin - debut) }]} />
        <View style={[styles.repere, { left: place(rapport) }]} />
      </View>
      <View>
        {/* Donne sa hauteur à la rangée, quelle que soit la taille du texte. */}
        <Texte variante="graduation" style={styles.invisible}>
          {juste_des}
        </Texte>
        {SEUILS.map((seuil) => (
          <Texte key={seuil} variante="graduation" couleur="texte2" style={[styles.nombre, { left: place(seuil) }]}>
            {seuil}
          </Texte>
        ))}
      </View>
    </View>
  );
}

const { hauteur, ligne, trait, seuil, plage, repere, nombre } = GRADUATION;

const STYLES = stylesParApparence(({ couleurs }) => {
  /** Barre verticale centrée sur sa valeur. */
  const barre = (largeur: number, haut: number, hauteurBarre: number, couleur: string) =>
    ({
      position: 'absolute',
      top: haut,
      width: largeur,
      height: hauteurBarre,
      marginLeft: -largeur / 2,
      backgroundColor: couleur,
    }) as const;
  return StyleSheet.create({
    // La première et la dernière barre dépassent un peu de leur valeur.
    graduation: { marginHorizontal: ESPACES.esp1 },
    reglet: { height: hauteur },
    trait: barre(trait.largeur, ligne - trait.hauteur / 2, trait.hauteur, couleurs.bordure),
    seuil: barre(seuil.largeur, seuil.haut, seuil.hauteur, couleurs.bordure),
    plage: {
      position: 'absolute',
      top: plage.haut,
      height: plage.hauteur,
      borderRadius: plage.rayon,
      backgroundColor: couleurs.accent,
    },
    repere: { ...barre(repere.largeur, repere.haut, repere.hauteur, couleurs.texte), borderRadius: repere.rayon },
    nombre: { position: 'absolute', width: nombre, marginLeft: -nombre / 2, textAlign: 'center' },
    invisible: { opacity: 0 },
  });
});
