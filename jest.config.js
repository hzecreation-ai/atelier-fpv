/** Configuration Jest : préréglage jest-expo (voir ADR 0010). */
module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEnv: ['<rootDir>/tests/preparer.ts'],
  // Tests à côté du code (src/) ou dans tests/ ; jamais dans app/ (chaque fichier y devient un écran).
  roots: ['<rootDir>/src', '<rootDir>/tests'],
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/*.d.ts'],
  coverageThreshold: {
    // Objectif de l'architecture (§5) : 95 % des lignes sur le moteur pur.
    './src/domaine/': { lines: 95 },
  },
};
