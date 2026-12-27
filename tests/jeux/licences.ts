/** Petit projet d'essai, avec son export, pour `scripts/licences.mjs` et `scripts/licences-android.mjs`. */

/* eslint-disable @typescript-eslint/no-require-imports */
const { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } = require('fs') as {
  cpSync(de: string, vers: string): void;
  mkdirSync(chemin: string, options: { recursive: true }): void;
  mkdtempSync(debut: string): string;
  readFileSync(chemin: string, format: 'utf8'): string;
  rmSync(chemin: string, options: { recursive: true }): void;
  writeFileSync(chemin: string, contenu: string): void;
};
const { spawnSync } = require('child_process') as {
  spawnSync(programme: string, options: string[], ou: { cwd: string; encoding: 'utf8' }): { status: number; stderr: string };
};
const { createHash } = require('crypto') as { createHash(nom: 'sha256'): { update(texte: string): { digest(format: 'hex'): string } } };
const { tmpdir } = require('os') as { tmpdir(): string };
const { execPath } = require('process') as { execPath: string };
/* eslint-enable @typescript-eslint/no-require-imports */

export const MIT = (mention: string) =>
  [
    'MIT License',
    ...(mention ? ['', mention] : []),
    '',
    'Permission is hereby granted, free of charge, to any person obtaining a copy of this software.',
    'The above copyright notice and this permission notice shall be included in all copies.',
    '',
    'THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.',
  ].join('\n');
const OFL = [
  'Copyright 2022 The Figue Project Authors',
  '',
  'SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007',
  'Permission is hereby granted, free of charge, to any person obtaining a copy of the Font Software.',
].join('\n');

interface Complements {
  textes_types: Record<string, string[]>;
  exceptions: Record<string, unknown>[];
  paquets: Record<string, unknown>[];
  polices: Record<string, unknown>[];
}
type Description = { name: string; version: string; license?: string };

export type Projet = ReturnType<typeof creerProjet>;

