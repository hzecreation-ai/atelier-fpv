/**
 * CI : réunit la couverture des parties de tests lancées en parallèle, puis contrôle les seuils
 * de `jest.config.js` sur l'ensemble.
 *
 *   node scripts/couverture-ci.mjs <dossier> <nombre de parties attendues>
 *
 * Le dossier contient un `coverage-final.json` par partie, chacun dans son sous-dossier.
 * Sortie 0 : seuils atteints. 1 : seuil non atteint. 2 : partie absente, vide ou illisible.
 * Le calcul est celui de Jest (son propre rapporteur de couverture) : mêmes seuils et mêmes règles
 * qu'avec `npm run test:couverture`.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import process, { argv } from 'node:process';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { CoverageReporter } = require('@jest/reporters');
const { readConfigs } = require('jest-config');

const RACINE = fileURLToPath(new URL('..', import.meta.url));

function lireParties(dossier, attendues) {
  const fichiers = readdirSync(dossier, { recursive: true })
    .map(String)
    .filter((nom) => /(^|[\\/])coverage-final\.json$/.test(nom))
    .sort();
  if (fichiers.length !== attendues) {
    throw new Error(`${attendues} parties attendues, ${fichiers.length} trouvées dans ${dossier}`);
  }
  return fichiers.map((nom) => {
    const couverture = JSON.parse(readFileSync(join(dossier, nom), 'utf8'));
    if (Object.keys(couverture).length === 0) throw new Error(`couverture vide : ${nom}`);
    return couverture;
  });
}

async function reunir() {
  const attendues = Number(argv[3]);
  if (!argv[2] || !Number.isInteger(attendues) || attendues < 1) {
    throw new Error('usage : node scripts/couverture-ci.mjs <dossier> <nombre de parties attendues>');
  }
  const parties = lireParties(resolve(argv[2]), attendues);

  // Les seuils par dossier (`./src/domaine/`) se résolvent depuis le dossier courant.
  process.chdir(RACINE);
  const { globalConfig } = await readConfigs({ _: [], $0: 'jest', coverage: true }, [RACINE]);
  if (!globalConfig.coverageThreshold) throw new Error('aucun seuil de couverture dans jest.config.js');

  const rapporteur = new CoverageReporter(globalConfig, {});
  for (const coverage of parties) rapporteur.onTestResult(undefined, { coverage });
  // Aucun contexte : chaque partie a déjà compté à zéro les fichiers que ses tests n'ouvrent pas.
  await rapporteur.onRunComplete(new Set(), {});

  const erreur = rapporteur.getLastError();
  if (erreur) {
    console.error(`Couverture insuffisante sur l'ensemble des tests :\n${erreur.message}`);
    return 1;
  }
  console.log(`Couverture réunie (${attendues} parties) : seuils atteints.`);
  return 0;
}

try {
  process.exitCode = await reunir();
} catch (erreur) {
  console.error(`Couverture non contrôlée : ${erreur.message}`);
  process.exitCode = 2;
}
