/**
 * @jest-environment node
 *
 * Script `scripts/licences.mjs` (054a), lancé comme en CI sur un petit projet d'essai : le résultat, puis un essai par
 * cas d'échec. Le vrai export n'est pas refait ici : la CI le compare avec `npm run licences:verifier`.
 */
import { MIT, creerProjet, type Projet } from '../jeux/licences';

const CITE = 'Repris de Cerise\nCopyright (c) 2015 Auteur Cité\nLicensed under the MIT license: https://exemple.test/mit/';
const CC_BY = ['Licensed under the Creative Commons Attribution 4.0 International Public License (CC BY 4.0):', 'https://creativecommons.org/licenses/by/4.0/legalcode'];
const BETA = 'node_modules/beta/lib/index.js';
const DATTE = 'node_modules/sans-fichier/index.js';
const ajouterLigne = (p: Projet, chemin: string, ligne: string) => p.ecrire(chemin, `${p.lire(chemin)}\n${ligne}`);

let projet: Projet;
beforeEach(() => {
  projet = creerProjet();
});
afterEach(() => projet.supprimer());

const lire = () => JSON.parse(projet.lire('src/licences/licences.json'));
const noms = () => lire().bibliotheques.map((e: { nom: string; version: string }) => `${e.nom} ${e.version}`);

