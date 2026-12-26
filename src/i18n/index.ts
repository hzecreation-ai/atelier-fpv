/**
 * Initialisation des traductions (ADR 0009) : i18next + react-i18next,
 * langue du téléphone lue par expo-localization, repli sur le français.
 * Importer ce module une fois, au démarrage (app/_layout.tsx) ; `useTranslation()`
 * utilise ensuite cette instance.
 */
import { getLocales } from 'expo-localization';
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import fr from './fr.json';
import { rendreInsecables } from './insecables';
import { choisirLangue, LANGUE_PAR_DEFAUT } from './langue';

export const ressources = {
  // Espaces insécables posés ici, une fois pour tous les textes : `fr.json` garde des espaces simples (BUG-012).
  fr: { translation: rendreInsecables(fr) },
} as const;

export const i18n = createInstance();

void i18n.use(initReactI18next).init({
  resources: ressources,
  lng: choisirLangue(getLocales().map((locale) => locale.languageCode)),
  fallbackLng: LANGUE_PAR_DEFAUT,
  interpolation: { escapeValue: false }, // React échappe déjà les textes
  initAsync: false, // ressources embarquées : initialisation immédiate
  returnNull: false,
});

export default i18n;
