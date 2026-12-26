/**
 * @jest-environment node
 *
 * BUG-038 : ni chemin du poste, ni nom de session dans un APK. Le contrôle (`scripts/chemins-apk.mjs`)
 * et le réglage du compilateur ajouté au prebuild (`plugins/chemins-neutres.js`).
 */

/* eslint-disable @typescript-eslint/no-require-imports */
const { spawnSync } = require('child_process') as {
  spawnSync(commande: string, arguments_: string[], options: object): { status: number; stdout: string; stderr: string };
};
const { mkdtempSync, readFileSync, rmSync, writeFileSync } = require('fs') as {
  mkdtempSync(prefixe: string): string;
  readFileSync(chemin: string, encodage: 'utf8'): string;
  rmSync(chemin: string, options: object): void;
  writeFileSync(chemin: string, contenu: Uint8Array): void;
};
const { tmpdir } = require('os') as { tmpdir(): string };
const { crc32, deflateRawSync } = require('zlib') as { crc32(octets: Uint8Array): number; deflateRawSync(octets: Uint8Array): Uint8Array };
const { Buffer: Octets } = require('buffer') as {
  Buffer: { from(texte: string, encodage?: string): Uint8Array; concat(morceaux: Uint8Array[]): Uint8Array; alloc(taille: number): Uint8Array };
};
const { ajouterCheminsNeutres } = require('../../plugins/chemins-neutres') as { ajouterCheminsNeutres(contenu: string): string };
/* eslint-enable @typescript-eslint/no-require-imports */

const NOM = 'pilote-essai';
let dossier: string;
beforeAll(() => {
  dossier = mkdtempSync(`${tmpdir()}/chemins-apk-`);
});
afterAll(() => rmSync(dossier, { recursive: true }));

function entete(taille: number, champs: [position: number, octets: 2 | 4, valeur: number][]) {
  const octets = Octets.alloc(taille);
  const vue = new DataView(octets.buffer, octets.byteOffset, taille);
  champs.forEach(([position, largeur, valeur]) => (largeur === 2 ? vue.setUint16(position, valeur, true) : vue.setUint32(position, valeur, true)));
  return octets;
}

/** Petite archive ZIP, comme un APK : fichiers compressés ou non. */
function archive(fichiers: { nom?: string; contenu: Uint8Array | string; compresse?: boolean }[]): Uint8Array {
  const locaux: Uint8Array[] = [];
  const centraux: Uint8Array[] = [];
  let position = 0;
  for (const { nom = 'lib/arm64-v8a/libessai.so', contenu, compresse = true } of fichiers) {
    const clair = typeof contenu === 'string' ? Octets.from(contenu) : contenu;
    const range = compresse ? deflateRawSync(clair) : clair;
    const titre = Octets.from(nom);
    const methode = compresse ? 8 : 0;
    const somme = crc32(clair);
    const local = Octets.concat([
      entete(30, [[0, 4, 0x04034b50], [8, 2, methode], [14, 4, somme], [18, 4, range.length], [22, 4, clair.length], [26, 2, titre.length]]),
      titre,
      range,
    ]);
    centraux.push(
      entete(46, [[0, 4, 0x02014b50], [10, 2, methode], [16, 4, somme], [20, 4, range.length], [24, 4, clair.length], [28, 2, titre.length], [42, 4, position]]),
      titre,
    );
    locaux.push(local);
    position += local.length;
  }
  const repertoire = Octets.concat(centraux);
  const fin = entete(22, [[0, 4, 0x06054b50], [8, 2, fichiers.length], [10, 2, fichiers.length], [12, 4, repertoire.length], [16, 4, position]]);
  return Octets.concat([...locaux, repertoire, fin]);
}

function controler(contenu: Uint8Array, session = NOM) {
  const chemin = `${dossier}/essai.apk`;
  writeFileSync(chemin, contenu);
  const { status, stdout, stderr } = spawnSync(process.execPath, ['scripts/chemins-apk.mjs', chemin], {
    encoding: 'utf8',
    env: { ...process.env, USERNAME: session },
  });
  return { code: status, sortie: stdout + stderr };
}

