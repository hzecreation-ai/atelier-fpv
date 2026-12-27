/** Projet d'essai après un « build Android » : arbre des dépendances, cache Gradle, APK et compléments. Aucun réseau. */
import { MIT, creerProjet } from './licences';

/* eslint-disable @typescript-eslint/no-require-imports */
const { mkdirSync, readFileSync, writeFileSync } = require('fs') as {
  mkdirSync(chemin: string, options: { recursive: true }): void;
  readFileSync(chemin: string): Octets;
  writeFileSync(chemin: string, contenu: unknown): void;
};
const { Buffer } = require('buffer') as { Buffer: { from(texte: string): Octets; alloc(taille: number): Octets; concat(morceaux: Octets[]): Octets } };
const { createHash } = require('crypto') as { createHash(nom: 'sha256'): { update(contenu: string | Octets): { digest(format: 'hex'): string } } };
const { deflateRawSync } = require('zlib') as { deflateRawSync(contenu: Octets): Octets };
/* eslint-enable @typescript-eslint/no-require-imports */
interface Octets extends Uint8Array {
  writeUInt16LE(valeur: number, ou: number): void;
  writeUInt32LE(valeur: number, ou: number): void;
}

/** Archive ZIP, compressée comme un vrai AAR. */
function zip(fichiers: Record<string, string | Octets>): Octets {
  const corps: Octets[] = [];
  const sommaire: Octets[] = [];
  let position = 0;
  for (const [chemin, contenu] of Object.entries(fichiers)) {
    const nom = Buffer.from(chemin);
    const donnees = deflateRawSync(typeof contenu === 'string' ? Buffer.from(contenu) : contenu);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(nom.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(8, 10);
    central.writeUInt32LE(donnees.length, 20);
    central.writeUInt16LE(nom.length, 28);
    central.writeUInt32LE(position, 42);
    corps.push(local, nom, donnees);
    sommaire.push(central, nom);
    position += 30 + nom.length + donnees.length;
  }
  const fin = Buffer.alloc(22);
  fin.writeUInt32LE(0x06054b50, 0);
  fin.writeUInt16LE(Object.keys(fichiers).length, 10);
  fin.writeUInt32LE(position, 16);
  return Buffer.concat([...corps, ...sommaire, fin]);
}

/** Fichier DEX réduit à ses noms de classes, « org/noix/Noix ». */
export function dex(...classes: string[]): Octets {
  const noms = classes.map((nom) => Buffer.concat([Buffer.from(String.fromCharCode(nom.length + 2)), Buffer.from(`L${nom};\0`)]));
  const n = classes.length;
  const [chaines, types, definitions, contenu] = [112, 112 + 4 * n, 112 + 8 * n, 112 + 40 * n];
  const tete = Buffer.alloc(contenu);
  [[60, chaines], [68, types], [96, n], [100, definitions]].forEach(([ou, valeur]) => tete.writeUInt32LE(valeur, ou));
  let position = contenu;
  noms.forEach((nom, i) => {
    tete.writeUInt32LE(position, chaines + 4 * i);
    tete.writeUInt32LE(i, types + 4 * i);
    tete.writeUInt32LE(i, definitions + 32 * i);
    position += nom.length;
  });
  return Buffer.concat([tete, ...noms]);
}

/** Bibliothèque native réduite à son numéro de construction. */
export function so(numero: string): Octets {
  const tete = Buffer.alloc(12);
  [4, numero.length, 3].forEach((valeur, i) => tete.writeUInt32LE(valeur, 4 * i));
  return Buffer.concat([tete, Buffer.from(`GNU\0${numero}`)]);
}

const empreinte = (contenu: string | Octets) => createHash('sha256').update(contenu).digest('hex');
const pom = (licence?: [string, string]) =>
  `<project>${licence ? `<licenses><license><name>${licence[0]}</name><url>${licence[1]}</url></license></licenses>` : ''}<packaging>aar</packaging></project>`;
const NOTICE = 'Prune\nCopyright 2018 Les Auteurs de Prune';
const LU = { lu_le: '2026-12-26' };

interface Complements {
  modules: Record<string, unknown>[];
  paquets: Record<string, unknown>[];
  compilees: Record<string, string>;
  composants: Record<string, unknown>[];
  traces: Record<string, string[]>;
}

export type ProjetAndroid = ReturnType<typeof creerProjetAndroid>;

export function creerProjetAndroid() {
  const projet = creerProjet();
  const { ecrire, lire, racine } = projet;
  const module = (coordonnees: string, licence: [string, string] | undefined, fichiers?: Record<string, string | Octets>) => {
    const [groupe, nom, version] = coordonnees.split(':');
    const dossier = `${racine}/cache/${groupe}/${nom}/${version}/abc`;
    mkdirSync(dossier, { recursive: true });
    writeFileSync(`${dossier}/${nom}-${version}.pom`, pom(licence));
    if (fichiers) writeFileSync(`${dossier}/${nom}-${version}.aar`, zip(fichiers));
  };
  const arbre = (...lignes: string[]) => ecrire('arbre.txt', ['releaseRuntimeClasspath', ...lignes, '(c) - contrainte'].join('\n'));
  const apk = (fichiers: Record<string, string | Octets>) => writeFileSync(`${racine}/appli.apk`, zip(fichiers));

  const ARBRE = [
    '+--- project :react-native-verger',
    '|    +--- org.prune:prune:1.0 -> 2.0',
    '|    |    \\--- org.prune:noyau:2.0 (*)',
    '+--- org.prune:renvoi:2.0',
    '|    \\--- org.prune:renvoi-android:2.0',
    '+--- com.google.mlkit:lecture:17.0.0',
    '\\--- org.absente:contrainte:9.9 (c)',
  ];
  const APK = {
    'classes.dex': dex('a', 'org/prune/Prune', 'org/verger/Verger', 'org/seul/R', 'fr/essai/appli/MainActivity', 'android/view/Vue'),
    'META-INF/org.prune_prune.version': '2.0',
    'lib/arm64-v8a/libprune.so': so('n1'),
    'lib/arm64-v8a/libverger.so': 'x N5figue9 y',
    'META-INF/NOTICE': NOTICE,
    'META-INF/services/b': 'renommé',
  };
  ecrire('app.json', JSON.stringify({ expo: { android: { package: 'fr.essai.appli' } } }));
  const MIT_DECLAREE: [string, string] = ['MIT', 'https://exemple.test/mit'];
  // Une partie native sans code JavaScript embarqué, et une autre avec.
  projet.paquet('node_modules/react-native-verger', { name: 'react-native-verger', version: '3.1.0', license: 'MIT' });
  ecrire('node_modules/react-native-verger/LICENSE', MIT('Copyright (c) 2022 Verger'));
  ecrire('node_modules/react-native-verger/android/build.gradle', '');
  ecrire('node_modules/react-native-verger/android/Poire.kt', 'package org.verger\n// Adapted from Poire\n');
  ecrire('node_modules/alpha/android/build.gradle', '');
  ecrire('node_modules/react-native/gradle/libs.versions.toml', '[versions]\nfigue="1_2"\n');
  ecrire('node_modules/textes/PRUNE', MIT('Copyright (c) 2018 Prune'));
  ecrire('node_modules/textes/POIRE', MIT('Copyright (c) 2011 Poire'));
  // L'APK n'a pas d'architecture x86.
  module('org.prune:prune:2.0', MIT_DECLAREE, {
    'jni/arm64-v8a/libprune.so': so('n1'),
    'jni/x86/libprune.so': so('n2'),
    'classes.jar': zip({ 'META-INF/NOTICE': NOTICE, 'META-INF/org.prune_prune.version': '2.0', 'org/prune/Prune.class': '' }),
  });
  module('org.prune:noyau:2.0', MIT_DECLAREE, { 'classes.jar': zip({ 'a.class': '' }) });
  module('org.prune:renvoi:2.0', MIT_DECLAREE);
  module('org.prune:renvoi-android:2.0', MIT_DECLAREE, { 'classes.jar': zip({ 'a.class': '' }) });
  const tiers = ['Texte de Datte, assez long.', 'Texte de Kaki, assez long.'];
  module('com.google.mlkit:lecture:17.0.0', ['ML Kit Terms of Service', 'https://developers.google.com/ml-kit/terms'], {
    'third_party_licenses.txt': tiers.join('\n'),
    'third_party_licenses.json': JSON.stringify({ Datte: { start: 0, length: tiers[0].length }, Kaki: { start: tiers[0].length + 1, length: tiers[1].length } }),
  });
  arbre(...ARBRE);
  apk(APK);
  /** Comme si l'arbre et l'APK venaient d'un même build (063). */
  const lier = () =>
    ecrire('arbre.txt.empreinte.json', JSON.stringify({ application: empreinte(readFileSync(`${racine}/appli.apk`)), arbre: empreinte(readFileSync(`${racine}/arbre.txt`)) }));
  lier();
  const texte = (nom: string, mention: string, titre?: string) => ({ source: `textes/${nom}`, licence: 'MIT', empreintes: [empreinte(MIT(mention))], ...(titre && { titre }) });
  const COMPLEMENTS = 'scripts/licences-android-complements.json';
  ecrire(
    COMPLEMENTS,
    JSON.stringify({
      modules: [{ module: 'org.prune', ...LU, textes: [texte('PRUNE', 'Copyright (c) 2018 Prune')] }],
      paquets: [{ paquet: 'alpha', ...LU, fichiers: {}, textes: [texte('POIRE', 'Copyright (c) 2011 Poire', 'Poire')] }, { paquet: 'react-native-verger', ...LU, fichiers: { 'android/Poire.kt': 'Adapted from Poire' }, textes: [texte('POIRE', 'Copyright (c) 2011 Poire', 'Poire')] }],
      compilees: { 'libverger.so': 'react-native-verger' },
      composants: [{ nom: 'Figue', version: '1.2', version_react_native: 'figue', preuve: ['libverger.so', '5figue'], textes: [texte('PRUNE', 'Copyright (c) 2018 Prune')] }],
      traces: { '5figue': ['libverger.so'] },
    }),
  );
  projet.lancer('ecrire');

  return {
    ...projet,
    module,
    arbre: (...plus: string[]) => {
      arbre(...ARBRE, ...plus);
      lier();
    },
    apk: (plus: Record<string, string | Octets>, retires: (keyof typeof APK)[] = []) => {
      apk(Object.fromEntries(Object.entries({ ...APK, ...plus }).filter(([chemin]) => !(retires as string[]).includes(chemin))));
      lier();
    },
    complementsAndroid: (changer: (complements: Complements) => void) => {
      const complements = JSON.parse(lire(COMPLEMENTS)) as Complements;
      changer(complements);
      ecrire(COMPLEMENTS, JSON.stringify(complements));
    },
    relever: ({ arbre: a = 'arbre.txt', apk: b = 'appli.apk' } = {}) => projet.executer('scripts/licences-android.mjs', '--arbre', a, '--apk', b, '--travail', 'travail', '--cache', 'cache'),
  };
}
