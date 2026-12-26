/** Page « Glossaire » (ticket 058), ouverte depuis Plus et depuis un build, dans la vraie appli. */
import { router } from 'expo-router';
import { act, fireEvent, screen, waitFor, within } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import type { Role } from '@/donnees/types';
import type { Fonction } from '@/fonctions';
import fr from '@/i18n/fr.json';
import { HAUTEURS, JETONS } from '@/ui/theme';

import { enEspacesSimples } from '../jeux/textes';
import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { lancerAppli, ouvrirEcran, prechargerAppli, simulerVersionDiffusee, styleDe } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { readFileSync } = require('fs') as { readFileSync(chemin: string, format: 'utf8'): string };
const lire = (chemin: string) => readFileSync(`${process.cwd()}/${chemin}`, 'utf8');

/** Tableau du §3 de la maquette, dans l'ordre. Les deux textes déjà existants sont ceux de besoins §6.6. */
const LIGNES = [...lire('docs/design/maquettes-058.md').matchAll(/^\| `glossaire\.([\w.]+)` \| (.+?) \|\r?$/gm)].map(([, cle, texte]) => {
  const existant = new RegExp(`^\\| \`glossaire\\.${cle}\` \\| [^|]* \\| ([^|]*) \\|\\r?$`, 'm').exec(lire('docs/besoins.md'));
  return { cle, texte: texte.startsWith('(existant') ? existant![1] : texte };
});
const maquette = (cle: string) => LIGNES.find((ligne) => ligne.cle === cle)!.texte;
const estEntree = ({ cle }: { cle: string }) => !/^(titre|lien|section\..*)$/.test(cle);
const ENTREES = LIGNES.filter(estEntree);
const SECTIONS = ['pieces', 'chiffres', 'batteries'].map((nom) => maquette(`section.${nom}`));
const PIECES: Partial<Record<Role, string>> = {
  chassis: 'chassis-tbs-source-one-v6-5po', moteur: 'moteur-iflight-xing2-2207-1855kv', helice: 'helice-gemfan-hurricane-mck-51466-3',
  fc: 'fc-speedybee-f405-v4-30x30', esc: 'esc-speedybee-bls-55a-30x30', batterie: 'batterie-tattu-r-line-v6-6s-1300-160c-st',
  camera: 'camera-foxeer-micro-toothless-3', vtx: 'vtx-speedybee-tx-ultra', recepteur: 'recepteur-geprc-elrs-nano',
};

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const bouton = async (name: string | RegExp) => (await screen.findAllByRole('button', { name })).at(-1)!;
const appuyer = async (name: string | RegExp) => fireEvent.press(await bouton(name));
const texteDe = (noeud: unknown): string =>
  typeof noeud === 'string' ? noeud : Array.isArray(noeud) ? noeud.map(texteDe).join('') : texteDe((noeud as { children?: unknown })?.children ?? '');
const surPage = () => screen.findByRole('header', { name: maquette('titre') });
const entrees = () => screen.getAllByLabelText(/ : |\s:\s/).filter(({ props }) => props.accessible === true && props.accessibilityRole === undefined);
const lu = ({ props }: { props: { accessibilityLabel?: string } }) => enEspacesSimples(String(props.accessibilityLabel));
/** Mot et définition affichés. */
const morceaux = (entree: ReturnType<typeof entrees>[number]) => within(entree).getAllByText(/./).map((e) => enEspacesSimples(texteDe(e.children)));
const majuscule = (texte: string) => texte[0].toUpperCase() + texte.slice(1);
const LIEN = maquette('lien');

const creerBuild = async (nom: string, pieces: typeof PIECES = {}) => {
  const { builds } = donnees.depots;
  const { id } = await builds.creer({ nom });
  for (const [role, ref_id] of Object.entries(pieces)) await builds.poserPiece(id, { role: role as Role, ref_type: 'catalogue', ref_id, quantite: 1 });
  return id;
};
const fenetre = (width: number, fontScale: number) => Dimensions.set({ window: { width, height: 915, scale: 2, fontScale } });

prechargerAppli('/plus/glossaire', '/builds');
beforeEach(async () => {
  donnees = await nouvelleBase();
  fenetre(412, 1);
});
afterEach(() => jest.restoreAllMocks());

it('fr.json : les textes de la maquette, mot pour mot, chacun avec son séparateur', () => {
  expect(ENTREES).toHaveLength(18);
  const { section, cycle_sans_batterie, ...autres } = fr.glossaire;
  const cles = { ...autres, ...Object.fromEntries(Object.entries(section).map(([cle, texte]) => [`section.${cle}`, texte])) };
  expect(cles).toEqual(Object.fromEntries(LIGNES.map(({ cle, texte }) => [cle, texte])));
  for (const { texte } of ENTREES) expect(texte).toMatch(/\S : \S/);
  expect(maquette('cycle').startsWith(`${cycle_sans_batterie} `)).toBe(true);
});