it('rien à signaler : chemins neutres, adresses web', () => {
  const { code, sortie } = controler(archive([{ contenu: '\0/gradle/caches/react.h\0https://exemple.test/users/home\0' }, { nom: 'vide', contenu: '' }]));
  expect(sortie).toMatch(/^Aucune trace dans 2 fichiers/);
  expect(code).toBe(0);
});

it.each([
  ['C:/Users/', 'C:/Users/quelquun/.gradle/x.h'],
  ['C:\\Users\\', 'C:\\Users\\quelquun\\.gradle'],
  ['C:\\Users\\, barres doublées', 'c:\\\\users\\\\quelquun'],
  ['/Users/', '/Users/quelquun/x'],
  ['/home/', '/home/quelquun/x'],
  ['nom de session', `x-${NOM.toUpperCase()}-y`],
])('trouve %s, en UTF-8 et en UTF-16', (_, trace) => {
  for (const octets of [Octets.from(`\x01\x02${trace}\0`), Octets.concat([Octets.from('\x01'), Octets.from(trace, 'utf16le')])]) {
    for (const compresse of [true, false]) {
      const { code, sortie } = controler(archive([{ contenu: 'sain' }, { contenu: octets, compresse }]));
      expect(sortie).toContain('libessai.so : ');
      expect(sortie).not.toMatch(/quelquun|pilote-essai/i);
      expect(code).toBe(1);
    }
  }
});

it('trouve une trace dans une archive imbriquée et dans un nom de fichier', () => {
  const dedans = archive([{ nom: 'classes.txt', contenu: 'C:/Users/quelquun/' }]);
  expect(controler(archive([{ nom: 'a.jar', contenu: dedans }]))).toMatchObject({ code: 1, sortie: expect.stringContaining('a.jar > classes.txt') });
  const parNom = controler(archive([{ nom: `assets/${NOM}.txt`, contenu: 'sain' }]));
  expect(parNom.code).toBe(1);
  expect(parNom.sortie).not.toContain(NOM);
});

it('un fichier illisible n’est jamais déclaré sain', () => {
  const abime = archive([{ contenu: 'sain', compresse: false }]);
  abime[30 + 'lib/arm64-v8a/libessai.so'.length] ^= 1;
  for (const contenu of [Octets.from('pas une archive'), abime]) expect(controler(contenu).code).toBe(2);
});

/** Remarques 1 à 3 de la revue. Passer à `it` une fois corrigées. */
it.failing('nom de session avec une espace : masqué en entier', () => {
  const { code, sortie } = controler(archive([{ contenu: 'C:/Users/Jean Dupont/x.h' }]), 'Jean Dupont');
  expect({ code, visible: /jean|dupont/i.test(sortie) }).toEqual({ code: 1, visible: false });
});

it.failing('nom de session courant (GitHub Actions) : un mot du code n’est pas une trace', () => {
  expect(controler(archive([{ contenu: 'androidx.test.runner.TestRunner' }]), 'runner').code).toBe(0);
});

it.failing('dossier avec une espace : l’option du compilateur est entre guillemets', () => {
  expect(ajouterCheminsNeutres('apply plugin: "expo-root-project"')).toMatch(/(\\"|'")-ffile-prefix-map=/);
});

describe('réglage ajouté à android/build.gradle', () => {
  const MODELE = 'allprojects {}\n\napply plugin: "expo-root-project"\napply plugin: "com.facebook.react.rootproject"\n';

  it('est demandé par app.json', () => {
    expect(JSON.parse(readFileSync('app.json', 'utf8')).expo.plugins).toContain('./plugins/chemins-neutres');
  });

  it('couvre le code C et C++, une seule fois, sans chemin écrit en dur', () => {
    const resultat = ajouterCheminsNeutres(MODELE);
    expect(resultat).toContain('cFlags.addAll(cheminsNeutres)');
    expect(resultat).toContain('cppFlags.addAll(cheminsNeutres)');
    expect(resultat).toContain(`dossier.replace('\\\\', '/')`);
    expect(resultat).not.toMatch(/[A-Z]:[\\/]|\/Users\/|\/home\//);
    expect(ajouterCheminsNeutres(resultat)).toBe(resultat);
  });

  it('arrête le prebuild si le modèle d’Expo a changé', () => {
    expect(() => ajouterCheminsNeutres('plugins {}')).toThrow('BUG-038');
  });
});
