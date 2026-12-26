/** Revue du ticket 020 : totaux recalculés à part, fiche figée, gestes rapides et données abîmées, dans la vraie appli. */
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { Dimensions, Platform } from 'react-native';

import * as chargeur from '@/catalogue/chargeur';
import type { Role } from '@/donnees/types';
import fr from '@/i18n/fr.json';
import { ajouterPiece, corrigerPiece } from '@/pieces';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';
import { ecrireJour } from '@/ui/nombres';

import { enEspacesSimples } from '../jeux/textes';
import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));
jest.mock('@react-native-community/datetimepicker', () => ({
  __esModule: true,
  default: () => null,
  DateTimePickerAndroid: { open: jest.fn() },
}));

const { quad: textes, build, commun, atelier, cal } = fr;
type Pieces = Partial<Record<Role, string>>;
const FREESTYLE: Pieces = {
  chassis: 'chassis-tbs-source-one-v6-5po', moteur: 'moteur-iflight-xing2-2207-1855kv', helice: 'helice-gemfan-hurricane-mck-51466-3',
  fc: 'fc-speedybee-f405-v4-30x30', esc: 'esc-speedybee-bls-55a-30x30', batterie: 'batterie-tattu-r-line-v6-6s-1300-160c-st',
  camera: 'camera-foxeer-micro-toothless-3', vtx: 'vtx-speedybee-tx-ultra', recepteur: 'recepteur-geprc-elrs-nano',
};

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const lectures = () => screen.queryAllByLabelText(/./).map((e) => enEspacesSimples(String(e.props.accessibilityLabel)));
const bouton = (name: string | RegExp) => screen.findByRole('button', { name });
const appuyer = async (name: string | RegExp) => fireEvent.press(await bouton(name));
const titre = (name: string) => screen.findByRole('header', { name });
const quads = () => donnees.depots.quads.lister();
const piecesEnBase = () => donnees.base.lire<{ role: Role; quantite: number; instantane: string }>('SELECT * FROM quad_piece ORDER BY rowid');

async function creer(nom: string, pieces: Pieces, divers: { poids_divers_g: number; quantite: number }[] = []) {
  const { id } = await donnees.depots.builds.creer({ nom, style_vol: 'freestyle' });
  for (const [role, ref_id] of Object.entries(pieces)) {
    await donnees.depots.builds.poserPiece(id, { role: role as Role, ref_type: 'catalogue', ref_id, quantite: 1 });
  }
  for (const d of divers) await donnees.depots.builds.poserPiece(id, { role: 'divers', libelle_divers: 'Divers', ...d });
  return id;
}
async function ouvrirValidation(id: string) {
  await renderRouter('./app', { initialUrl: `/build/${id}/valider` });
  await bouton(textes.valider.creer);
}
async function valider(id: string) {
  await ouvrirValidation(id);
  await appuyer(textes.valider.creer);
  await bouton(textes.menu.a11y);
  return (await quads()).at(-1)!;
}
async function ouvrirFiche(id: string) {
  await screen.unmount();
  await renderRouter('./app', { initialUrl: `/quad/${id}` });
  await bouton(textes.menu.a11y);
}
async function choisir(date: Date) {
  const appel = jest.replaceProperty(Platform, 'OS', 'android');
  await appuyer(new RegExp(`^${textes.champ.date}(, |$)`));
  appel.restore();
  const [reglages] = jest.mocked(DateTimePickerAndroid.open).mock.calls.at(-1)!;
  await act(async () => reglages.onValueChange?.({} as never, date));
}

