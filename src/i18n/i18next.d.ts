// Typage des clés de traduction : `t('cle.inconnue')` est refusé par TypeScript.
import 'i18next';

import type fr from './fr.json';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: { translation: typeof fr };
  }
}