export function creerProjet({ windows = false } = {}) {
  const racine = mkdtempSync(`${tmpdir()}/licences-`);
  const ecrire = (chemin: string, contenu: string) => {
    mkdirSync(`${racine}/${chemin}`.replace(/\/[^/]*$/, ''), { recursive: true });
    writeFileSync(`${racine}/${chemin}`, contenu);
  };
  const lire = (chemin: string) => readFileSync(`${racine}/${chemin}`, 'utf8');
  const texte = (chemin: string, contenu: string) => ecrire(chemin, windows ? `\uFEFF${contenu.replace(/\n/g, '\r\n')}\r\n` : `${contenu}\n`);
  const paquet = (dossier: string, description: Description) => ecrire(`${dossier}/package.json`, JSON.stringify(description));

  // Chemins de l'export, à la façon du poste qui l'a fait.
  const deCePoste = (chemin: string) => (windows ? chemin.replace(/\//g, '\\') : chemin);
  const polices = ['node_modules/@polices/figue/Figue.ttf'];
  let sources = [
    '\0polyfill:external-require', `/app?ctx=${'a1'.repeat(20)}`, '/app/index.tsx', '/node_modules/@expo/cli/require.js',
    '/node_modules/@polices/figue/index.js', '/node_modules/alpha/index.js', '/node_modules/beta/lib/index.js',
    '/node_modules/beta/lib/copie/code.js', '/node_modules/beta/node_modules/alpha/lib/index.js', '/node_modules/sans-fichier/index.js',
  ];
  const exporter = () => {
    // Chaque plateforme n'embarque pas les mêmes fichiers : le script en fait l'union.
    for (const [plateforme, absent] of [['android', 'copie/code.js'], ['ios', 'sans-fichier/index.js']]) {
      const gardees = sources.filter((source) => !source.endsWith(absent)).map((s) => (s.startsWith('/node_modules') ? deCePoste(s) : s));
      ecrire(`dist-verif/_expo/static/js/${plateforme}/entry.hbc.map`, JSON.stringify({ sources: gardees }));
    }
    const ressources = polices.map((chemin) => {
      const [dossier, nom] = [chemin.replace(/\/[^/]*$/, ''), chemin.replace(/^.*\//, '')];
      return [nom, { httpServerLocation: `/assets/${dossier}`, name: nom.replace(/\.ttf$/, ''), type: 'ttf', files: [deCePoste(`${racine}/${chemin}`)] }];
    });
    ecrire('dist-verif/assetmap.json', JSON.stringify(Object.fromEntries(ressources)));
  };

  ecrire('app/index.tsx', '');
  // Il fabrique des modules sans fichier.
  paquet('node_modules/@expo/cli', { name: '@expo/cli', version: '1.0.0', license: 'MIT' });
  texte('node_modules/@expo/cli/LICENSE', MIT('Copyright (c) 2015 Expo'));
  paquet('node_modules/alpha', { name: 'alpha', version: '1.0.0', license: 'MIT' });
  texte('node_modules/alpha/LICENSE', MIT('Copyright (c) 2019 Alpha'));
  paquet('node_modules/beta', { name: 'Beta', version: '3.0.0', license: 'MIT' });
  texte('node_modules/beta/license.md', MIT('Copyright (c) 2020 Beta'));
  texte('node_modules/beta/lib/copie/LICENSE', MIT('Copyright (c) 2010 Code Copie'));
  paquet('node_modules/beta/node_modules/alpha', { name: 'alpha', version: '2.0.0', license: 'MIT' });
  texte('node_modules/beta/node_modules/alpha/LICENCE.txt', MIT('Copyright (c) 2019 Alpha'));
  // Un package.json sans nom ni version, comme ceux des dossiers `esm` : ce n'est pas un paquet.
  ecrire('node_modules/beta/node_modules/alpha/lib/package.json', '{"type":"module"}');
  paquet('node_modules/sans-fichier', { name: 'sans-fichier', version: '4.0.0', license: 'MIT' });
  paquet('node_modules/@polices/figue', { name: '@polices/figue', version: '1.0.0', license: 'MIT AND OFL-1.1' });
  texte('node_modules/@polices/figue/LICENSE', MIT('Copyright (c) 2022 Figue'));
  texte('node_modules/@polices/figue/LICENSE_FONT', OFL);
  ecrire('node_modules/@polices/figue/Figue.ttf', 'dessin');
  paquet('node_modules/jamais-embarque', { name: 'jamais-embarque', version: '1.0.0', license: 'MIT' });
  texte('node_modules/jamais-embarque/LICENSE', MIT('Copyright (c) 2020 Jamais'));
  for (const source of sources) if (source.startsWith('/node_modules')) ecrire(source.slice(1), '');
  // Commentaires que l'export retire : renvoi à la licence du paquet, code d'autres auteurs, documentation.
  texte('node_modules/alpha/index.js', '/**\n * Copyright (c) Alpha\n * This source code is licensed under the MIT license found in the\n * LICENSE file. See the copyright notice.\n */');
  texte('node_modules/beta/lib/index.js', '/*!\n * Repris de Cerise\n * Copyright (c) 2015 Auteur Cité\n * Licensed under the MIT license: https://exemple.test/mit/\n */\nconst signe = "©";');
  texte('node_modules/sans-fichier/index.js', '  // based on https://exemple.test/datte (MIT)\n/** Comments licensed under CC-BY-SA */');

  const releve = { source: 'https://exemple.test/LICENSE', lu_le: '2026-12-26' };
  const ecrireComplements = (complements: Complements) => ecrire('scripts/licences-complements.json', JSON.stringify(complements));
  ecrireComplements({
    textes_types: { MIT: MIT('').split('\n') },
    paquets: [
      { paquet: 'sans-fichier', version: '4.0.0', texte: MIT('Copyright (c) 2021 Auteur Absent').split('\n'), ...releve },
      {
        paquet: 'Beta', version: '3.0.0', fichiers: ['lib/index.js'], licence: 'MIT', ...releve,
        mention: ['Repris de Cerise', 'Copyright (c) 2015 Auteur Cité', 'Licensed under the MIT license: https://exemple.test/mit/'],
      },
      {
        paquet: 'sans-fichier', version: '4.0.0', fichiers: ['index.js'], licence: 'MIT', ...releve,
        repere: 'based on https://exemple.test/datte (MIT)', auteur: ['Copyright (c) 2012 Auteur de Datte'],
      },
    ],
    exceptions: [{ paquet: 'sans-fichier', version: '4.0.0', fichiers: ['index.js'], ligne: 'Comments licensed under CC-BY-SA', raison: 'documentation' }],
    polices: [
      {
        nom: 'Figue', paquet: '@polices/figue', version: '1.0.0', licence: 'OFL-1.1', fichier_licence: 'LICENSE_FONT',
        fichiers: { 'Figue.ttf': createHash('sha256').update('dessin').digest('hex') }, ...releve,
      },
    ],
  });
  mkdirSync(`${racine}/src/licences`, { recursive: true });
  for (const nom of ['licences', 'licences-android', 'licences-textes', 'lien-apk', 'construire-android']) cpSync(`${process.cwd()}/scripts/${nom}.mjs`, `${racine}/scripts/${nom}.mjs`);
  exporter();

  const executer = (...options: string[]) => {
    const { status, stderr } = spawnSync(execPath, options, { cwd: racine, encoding: 'utf8' });
    return { code: status, erreurs: stderr.split('\n').filter((ligne) => ligne.startsWith('- ')).map((ligne) => ligne.slice(2)) };
  };

  return {
    racine,
    ecrire,
    lire,
    paquet,
    executer,
    effacer: (chemin: string) => rmSync(`${racine}/${chemin}`, { recursive: true }),
    embarquer: (source: string) => {
      sources.push(source);
      exporter();
    },
    retirer: (chemin: string) => {
      sources = sources.filter((source) => source !== `/${chemin}`);
      exporter();
    },
    embarquerPolice: (chemin: string) => {
      ecrire(chemin, 'police nouvelle');
      polices.push(chemin);
      exporter();
    },
    complements: (changer: (complements: Complements) => void) => {
      const complements = JSON.parse(lire('scripts/licences-complements.json')) as Complements;
      changer(complements);
      ecrireComplements(complements);
    },
    supprimer: () => rmSync(racine, { recursive: true }),
    /** Code de sortie et erreurs, comme les verrait la CI. */
    lancer: (commande: string) => executer('scripts/licences.mjs', commande),
  };
}