prechargerAppli('/builds', '/atelier');
beforeEach(async () => {
  donnees = await nouvelleBase();
  jest.mocked(DateTimePickerAndroid.open).mockClear();
  Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

describe('totaux recalculés à part', () => {
  /** Suite pseudo-aléatoire fixe : un échec se rejoue. */
  let graine = 20;
  const hasard = (n: number) => (graine = (graine * 1103515245 + 12345) % 2147483648) % n;
  const { pieces } = chargeur.chargerCatalogue();
  const auHasard = (role: string) => {
    // Sans carte tout-en-un : un rôle, une pièce.
    const choix = pieces.filter((p) => p.categorie === role && !('roles_integres' in p.caracteristiques));
    return choix[hasard(choix.length)];
  };

  it.each([1, 2, 3, 4, 5, 6])('build %i au hasard : poids, prix et quantités exacts', async () => {
    let sans_mg = 0;
    let batterie_mg = 0;
    let centimes = 0;
    const choisies: Pieces = {};
    for (const role of Object.keys(FREESTYLE) as Role[]) {
      const piece = auHasard(role);
      const prix_centimes = 1 + hasard(20_000);
      const nombre = role === 'moteur' || role === 'helice' ? 4 : 1;
      choisies[role] = piece.id;
      await corrigerPiece(donnees.depots, piece.id, { prix_centimes });
      centimes += prix_centimes * nombre;
      if (role === 'batterie') batterie_mg = Math.round(piece.poids_g! * 1000);
      else sans_mg += Math.round(piece.poids_g! * 1000) * nombre;
    }
    const divers = [{ poids_divers_g: 12.3, quantite: 3 }, { poids_divers_g: 0.7, quantite: 1 }];
    sans_mg += 12_300 * 3 + 700;
    await valider(await creer('Hasard', choisies, divers));

    const ecrire = (n: number, decimales: number) =>
      enEspacesSimples(new Intl.NumberFormat('fr', { maximumFractionDigits: decimales, minimumFractionDigits: decimales === 2 ? 2 : 0 }).format(n));
    const lu = lectures();
    // Arrondi au dixième du milligramme entier, sans l'erreur des nombres à virgule.
    expect(lu).toContain(`${textes.poids.titre}, ${ecrire(Math.round(sans_mg / 100) / 10, 1)} g, estimation, ${textes.poids.calcule}`);
    expect(lu).toContain(`${textes.poids.calcule_avec}, ${ecrire(Math.round((sans_mg + batterie_mg) / 100) / 10, 1)} g, estimation`);
    expect(lu.find((l) => l.startsWith(textes.prix.titre))).toMatch(new RegExp(`^${textes.prix.titre}, ${ecrire(centimes / 100, 2)} €`));
    expect(lu).toContain('Divers, Divers, 36,9 grammes');
    expect(lu.filter((l) => /^(Moteurs|Hélices), .* 4 × /.test(l))).toHaveLength(2);
  });
});

describe('fiche figée', () => {
  it('catalogue mis à jour, pièce du pilote modifiée puis retirée, poussée saisie : ni les copies ni l’écran ne changent', async () => {
    const chassis = await ajouterPiece(donnees.depots, { categorie: 'chassis', nom: 'Maison', marque: null, poids_g: 120, prix_centimes: 5000, caracteristiques: {} } as never);
    const id = await creer('A', { ...FREESTYLE });
    await donnees.depots.builds.poserPiece(id, { role: 'chassis', ref_type: 'perso', ref_id: chassis, quantite: 1 });
    await donnees.depots.builds.modifier(id, { poussee_saisie_g: 1500, poussee_saisie_pour: null });
    const quad = await valider(id);
    await ouvrirFiche(quad.id);
    const [avant, copies] = [lectures(), await piecesEnBase()];
    expect(avant.find((l) => l.startsWith('Châssis'))).toBe('Châssis, Maison, 120 grammes');

    await donnees.depots.piecesPerso.modifier(chassis, { nom: 'Autre', poids_g: 999, prix_centimes: 1 });
    await donnees.depots.piecesPerso.archiver(chassis);
    await donnees.depots.builds.modifier(id, { poussee_saisie_g: 3000, poussee_saisie_pour: null, nom: 'B' });
    const fichiers = JSON.parse(JSON.stringify(Object.values(chargeur.FICHIERS_CATALOGUE))) as { pieces: { nom: string; poids_g: number }[] }[];
    for (const p of fichiers.flatMap((f) => f.pieces)) Object.assign(p, { nom: `${p.nom} v2`, poids_g: p.poids_g + 1 });
    jest.spyOn(chargeur, 'chargerCatalogue').mockReturnValue(chargeur.creerCatalogue(fichiers));
    await ouvrirFiche(quad.id);
    expect(lectures()).toEqual(avant);
    expect(await piecesEnBase()).toEqual(copies);
  });

  it('exportée puis importée : la même fiche, avec date, notes et copies', async () => {
    await corrigerPiece(donnees.depots, FREESTYLE.moteur!, { poids_g: 33.3, prix_centimes: 2490 });
    const quad = await valider(await creer('Hibou 🦉', FREESTYLE, [{ poids_divers_g: 12.3, quantite: 3 }]));
    await donnees.depots.quads.modifier(quad.id, { notes: 'Fils refaits.\nÀ vérifier 🔧' });
    await ouvrirFiche(quad.id);
    const [avant, copies, ligne] = [lectures(), await piecesEnBase(), await donnees.depots.quads.lire(quad.id)];
    const { contenu } = await exporterSauvegarde(donnees.depots, {
      versionAppli: '0.1.0', versionCatalogue: '2026.12.24', exporteLe: '2026-12-26T20:15:00.000Z', momentLocal: { jour: 20813, heure_ms: 0 }, photos: new Map(),
    });
    const analyse = analyserSauvegarde(contenu);
    if (!analyse.valide) throw new Error(analyse.refus);
    expect(analyse.trouves).toEqual([]);
    donnees = await nouvelleBase();
    await importerSauvegarde(donnees.depots, analyse, { cheminsPhotos: new Map(), maintenant: '2026-12-26T21:00:00.000Z' });
    await ouvrirFiche(quad.id);
    expect(lectures()).toEqual(avant);
    expect(await piecesEnBase()).toEqual(copies);
    expect(await donnees.depots.quads.lire(quad.id)).toEqual(ligne);
  });
});

describe('gestes rapides et changements pendant la validation', () => {
  it('retour du téléphone juste après l’appui : une fiche entière, l’écran du build reste', async () => {
    const id = await creer('A', FREESTYLE);
    await ouvrirEcran(`/build/${id}`);
    await appuyer(build.menu.a11y);
    await appuyer(cal.bouton.valider_quad);
    const creerFiche = await bouton(textes.valider.creer);
    await act(async () => {
      creerFiche.props.onClick();
      router.back();
    });
    await titre('A');
    expect(await bouton(build.menu.a11y)).toBeTruthy();
    expect(await quads()).toHaveLength(1);
    expect(await piecesEnBase()).toHaveLength(9);
  });

  it('build supprimé entre-temps : rien n’est créé, c’est dit', async () => {
    const id = await creer('A', FREESTYLE);
    await ouvrirValidation(id);
    await donnees.depots.builds.supprimer(id);
    await appuyer(textes.valider.creer);
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    expect([await quads(), await piecesEnBase()]).toEqual([[], []]);
  });

  it('build modifié entre-temps : la fiche a les pièces en base, toutes de la même version', async () => {
    const id = await creer('A', FREESTYLE);
    await ouvrirValidation(id);
    await donnees.depots.builds.poserPiece(id, { role: 'camera', ref_type: 'catalogue', ref_id: 'camera-foxeer-mini-toothless-3', quantite: 1 });
    await appuyer(textes.valider.creer);
    await titre(textes.pieces.titre);
    const copies = (await piecesEnBase()).map((p) => [p.role, (JSON.parse(p.instantane) as { id: string }).id]);
    expect(Object.fromEntries(copies)).toEqual({ ...FREESTYLE, camera: 'camera-foxeer-mini-toothless-3' });
  });

  it('pièce du pilote devenue illisible sous l’écran : rien n’est créé, et la pièce est nommée', async () => {
    const vtx = await ajouterPiece(donnees.depots, { categorie: 'vtx', nom: 'Mon VTX', marque: null, poids_g: 7, prix_centimes: null, caracteristiques: {} } as never);
    const id = await creer('A', FREESTYLE);
    await donnees.depots.builds.poserPiece(id, { role: 'vtx', ref_type: 'perso', ref_id: vtx, quantite: 1 });
    await ouvrirValidation(id);
    await donnees.base.executerScript('PRAGMA ignore_check_constraints = ON');
    await donnees.base.executer("UPDATE piece_perso SET caracteristiques = '{abîmé' WHERE id = ?", [vtx]);
    await appuyer(textes.valider.creer);
    expect(await quads()).toEqual([]);
    expect(await screen.findByText(textes.valider['introuvable.titre'])).toBeTruthy();
  });

  it('supprimer pendant un renommage : la liste, sans message d’échec', async () => {
    const quad = await donnees.depots.quads.creer({ nom: 'A' });
    await renderRouter('./app', { initialUrl: `/quad/${quad.id}` });
    await appuyer(textes.menu.a11y);
    await appuyer(build.menu.renommer);
    // Le « … » est hors de la zone qui défile : l'appuyer ne ferme pas le champ.
    await fireEvent.changeText(screen.getByLabelText(textes.champ.nom), 'B');
    await appuyer(textes.menu.a11y);
    await appuyer(textes.menu.supprimer);
    await appuyer(textes.menu.supprimer);
    expect(await screen.findByText(atelier.liste.vide)).toBeTruthy();
    await act(async () => {});
    expect(await quads()).toEqual([]);
    expect(screen.queryByText(commun.erreur_enregistrement)).toBeNull();
  });
});

describe('noms et dates', () => {
  it.each(['🚁', 'Ω'.repeat(300), '  Deux  espaces  ', '« Guillemets » & <b>'])('nom « %s » : gardé entier, sans espaces autour', async (nom) => {
    await ouvrirValidation(await creer('A', FREESTYLE));
    await fireEvent.changeText(screen.getByLabelText(textes.champ.nom), nom);
    await appuyer(textes.valider.creer);
    const enTete = await titre(nom.trim());
    expect(enTete.props.numberOfLines).toBeUndefined();
    expect((await quads())[0].nom).toBe(nom.trim());
    await act(async () => router.back());
    expect((await screen.findByText(nom.trim())).props.numberOfLines).toBe(2);
  });

  it.each([[2026, 2, 29], [2026, 9, 25], [2024, 1, 29], [1999, 11, 31]])('%i-%i-%i, changement d’heure ou jour rare : le jour choisi', async (a, m, j) => {
    await ouvrirValidation(await creer('A', {}));
    await choisir(new Date(a, m, j, 0, 30));
    await appuyer(textes.valider.creer);
    await titre(textes.pieces.titre);
    const attendu = `${a}-${String(m + 1).padStart(2, '0')}-${String(j).padStart(2, '0')}`;
    expect((await quads())[0].date_construction).toBe(attendu);
    expect(screen.getByText(new RegExp(`^Construit le ${j}\\s`))).toBeTruthy();
  });

  it('aujourd’hui est accepté, demain non', async () => {
    const quad = await donnees.depots.quads.creer({ nom: 'A' });
    await renderRouter('./app', { initialUrl: `/quad/${quad.id}` });
    await appuyer(textes.menu.a11y);
    await appuyer(textes.menu.date);
    const jour = new Date();
    await choisir(jour);
    expect(screen.queryByText(textes['date.future'])).toBeNull();
    expect((await quads())[0].date_construction).toBe(ecrireJour(jour));
    await choisir(new Date(jour.getFullYear(), jour.getMonth(), jour.getDate() + 1));
    expect(screen.getByText(textes['date.future'])).toBeTruthy();
    expect((await quads())[0].date_construction).toBe(ecrireJour(jour));
  });

  // Une sauvegarde accepte une date avec heure (`format.ts`) ; une base abîmée peut contenir n'importe quoi.
  it.each(['2026-10-03T12:00:00.000Z', 'hier'])('date « %s » en base : « Modifier la date » s’ouvre et permet d’en choisir une', async (date_construction) => {
    const quad = await donnees.depots.quads.creer({ nom: 'A', date_construction });
    await renderRouter('./app', { initialUrl: `/quad/${quad.id}` });
    await appuyer(textes.menu.a11y);
    await appuyer(textes.menu.date);
    await bouton(new RegExp(`^${textes.champ.date}(, |$)`));
    await choisir(new Date(2026, 0, 2));
    const [{ value }] = jest.mocked(DateTimePickerAndroid.open).mock.calls.at(-1)!;
    expect(Number.isNaN((value as Date).getTime())).toBe(false);
    expect((await quads())[0].date_construction).toBe('2026-01-02');
  });
});

it('beaucoup de quads : triés, chacun avec le poids de ses propres pièces', async () => {
  const piece = (role: Role, poids_g: number) => ({ role, ref_type: 'catalogue', ref_id: role, quantite: 1, instantane: { nom: role, poids_g } }) as const;
  for (let n = 60; n > 0; n -= 1) {
    await donnees.depots.quads.creer({ nom: `Quad ${String(n).padStart(2, '0')}` }, [piece('chassis', n), piece('moteur', 1), piece('helice', 1), piece('fc', 1)]);
  }
  await ouvrirEcran('/atelier');
  await bouton(/^Quad 01, /);
  const lignes = lectures().filter((l) => /^Quad \d/.test(l));
  expect(lignes.length).toBeGreaterThanOrEqual(8);
  expect(lignes).toEqual(lignes.map((_, i) => `Quad ${String(i + 1).padStart(2, '0')}, ${textes.date_inconnue}, ${textes.poids.titre}, ${i + 1 + 9} grammes, estimation`));
});
