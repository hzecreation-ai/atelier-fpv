/**
 * @jest-environment node
 *
 * Relevé des parties natives Android (054b), sur un petit projet d'essai : le résultat, un essai par cas d'échec, puis
 * ce que `licences:publication` en fait. Aucun téléchargement : les textes du projet d'essai sont dans ses paquets.
 */
import { MIT } from '../jeux/licences';
import { creerProjetAndroid, dex, so, type ProjetAndroid } from '../jeux/releve-android';

const RESULTAT = 'src/licences/licences-android.json';
let projet: ProjetAndroid;
beforeEach(() => {
  projet = creerProjetAndroid();
});
afterEach(() => projet.supprimer());

it('une ligne par groupe et version, une par composant de Google, les paquets npm natifs et le code C++', () => {
  expect(projet.relever()).toEqual({ code: 0, erreurs: [] });
  const { android, textes, paragraphes } = JSON.parse(projet.lire(RESULTAT));
  expect(android.map((e: { nom: string; version: string; licences: string[] }) => [e.nom, e.version, e.licences])).toEqual([
    // `alpha` a déjà sa ligne dans les bibliothèques : seul le code repris par sa partie Android est ici.
    ['alpha (Android)', '1.0.0', ['MIT']],
    ['com.google.mlkit:lecture', '17.0.0', ['LicenseRef-Google']],
    ['Figue', '1.2', ['MIT']],
    ['org.prune', '2.0', ['MIT']],
    ['react-native-verger', '3.1.0', ['MIT']],
  ]);
  const lire = (nom: string) =>
    android.find((e: { nom: string }) => e.nom === nom).textes.map(({ titre, id }: { titre?: string; id: string }) => [titre, textes[id].map((rang: number) => paragraphes[rang]).join('\n\n')]);
  expect(lire('com.google.mlkit:lecture')).toEqual([
    [undefined, 'Distributed by Google under its own terms, not under an open source license.\n\nML Kit Terms of Service\nhttps://developers.google.com/ml-kit/terms'],
    ['Datte', 'Texte de Datte, assez long.'],
    ['Kaki', 'Texte de Kaki, assez long.'],
  ]);
  // Le NOTICE est dans le JAR de l'AAR.
  expect(lire('org.prune')).toEqual(expect.arrayContaining([[undefined, 'Prune\nCopyright 2018 Les Auteurs de Prune'], [undefined, MIT('Copyright (c) 2018 Prune')]]));
  expect(lire('react-native-verger')).toEqual([[undefined, MIT('Copyright (c) 2022 Verger')], ['Poire', MIT('Copyright (c) 2011 Poire')]]);
  expect(new Set(paragraphes).size).toBe(paragraphes.length);
  expect(JSON.parse(projet.lire('scripts/licences-android-releve.json'))).toMatchObject({ etat: 'releve', bibliotheques_natives: ['libprune.so', 'libverger.so'], sans_binaire: ['org.prune:renvoi:2.0'] });
});

