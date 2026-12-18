// Configuration du lint (format « flat » d'ESLint 9), basée sur la configuration Expo.
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', 'dist-verif/*', 'coverage/*', '.expo/*'],
  },
  {
    // Règle d'architecture (§2) : le domaine reste pur, sans React Native ni Expo.
    files: ['src/domaine/**/*.{ts,tsx,js,jsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: 'react', message: 'src/domaine doit rester pur : pas de React.' },
            { name: 'react-native', message: 'src/domaine doit rester pur : pas de React Native.' },
          ],
          patterns: [
            { group: ['react/*', 'react-native/*'], message: 'src/domaine doit rester pur : pas de React / React Native.' },
            { group: ['expo', 'expo/*', 'expo-*', '@expo/*'], message: 'src/domaine doit rester pur : pas de module Expo.' },
          ],
        },
      ],
    },
  },
]);
