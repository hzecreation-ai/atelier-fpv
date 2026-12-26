/** Écran « Licences » et texte d'une licence (054), dans la vraie appli. */
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { Dimensions, Linking, Platform } from 'react-native';

import fr from '@/i18n/fr.json';
import { cleLicence, groupesLicences, nommerLicences, textesDe, type EntreeLicence } from '@/licences';
import { HAUTEURS } from '@/ui/theme';

import { enEspacesSimples } from '../jeux/textes';
import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli, simulerVersionDiffusee, styleDe } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { readFileSync } = require('fs') as { readFileSync(chemin: string, format: 'utf8'): string };

const { licences, apropos } = fr;
/** Commun aux deux plateformes : lu avant que les essais ne choisissent Android. */
const entrees = groupesLicences().flatMap(({ data }) => data);
const entree = (nom: string) => entrees.find((e) => e.nom === nom)!;
const lecture = (e: EntreeLicence) => `${e.nom}, version ${e.version}, licence ${nommerLicences(e, licences.conditions_google)}`;
const adresse = (e: EntreeLicence) => `/plus/licences/${encodeURIComponent(cleLicence(e))}`;
const titres = () => screen.getAllByRole('header').map((titre) => enEspacesSimples(String(titre.props.children)));

/** Tous les textes écrits, dans l'ordre. */
function textes(noeud: unknown = screen.toJSON()): string[] {
  if (typeof noeud === 'string') return [enEspacesSimples(noeud)];
  if (Array.isArray(noeud)) return noeud.flatMap(textes);
  return noeud && typeof noeud === 'object' && 'children' in noeud ? textes(noeud.children ?? []) : [];
}

/** Fait défiler la liste jusqu'au bout : elle ne dessine que les rangs proches de l'écran. */
async function toutDessiner(nombre: number) {
  const vus = new Set<string>();
  const groupes = new Set<string>();
  const noter = () => {
    titres().forEach((titre) => groupes.add(titre));
    screen.getAllByRole('button').forEach((bouton) => vus.add(enEspacesSimples(bouton.props.accessibilityLabel)));
  };
  const liste = screen.getByTestId('liste-licences');
  const [largeur, hauteur, total] = [372, 800, 60 * (nombre + 8)];
  await fireEvent(liste, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: largeur, height: hauteur } } });
  await fireEvent(liste, 'contentSizeChange', largeur, total);
  for (let y = 0; y <= total; y += 400) {
    await fireEvent.scroll(liste, {
      nativeEvent: { contentOffset: { x: 0, y }, contentSize: { width: largeur, height: total }, layoutMeasurement: { width: largeur, height: hauteur } },
    });
    await act(async () => void jest.advanceTimersByTime(100));
    noter();
  }
  return { vus, groupes: [...groupes] };
}