it.each<[string, (p: ProjetAndroid) => void, RegExp]>([
  ['module sans licence déclarée ni texte', (p) => { p.module('org.noix:noix:1.0', undefined, { 'a.class': '' }); p.arbre('\\--- org.noix:noix:1.0'); }, /^module sans licence : org\.noix:noix:1\.0$/],
  ['licence déclarée inconnue', (p) => p.module('org.prune:noyau:2.0', ['GPL v3', 'https://exemple.test/gpl'], { 'a.class': '' }), /^licence inconnue : org\.prune:noyau:2\.0 déclare « GPL v3 »/],
  ['licence déclarée sans son texte', (p) => p.module('org.prune:noyau:2.0', ['Apache 2.0', 'https://exemple.test/apache'], { 'a.class': '' }), /^module sans texte de licence : org\.prune:noyau:2\.0 déclare Apache-2\.0$/],
  ['fichier de licence inconnu dans un AAR', (p) => p.module('org.prune:noyau:2.0', ['MIT', ''], { 'LICENSE.txt': 'Ask me first.' }), /^licence inconnue : org\.prune:noyau:2\.0, LICENSE\.txt$/],
  ['binaire absent du cache', (p) => { p.module('org.noix:noix:1.0', ['MIT', '']); p.arbre('\\--- org.noix:noix:1.0'); }, /^module sans binaire dans le cache : org\.noix:noix:1\.0$/],
  ['dépendance non résolue', (p) => p.arbre('\\--- org.noix:noix:1.0 FAILED'), /^dépendance non résolue : org\.noix:noix:1\.0 FAILED$/],
  ['projet inconnu', (p) => p.arbre('\\--- project :react-native-noix'), /^projet inconnu : react-native-noix$/],
  ['bibliothèque native inconnue', (p) => p.apk({ 'lib/arm64-v8a/libnoix.so': '' }), /^bibliothèque native inconnue : libnoix\.so$/],
  ['code tiers là où il n’est pas attendu', (p) => p.apk({ 'lib/arm64-v8a/libprune.so': 'x 5figue y' }), /^code tiers inattendu : « 5figue » dans libprune\.so$/],
  ['NOTICE de l’APK que personne ne reprend', (p) => p.apk({ 'META-INF/noix/NOTICE.txt': 'Noix' }), /^texte de l'APK non repris : META-INF\/noix\/NOTICE\.txt$/],
  ['paquet natif sans fichier de licence', (p) => p.effacer('node_modules/react-native-verger/LICENSE'), /^paquet sans licence : react-native-verger$/],
  ['code repris qui n’est plus dans le fichier', (p) => p.ecrire('node_modules/react-native-verger/android/Poire.kt', ''), /^mention changée : react-native-verger, android\/Poire\.kt ne contient plus « Adapted from Poire »$/],
  ['texte changé à sa source', (p) => p.ecrire('node_modules/textes/PRUNE', MIT('Copyright (c) 2019 Prune')), /^texte changé : org\.prune:noyau:2\.0, textes\/PRUNE, empreinte \w{64}$/],
  ['texte disparu', (p) => p.effacer('node_modules/textes/PRUNE'), /^texte introuvable : Figue, textes\/PRUNE$/],
  ['mention de copyright absente', (p) => p.complementsAndroid((c) => { c.composants[0].textes = [{ source: 'textes/SANS', licence: 'MIT', empreintes: [] }]; p.ecrire('node_modules/textes/SANS', MIT('')); }), /^mention de copyright absente : Figue 1\.2$/],
  ['licence de complément hors liste', (p) => p.complementsAndroid((c) => { (c.composants[0].textes as { licence: string }[])[0].licence = 'GPL-3.0'; }), /^licence inconnue : Figue, GPL-3\.0$/],
  ['composant C++ d’une autre version', (p) => p.ecrire('node_modules/react-native/gradle/libs.versions.toml', 'figue="1_3"'), /^complément de mauvaise version : Figue 1\.2, React Native compile 1\.3$/],
  ['composant C++ sans trace', (p) => p.complementsAndroid((c) => { c.composants[0].preuve = ['libverger.so', 'kiwi']; }), /^complément inutile : Figue, aucune trace dans libverger\.so$/],
  ['composant C++ sans preuve ni raison', (p) => p.complementsAndroid((c) => { delete c.composants[0].preuve; }), /^complément sans preuve ni raison : Figue$/],
  ['complément d’un module parti', (p) => p.complementsAndroid((c) => { c.modules.push({ module: 'org.noix', lu_le: '2026-12-26' }); }), /^complément inutile : org\.noix$/],
  ['complément sans date', (p) => p.complementsAndroid((c) => { delete c.modules[0].lu_le; }), /^complément sans date : org\.prune$/],
  ['complément d’une bibliothèque native partie', (p) => p.complementsAndroid((c) => { c.compilees['libnoix.so'] = 'alpha'; }), /^complément inutile : libnoix\.so n'est plus dans l'APK$/],
])('échec : %s ; rien n’est écrit', (_, casser, attendue) => {
  casser(projet);
  const { code, erreurs } = projet.relever();
  expect(code).toBe(1);
  expect(erreurs).toEqual(expect.arrayContaining([expect.stringMatching(attendue)]));
  expect(() => projet.lire(RESULTAT)).toThrow();
});

/** Remarques 1 et 2 de la revue : l'arbre et l'APK d'un même build, et une licence pour chaque module. */
it.each<[string, (p: ProjetAndroid) => void, RegExp]>([
  ['module sans licence dans un groupe qui en a déjà une', (p) => { p.module('org.prune:queue:2.0', undefined, { 'a.class': '' }); p.arbre('\\--- org.prune:queue:2.0'); }, /^module sans licence : org\.prune:queue:2\.0$/],
  ['exception écrite pour tout le groupe, et non pour le module', (p) => { p.module('org.prune:queue:2.0', undefined, { 'a.class': '' }); p.arbre('\\--- org.prune:queue:2.0'); p.complementsAndroid((c) => { c.modules[0].licence_absente = 'raison'; }); }, /^module sans licence : org\.prune:queue:2\.0$/],
  ['exception devenue inutile', (p) => p.complementsAndroid((c) => { c.modules.push({ module: 'org.prune:noyau', licence_absente: 'raison', lu_le: '2026-12-26' }); }), /^complément inutile : org\.prune:noyau:2\.0 a maintenant sa licence$/],
  ['arbre plus ancien que l’APK : un module embarqué y manque', (p) => p.apk({ 'META-INF/org.noix_noix.version': '1.0' }), /concordent pas : aucun module de l'arbre ne contient META-INF\/org\.noix_noix\.version$/],
  ['APK avec une autre version du module', (p) => p.apk({ 'META-INF/org.prune_prune.version': '1.9' }), /concordent pas : META-INF\/org\.prune_prune\.version n'est pas celui de org\.prune:prune:2\.0$/],
  ['module de l’arbre absent de l’APK', (p) => p.apk({}, ['META-INF/org.prune_prune.version']), /concordent pas : org\.prune:prune:2\.0 est dans l'arbre, META-INF\/org\.prune_prune\.version n'est pas dans l'APK$/],
  ['bibliothèque native d’une autre construction', (p) => p.apk({ 'lib/arm64-v8a/libprune.so': so('n0') }), /concordent pas : lib\/arm64-v8a\/libprune\.so n'est pas celle de org\.prune:prune:2\.0$/],
  ['bibliothèque native de l’arbre absente de l’APK', (p) => p.apk({}, ['lib/arm64-v8a/libprune.so']), /concordent pas : org\.prune:prune:2\.0 est dans l'arbre, lib\/arm64-v8a\/libprune\.so n'est pas dans l'APK$/],
  ['classes que personne ne fournit', (p) => p.apk({ 'classes2.dex': dex('org/noix/Noix') }), /concordent pas : aucun module de l'arbre ne contient les classes de org\/noix$/],
])('échec : %s', (_, casser, attendue) => {
  casser(projet);
  const { code, erreurs } = projet.relever();
  expect({ code, erreurs }).toEqual({ code: 1, erreurs: expect.arrayContaining([expect.stringMatching(attendue)]) });
});

it('exception écrite pour ce module : acceptée', () => {
  projet.module('org.prune:queue:2.0', undefined, { 'a.class': '' });
  projet.arbre('\\--- org.prune:queue:2.0');
  projet.complementsAndroid((c) => void c.modules.push({ module: 'org.prune:queue', licence_absente: 'raison', lu_le: '2026-12-26' }));
  expect(projet.relever()).toEqual({ code: 0, erreurs: [] });
});

/** Ticket 063 : l'empreinte écrite par `android:construire` à côté de l'arbre. */
describe('lien entre l’arbre et l’APK', () => {
  const LIEN = 'arbre.txt.empreinte.json';
  it.each<[string, (p: ProjetAndroid) => void, RegExp]>([
    ['absente', (p) => p.effacer(LIEN), /^empreinte absente : pas de arbre\.txt\.empreinte\.json à côté de l'arbre ; refaire les deux par « npm run android:construire »$/],
    ['vide', (p) => p.ecrire(LIEN, ''), /^empreinte illisible/],
    ['tronquée', (p) => p.ecrire(LIEN, p.lire(LIEN).slice(0, 60)), /^empreinte illisible/],
    ['nulle', (p) => p.ecrire(LIEN, 'null'), /^empreinte illisible/],
    ['sans celle de l’arbre', (p) => p.ecrire(LIEN, JSON.stringify({ application: JSON.parse(p.lire(LIEN)).application })), /^empreinte illisible/],
    ['d’un autre APK', (p) => p.ecrire('appli.apk', 'APK du build précédent'), /^l'APK et l'arbre ne viennent pas du même build : appli\.apk/],
    ['d’un autre arbre', (p) => p.ecrire('arbre.txt', `${p.lire('arbre.txt')}\n`), /^l'arbre a changé depuis son build : arbre\.txt/],
  ])('empreinte %s : refus, rien n’est écrit', (_, casser, attendue) => {
    casser(projet);
    expect(projet.relever()).toEqual({ code: 1, erreurs: [expect.stringMatching(attendue)] });
    for (const chemin of [RESULTAT, 'scripts/licences-android-releve.json', 'travail']) expect(() => projet.lire(chemin)).toThrow(/ENOENT/);
  });
});

describe('publication', () => {
  it('refusée sans relevé, acceptée après', () => {
    expect(projet.lancer('publication')).toEqual({ code: 1, erreurs: [expect.stringMatching(/^parties natives Android non relevées/)] });
    projet.relever();
    expect(projet.lancer('publication')).toEqual({ code: 0, erreurs: [] });
  });

  it.each<[string, (p: ProjetAndroid) => void, RegExp]>([
    ['relevé marqué incomplet', (p) => p.ecrire('scripts/licences-android-releve.json', p.lire('scripts/licences-android-releve.json').replace('"releve"', '"a_relever"')), /^parties natives Android non relevées/],
    ['fichier affiché absent', (p) => p.effacer(RESULTAT), /^parties natives Android non relevées/],
    ['fichier affiché retouché à la main', (p) => p.ecrire(RESULTAT, p.lire(RESULTAT).replace('Poire', 'Pomme')), /ne vient pas du dernier relevé/],
    ['paquet natif mis à jour depuis', (p) => p.paquet('node_modules/react-native-verger', { name: 'react-native-verger', version: '3.2.0', license: 'MIT' }), /^relevé Android à refaire après un nouveau build : react-native-verger, 3\.1\.0 au relevé, 3\.2\.0 aujourd'hui$/],
    ['paquet natif ajouté depuis', (p) => p.ecrire('node_modules/beta/android/build.gradle', ''), /beta, absent au relevé, 3\.0\.0 aujourd'hui$/],
    ['paquet natif retiré depuis', (p) => p.effacer('node_modules/react-native-verger'), /react-native-verger, 3\.1\.0 au relevé, absent aujourd'hui$/],
  ])('refusée : %s', (_, casser, attendue) => {
    projet.relever();
    casser(projet);
    const { code, erreurs } = projet.lancer('publication');
    expect(code).toBe(1);
    expect(erreurs).toEqual(expect.arrayContaining([expect.stringMatching(attendue)]));
  });

  it('acceptée avec des fins de ligne Windows', () => {
    projet.relever();
    projet.ecrire(RESULTAT, projet.lire(RESULTAT).replace(/\n/g, '\r\n'));
    expect(projet.lancer('publication')).toEqual({ code: 0, erreurs: [] });
  });
});
