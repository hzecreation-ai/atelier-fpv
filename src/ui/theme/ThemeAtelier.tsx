import { createContext, use, useState, type ReactNode } from 'react';

import { JETONS, type Apparence, type Jetons } from './jetons';
import { enregistrerApparence, lireApparence } from './stockage';

interface Theme extends Jetons {
  apparence: Apparence;
  changerApparence: (apparence: Apparence) => void;
}

const ContexteTheme = createContext<Theme | null>(null);

/** Donne le thème à toute l'appli. Le choix enregistré est lu avant le premier rendu. */
export function ThemeAtelier({ children }: { children: ReactNode }) {
  const [apparence, setApparence] = useState(lireApparence);
  const changerApparence = (choix: Apparence) => {
    setApparence(choix);
    enregistrerApparence(choix);
  };
  return <ContexteTheme value={{ ...JETONS[apparence], apparence, changerApparence }}>{children}</ContexteTheme>;
}

export function useThemeAtelier(): Theme {
  const theme = use(ContexteTheme);
  if (!theme) throw new Error('useThemeAtelier doit être utilisé sous <ThemeAtelier>.');
  return theme;
}

/** Prépare une feuille de style par thème, une seule fois, au chargement du module. */
export function stylesParApparence<S>(creer: (jetons: Jetons) => S): Record<Apparence, S> {
  return { nuit: creer(JETONS.nuit), terrain: creer(JETONS.terrain) };
}

/** Feuille de style du thème actif. */
export function useStyles<S>(styles: Record<Apparence, S>): S {
  return styles[useThemeAtelier().apparence];
}