it('18 entrées sans appui, dans l’ordre ; le mot, « : » et la définition redonnent le texte ; une entrée, un arrêt', async () => {
  await ouvrirEcran('/plus/glossaire');
  expect(entrees().map(lu)).toEqual(ENTREES.map(({ texte }) => texte));
  for (const entree of entrees()) {
    const texte = lu(entree);
    const coupe = texte.indexOf(' : ');
    expect(morceaux(entree)).toEqual([texte.slice(0, coupe), majuscule(texte.slice(coupe + 3))]);
    for (const e of within(entree).getAllByText(/./)) expect(e.props.numberOfLines).toBeUndefined();
  }
  expect(screen.getAllByRole('header').map((e) => texteDe(e.children))).toEqual([maquette('titre'), ...SECTIONS]);
});

it('« C » et « Lipo, LiHV, Li-ion » : coupés au premier « : »', async () => {
  await ouvrirEcran('/plus/glossaire');
  const affiche = (cle: string) => morceaux(entrees().find((e) => lu(e) === maquette(cle))!);
  expect(affiche('c')).toEqual(['C', expect.stringMatching(/^Taux de décharge\. .* par le C : 1100 mAh/)]);
  expect(affiche('types')).toEqual(['Lipo, LiHV, Li-ion', expect.stringMatching(/^Types de batterie\. .* tensions : règle toujours/)]);
});

it.each(['nuit', 'terrain'] as const)('%s, batterie gonflée : mot et icône rouges, texte entier sur une surface, pas d’aplat rouge', async (mode) => {
  await ouvrirEcran('/plus/glossaire');
  if (mode === 'terrain') {
    await screen.unmount();
    await ouvrirEcran('/plus');
    await fireEvent.press(await screen.findByRole('radio', { name: fr.reglages.apparence.terrain }));
    await appuyer(maquette('titre'));
    await surPage();
  }
  const { couleurs } = JETONS[mode];
  const derniere = entrees().at(-1)!;
  const [mot, definition] = within(derniere).getAllByText(/./);
  expect(styleDe(mot).color).toBe(couleurs.rouge);
  expect(styleDe(definition).color).toBe(couleurs.texte);
  expect(within(derniere).getAllByTestId('icone', { includeHiddenElements: true })).toHaveLength(1);
  expect(styleDe(derniere.parent!).backgroundColor).toBe(couleurs.surface);
  const [autreMot, autreDefinition] = within(entrees()[0]).getAllByText(/./);
  expect([styleDe(autreMot).color, styleDe(autreDefinition).color]).toEqual([couleurs.texte, couleurs.texte2]);
});

describe('depuis Plus', () => {
  it('ligne juste avant « À propos » ; retour à Plus par le bouton et par le téléphone ; base en panne sans effet', async () => {
    mettreEnPanne();
    await lancerAppli();
    await fireEvent.press(screen.getByRole('tab', { name: fr.plus.titre }));
    await bouton(maquette('titre'));
    const noms = screen.getAllByRole('button').map(lu);
    expect(noms.indexOf(fr.apropos.titre) - noms.indexOf(maquette('titre'))).toBe(1);
    await appuyer(maquette('titre'));
    await surPage();
    expect(screen.getAllByRole('tab').length).toBeGreaterThan(0);
    await appuyer(fr.plus.titre);
    await screen.findByText(fr.reglages.titre);
    await appuyer(maquette('titre'));
    await surPage();
    await act(async () => router.back());
    await screen.findByText(fr.reglages.titre);
  });

  it('deux appuis rapides sur la ligne : une seule page, un seul retour du téléphone', async () => {
    await ouvrirEcran('/plus');
    const ligne = await bouton(maquette('titre'));
    await act(async () => {
      ligne.props.onClick();
      ligne.props.onClick();
    });
    await surPage();
    await act(async () => router.back());
    await screen.findByText(fr.reglages.titre);
    expect(screen.queryByRole('header', { name: maquette('titre') })).toBeNull();
  });

  const TOUTES: Fonction[] = ['calculateur', 'atelier', 'batteries', 'sauvegarde'];
  const COMBINAISONS = Array.from({ length: 16 }, (_, n) => TOUTES.filter((_f, i) => n & (1 << i)));
  it.each(COMBINAISONS.map((visibles) => [visibles.join(' + ') || 'rien', visibles] as const))('version diffusée, visible : %s', async (_, visibles) => {
    simulerVersionDiffusee(...visibles);
    await ouvrirEcran('/plus');
    await appuyer(maquette('titre'));
    await surPage();
    expect(entrees()).toHaveLength(18);
    const cite = entrees().some((e) => lu(e).includes('+1 cycle'));
    expect(cite).toBe(visibles.includes('batteries'));
    await appuyer(fr.plus.titre);
    await screen.findByText(fr.reglages.titre);
  });
});

