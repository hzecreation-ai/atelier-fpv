/** Fichiers livrés (054) : complet, et affiché mot pour mot. La règle des paragraphes, sur des textes courts. */
import { Platform } from 'react-native';

import { cleLicence, groupesLicences, nommerLicences as nommer, textesDe as lireTextes, trouverLicence, type EntreeLicence } from './index';
import android from './licences-android.json';
import donnees from './licences.json';
import { couper, LONGUEUR_MAX, recomposer } from './paragraphes';

const textesDe = (e: EntreeLicence) => lireTextes(e).map(({ contenu }) => contenu);
const nommerLicences = (e: EntreeLicence) => nommer(e, 'Conditions de Google');
/** Commun aux deux plateformes ; les parties Android sont vérifiées plus bas. */
const entrees = groupesLicences().flatMap(({ data }) => data);
const entree = (nom: string) => entrees.find((e) => e.nom === nom)!;
const sansBlancs = (texte: string) => texte.replace(/\s+/g, '');
const texte = (nom: string) => textesDe(entree(nom)).join('\n');

describe('licences.json', () => {
  it('chaque entrée a un nom, une version, une licence nommée et ses textes ; aucun texte orphelin', () => {
    expect(entrees.length).toBeGreaterThan(60);
    for (const e of entrees) {
      expect([e.nom, e.version, nommerLicences(e)]).toEqual([expect.stringMatching(/\S/), expect.stringMatching(/^\d+\.\d+/), expect.stringMatching(/^[\w. ]+(, [\w. ]+)*$/)]);
      expect(e.licences.length).toBeGreaterThan(0);
      expect(e.textes.length).toBeGreaterThan(0);
      for (const contenu of textesDe(e)) expect(contenu.length).toBeGreaterThan(200);
    }
    expect(new Set(entrees.flatMap(({ textes }) => textes))).toEqual(new Set(Object.keys(donnees.textes)));
  });

  it('une seule clé par entrée, qui la retrouve', () => {
    expect(new Set(entrees.map(cleLicence)).size).toBe(entrees.length);
    for (const e of entrees) expect(trouverLicence(cleLicence(e))).toBe(e);
    expect(trouverLicence('inconnu@1.0.0')).toBeUndefined();
  });

  it('mention de copyright dans le texte, ou absence dite', () => {
    const sans = entrees.filter((e) => !/copyright \(c\) ?\S|copyright \d{4}/i.test(texte(e.nom)));
    expect(sans.map(({ nom }) => nom)).toEqual(['Material Design Icons']);
    expect(entrees.filter((e) => e.sans_copyright)).toEqual(sans);
  });

  it.each([
    ['Figtree', 'OFL 1.1', 'Copyright 2022 The Figtree Project Authors'],
    ['Material Design Icons', 'Apache 2.0', 'Apache License'],
    ['react-native', 'MIT', 'Copyright (c) Meta Platforms, Inc. and affiliates.'],
    ['expo-router', 'MIT, Apache 2.0', 'Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)'],
    ['expo-router', 'MIT, Apache 2.0', 'Copyright (c) 2017 React Navigation Contributors'],
    ['standard-navigation', 'MIT', 'Copyright (c) 2026 React Navigation Contributors'],
    ['@react-native/virtualized-lists', 'MIT', 'Copyright (c) Meta Platforms, Inc. and affiliates.'],
    ['@ungap/structured-clone', 'ISC', 'Andrea Giammarchi'],
    // Auteurs cités seulement en commentaire dans un fichier embarqué.
    ['@expo/metro-runtime', 'MIT', 'Copyright 2018-2023 the Deno authors.'],
    ['@react-native/js-polyfills', 'MIT', 'Copyright Joyent, Inc. and other Node contributors.'],
    ['expo-file-system', 'MIT', 'Copyright Joyent, Inc. and other Node contributors.'],
    ['expo', 'MIT', 'Copyright 2024 Mattias Buelens, Diwank Singh Tomer and other contributors.'],
    ['react-native', 'MIT', 'Original work Copyright (c) 2017 Toru Nagashima'],
    ['react-native', 'MIT', '@copyright 2014-2015 Gaëtan Renaudeau. MIT License.'],
    ['react-native', 'MIT', 'Copyright (c) 2010-2018 Diego Perini'],
    ['qrcode', 'MIT', 'Copyright (c) 2009 Kazuhiko Arase'],
    ['zod', 'MIT, Apache 2.0', 'Copyright 2024, Jaen - https://github.com/jaens'],
    ['zod', 'MIT, Apache 2.0', 'Copyright (c) Fabian Hiller'],
    ['stacktrace-parser', 'MIT', 'Onur Can Cakmak'],
    ['expo-sqlite', 'MIT', 'https://creativecommons.org/licenses/by/4.0/legalcode'],
    ['dijkstrajs', 'MIT', 'Wyatt Baldwin'],
    // Code repris sans que le fichier nomme son auteur : mention lue à la source.
    ['react-native-svg', 'MIT', 'Copyright (c) 2010 gskinner.com, inc.'],
    ['react-native-svg', 'MIT', 'Copyright (c) Meta Platforms, Inc. and affiliates.'],
    ['react-native-svg', 'MIT', 'Copyright (c) 2010-2016 David Majda'],
    ['react-native-svg', 'MIT', 'Copyright (c) 2010-2024 The Peggy AUTHORS'],
    ['expo-modules-core', 'MIT', 'Copyright (c) 2010-2016 Robert Kieffer and other contributors'],
    ['expo-router', 'MIT, Apache 2.0', 'Copyright (c) Meta Platforms, Inc. and affiliates.'],
    ['expo-router', 'MIT, Apache 2.0', 'Copyright (c) 2023 Satyajit Sahoo'],
    // Fonctions d'aide recopiées par un compilateur (SWC, Babel, esbuild, TypeScript).
    ['expo-router', 'MIT, Apache 2.0', 'Copyright 2024 SWC contributors.'],
    ['expo-router', 'MIT, Apache 2.0', 'END OF TERMS AND CONDITIONS'],
    ['expo', 'MIT', 'Copyright (c) 2014-present Sebastian McKenzie and other contributors'],
    ['@radix-ui/react-compose-refs', 'MIT', 'Copyright (c) 2020 Evan Wallace'],
    ['@radix-ui/react-slot', 'MIT', 'Copyright (c) 2020 Evan Wallace'],
    ['@radix-ui/utils', 'MIT', 'Copyright (c) 2020 Evan Wallace'],
    ['await-lock', 'MIT, 0BSD', 'Copyright (c) Microsoft Corporation.'],
  ])('%s : %s, « %s »', (nom, licence, extrait) => {
    expect(nommerLicences(entree(nom))).toBe(licence);
    expect(texte(nom)).toContain(extrait);
  });

  it('licence Apache 2.0 complète, de son titre à sa dernière ligne', () => {
    expect(texte('Material Design Icons')).toMatch(/Apache License\s+Version 2\.0, January 2004[^]+END OF TERMS AND CONDITIONS[^]+limitations under the License\.$/);
  });

  it('rien de ce qui ne sert qu’au développement', () => {
    const noms = entrees.map(({ nom }) => nom);
    for (const outil of ['jest', 'jest-expo', 'typescript', 'eslint', 'jsqr', 'sql.js']) expect(noms).not.toContain(outil);
  });

  it('ordre alphabétique sans tenir compte des majuscules ; ni chemin du poste, ni fin de ligne Windows', () => {
    for (const { data } of groupesLicences()) {
      const noms = data.map(({ nom }) => nom.toLowerCase());
      expect(noms).toEqual([...noms].sort());
    }
    expect(JSON.stringify(donnees)).not.toMatch(/\\r|node_modules|[A-Z]:\\|\/(home|Users)\//);
  });

  it('iPhone : aucun groupe Android', () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    expect(groupesLicences().map(({ groupe }) => groupe)).toEqual(['police_icones', 'bibliotheques']);
  });
});

