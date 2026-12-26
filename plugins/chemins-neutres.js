/**
 * BUG-038 : retire les chemins du poste, donc le nom de session, du code C++ de l'appli Android.
 *
 * Les en-têtes de React Native écrivent leur propre chemin (`__FILE__`) dans les `.so`. Ce plugin
 * ajoute à `android/build.gradle`, à chaque prebuild, une option du compilateur qui remplace le
 * début de ces chemins par un nom neutre. Les dossiers sont lus au moment du build : aucun n'est
 * écrit ici ni dans le fichier généré. L'option est posée par `chemins-neutres.cmake`.
 */
const { withProjectBuildGradle } = require('expo/config-plugins');

const REPERE = '// BUG-038 : chemins neutres';

const BLOC = `
${REPERE}
def cheminsNeutres = [
  (System.getProperty('user.home')): '/profil',
  (gradle.gradleUserHomeDir.absolutePath): '/gradle',
  (System.getenv('ANDROID_HOME') ?: System.getenv('ANDROID_SDK_ROOT')): '/sdk',
  (rootDir.parentFile.absolutePath): '/projet',
].findAll { dossier, neutre -> dossier }.collect { dossier, neutre ->
  "\${dossier.replace('\\\\', '/')}=\${neutre}"
}.join(';')

subprojects { projet ->
  ['com.android.application', 'com.android.library'].each { type ->
    projet.plugins.withId(type) {
      projet.android.defaultConfig.externalNativeBuild.cmake.arguments.addAll([
        "-DCHEMINS_NEUTRES=\${cheminsNeutres}".toString(),
        "-DCMAKE_PROJECT_INCLUDE=\${rootDir.parentFile.absolutePath.replace('\\\\', '/')}/plugins/chemins-neutres.cmake".toString(),
      ])
    }
  }
}
`;

/** Contenu de `android/build.gradle` avec le bloc, ajouté une seule fois. */
function ajouterCheminsNeutres(contenu) {
  if (contenu.includes(REPERE)) return contenu;
  const ancre = 'apply plugin: "expo-root-project"';
  if (!contenu.includes(ancre)) throw new Error('chemins-neutres : android/build.gradle a changé, revoir le plugin (BUG-038)');
  return contenu.replace(ancre, () => `${BLOC.trim()}\n\n${ancre}`);
}

module.exports = (config) =>
  withProjectBuildGradle(config, (resultat) => {
    if (resultat.modResults.language !== 'groovy') throw new Error('chemins-neutres : build.gradle en Groovy attendu (BUG-038)');
    resultat.modResults.contents = ajouterCheminsNeutres(resultat.modResults.contents);
    return resultat;
  });
module.exports.ajouterCheminsNeutres = ajouterCheminsNeutres;