prechargerAppli('/plus/licences');
beforeEach(async () => {
  await nouvelleBase();
  jest.replaceProperty(Platform, 'OS', 'android');
  Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

it.each(['android', 'ios'] as const)('%s : dernière ligne d’« À propos », liste, texte, puis retour pas à pas', async (os) => {
  jest.replaceProperty(Platform, 'OS', os);
  await ouvrirEcran('/plus/a-propos');
  expect(screen.getAllByRole('button').filter((b) => b.props.accessibilityRole === 'button').at(-1)!.props.accessibilityLabel).toBe(licences.titre);
  await fireEvent.press(screen.getByRole('button', { name: licences.titre }));
  await screen.findByRole('header', { name: licences.titre });
  expect(titres().slice(0, 3)).toEqual([licences.titre, licences.groupe.police_icones, licences.groupe.bibliotheques]);
  expect(textes()).toContain(licences.intro);
  await fireEvent.press(screen.getByRole('button', { name: lecture(entree('Figtree')) }));
  await screen.findByRole('header', { name: 'Figtree' });
  expect(textes()).toEqual(expect.arrayContaining([licences.titre, 'Figtree', 'Version 0.4.1 · OFL 1.1', licences.origine]));
  await fireEvent.press(screen.getByRole('button', { name: licences.titre }));
  await screen.findByRole('header', { name: licences.titre });
  expect(router.canDismiss()).toBe(true);
  await fireEvent.press(screen.getByRole('button', { name: apropos.titre }));
  await screen.findByRole('header', { name: apropos.catalogue.titre });
});

it.each(['android', 'ios'] as const)('%s : chaque entrée a son rang, « Parties Android » sur Android seulement ; ni nombre, ni lien', async (os) => {
  jest.replaceProperty(Platform, 'OS', os);
  const attendues = groupesLicences().flatMap(({ data }) => data);
  expect(attendues.length > entrees.length).toBe(os === 'android');
  await ouvrirEcran('/plus/licences');
  const { vus, groupes } = await toutDessiner(attendues.length);
  expect(attendues.map(lecture).filter((rang) => !vus.has(rang))).toEqual([]);
  expect(vus.size - attendues.length).toBe(1); // le retour ; les onglets ont leur propre rôle
  const { police_icones: police, bibliotheques, android } = licences.groupe;
  expect(groupes).toEqual([licences.titre, police, bibliotheques, ...(os === 'android' ? [android] : [])]);
  expect(textes().join('\n')).not.toMatch(/relever|LicenseRef|\{\{|undefined/);
  expect(screen.queryAllByRole('link')).toEqual([]);
});

/** Toutes les lignes communes, et de quoi couvrir les cas propres à Android : titres, plusieurs textes, conditions de Google. */
const ANDROID_OUVERTES = ['com.android.installreferrer:installreferrer', 'com.facebook.fresco', 'com.squareup.okhttp3', 'SQLite'];

it('chaque rang ouvre son texte complet, mot pour mot', async () => {
  const ouvrir = jest.spyOn(Linking, 'openURL');
  await ouvrirEcran('/plus/licences');
  const mots = (contenu: string) => enEspacesSimples(contenu).split(/\s+/).filter(Boolean);
  const parties = groupesLicences().at(-1)!.data.filter(({ nom }) => ANDROID_OUVERTES.includes(nom));
  expect(parties).toHaveLength(ANDROID_OUVERTES.length);
  for (const e of [...entrees, ...parties]) {
    await act(async () => router.push({ pathname: '/plus/licences/[cle]', params: { cle: cleLicence(e) } }));
    await screen.findByRole('header', { name: e.nom });
    const lus = textes();
    const debut = lus.lastIndexOf(e.sans_copyright ? licences.sans_copyright : licences.origine) + 1;
    const fin = lus.indexOf(fr.onglets.batteries, debut); // les onglets suivent, icône puis mot
    expect({ nom: e.nom, mots: mots(lus.slice(debut, fin - 1).join('\n')) }).toEqual({ nom: e.nom, mots: mots(textesDe(e).map(({ titre = '', contenu }) => `${titre}\n${contenu}`).join('\n')) });
    await act(async () => router.dismissTo('/plus/licences'));
  }
  expect(ouvrir).not.toHaveBeenCalled();
}, 60_000); // 72 écrans ouverts : la durée suit les données

it.each([
  ['« Voir le catalogue »', '/plus/a-propos', apropos.catalogue.voir, '/plus/catalogue'],
  ['« Licences »', '/plus/a-propos', licences.titre, '/plus/licences'],
  ['un rang de la liste', '/plus/licences', lecture(entree('Figtree')), adresse(entree('Figtree'))],
])('double appui sur %s : une seule page, un seul retour', async (_, depart, bouton, arrivee) => {
  const rendu = await ouvrirEcran(depart);
  const ouvre = screen.getByRole('button', { name: bouton });
  await act(async () => {
    fireEvent.press(ouvre);
    fireEvent.press(ouvre);
  });
  await waitFor(() => expect(decodeURIComponent(rendu.getPathname())).toBe(decodeURIComponent(arrivee)));
  await act(async () => router.back());
  expect(rendu.getPathname()).toBe(depart);
});

it('très long texte (ML Kit) : le début tout de suite, la suite au défilement', async () => {
  const mlkit = groupesLicences().at(-1)!.data.find(({ nom }) => nom === 'com.google.mlkit:barcode-scanning')!;
  await ouvrirEcran(adresse(mlkit));
  expect(textes()).toEqual(expect.arrayContaining([`Version ${mlkit.version} · ${licences.conditions_google}`, expect.stringContaining('https://developers.google.com/ml-kit/terms')]));
  const liste = screen.getByTestId('texte-licence');
  expect(liste.props.data.length).toBeGreaterThan(1000);
  expect(textes().length).toBeLessThan(400);
  // Chaque code repris a son titre, pour passer de l'un à l'autre au lecteur d'écran.
  const lignes = liste.props.data as { texte: string; titre?: boolean }[];
  const noms = textesDe(mlkit).flatMap(({ titre }) => titre ?? []);
  expect(noms.length).toBeGreaterThan(40);
  expect(lignes.filter(({ titre }) => titre).map(({ texte }) => texte)).toEqual(noms);
  expect(titres()).toEqual(expect.arrayContaining([mlkit.nom, noms[0]]));
});

it('auteur sans mention de copyright : c’est dit, et seulement là', async () => {
  const rendu = await ouvrirEcran(adresse(entree('Material Design Icons')));
  expect(textes()).toContain(licences.sans_copyright);
  await rendu.unmount();
  await ouvrirEcran(adresse(entree('@react-native/virtualized-lists')));
  expect(textes()).not.toContain(licences.sans_copyright);
});

it('adresse d’une licence qui n’existe plus : la liste', async () => {
  await ouvrirEcran('/plus/licences/parti%401.0.0');
  await screen.findByRole('header', { name: licences.titre });
});

it('version diffusée : visible sans aucune fonction', async () => {
  simulerVersionDiffusee();
  await ouvrirEcran('/plus/a-propos');
  await fireEvent.press(screen.getByRole('button', { name: licences.titre }));
  await screen.findByRole('header', { name: licences.groupe.police_icones });
});

it.each([[412, 1], [320, 1], [320, 2]])('à %i, police × %i : zones tactiles, rien de tronqué, un arrêt par paragraphe', async (width, fontScale) => {
  Dimensions.set({ window: { width, height: 700, scale: 2, fontScale } });
  const hauteur = (name: string) => Number(styleDe(screen.getAllByRole('button', { name })[0]).minHeight);
  const rendu = await ouvrirEcran('/plus/licences');
  expect(hauteur(apropos.titre)).toBeGreaterThanOrEqual(HAUTEURS.zoneTactile);
  expect(hauteur(lecture(entree('Figtree')))).toBeGreaterThanOrEqual(HAUTEURS.commande);
  await rendu.unmount();
  const e = entree('@react-native/virtualized-lists');
  await ouvrirEcran(adresse(e));
  expect(hauteur(licences.titre)).toBeGreaterThanOrEqual(HAUTEURS.zoneTactile);
  expect(screen.getByRole('header', { name: e.nom }).props.numberOfLines).toBeUndefined();
  for (const debut of [/^MIT License$/, /^Copyright \(c\) Meta/, /^Permission is hereby/, /^THE SOFTWARE IS/]) {
    expect(screen.getByText(debut).props.numberOfLines).toBeUndefined();
  }
});

it('textes identiques au tableau de la fiche', () => {
  const fiche = readFileSync(`${process.cwd()}/docs/tickets/054-licences.md`, 'utf8');
  const attendus = Object.fromEntries([...fiche.matchAll(/^\| `(licences\.[\w.]+)` \| [^|]+ \| ([^|]+?) \|\r?$/gm)].map(([, cle, texte]) => [cle, texte]));
  const { groupe, ...autres } = licences;
  const livres = { ...autres, 'groupe.police_icones': groupe.police_icones, 'groupe.bibliotheques': groupe.bibliotheques, 'groupe.android': groupe.android };
  expect(Object.fromEntries(Object.entries(livres).map(([cle, texte]) => [`licences.${cle}`, texte]))).toEqual(attendus);
});
