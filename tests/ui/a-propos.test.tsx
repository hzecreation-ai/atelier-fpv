/** Écran « À propos » (ticket 033a), ouvert dans la vraie appli. */
import { act, fireEvent, screen } from '@testing-library/react-native';
import { Dimensions, Linking, Platform } from 'react-native';

import * as chargeur from '@/catalogue/chargeur';
import { fichierFictif, pieceMinimale } from '@/catalogue/pieces-de-test';
import { HAUTEURS } from '@/ui/theme';
import fr from '@/i18n/fr.json';

import { enEspacesSimples } from '../jeux/textes';
import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { lancerAppli, ouvrirEcran, prechargerAppli, simulerVersionDiffusee, styleDe } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
/** Configuration de l'appli que lirait le téléphone ; sous Jest, Expo n'en donne pas. */
let mockAppli: { name: string; version: string };
jest.mock('expo-constants', () => {
  const reel = jest.requireActual('expo-constants');
  const constantes = new Proxy(reel.default, { get: (cible, nom) => (nom === 'expoConfig' ? mockAppli : cible[nom]) });
  return { ...reel, __esModule: true, default: constantes };
});

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { readFileSync } = require('fs') as { readFileSync(chemin: string, format: 'utf8'): string };
const lire = (chemin: string) => readFileSync(`${process.cwd()}/${chemin}`, 'utf8');

const tableau = (fichier: string, ligne: RegExp) => [...lire(fichier).matchAll(ligne)].map(([, cle, texte]): [string, string] => [cle, texte]);
/** Tableau du §7.3 de la maquette, puis celui de la fiche 059 (sans la politique, posée au 059b), clé → texte. */
const MAQUETTE = new Map([
  ...tableau('docs/design/maquettes-031-033.md', /^\| `(apropos\.[\w.]+)` \| [^|]+ \| ([^|]+?) \|\r?$/gm),
  ...tableau('docs/tickets/059-ml-kit.md', /^\| `(apropos\.donnees\.(?:titre|texte|mlkit))` \([^)]+\) \| ([^|]+?) \|\r?$/gm),
]);
const GONFLEE = /^\| `glossaire\.batterie_gonflee` \| [^|]+ \| ([^|]+?) \|\r?$/m.exec(lire('docs/besoins.md'))![1];
const maquette = (cle: string) => MAQUETTE.get(`apropos.${cle}`)!;

/** Tous les textes écrits, dans l'ordre. */
function textes(noeud: unknown = screen.toJSON()): string[] {
  if (typeof noeud === 'string') return [enEspacesSimples(noeud)];
  if (Array.isArray(noeud)) return noeud.flatMap(textes);
  return noeud && typeof noeud === 'object' && 'children' in noeud ? textes(noeud.children ?? []) : [];
}

const catalogueDeSources = (...types: string[]) =>
  chargeur.creerCatalogue([
    fichierFictif(
      types.map((type, i) =>
        pieceMinimale('moteur', {
          id: `moteur-${i}`,
          source: { type, verifie_le: '2026-12-01', ...(type !== 'mesure_porteur' && { url: 'https://exemple.test/x' }) },
        }),
      ),
    ),
  ]);
const nombres = () => textes().filter((texte) => /pièces? (:|mesurée)/.test(texte));

