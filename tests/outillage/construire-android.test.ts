/**
 * @jest-environment node
 *
 * Ticket 063 : une seule commande pour l'APK, l'arbre et leur empreinte (`scripts/construire-android.mjs`), avec un faux
 * `gradlew` qui note ses options et recopie l'arbre et l'APK du projet d'essai. Le vrai Gradle n'est pas lancé ici.
 */
import { creerProjetAndroid, type ProjetAndroid } from '../jeux/releve-android';

/* eslint-disable @typescript-eslint/no-require-imports */
const { spawnSync } = require('child_process') as {
  spawnSync(programme: string, options: string[], ou: object): { status: number; stdout: string; stderr: string };
};
const { chmodSync, existsSync, readdirSync, readFileSync, rmSync } = require('fs') as {
  chmodSync(chemin: string, droits: number): void;
  existsSync(chemin: string): boolean;
  readdirSync(chemin: string): string[];
  readFileSync(chemin: string, format: 'utf8'): string;
  rmSync(chemin: string, options: object): void;
};
const { execPath } = require('process') as { execPath: string };
/* eslint-enable @typescript-eslint/no-require-imports */

const PRODUITS = { apk: 'apk/release/app-release.apk', aab: 'bundle/release/app-release.aab' };
const FAUX_GRADLE = `
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
const { FAUX = '', ARBRE_LICENCES } = process.env;
writeFileSync('options.json', JSON.stringify(process.argv.slice(2)));
const produit = 'app/build/outputs/' + (process.argv.includes('app:bundleRelease') ? '${PRODUITS.aab}' : '${PRODUITS.apk}');
mkdirSync(dirname(produit), { recursive: true });
if (FAUX !== 'sans-application') copyFileSync('../appli.apk', produit);
if (FAUX !== 'sans-arbre') copyFileSync('../arbre.txt', ARBRE_LICENCES);
process.exit(FAUX === 'casse' ? 3 : 0);
`;

let projet: ProjetAndroid;
/** Hors du projet, avec une espace. */
let sortie: string;
beforeEach(() => {
  projet = creerProjetAndroid();
  sortie = `${projet.racine} sortie/build A`;
  projet.ecrire('android/faux-gradle.mjs', FAUX_GRADLE);
  projet.ecrire('android/gradlew', `#!/bin/sh\nexec "${execPath}" faux-gradle.mjs "$@"\n`);
  projet.ecrire('android/gradlew.bat', `@"${execPath}" faux-gradle.mjs %*\r\n`);
  chmodSync(`${projet.racine}/android/gradlew`, 0o755);
});
afterEach(() => {
  projet.supprimer();
  rmSync(`${projet.racine} sortie`, { recursive: true, force: true });
});

function construire(options: string[] = ['--sortie', sortie], faux = '') {
  const { status, stdout, stderr } = spawnSync(execPath, ['scripts/construire-android.mjs', ...options], {
    cwd: projet.racine,
    encoding: 'utf8',
    env: { ...process.env, FAUX: faux },
  });
  return { code: status, texte: stdout + stderr };
}
const produits = () => (existsSync(sortie) ? readdirSync(sortie).sort() : []);
const relever = (arbre = `${sortie}/arbre.txt`, apk = `${sortie}/appli.apk`) => projet.relever({ arbre, apk });

it('une seule commande Gradle : APK, arbre et empreinte, acceptés par le relevé', () => {
  expect(construire()).toMatchObject({ code: 0 });
  expect(produits()).toEqual(['appli.apk', 'arbre.txt', 'arbre.txt.empreinte.json']);
  expect(JSON.parse(projet.lire('android/options.json'))).toEqual([
    '--init-script', '../scripts/arbre-gradle.init.gradle', 'app:assembleRelease', 'app:arbreLicences',
    '-PreactNativeArchitectures=arm64-v8a', '-Pexpo.android.cmakeObjectPathMax=0', '--no-daemon', '--max-workers=4',
  ]);
  expect(relever()).toEqual({ code: 0, erreurs: [] });
});

it('AAB : `bundleRelease`, toutes les architectures', () => {
  expect(construire(['--sortie', sortie, '--format', 'aab'])).toMatchObject({ code: 0 });
  expect(produits()).toEqual(['appli.aab', 'arbre.txt', 'arbre.txt.empreinte.json']);
  const options = JSON.parse(projet.lire('android/options.json'));
  expect(options).toEqual(expect.arrayContaining(['app:bundleRelease', '-Pexpo.android.cmakeObjectPathMax=0', '--no-daemon', '--max-workers=4']));
  expect(options.join(' ')).not.toMatch(/assembleRelease|Architectures/);
});

it('l’arbre d’un build avec l’APK du précédent : refusé, dans les deux sens', () => {
  construire();
  const avant = sortie;
  sortie = `${projet.racine} sortie/build B`;
  projet.apk({ 'assets/essai': 'autre build' });
  construire();
  const refus = { code: 1, erreurs: [expect.stringMatching(/^l'APK et l'arbre ne viennent pas du même build/)] };
  expect(relever(`${sortie}/arbre.txt`, `${avant}/appli.apk`)).toEqual(refus);
  expect(relever(`${avant}/arbre.txt`, `${sortie}/appli.apk`)).toEqual(refus);
});

it.each([
  ['casse', 3, 'Build raté'],
  ['sans-arbre', 1, "Gradle n'a pas écrit l'arbre"],
  ['sans-application', 1, "Gradle n'a pas écrit android/app/build/outputs/apk/release/app-release.apk"],
])('build raté (%s) après un build réussi : rien du nouveau ni de l’ancien', (faux, code, message) => {
  construire();
  expect(produits()).toHaveLength(3);
  expect(construire(undefined, faux)).toEqual({ code, texte: expect.stringContaining(message) });
  expect(produits()).toEqual([]);
  expect(relever()).toEqual({ code: 1, erreurs: [expect.stringMatching(/^empreinte absente/)] });
});

it.each<[string, () => string[], RegExp]>([
  ['sans dossier de sortie', () => [], /^Attendu : --sortie/],
  ['format inconnu', () => ['--sortie', sortie, '--format', 'ipa'], /^Attendu : --sortie/],
  ['option inconnue', () => ['--sortie', sortie, '--forcer', 'oui'], /^Attendu : --sortie/],
  ['sortie dans le dépôt', () => ['--sortie', 'android/sortie'], /hors du dépôt/],
  ['sortie à la racine du dépôt', () => ['--sortie', '.'], /hors du dépôt/],
])('refusé avant de construire : %s', (_, options, message) => {
  expect(construire(options())).toEqual({ code: 2, texte: expect.stringMatching(message) });
  expect(existsSync(`${projet.racine}/android/options.json`)).toBe(false);
});

it('sans `prebuild` : refusé, et le build précédent reste intact', () => {
  construire();
  projet.effacer('android');
  expect(construire()).toEqual({ code: 2, texte: expect.stringContaining('expo prebuild') });
  expect(produits()).toHaveLength(3);
});

it('script d’initialisation : seule l’appli, après l’APK ou l’AAB, sans chemin écrit en dur', () => {
  const script = readFileSync('scripts/arbre-gradle.init.gradle', 'utf8');
  expect(script).toContain("if (gradle.parent != null || projet.path != ':app') return");
  expect(script).toContain("configuration = 'releaseRuntimeClasspath'");
  expect(script).toMatch(/mustRunAfter\(.*'assembleRelease', 'bundleRelease'/);
  expect(script).not.toMatch(/[A-Z]:[\\/]|\/Users\/|\/home\//);
});
