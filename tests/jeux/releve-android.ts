/** Projet d'essai après un « build Android » : arbre des dépendances, cache Gradle, APK et compléments. Aucun réseau. */
import { MIT, creerProjet } from './licences';

/* eslint-disable @typescript-eslint/no-require-imports */
const { mkdirSync, writeFileSync } = require('fs') as { mkdirSync(chemin: string, options: { recursive: true }): void; writeFileSync(chemin: string, contenu: unknown): void };
const { Buffer } = require('buffer') as { Buffer: { from(texte: string): Octets; alloc(taille: number): Octets; concat(morceaux: Octets[]): Octets } };
const { createHash } = require('crypto') as { createHash(nom: 'sha256'): { update(texte: string): { digest(format: 'hex'): string } } };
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

const empreinte = (texte: string) => createHash('sha256').update(texte).digest('hex');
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
  const apk = (fichiers: Record<string, string>) => writeFileSync(`${racine}/appli.apk`, zip(fichiers));

  const ARBRE = [
    '+--- project :react-native-verger',
    '|    +--- org.prune:prune:1.0 -> 2.0',
    '|    |    \\--- org.prune:noyau:2.0 (*)',
    '+--- org.prune:renvoi:2.0',
    '|    \\--- org.prune:renvoi-android:2.0',
    '+--- com.google.mlkit:lecture:17.0.0',
    '\\--- org.absente:contrainte:9.9 (c)',
  ];
  const APK = { 'lib/arm64-v8a/libprune.so': 'code', 'lib/arm64-v8a/libverger.so': 'x N5figue9 y', 'META-INF/NOTICE': NOTICE };
  const MIT_DECLAREE: [string, string] = ['MIT', 'https://exemple.test/mit'];
  // Une partie native sans code JavaScript embarqué, et une autre avec.
  projet.paquet('node_modules/react-native-verger', { name: 'react-native-verger', version: '3.1.0', license: 'MIT' });
  ecrire('node_modules/react-native-verger/LICENSE', MIT('Copyright (c) 2022 Verger'));
  ecrire('node_modules/react-native-verger/android/build.gradle', '');
  ecrire('node_modules/react-native-verger/android/Poire.kt', '// Adapted from Poire\n');
  ecrire('node_modules/alpha/android/build.gradle', '');
  ecrire('node_modules/react-native/gradle/libs.versions.toml', '[versions]\nfigue="1_2"\n');
  ecrire('node_modules/textes/PRUNE', MIT('Copyright (c) 2018 Prune'));
  ecrire('node_modules/textes/POIRE', MIT('Copyright (c) 2011 Poire'));
  module('org.prune:prune:2.0', MIT_DECLAREE, { 'jni/arm64-v8a/libprune.so': 'code', 'classes.jar': zip({ 'META-INF/NOTICE': NOTICE }) });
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
    arbre: (...plus: string[]) => arbre(...ARBRE, ...plus),
    apk: (plus: Record<string, string>) => apk({ ...APK, ...plus }),
    complementsAndroid: (changer: (complements: Complements) => void) => {
      const complements = JSON.parse(lire(COMPLEMENTS)) as Complements;
      changer(complements);
      ecrire(COMPLEMENTS, JSON.stringify(complements));
    },
    relever: () => projet.executer('scripts/licences-android.mjs', '--arbre', 'arbre.txt', '--apk', 'appli.apk', '--travail', 'travail', '--cache', 'cache'),
  };
}
