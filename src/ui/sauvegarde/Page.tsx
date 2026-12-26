import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { ESPACES } from '@/ui/theme';

import { Ecran } from '../composants/Ecran';
import { Texte } from '../composants/Texte';

interface Props {
  titre: string;
  /** Absent pendant un import : la page ne se quitte pas. */
  retour?: ReactNode;
  sansOnglets?: boolean;
  children: ReactNode;
}

/** Page de l'écran Sauvegarde. Deux pages au même titre : leur donner une `key`, pour repartir du haut. */
export function Page({ titre, retour, sansOnglets, children }: Props) {
  return (
    // `key` : chaque page commence en haut, sans garder le défilement de la précédente. Même titre : la clé est sur `Page`.
    <Ecran key={titre} retour={retour} sansOnglets={sansOnglets}>
      <View style={stylesPage.page}>
        <Texte variante="titre" accessibilityRole="header">
          {titre}
        </Texte>
        {children}
      </View>
    </Ecran>
  );
}

export const stylesPage = StyleSheet.create({
  page: { gap: ESPACES.esp5 },
  serre: { gap: ESPACES.esp2 },
  boutons: { gap: ESPACES.esp3 },
});
