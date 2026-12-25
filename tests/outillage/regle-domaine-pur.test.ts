/**
 * @jest-environment node
 *
 * Garde-fou d'architecture (§2, tickets 001 et 002) : la règle de lint qui garde
 * `src/domaine` pur (sans React, React Native, react-i18next ni Expo) doit rester en place.
 * Le texte est analysé avec la configuration réelle du projet (eslint.config.js),
 * sans créer de fichier. Contre-épreuve faite en revue + QA : sans la règle, ce test échoue.
 */
import { ESLint } from 'eslint';

// Configuration chargée par require : ESLint ne peut pas l'importer dynamiquement sous Jest.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const configuration = require('../../eslint.config.js');
const eslint = new ESLint({ cwd: process.cwd(), overrideConfigFile: true, overrideConfig: configuration });

const REGLES_DU_DOMAINE = ['no-restricted-imports', 'no-restricted-syntax'];
/** Gravité « erreur » d'ESLint : un simple avertissement ne ferait pas échouer la CI. */
const ERREUR = 2;

async function importsRefuses(code: string, chemin: string): Promise<string[]> {
  const [resultat] = await eslint.lintText(code, { filePath: chemin });
  return resultat.messages
    .filter((m) => m.ruleId !== null && REGLES_DU_DOMAINE.includes(m.ruleId) && m.severity === ERREUR)
    .map((m) => m.message);
}

const importsInterdits = [
  "import { useState } from 'react';",
  "import { jsx } from 'react/jsx-runtime';",
  "import { View } from 'react-native';",
  "import type { ViewProps } from 'react-native';",
  "import { getLocales } from 'expo-localization';",
  "import Constants from 'expo-constants';",
  "import { registerRootComponent } from 'expo';",
  "import { Ionicons } from '@expo/vector-icons';",
  "import { useTranslation } from 'react-i18next';",
  "import { Trans } from 'react-i18next/TransWithoutContext';",
  "const { View } = require('react-native');",
  "void import('react-native');",
];

describe('règle de lint « src/domaine reste pur »', () => {
  jest.setTimeout(30000);

  it.each(importsInterdits)('refuse « %s » dans src/domaine', async (ligne) => {
    expect(await importsRefuses(ligne, 'src/domaine/calcul/essai.ts')).toHaveLength(1);
  });

  it('accepte un import interne au domaine', async () => {
    expect(await importsRefuses("import { CAPACITE_UTILISABLE } from '../parametres';", 'src/domaine/calcul/essai.ts')).toEqual([]);
  });

  it('ne s’applique pas en dehors de src/domaine', async () => {
    expect(await importsRefuses("import { View } from 'react-native';", 'src/ui/essai.ts')).toEqual([]);
    expect(await importsRefuses("const { View } = require('react-native');", 'src/ui/essai.ts')).toEqual([]);
  });
});
