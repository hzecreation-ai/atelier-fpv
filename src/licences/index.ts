/**
 * Licences de ce que l'appli embarque. `licences.json` est produit par `npm run licences` (054a), et
 * `licences-android.json` par `npm run licences:android` après un build (054b) : ne pas les modifier à la main.
 */
import { Platform } from 'react-native';

import donnees from './licences.json';

export interface EntreeLicence {
  nom: string;
  version: string;
  /** Identifiants SPDX. */
  licences: string[];
  /** L'auteur ne donne pas de mention de copyright : l'écran le dit. */
  sans_copyright?: boolean;
  /** Clés de `textes`, dans l'ordre d'affichage. Un titre nomme le code repris, quand la ligne en contient plusieurs. */
  textes: (string | { titre?: string; id: string })[];
}

interface LicencesAndroid {
  android: EntreeLicence[];
  /** Rangs dans `paragraphes` : beaucoup de textes ne diffèrent que d'un paragraphe. */
  textes: Record<string, number[]>;
  paragraphes: string[];
}

/** Composants de Google qui ont leurs propres conditions : pas une licence libre. */
const GOOGLE = 'LicenseRef-Google';

/** Noms d'usage, les mêmes dans toutes les langues ; la vérification refuse toute autre licence. */
const NOMS: Record<string, string> = {
  MIT: 'MIT',
  ISC: 'ISC',
  'Apache-2.0': 'Apache 2.0',
  'OFL-1.1': 'OFL 1.1',
  'BSD-2-Clause': 'BSD 2 clauses',
  'BSD-3-Clause': 'BSD 3 clauses',
  '0BSD': '0BSD',
  'Apache-2.0 WITH LLVM-exception': 'Apache 2.0 avec exception LLVM',
  'BSL-1.0': 'Boost 1.0',
  Zlib: 'zlib',
  IJG: 'IJG',
  dtoa: 'dtoa',
  Unlicense: 'Unlicense',
  blessing: 'SQLite Blessing',
};

const TEXTES: Record<string, string> = donnees.textes;

/** Lu à la demande, et absent de la version iPhone : l'export retire la branche de l'autre plateforme. */
const lireAndroid = (): LicencesAndroid | undefined =>
  Platform.OS === 'android' ? (require('./licences-android.json') as LicencesAndroid) : undefined;

export type GroupeLicences = { groupe: 'police_icones' | 'bibliotheques' | 'android'; data: EntreeLicence[] };

export function groupesLicences(): GroupeLicences[] {
  const android = lireAndroid();
  return [
    { groupe: 'police_icones', data: donnees.police_icones },
    { groupe: 'bibliotheques', data: donnees.bibliotheques },
    ...(android ? [{ groupe: 'android' as const, data: android.android }] : []),
  ];
}

/** Deux versions du même paquet sont deux entrées. */
export const cleLicence = ({ nom, version }: EntreeLicence) => `${nom}@${version}`;

export const trouverLicence = (cle: string) =>
  groupesLicences().flatMap(({ data }) => data).find((entree) => cleLicence(entree) === cle);

/** `conditionsGoogle` : texte de `licences.conditions_google`, le seul qui se traduit. */
export const nommerLicences = ({ licences }: EntreeLicence, conditionsGoogle: string) =>
  licences.map((id) => (id === GOOGLE ? conditionsGoogle : (NOMS[id] ?? id))).join(', ');

export function textesDe({ textes }: EntreeLicence): { titre?: string; contenu: string }[] {
  const android = lireAndroid();
  return textes.map((texte) => {
    const { titre, id } = typeof texte === 'string' ? { id: texte } : texte;
    const contenu = TEXTES[id] ?? android?.textes[id].map((rang) => android.paragraphes[rang]).join('\n\n');
    return { ...(titre !== undefined && { titre }), contenu };
  });
}