prechargerAppli('/plus/a-propos');
beforeEach(async () => {
  await nouvelleBase();
  mockAppli = JSON.parse(lire('app.json')).expo;
  jest.replaceProperty(Platform, 'OS', 'android');
  Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

it('depuis Plus : tout se lit sans appui, mot pour mot, dans l’ordre de la maquette ; retour à Plus', async () => {
  await lancerAppli();
  await fireEvent.press(screen.getByRole('tab', { name: fr.plus.titre }));
  await fireEvent.press(await screen.findByRole('button', { name: maquette('titre') }));
  await screen.findByText(fr.apropos.donnees.titre);
  const { expo } = JSON.parse(lire('app.json'));
  expect(expo.name).toBe('Atelier FPV');
  const lus = textes();
  const debut = lus.indexOf(expo.name);
  const attendus = [
    expo.name, `Version ${expo.version}`,
    maquette('estimations.titre'), maquette('estimations.texte'), maquette('estimations.securite'),
    maquette('batteries.titre'), maquette('batteries.rappels'), GONFLEE,
    maquette('catalogue.titre'), maquette('catalogue.texte'), expect.stringMatching(/^[\d ]+ pièces : /), maquette('catalogue.voir'),
    maquette('donnees.titre'), maquette('donnees.texte'), maquette('donnees.mlkit'),
    fr.licences.titre,
  ];
  expect(lus.slice(debut, debut + attendus.length)).toEqual(attendus);
  expect(screen.getAllByRole('header').map((titre) => titre.props.children)).toEqual([
    expo.name, fr.apropos.estimations.titre, fr.apropos.batteries.titre, fr.apropos.catalogue.titre, fr.apropos.donnees.titre,
  ]);
  await fireEvent.press(screen.getByRole('button', { name: fr.plus.titre }));
  await screen.findByText(fr.reglages.titre);
});

it('version lue dans l’appli', async () => {
  mockAppli = { name: 'Autre nom', version: '9.8.7' };
  await ouvrirEcran('/plus/a-propos');
  expect(textes()).toEqual(expect.arrayContaining(['Autre nom', 'Version 9.8.7']));
});

it('nombres du catalogue réel : la somme écrite est le total écrit ; jamais « 0 pièce mesurée »', async () => {
  await ouvrirEcran('/plus/a-propos');
  const [phrase, ...autres] = nombres();
  expect(autres).toEqual([]);
  const lu = /^([\d ]+) pièces : ([\d ]+) d'après la fiche du fabricant, ([\d ]+) d'après la page d'une boutique\. Catalogue ([\d.]+)\.(?: ([\d ]+) pièces? mesurées? par l'équipe d'Atelier FPV\.)?$/.exec(phrase)!;
  const [total, fabricant, boutique] = lu.slice(1, 4).map((texte) => Number(texte.replace(/ /g, '')));
  expect(total).toBe(chargeur.chargerCatalogue().pieces.filter((piece) => !piece.retiree).length);
  const mesurees = lu[5] === undefined ? 0 : Number(lu[5].replace(/ /g, ''));
  expect(phrase).not.toMatch(/ 0 pièce/);
  expect(fabricant + boutique + mesurees).toBe(total);
  expect(lu[4]).toBe(chargeur.chargerCatalogue().versionCatalogue);
});

it.each([
  [['mesure_porteur', 'fabricant', 'boutique'], '3 pièces : 1 d', ' 1 pièce mesurée par l\'équipe d\'Atelier FPV.'],
  [['mesure_porteur', 'mesure_porteur', 'fabricant', 'fabricant', 'boutique'], '5 pièces : 2 d', ' 2 pièces mesurées par l\'équipe d\'Atelier FPV.'],
])('pièces mesurées par l’équipe : %j', async (types, debut, fin) => {
  jest.spyOn(chargeur, 'chargerCatalogue').mockReturnValue(catalogueDeSources(...types));
  await ouvrirEcran('/plus/a-propos');
  const [phrase] = nombres();
  expect(phrase.startsWith(debut)).toBe(true);
  expect(phrase.endsWith(fin)).toBe(true);
});

it('pièce retirée non comptée ; base du pilote illisible : les nombres restent', async () => {
  const type = (id: string, retiree?: boolean) =>
    pieceMinimale('moteur', { id, ...(retiree && { retiree }), source: { type: 'fabricant', verifie_le: '2026-12-01', url: 'https://exemple.test/x' } });
  jest.spyOn(chargeur, 'chargerCatalogue').mockReturnValue(chargeur.creerCatalogue([fichierFictif([type('a'), type('b'), type('c', true)])]));
  mettreEnPanne();
  await ouvrirEcran('/plus/a-propos');
  expect(nombres()).toEqual([expect.stringMatching(/^2 pièces : 2 d'après la fiche du fabricant, 0 d'après/)]);
});

it('catalogue illisible : l’écran s’ouvre, la section reste, sans nombre', async () => {
  jest.spyOn(chargeur, 'chargerCatalogue').mockImplementation(() => {
    throw new Error('catalogue abîmé');
  });
  await ouvrirEcran('/plus/a-propos');
  await act(async () => {});
  expect(textes()).toEqual(expect.arrayContaining([maquette('catalogue.titre'), maquette('catalogue.texte'), GONFLEE]));
  expect(nombres()).toEqual([]);
  expect(textes().join(' ')).not.toMatch(/undefined|NaN|\{\{/);
});

it('iPhone, tant que BUG-001 y est ouvert : aucune promesse sur les données', async () => {
  jest.replaceProperty(Platform, 'OS', 'ios');
  await ouvrirEcran('/plus/a-propos');
  expect(textes()).toContain(maquette('catalogue.texte'));
  expect(textes()).not.toContain(maquette('donnees.titre'));
  expect(textes().join(' ')).not.toMatch(/que si tu le décides|restent sur ce téléphone|ML Kit|Google/);
});

it('« Voir le catalogue » ouvre le catalogue de l’appli ; ni prix, ni achat, ni lien vers un site', async () => {
  const ouvrir = jest.spyOn(Linking, 'openURL');
  await ouvrirEcran('/plus/a-propos');
  expect(textes().join(' ')).not.toMatch(/achet|achat|prix|€|https?:|www\.|\.(com|fr)\b/i);
  expect(screen.queryAllByRole('link')).toEqual([]);
  await fireEvent.press(screen.getByRole('button', { name: maquette('catalogue.voir') }));
  await screen.findByRole('header', { name: fr.cat.titre });
  expect(ouvrir).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: fr.plus.titre }));
  await screen.findByText(fr.reglages.titre);
});

it('version diffusée, calculateur caché : « À propos » reste, sans lien vers le catalogue', async () => {
  simulerVersionDiffusee();
  await ouvrirEcran('/plus');
  await fireEvent.press(await screen.findByRole('button', { name: maquette('titre') }));
  await screen.findByText(maquette('catalogue.titre'));
  expect(textes()).toContain(GONFLEE);
  // Batteries cachées : ML Kit est quand même embarqué (059a).
  expect(textes()).not.toContain(maquette('batteries.rappels'));
  expect(textes()).toContain(maquette('donnees.mlkit'));
  expect(screen.queryByRole('button', { name: maquette('catalogue.voir') })).toBeNull();
});

it('version diffusée : seule page proposée dans Plus ; un lien direct vers l’écran marche, retour compris', async () => {
  simulerVersionDiffusee();
  await ouvrirEcran('/plus/a-propos');
  await fireEvent.press(screen.getByRole('button', { name: fr.plus.titre }));
  await screen.findByText(fr.reglages.titre);
  expect(screen.queryByRole('button', { name: fr.cat.titre })).toBeNull();
  expect(screen.queryByRole('button', { name: fr.sauvegarde.titre })).toBeNull();
  expect(screen.getByRole('button', { name: maquette('titre') })).toBeTruthy();
});

it('lecteur d’écran : le logo se tait, et rien n’est tronqué', async () => {
  await ouvrirEcran('/plus/a-propos');
  const images: { accessible?: boolean }[] = [];
  const limites: unknown[] = [];
  (function parcourir(noeud: unknown) {
    if (Array.isArray(noeud)) return void noeud.forEach(parcourir);
    if (!noeud || typeof noeud !== 'object' || !('type' in noeud)) return;
    const { type, props, children } = noeud as { type: string; props: Record<string, unknown>; children: unknown };
    if (type === 'Image') images.push(props);
    if (type === 'Text' && JSON.stringify(children).length > 60) limites.push(props.numberOfLines);
    parcourir(children);
  })(screen.toJSON());
  expect(images.map(({ accessible }) => accessible)).toEqual([false]);
  expect(limites.length).toBeGreaterThanOrEqual(7);
  expect(limites.filter((limite) => limite !== undefined && limite !== 0)).toEqual([]);
});

it.each([[412, 1], [320, 1], [320, 2]])('zones tactiles à %i, police × %i', async (width, fontScale) => {
  Dimensions.set({ window: { width, height: 700, scale: 2, fontScale } });
  await ouvrirEcran('/plus/a-propos');
  for (const nom of [fr.plus.titre, maquette('catalogue.voir')]) {
    const { minHeight, minWidth } = styleDe(screen.getAllByRole('button', { name: nom })[0]);
    expect(Math.min(Number(minHeight), Number(minWidth))).toBeGreaterThanOrEqual(HAUTEURS.zoneTactile);
  }
  expect(styleDe(screen.getByRole('button', { name: fr.licences.titre })).minHeight).toBeGreaterThanOrEqual(HAUTEURS.commande);
});

it('« Rien n’en part » n’est plus écrit nulle part ; pas de lien vers une politique qui n’existe pas encore', () => {
  expect(lire('src/i18n/fr.json')).not.toMatch(/rien n['’]en (part|sort)/i);
  expect(Object.keys(fr.apropos.donnees)).toEqual(['titre', 'texte', 'mlkit']);
});

it('chaque texte livré est celui de la maquette, et aucun ne manque', () => {
  const aplatir = (noeud: object, prefixe: string): [string, string][] =>
    Object.entries(noeud).flatMap(([cle, valeur]) =>
      typeof valeur === 'string' ? [[`${prefixe}.${cle}`, valeur] as [string, string]] : aplatir(valeur, `${prefixe}.${cle}`),
    );
  const { mesurees_one: une, mesurees_other: plusieurs, ...catalogue } = fr.apropos.catalogue;
  const livres = aplatir({ ...fr.apropos, catalogue: { ...catalogue, mesurees: `${une} / ${plusieurs}` } }, 'apropos').map(
    ([cle, texte]) => [cle, texte.replaceAll('{{count, number}}', '{n}').replace(/\{\{(\w+)(, number)?\}\}/g, '{$1}')],
  );
  expect(Object.fromEntries(livres)).toEqual(Object.fromEntries(MAQUETTE));
});