describe('résultat', () => {
  it('paquets de l’export seulement, tous leurs textes, polices à part, ordre sans majuscules', () => {
    expect(projet.lancer('ecrire')).toEqual({ code: 0, erreurs: [] });
    // `jamais-embarque` est installé, avec sa licence, mais absent des cartes.
    expect(noms()).toEqual(['@expo/cli 1.0.0', '@polices/figue 1.0.0', 'alpha 1.0.0', 'alpha 2.0.0', 'Beta 3.0.0', 'sans-fichier 4.0.0']);
    const { bibliotheques, police_icones: polices, textes, natif } = lire();
    const textesDe = (nom: string) => bibliotheques.find((e: { nom: string }) => e.nom === nom).textes.map((id: string) => textes[id]);
    expect(textesDe('Beta')).toEqual([MIT('Copyright (c) 2020 Beta'), MIT('Copyright (c) 2010 Code Copie'), `${CITE}\n\n${MIT('')}`]);
    // La mention d'un auteur seulement cité vient de sa source ; la phrase du fichier sert de repère.
    expect(textesDe('sans-fichier')).toEqual([MIT('Copyright (c) 2021 Auteur Absent'), `Copyright (c) 2012 Auteur de Datte\n\n${MIT('')}`]);
    expect(polices).toEqual([{ nom: 'Figue', version: '1.0.0', licences: ['OFL-1.1'], textes: [expect.any(String)] }]);
    expect(natif).toEqual({ android: { etat: 'a_relever' } });
  });

  it('textes identiques gardés une seule fois', () => {
    projet.lancer('ecrire');
    const { bibliotheques, textes } = lire();
    const [ancien, recent] = bibliotheques.filter((e: { nom: string }) => e.nom === 'alpha');
    expect(ancien.textes).toEqual(recent.textes);
    expect(new Set(Object.values(textes)).size).toBe(Object.keys(textes).length);
  });

  it('même fichier, octet pour octet, avec les chemins et les fins de ligne de Windows ou de Linux', () => {
    projet.lancer('ecrire');
    const linux = projet.lire('src/licences/licences.json');
    const windows = creerProjet({ windows: true });
    try {
      expect(windows.lancer('ecrire').erreurs).toEqual([]);
      expect(windows.lire('src/licences/licences.json')).toBe(linux);
      // Git peut poser des fins de ligne Windows dans le fichier versionné.
      windows.ecrire('src/licences/licences.json', linux.replace(/\n/g, '\r\n'));
      expect(windows.lancer('verifier')).toEqual({ code: 0, erreurs: [] });
    } finally {
      windows.supprimer();
    }
    expect(linux).not.toMatch(/\r|node_modules|[A-Z]:|\\\\|\/(home|Users)\//);
  });
});

describe('échecs, un essai par cas', () => {
  beforeEach(() => projet.lancer('ecrire'));

  it.each<[string, (p: Projet) => void, RegExp]>([
    ['paquet sans licence', (p) => p.effacer('node_modules/alpha/LICENSE'), /^paquet sans licence : alpha 1\.0\.0$/],
    ['licence déclarée sans son texte', (p) => p.paquet('node_modules/alpha', { name: 'alpha', version: '1.0.0', license: 'MIT AND ISC' }), /^paquet sans licence : alpha 1\.0\.0 déclare ISC, sans son texte$/],
    ['licence déclarée inconnue', (p) => p.paquet('node_modules/alpha', { name: 'alpha', version: '1.0.0', license: 'GPL-3.0' }), /^licence inconnue : alpha 1\.0\.0 déclare "GPL-3\.0"$/],
    ['paquet sous CC BY 4.0', (p) => p.paquet('node_modules/alpha', { name: 'alpha', version: '1.0.0', license: 'CC-BY-4.0' }), /^licence inconnue : alpha 1\.0\.0 déclare "CC-BY-4\.0"$/],
    ['complément sous CC BY 4.0, admis pour un seul extrait d’expo-sqlite', (p) => p.complements((c) => { delete c.paquets[1].licence; c.paquets[1].texte = CC_BY; }), /^licence inconnue : Beta 3\.0\.0, texte de son complément$/],
    ['aucune licence déclarée', (p) => p.paquet('node_modules/alpha', { name: 'alpha', version: '1.0.0' }), /^licence inconnue : alpha 1\.0\.0 déclare undefined$/],
    ['texte de licence inconnu', (p) => p.ecrire('node_modules/beta/lib/copie/LICENSE', 'Copyright (c) 2010 Code Copie\n\nAsk me first.'), /^licence inconnue : Beta 3\.0\.0, texte de lib\/copie\/LICENSE$/],
    ['texte MIT suivi d’une licence refusée', (p) => p.ecrire('node_modules/alpha/LICENSE', `${MIT('Copyright (c) 2019 Alpha')}\n\nGNU General Public License`), /^licence inconnue : alpha 1\.0\.0, texte de LICENSE$/],
    ['mention de copyright absente', (p) => p.ecrire('node_modules/alpha/LICENSE', MIT('')), /^mention de copyright absente : alpha 1\.0\.0$/],
    ['police nouvelle', (p) => p.embarquerPolice('node_modules/@polices/figue/Datte.ttf'), /^police inconnue : @polices\/figue 1\.0\.0, Datte\.ttf$/],
    ['police changée', (p) => p.ecrire('node_modules/@polices/figue/Figue.ttf', 'autre dessin'), /^police inconnue : Figue\.ttf a changé$/],
    ['police nouvelle dans l’appli elle-même', (p) => p.embarquerPolice('assets/Datte.ttf'), /^police inconnue : assets\/Datte\.ttf$/],
    ['source hors des dossiers connus', (p) => p.embarquer('/ailleurs/code.js'), /^source non reconnue : "ailleurs\/code\.js"$/],
    ['source fabriquée inconnue', (p) => p.embarquer('\0shim:nouveau'), /^source non reconnue : "\\u0000shim:nouveau"$/],
    ['module fabriqué par un paquet absent', (p) => p.retirer('node_modules/@expo/cli/require.js'), /^module fabriqué par @expo\/cli, absent de l'export$/],
    ['source introuvable sur le disque', (p) => p.embarquer('/node_modules/alpha/disparu.js'), /^source non reconnue : "node_modules\/alpha\/disparu\.js"$/],
    ['source sans paquet', (p) => { p.ecrire('node_modules/orphelin/index.js', ''); p.embarquer('/node_modules/orphelin/index.js'); }, /^fichier sans paquet : node_modules\/orphelin\/index\.js$/],
    ['fichier versionné périmé', (p) => p.ecrire('node_modules/alpha/LICENSE', MIT('Copyright (c) 2026 Alpha')), /^src\/licences\/licences\.json périmé : lancer npm run licences$/],
    ['fichier versionné absent', (p) => p.effacer('src/licences/licences.json'), /périmé/],
    ['complément d’un paquet parti', (p) => p.retirer('node_modules/sans-fichier/index.js'), /^complément inutile : sans-fichier n'est plus dans l'export$/],
    ['complément d’un paquet qui a maintenant sa licence', (p) => p.ecrire('node_modules/sans-fichier/LICENSE', MIT('Copyright (c) 2021 Auteur Absent')), /^complément inutile : sans-fichier fournit LICENSE$/],
    ['complément de mauvaise version', (p) => p.paquet('node_modules/sans-fichier', { name: 'sans-fichier', version: '4.0.1', license: 'MIT' }), /^complément de mauvaise version : sans-fichier 4\.0\.0, installé 4\.0\.1$/],
    ['complément sans source', (p) => p.complements((c) => { delete c.paquets[0].source; }), /^complément sans source ou sans date : sans-fichier$/],
    ['auteur cité en commentaire, inconnu', (p) => ajouterLigne(p, 'node_modules/alpha/index.js', '// Copyright 2020 Inconnu'), /^mention non affichée : alpha 1\.0\.0, index\.js:\d+ « Copyright 2020 Inconnu »$/],
    ['auteur cité par « @copyright » ou « © »', (p) => ajouterLigne(p, 'node_modules/alpha/index.js', '// © Inconnu'), /^mention non affichée : alpha 1\.0\.0, index\.js:\d+ « © Inconnu »$/],
    ['second auteur dans un fichier déjà traité', (p) => ajouterLigne(p, BETA, '// Copyright (c) 2021 Autre'), /^mention non affichée : Beta 3\.0\.0, lib\/index\.js:\d+ /],
    ['licence citée en commentaire, inconnue', (p) => ajouterLigne(p, 'node_modules/alpha/index.js', '// taken from fig (MIT)'), /^licence citée non affichée : alpha 1\.0\.0, index\.js:\d+ « taken from fig \(MIT\) »$/],
    ['seconde licence citée dans un fichier déjà traité', (p) => ajouterLigne(p, DATTE, '// taken from fig (MIT)'), /^licence citée non affichée : sans-fichier 4\.0\.0, index\.js:\d+ « taken from fig \(MIT\) »$/],
    ['fichier du code cité disparu de l’export', (p) => p.retirer(BETA), /^complément inutile : Beta, lib\/index\.js n'est plus dans l'export$/],
    ['mention changée dans le fichier', (p) => p.ecrire(BETA, p.lire(BETA).replace('2015', '2016')), /^mention changée : Beta, lib\/index\.js ne contient plus « Copyright \(c\) 2015 Auteur Cité »$/],
    ['repère changé dans le fichier', (p) => p.ecrire(DATTE, p.lire(DATTE).replace('datte', 'olive')), /^mention changée : sans-fichier, index\.js ne contient plus « based on /],
    ['complément sans mention ni repère', (p) => p.complements((c) => { delete c.paquets[2].repere; }), /^complément sans mention ni repère : sans-fichier, index\.js$/],
    ['complément dont la licence n’a pas de texte', (p) => p.complements((c) => { c.paquets[1].licence = 'ISC'; }), /^complément de Beta : aucun texte pour la licence ISC$/],
    ['exception devenue inutile', (p) => p.ecrire(DATTE, p.lire(DATTE).replace(/.*CC-BY-SA.*/, '')), /^exception inutile : sans-fichier, index\.js$/],
    ['exception sans raison', (p) => p.complements((c) => { delete c.exceptions[0].raison; }), /^exception sans raison : sans-fichier$/],
    ['export sans carte de source', (p) => p.effacer('dist-verif/_expo/static/js/ios/entry.hbc.map'), /^carte de source absente pour ios/],
    ['export sans carte des ressources', (p) => p.effacer('dist-verif/assetmap.json'), /^carte des ressources absente/],
  ])('%s', (_, casser, attendue) => {
    expect(projet.lancer('verifier')).toEqual({ code: 0, erreurs: [] });
    const avant = projet.lire('src/licences/licences.json');
    casser(projet);
    const { code, erreurs } = projet.lancer('verifier');
    expect(code).toBe(1);
    expect(erreurs).toEqual(expect.arrayContaining([expect.stringMatching(attendue)]));
    // `ecrire` refuse aussi, sauf pour ce qu'il est là pour réparer, et ne touche pas au fichier.
    if (attendue.source.includes('périmé')) return;
    expect(projet.lancer('ecrire').code).toBe(1);
    expect(projet.lire('src/licences/licences.json')).toBe(avant);
  });

  it('publication : refusée tant que les parties natives Android ne sont pas relevées', () => {
    expect(projet.lancer('publication')).toEqual({ code: 1, erreurs: [expect.stringMatching(/^parties natives Android non relevées/)] });
    projet.complements((c) => {
      c.natif.android.etat = 'releve';
    });
    projet.lancer('ecrire');
    expect(projet.lancer('publication')).toEqual({ code: 0, erreurs: [] });
  });

  it('commande inconnue', () => expect(projet.lancer('autre').code).toBe(2));
});