describe('depuis un build', () => {
  const retours = [['bouton', () => appuyer(fr.cal.nav.pieces)], ['téléphone', () => act(async () => router.back())]] as const;

  it.each(retours)('build tout neuf, sans pièce, retour par le %s : il existe encore, à l’écran', async (_, revenir) => {
    await lancerAppli();
    await fireEvent.press(screen.getByRole('tab', { name: fr.onglets.builds }));
    await appuyer(fr.build.nouveau);
    await appuyer(LIEN);
    await surPage();
    expect(screen.queryAllByRole('tab')).toEqual([]);
    await revenir();
    await bouton(LIEN);
    expect(screen.queryByRole('header', { name: maquette('titre') })).toBeNull();
    expect(await donnees.depots.builds.lister()).toHaveLength(1);
    expect(await bouton(fr.build.menu.a11y)).toBeTruthy();
  });

  it.each(retours)('build complet, nom en cours de saisie, retour par le %s : rien n’a bougé', async (_, revenir) => {
    const id = await creerBuild('Alpha', PIECES);
    const avant = [await donnees.depots.builds.lire(id), await donnees.depots.builds.listerPieces(id)];
    await ouvrirEcran(`/build/${id}`);
    await appuyer(fr.build.menu.a11y);
    await appuyer(fr.build.menu.renommer);
    await fireEvent.changeText(await screen.findByDisplayValue('Alpha'), 'Alphabet');
    await appuyer(LIEN);
    await surPage();
    await revenir();
    expect(await screen.findByDisplayValue('Alphabet')).toBeTruthy();
    expect([await donnees.depots.builds.lire(id), await donnees.depots.builds.listerPieces(id)]).toEqual(avant);
  });

  it('deux appuis rapides sur le lien, puis sur le retour : une seule page, puis le build', async () => {
    await ouvrirEcran(`/build/${await creerBuild('Alpha', PIECES)}`);
    const lien = await bouton(LIEN);
    await act(async () => {
      lien.props.onClick();
      lien.props.onClick();
    });
    await surPage();
    // Un seul retour du téléphone suffit : il n'y a qu'une page.
    await act(async () => router.back());
    await bouton(LIEN);
    expect(screen.queryByRole('header', { name: maquette('titre') })).toBeNull();
    await appuyer(LIEN);
    await surPage();
    const retour = await bouton(fr.cal.nav.pieces);
    await act(async () => {
      retour.props.onClick();
      retour.props.onClick();
    });
    expect(await bouton(LIEN)).toBeTruthy();
    expect(screen.queryByRole('header', { name: maquette('titre') })).toBeNull();
  });

  it('ouvert par son adresse : le retour mène au build', async () => {
    await ouvrirEcran(`/build/${await creerBuild('Alpha')}/glossaire`);
    await surPage();
    await appuyer(fr.cal.nav.pieces);
    expect(await bouton(LIEN)).toBeTruthy();
  });

  it('adresse d’un build qui n’existe plus : la page se lit, le retour mène aux builds', async () => {
    const rendu = await ouvrirEcran('/build/disparu/glossaire');
    await surPage();
    await appuyer(fr.cal.nav.pieces);
    await waitFor(() => expect(rendu.getPathname()).toBe('/builds'));
  });

  it.each([['vide', {}, 1], ['complet', PIECES, 1], ['complet, police agrandie', PIECES, 2]] as const)('%s : lien après les pièces, avant le résumé', async (_, pieces, police) => {
    fenetre(police === 1 ? 412 : 320, police);
    await ouvrirEcran(`/build/${await creerBuild('Alpha', pieces)}`);
    await bouton(LIEN);
    const noms = screen.getAllByRole('button').map(lu);
    const rang = noms.indexOf(LIEN);
    expect(noms[rang - 1]).toContain(fr.build.divers.ajouter);
    if (Object.keys(pieces).length > 0) expect(noms.slice(rang + 1)).toContain(fr.build.resultats);
    // Dans le contenu qui défile, jamais dans le pied fixe.
    let parent = (await bouton(LIEN)).parent;
    while (parent && parent.type !== 'RCTScrollView') parent = parent.parent;
    expect(parent).not.toBeNull();
  });
});

it.each([[412, 1], [320, 1], [320, 2]])('zones tactiles à %i, police × %i', async (largeur, police) => {
  fenetre(largeur, police);
  const id = await creerBuild('Alpha');
  for (const [adresse, nom] of [['/plus/glossaire', fr.plus.titre], [`/build/${id}/glossaire`, fr.cal.nav.pieces], [`/build/${id}`, LIEN], ['/plus', maquette('titre')]]) {
    await ouvrirEcran(adresse);
    const { minHeight } = styleDe(await bouton(nom));
    expect(Number(minHeight)).toBeGreaterThanOrEqual(HAUTEURS.zoneTactile);
    await screen.unmount();
  }
});