describe('licences-android.json (054b)', () => {
  beforeEach(() => void jest.replaceProperty(Platform, 'OS', 'android'));
  afterEach(() => jest.restoreAllMocks());
  const parties: EntreeLicence[] = android.android;
  const partie = (nom: string) => parties.find((e) => e.nom === nom)!;
  const texteDe = (nom: string) => textesDe(partie(nom)).join('\n');

  it('troisième groupe, après les bibliothèques ; une seule clé par ligne, tous groupes confondus', () => {
    expect(groupesLicences().map(({ groupe }) => groupe)).toEqual(['police_icones', 'bibliotheques', 'android']);
    const toutes = groupesLicences().flatMap(({ data }) => data);
    expect(new Set(toutes.map(cleLicence)).size).toBe(toutes.length);
    for (const e of parties) expect(trouverLicence(cleLicence(e))).toBe(e);
  });

  it('chaque ligne : version, licences nommées, textes ; aucun texte ni paragraphe orphelin', () => {
    expect(parties.length).toBeGreaterThan(100);
    for (const e of parties) {
      expect([e.nom, e.version, nommerLicences(e)]).toEqual([expect.stringMatching(/\S/), expect.stringMatching(/^\d/), expect.stringMatching(/^[\w. ]+(, [\w. ]+)*$/)]);
      expect(nommerLicences(e)).not.toMatch(/LicenseRef|WITH|BSL|blessing/);
      expect(e.textes.length).toBeGreaterThan(0);
      for (const contenu of textesDe(e)) expect(contenu).toMatch(/\S{3}/);
    }
    expect(new Set(android.android.flatMap(({ textes }) => textes.map(({ id }) => id)))).toEqual(new Set(Object.keys(android.textes)));
    expect(new Set(Object.values(android.textes).flat()).size).toBe(android.paragraphes.length);
    expect(new Set(android.paragraphes).size).toBe(android.paragraphes.length);
  });

  it('composants de Google sous conditions propres : nommés ainsi, avec leur adresse, jamais mêlés à une licence libre', () => {
    const google = parties.filter((e) => nommerLicences(e).includes('Conditions de Google'));
    const noms = google.map(({ nom }) => nom);
    expect(noms).toEqual(expect.arrayContaining(['com.google.mlkit:barcode-scanning', 'com.google.mlkit:common', 'com.google.android.gms:play-services-basement', 'com.android.installreferrer:installreferrer']));
    for (const e of google) {
      expect(nommerLicences(e)).toBe('Conditions de Google');
      expect(textesDe(e)[0]).toMatch(/^Distributed by Google under its own terms, not under an open source license\.\n\n.+\nhttps:\/\/develop\S+$/);
      expect(e.sans_copyright).toBeUndefined();
    }
    for (const { nom } of parties.filter(({ nom: n }) => /^com\.google\.(mlkit|android\.gms)/.test(n))) expect(noms).toContain(nom);
    // Licences libres du code repris par Google : un titre, puis le texte.
    expect(lireTextes(partie('com.google.mlkit:barcode-scanning')).map(({ titre }) => titre)).toEqual(expect.arrayContaining([undefined, 'Eigen 3', 'ICU4C']));
  });

  it.each([
    ['androidx.camera', 'BSD 3 clauses, Apache 2.0', 'The LibYuv Project Authors'],
    ['com.facebook.react:react-android', 'MIT', 'Copyright (c) Meta Platforms, Inc. and affiliates.'],
    ['com.facebook.hermes:hermes-android', /^MIT, .*Apache 2\.0 avec exception LLVM, Boost 1\.0, zlib, dtoa, Unlicense$/, 'Copyright (c) 1991, 2000, 2001 by Lucent Technologies.'],
    ['com.facebook.fresco', /IJG/, 'this software is based in part on the work of the Independent JPEG Group'],
    ['com.squareup.okhttp3', 'Apache 2.0', 'publicsuffix'],
    ['commons-codec:commons-codec', 'Apache 2.0', 'The Apache Software Foundation'],
    ['jakarta.inject:jakarta.inject-api', 'Apache 2.0', 'Notices for Eclipse Jakarta Dependency Injection'],
    ['org.jetbrains.kotlin:kotlin-stdlib', /Apache 2\.0/, 'Copyright 2010-2024 JetBrains s.r.o and respective authors and developers'],
    ['SQLite', 'SQLite Blessing', 'May you do good and not evil.'],
    ['Folly', 'Apache 2.0', 'folly/external/farmhash'],
    ['libc++ (Android NDK)', 'Apache 2.0 avec exception LLVM', 'LLVM Exceptions'],
    ['react-native-worklets', 'MIT, BSD 2 clauses', 'Copyright (c) 2013 Juan Palacios'],
    ['react-native (Android)', /MIT/, 'Copyright (c) 2014-2019 Georg Tavonius'],
  ])('%s : %s, « %s »', (nom, licence, extrait) => {
    expect(nommerLicences(partie(nom))).toEqual(typeof licence === 'string' ? licence : expect.stringMatching(licence));
    expect(texteDe(nom).replace(/\s+/g, ' ')).toContain(extrait);
  });

  it('affichage : aucun paragraphe de plus de 2 000 caractères, et rien n’est changé en les coupant', () => {
    const paragraphes = parties.flatMap(textesDe).flatMap(recomposer);
    expect(paragraphes.filter((p) => p.length > 10_000).length).toBeGreaterThan(0);
    for (const p of paragraphes) {
      const morceaux = couper(p);
      expect(morceaux.join('\n')).toBe(p);
      if (Math.max(...morceaux.map((m) => m.length)) > LONGUEUR_MAX) throw new Error(`trop long : ${p.slice(0, 80)}`);
    }
  });

  it('ordre alphabétique sans majuscules ; aucun chemin du poste', () => {
    const noms = parties.map(({ nom }) => nom.toLowerCase());
    expect(noms).toEqual([...noms].sort());
    expect(JSON.stringify(android)).not.toMatch(/\\r|node_modules\/|[A-Z]:\\\\|\/(home|Users)\//);
  });
});

describe('paragraphes', () => {
  it('toutes les entrées : exactement les mots d’origine, dans l’ordre', () => {
    let compares = 0;
    for (const original of Object.values(donnees.textes)) {
      const paragraphes = recomposer(original);
      expect(sansBlancs(paragraphes.join(''))).toBe(sansBlancs(original));
      // Un mot ne se colle jamais au suivant.
      expect(paragraphes.join('\n').split(/\s+/)).toEqual(original.trim().split(/\s+/));
      expect(paragraphes.every((paragraphe) => paragraphe === paragraphe.trim() && paragraphe !== '')).toBe(true);
      compares += 1;
    }
    expect(compares).toBe(Object.keys(donnees.textes).length);
  });

  const LONGUE = 'Permission is hereby granted, free of charge, to any person obtaining';

  it('lignes coupées par l’auteur réunies, lignes courtes gardées, ligne vide entre deux paragraphes', () => {
    expect(recomposer(`MIT License\n\n${LONGUE}\na copy\n   \n  Fin.\n`)).toEqual(['MIT License', `${LONGUE} a copy`, 'Fin.']);
    expect(recomposer('Apache License\n   Version 2.0, January 2004')).toEqual(['Apache License\nVersion 2.0, January 2004']);
  });

  it.each(['Copyright (c) 2020 Untel', '© 2020 Untel', '- un point', '* un point', '• un point', '1. un point', '2) un point', '(a) un point'])(
    'reste sur sa ligne après une ligne longue : %s',
    (suite) => expect(recomposer(`${LONGUE}\n${suite}`)).toEqual([`${LONGUE}\n${suite}`]),
  );

  it('seuil : 60 caractères réunis, 59 non', () => {
    expect(recomposer(`${'a'.repeat(60)}\nb`)).toEqual([`${'a'.repeat(60)} b`]);
    expect(recomposer(`   ${'a'.repeat(59)}   \nb`)).toEqual([`${'a'.repeat(59)}\nb`]);
  });

  it('attribution de React dans expo-sqlite : une ligne, un paragraphe', () => {
    const attribution = textesDe(entree('expo-sqlite')).find((t) => t.includes('creativecommons.org'))!;
    expect(recomposer(attribution).map((p) => p.split(/[ :]/)[0])).toEqual(['The', 'Source', 'Licensed', 'https']);
  });

  it('deux mentions de copyright réelles restent sur deux lignes', () => {
    expect(recomposer(textesDe(entree('@expo/vector-icons'))[0])).toContain('Copyright (c) 2015 Joel Arvidsson\nCopyright (c) 2020 650 Industries');
  });
});
