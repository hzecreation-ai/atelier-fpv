/**
 * Construit l'APK ou l'AAB, et l'arbre de ses dépendances, par une seule commande Gradle (ticket 063).
 * Node seul, Windows et Linux, à lancer à la racine du projet après `expo prebuild` :
 *   npm run android:construire -- --sortie <dossier hors du dépôt> [--format apk|aab]
 *
 * Écrit dans ce dossier `appli.apk` (ou `appli.aab`), `arbre.txt` et `arbre.txt.empreinte.json`, qui lie les deux.
 * Ceux d'un build précédent y sont retirés avant de commencer : un build raté n'en laisse aucun.
 */
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, realpathSync, rmSync } from 'node:fs';
import { basename, isAbsolute, relative, resolve, sep } from 'node:path';
import process from 'node:process';

import { fichierEmpreinte, lier } from './lien-apk.mjs';

const FORMATS = {
  // Architecture du téléphone de test seulement.
  apk: { tache: 'app:assembleRelease', options: ['-PreactNativeArchitectures=arm64-v8a'], produit: 'android/app/build/outputs/apk/release' },
  // Play Store : toutes les architectures.
  aab: { tache: 'app:bundleRelease', options: [], produit: 'android/app/build/outputs/bundle/release' },
};
const COMMUNES = ['-Pexpo.android.cmakeObjectPathMax=0', '--no-daemon', '--max-workers=4'];

function dansLeProjet(dossier) {
  const chemin = relative(realpathSync(process.cwd()), dossier);
  return !isAbsolute(chemin) && chemin.split(sep)[0] !== '..';
}

/** Code de sortie : 0 réussi, 2 demande refusée avant de construire, sinon celui de Gradle ou 1. */
function construire(arguments_) {
  const options = { format: 'apk' };
  for (let i = 0; i < arguments_.length; i += 2) options[arguments_[i].replace(/^--/, '')] = arguments_[i + 1];
  const { sortie, format, ...inconnues } = options;
  if (!sortie || !Object.hasOwn(FORMATS, format) || Object.keys(inconnues).length > 0) {
    console.error('Attendu : --sortie <dossier hors du dépôt> [--format apk|aab]');
    return 2;
  }
  const dossier = resolve(sortie);
  if (dansLeProjet(dossier)) {
    console.error('Le dossier de sortie doit être hors du dépôt.');
    return 2;
  }
  const gradlew = process.platform === 'win32' ? 'gradlew.bat' : 'gradlew';
  if (!existsSync(`android/${gradlew}`)) {
    console.error(`android/${gradlew} est absent : lancer d'abord « npx expo prebuild --platform android --no-install ».`);
    return 2;
  }

  const { tache, options: propres, produit } = FORMATS[format];
  const arbre = resolve(dossier, 'arbre.txt');
  const application = resolve(dossier, `appli.${format}`);
  // L'empreinte d'abord : sans elle, le reste est refusé.
  const retirer = () => [fichierEmpreinte(arbre), arbre, application].forEach((fichier) => rmSync(fichier, { force: true }));
  mkdirSync(dossier, { recursive: true });
  // Un lien symbolique ou une jonction peut ramener dans le dépôt : contrôlé avant de retirer quoi que ce soit.
  if (dansLeProjet(realpathSync(dossier))) {
    console.error('Le dossier de sortie doit être hors du dépôt : ce chemin y ramène par un lien.');
    return 2;
  }
  // Sans empreinte, rien ne dit que ces fichiers viennent d'un build précédent : jamais effacés.
  const etranger = [arbre, application].find((fichier) => existsSync(fichier));
  if (etranger && !existsSync(fichierEmpreinte(arbre))) {
    console.error(`${basename(etranger)} est déjà dans le dossier de sortie, sans empreinte de build : le déplacer, ou prendre un autre dossier.`);
    return 2;
  }
  retirer();
  // Ce qui s'y trouvera après Gradle aura été écrit par ce build.
  rmSync(produit, { recursive: true, force: true });

  let reussi = false;
  try {
    // Par l'interpréteur de commandes : Node refuse de lancer un `.bat` lui-même. Aucun chemin du poste dans la ligne,
    // donc rien à protéger par des guillemets : l'arbre passe par l'environnement, le script par un chemin relatif.
    const commande = [`.${sep}${gradlew}`, '--init-script', '../scripts/arbre-gradle.init.gradle', tache, 'app:arbreLicences', ...propres, ...COMMUNES].join(' ');
    const { status, error } = spawnSync(commande, { cwd: 'android', shell: true, stdio: 'inherit', env: { ...process.env, ARBRE_LICENCES: arbre } });
    if (error || status !== 0) {
      console.error(`Build raté${error ? ` (${error.code})` : ''} : ni application, ni arbre, ni empreinte.`);
      return status || 1;
    }
    const construit = `${produit}/app-release.${format}`;
    const absent = [construit, arbre].find((fichier) => !existsSync(fichier));
    if (absent) {
      console.error(`Gradle n'a pas écrit ${absent === arbre ? "l'arbre" : construit} : rien n'est gardé.`);
      return 1;
    }
    copyFileSync(construit, application);
    lier(arbre, application);
    reussi = true;
    console.log(`Écrits dans le dossier de sortie : appli.${format}, arbre.txt et son empreinte.`);
    return 0;
  } finally {
    if (!reussi) retirer();
  }
}

process.exitCode = construire(process.argv.slice(2));
