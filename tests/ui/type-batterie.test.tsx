/** Type de batterie d'une pièce (ticket 041-14c), dans la vraie appli : fiche, formulaire, et effet sur les builds. */
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import * as chargeur from '@/catalogue/chargeur';
import type { CategoriePiece } from '@/catalogue/schema';
import type { Role } from '@/donnees/types';
import fr from '@/i18n/fr.json';
import { ajouterPiece, chargerPieces, lireBuildPret } from '@/pieces';
import { copierPieces } from '@/quads';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { enEspacesSimples } from '../jeux/textes';
import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli, styleDe } from './lancer-appli';

const mockStockage = new Map<string, string>();
jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: {
    getItemSync: jest.fn((cle: string) => mockStockage.get(cle) ?? null),
    setItemSync: jest.fn((cle: string, valeur: string) => void mockStockage.set(cle, valeur)),
    removeItemSync: jest.fn((cle: string) => mockStockage.delete(cle)),
  },
}));

const { bat, cal, cat, perso, commun } = fr;
const { lipo, lihv, li_ion, inconnu, aide } = bat.chimie;
const LIBELLE = bat.chimie.libelle;
const BATTERIE = 'batterie-tattu-r-line-v6-6s-1300-160c-st';
type Pieces = Partial<Record<Role, string>>;
const SIX_S: Pieces = {
  chassis: 'chassis-tbs-source-one-v6-5po', moteur: 'moteur-iflight-xing2-2207-1855kv', helice: 'helice-gemfan-hurricane-mck-51466-3',
  fc: 'fc-speedybee-f405-v4-30x30', esc: 'esc-speedybee-bls-55a-30x30', batterie: BATTERIE,
  camera: 'camera-foxeer-micro-toothless-3', vtx: 'vtx-speedybee-tx-ultra', recepteur: 'recepteur-geprc-elrs-nano',
};

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const bouton = (nom: string | RegExp) => screen.findByRole('button', { name: nom });
const appuyer = async (nom: string | RegExp) => fireEvent.press(await bouton(nom));
/** Ouvre le choix depuis ce type, et en prend un autre. */
async function choisir(depuis: string, type: string) {
  await appuyer(`${LIBELLE}, ${depuis}`);
  await fireEvent.press(await screen.findByRole('radio', { name: type }));
}
const texteDe = (noeud: unknown): string =>
  typeof noeud === 'string' ? noeud : Array.isArray(noeud) ? noeud.map(texteDe).join('') : texteDe((noeud as { children?: unknown })?.children ?? '');
const lignes = () => screen.queryAllByText(/./).map((e) => enEspacesSimples(texteDe(e.children)));
const lu = () => lignes().join('\n');
const pieces = async (depots = donnees.depots) => chargerPieces(depots, chargeur.chargerCatalogue());
const maPiece = (categorie: CategoriePiece, caracteristiques: object, nom = 'Maison', poids_g = 200) =>
  ajouterPiece(donnees.depots, { categorie, nom, marque: null, poids_g, prix_centimes: null, caracteristiques } as Parameters<typeof ajouterPiece>[1]);
async function transferer() {
  const { contenu } = await exporterSauvegarde(donnees.depots, {
    versionAppli: '0.1.0', versionCatalogue: '2026.12.1', exporteLe: '2026-12-25T20:15:00.000Z', momentLocal: { jour: 20812, heure_ms: 0 }, photos: new Map(),
  });
  const analyse = analyserSauvegarde(contenu);
  if (!analyse.valide) throw new Error(analyse.refus);
  expect(analyse.trouves).toEqual([]);
  const cible = await nouvelleBase();
  await importerSauvegarde(cible.depots, analyse, { cheminsPhotos: new Map(), maintenant: '2026-12-26T08:00:00.000Z' });
  return cible;
}
/** `miennes` : pièces du pilote, à la place de celles du catalogue. */
async function creer(nom: string, miennes: Pieces = {}) {
  const { id } = await donnees.depots.builds.creer({ nom, style_vol: 'freestyle' });
  for (const [role, ref_id] of Object.entries({ ...SIX_S, ...miennes })) {
    await donnees.depots.builds.poserPiece(id, { role: role as Role, ref_type: role in miennes ? 'perso' : 'catalogue', ref_id, quantite: 1 });
  }
  return id;
}
/** Le catalogue livré, où `BATTERIE` a ce type, ou n'en a pas. */
function typerAuCatalogue(chimie?: string) {
  jest.restoreAllMocks();
  const fichiers = JSON.parse(JSON.stringify(Object.values(chargeur.FICHIERS_CATALOGUE))) as { pieces: { id: string; caracteristiques: object }[] }[];
  Object.assign(fichiers.flatMap((f) => f.pieces).find((p) => p.id === BATTERIE)!.caracteristiques, { chimie });
  jest.spyOn(chargeur, 'chargerCatalogue').mockReturnValue(chargeur.creerCatalogue(fichiers));
}
/** Les choix de type proposés, avec leur état. */
const choixProposes = () =>
  screen.getAllByRole('radio').filter((e) => Object.values(bat.chimie).includes(e.props.accessibilityLabel))
    .map((e) => [e.props.accessibilityLabel, e.props.accessibilityState.checked]);
/** Comme si l'appli venait d'être lancée : tout est relu depuis la base. */
async function ouvrir(initialUrl: string, titre: string) {
  await screen.unmount();
  await renderRouter('./app', { initialUrl });
  await screen.findByRole('header', { name: titre });
}

prechargerAppli('/builds', '/catalogue/ajouter', `/catalogue/piece/${BATTERIE}`);
beforeEach(async () => {
  mockStockage.clear();
  donnees = await nouvelleBase();
  Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

describe('pièce ajoutée par le pilote', () => {
  const remplir = async () => {
    await fireEvent.changeText(screen.getByLabelText(perso.champ.nom), 'Pack 21700');
    await fireEvent.changeText(screen.getByLabelText(`${cat.poids.unite}, g`), '480');
  };

  it('sans toucher au type : aucun type deviné, champ absent, « Donnée manquante » sur la fiche', async () => {
    await ouvrirEcran('/catalogue/ajouter?depuis=batterie');
    expect(await bouton(`${LIBELLE}, ${inconnu}`)).toBeTruthy();
    expect(screen.queryByText(aide)).toBeNull();
    await remplir();
    await appuyer(perso.enregistrer);
    expect(await screen.findByLabelText(`${cat.champ.chimie}, ${commun.donnee_manquante}`)).toBeTruthy();
    expect((await pieces()).mesPieces()[0].piece.caracteristiques).toEqual({});
  });

  it('Li-ion : retrouvé après un arrêt, enregistré, exporté, importé, puis retiré', async () => {
    const premiere = await ouvrirEcran('/catalogue/ajouter?depuis=batterie');
    await remplir();
    await choisir(inconnu, li_ion);
    await premiere.unmount(); // écrit le brouillon
    await ouvrirEcran('/catalogue/ajouter');
    expect(await bouton(`${LIBELLE}, ${li_ion}`)).toBeTruthy();
    await appuyer(perso.enregistrer);
    expect(await screen.findByLabelText(`${cat.champ.chimie}, ${li_ion}`)).toBeTruthy();

    donnees = await transferer();
    const [{ piece }] = (await pieces()).mesPieces();
    expect(piece.caracteristiques).toEqual({ chimie: 'li_ion' });
    await ouvrir(`/catalogue/modifier/${piece.id}`, perso.modifier);
    await choisir(li_ion, inconnu);
    await appuyer(perso.enregistrer);
    await screen.findByLabelText(`${cat.champ.chimie}, ${commun.donnee_manquante}`);
    expect((await pieces()).mesPieces()[0].piece.caracteristiques).toEqual({});
  });

  it('seulement pour une batterie : changer de catégorie l’efface', async () => {
    await ouvrirEcran('/catalogue/ajouter?depuis=batterie');
    await choisir(inconnu, li_ion);
    await appuyer(new RegExp(`^${perso.champ.categorie}`));
    await fireEvent.press(await screen.findByRole('radio', { name: cat.categorie.esc }));
    expect(screen.queryByText(LIBELLE)).toBeNull();
    await appuyer(new RegExp(`^${perso.champ.categorie}`));
    await fireEvent.press(await screen.findByRole('radio', { name: cat.categorie.batterie }));
    expect(await bouton(`${LIBELLE}, ${inconnu}`)).toBeTruthy();
  });

  it.each([[412, 1], [320, 1], [320, 2]])('écran de %d, police × %d : choix lus avec leur état, 48 au moins', async (width, fontScale) => {
    Dimensions.set({ window: { width, height: 640, scale: 2, fontScale } });
    await ouvrirEcran('/catalogue/ajouter?depuis=batterie');
    expect(styleDe(await bouton(`${LIBELLE}, ${inconnu}`)).minHeight).toBeGreaterThanOrEqual(48);
    await appuyer(`${LIBELLE}, ${inconnu}`);
    expect(screen.getByText(aide)).toBeTruthy();
    const choix = screen.getAllByRole('radio').filter((e) => Object.values(bat.chimie).includes(e.props.accessibilityLabel));
    expect(choix.map((e) => [e.props.accessibilityLabel, e.props.accessibilityState.checked])).toEqual([
      [lipo, false], [bat.chimie.lihv, false], [li_ion, false], [inconnu, true],
    ]);
    for (const e of choix) expect(styleDe(e).minHeight).toBeGreaterThanOrEqual(48);
  });
});

describe('batterie du catalogue corrigée', () => {
  it('type absent du catalogue : quatre choix, corrigé puis rétabli, la correction disparaît', async () => {
    typerAuCatalogue();
    await ouvrirEcran(`/catalogue/piece/${BATTERIE}`);
    await appuyer(cat.fiche.corriger);
    await appuyer(`${LIBELLE}, ${inconnu}`);
    expect(choixProposes()).toEqual([[lipo, false], [lihv, false], [li_ion, false], [inconnu, true]]);
    expect(screen.getByText(aide)).toBeTruthy();
    await fireEvent.press(screen.getByRole('radio', { name: li_ion }));
    expect(screen.getByText(`Catalogue : ${commun.donnee_manquante}`)).toBeTruthy();
    await appuyer(perso.corriger.enregistrer);
    expect(await screen.findByLabelText(`${cat.champ.chimie}, ${li_ion}, Catalogue : ${commun.donnee_manquante}`)).toBeTruthy();
    donnees = await transferer();
    expect((await pieces()).lire('catalogue', BATTERIE)?.piece.caracteristiques).toMatchObject({ s: 6, chimie: 'li_ion' });

    await appuyer(cat.fiche.corriger);
    await appuyer(`${perso.corriger.retablir}, ${cat.champ.chimie}`);
    expect(await bouton(`${LIBELLE}, ${inconnu}`)).toBeTruthy();
    await appuyer(perso.corriger.enregistrer);
    await screen.findByLabelText(`${cat.champ.chimie}, ${commun.donnee_manquante}`);
    expect(await donnees.depots.piecesPerso.lireToutes()).toEqual([]);
  });

  it('type connu du catalogue : trois choix sans l’aide, « Rétablir » le remet', async () => {
    await ouvrirEcran(`/catalogue/piece/${BATTERIE}`);
    expect(await screen.findByLabelText(`${cat.champ.chimie}, ${lipo}`)).toBeTruthy();
    await appuyer(cat.fiche.corriger);
    await appuyer(`${LIBELLE}, ${lipo}`);
    expect(choixProposes()).toEqual([[lipo, true], [lihv, false], [li_ion, false]]);
    expect(screen.queryByText(aide)).toBeNull();
    await fireEvent.press(screen.getByRole('radio', { name: li_ion }));
    expect(screen.getByText(`Catalogue : ${lipo}`)).toBeTruthy();
    await appuyer(perso.corriger.enregistrer);
    expect(await screen.findByLabelText(`${cat.champ.chimie}, ${li_ion}, Catalogue : ${lipo}`)).toBeTruthy();

    await appuyer(cat.fiche.corriger);
    await appuyer(`${perso.corriger.retablir}, ${cat.champ.chimie}`);
    expect(await bouton(`${LIBELLE}, ${lipo}`)).toBeTruthy();
    expect(screen.queryByText(/^Catalogue : /)).toBeNull();
    await appuyer(perso.corriger.enregistrer);
    await screen.findByLabelText(`${cat.champ.chimie}, ${lipo}`);
    expect(await donnees.depots.piecesPerso.lireToutes()).toEqual([]);
  });

  it('type connu, corrigé : la correction survit à un export et un import, le type du catalogue reste affiché', async () => {
    await ouvrirEcran(`/catalogue/modifier/${BATTERIE}`);
    await choisir(lipo, lihv);
    await appuyer(perso.corriger.enregistrer);
    await screen.findByLabelText(new RegExp(`^${cat.champ.chimie}, ${lihv}`));
    donnees = await transferer();
    await ouvrir(`/catalogue/piece/${BATTERIE}`, 'R-Line V6 6S 1300 mAh 160C ST');
    expect(await screen.findByLabelText(`${cat.champ.chimie}, ${lihv}, Catalogue : ${lipo}`)).toBeTruthy();
    expect((await pieces()).lire('catalogue', BATTERIE)?.piece.caracteristiques).toMatchObject({ s: 6, chimie: 'lihv' });
  });

  it.each([[412, 1], [320, 2]])('écran de %d, police × %d : trois choix et « Rétablir » lus, 48 au moins', async (width, fontScale) => {
    Dimensions.set({ window: { width, height: 640, scale: 2, fontScale } });
    await ouvrirEcran(`/catalogue/modifier/${BATTERIE}`);
    expect(styleDe(await bouton(`${LIBELLE}, ${lipo}`)).minHeight).toBeGreaterThanOrEqual(48);
    await appuyer(`${LIBELLE}, ${lipo}`);
    expect(choixProposes()).toEqual([[lipo, true], [lihv, false], [li_ion, false]]);
    for (const nom of [lipo, lihv, li_ion]) expect(styleDe(screen.getByRole('radio', { name: nom })).minHeight).toBeGreaterThanOrEqual(48);
    await fireEvent.press(screen.getByRole('radio', { name: li_ion }));
    expect(styleDe(await bouton(`${perso.corriger.retablir}, ${cat.champ.chimie}`)).minHeight).toBeGreaterThanOrEqual(48);
    for (const texte of [LIBELLE, li_ion, `Catalogue : ${lipo}`]) expect(screen.getAllByText(texte)[0].props.numberOfLines).toBeUndefined();
  });

  it('le catalogue apprend le type après la correction : celle du pilote est gardée', async () => {
    typerAuCatalogue();
    await ouvrirEcran(`/catalogue/modifier/${BATTERIE}`);
    await choisir(inconnu, li_ion);
    await appuyer(perso.corriger.enregistrer);
    await screen.findByLabelText(new RegExp(`^${cat.champ.chimie}, ${li_ion}`));

    typerAuCatalogue('lipo');
    await screen.unmount();
    await ouvrirEcran(`/catalogue/piece/${BATTERIE}`);
    expect(await screen.findByLabelText(`${cat.champ.chimie}, ${li_ion}, Catalogue : ${lipo}`)).toBeTruthy();
    expect((await pieces()).lire('catalogue', BATTERIE)?.piece.caracteristiques).toMatchObject({ chimie: 'li_ion' });
    await appuyer(cat.fiche.corriger);
    await appuyer(`${LIBELLE}, ${li_ion}`);
    expect(choixProposes()).toEqual([[lipo, false], [lihv, false], [li_ion, true]]);
  });

  it('brouillon resté sans type, puis le catalogue l’apprend : celui du catalogue est montré', async () => {
    typerAuCatalogue();
    const premiere = await ouvrirEcran(`/catalogue/modifier/${BATTERIE}`);
    await choisir(inconnu, li_ion);
    await choisir(li_ion, inconnu);
    await fireEvent.changeText(screen.getByLabelText(`${cat.poids.unite}, g`), '210');
    await premiere.unmount();

    typerAuCatalogue('lihv');
    await ouvrirEcran(`/catalogue/modifier/${BATTERIE}`);
    expect(screen.getByLabelText(`${cat.poids.unite}, g`).props.value).toBe('210');
    expect(await bouton(`${LIBELLE}, ${lihv}`)).toBeTruthy();
  });

  it('brouillon enregistré sans type alors que le catalogue en a un : celui du catalogue est montré', async () => {
    const premiere = await ouvrirEcran(`/catalogue/modifier/${BATTERIE}`);
    await fireEvent.changeText(screen.getByLabelText(`${cat.poids.unite}, g`), '210');
    await premiere.unmount();
    const [cle, brouillon] = [...mockStockage].find(([, valeur]) => valeur.includes('cat.champ.chimie'))!;
    const vide = JSON.parse(brouillon) as { saisie: { lignes: Record<string, string[]> } };
    expect(vide.saisie.lignes['cat.champ.chimie']).toEqual(['lipo']);
    delete vide.saisie.lignes['cat.champ.chimie'];
    mockStockage.set(cle, JSON.stringify(vide));

    await ouvrirEcran(`/catalogue/modifier/${BATTERIE}`);
    expect(screen.getByLabelText(`${cat.poids.unite}, g`).props.value).toBe('210');
    expect(await bouton(`${LIBELLE}, ${lipo}`)).toBeTruthy();
  });
});

describe('effet sur les builds', () => {
  const corriger = async (depuis: string, type: string, id = BATTERIE) => {
    await screen.unmount();
    await ouvrirEcran(`/catalogue/modifier/${id}`);
    await choisir(depuis, type);
    await appuyer(id === BATTERIE ? perso.corriger.enregistrer : perso.enregistrer);
    await screen.findByLabelText(new RegExp(`^${cat.champ.chimie}, `));
  };

  it('résultats, origine et comparaison suivent le type ; un quad déjà créé ne change pas', async () => {
    const id = await creer('Alpha');
    const autre = await creer('Bravo', { batterie: await maPiece('batterie', { s: 6, capacite_mah: 1300, c: 160 }) });
    const lireQuad = async () => (await donnees.depots.quads.listerPieces(quad.id)).lignes;
    const copie = copierPieces((await lireBuildPret(donnees.depots, id))!);
    if (!copie.complet) throw new Error('build incomplet');
    const quad = await donnees.depots.quads.creer({ nom: 'Q', style_vol: 'freestyle' }, copie.pieces);
    const quadAvant = await lireQuad();
    const ecrans = async () => {
      await ouvrir(`/build/${id}/resultats`, 'Alpha');
      const resultats = lu();
      await ouvrir(`/build/${id}/origine`, cal.lien.origine);
      const origine = lu();
      await ouvrir(`/build/${id}/comparer/${autre}`, fr.build['comparer.titre']);
      return { resultats, origine, comparaison: lu() };
    };
    await ouvrirEcran('/builds');
    const avant = await ecrans();
    await corriger(lipo, li_ion);
    const apres = await ecrans();
    // Mêmes chiffres : seules la qualité du rapport et les deux notes changent.
    const RAPPORT = 'Très nerveux (freestyle musclé / course)';
    const enLiIon = (texte: string) => texte.replace(`${RAPPORT}\n${cal.qualite.exacte}`, `${RAPPORT}\n${cal.qualite.approchee}`);
    expect(avant.resultats).toContain(`12,7:1\n${RAPPORT}\n${cal.qualite.exacte}\n`);
    expect(apres.resultats).toBe(enLiIon(avant.resultats));
    expect(apres.comparaison).toBe(enLiIon(avant.comparaison)); // le premier build seulement
    const notes = [cal.poussee.note_li_ion, cal.temps_vol.note_li_ion];
    for (const note of notes) expect(avant.origine).not.toContain(note);
    expect(apres.origine.split('\n').filter((texte) => !avant.origine.includes(texte))).toEqual(notes);
    expect(await lireQuad()).toEqual(quadAvant);
    await corriger(li_ion, lipo);
    expect(await ecrans()).toEqual(avant);
  });

  it('alertes : plage du VTX en volts et décharge, selon le type', async () => {
    const batterie = await maPiece('batterie', { s: 6, capacite_mah: 4500, c: 10 });
    const vtx = await maPiece('vtx', { tension_min_v: 20, tension_max_v: 26, entraxe_mm: [20, 20] }, 'VTX long');
    const id = await creer('Alpha', { batterie, vtx });
    const alertes = async () => {
      await ouvrir(`/build/${id}/resultats`, 'Alpha');
      await appuyer(/contrôles? OK/); // déplie les OK : la remarque LiHV y est
      const depuis = lignes().slice(lignes().lastIndexOf(cal.alertes.titre) + 1).join('\n');
      return {
        lihv: /chargée à 4,35 V/.test(depuis), limite: /sort un peu de ce que « VTX long » accepte/.test(depuis),
        decharge: /Ta batterie annonce environ 45 A/.test(depuis), dechargeLiIon: /Ta batterie Li-ion annonce environ 45 A/.test(depuis),
      };
    };
    const changer = (depuis: string, type: string) => corriger(depuis, type, batterie);
    await ouvrirEcran('/builds');
    expect(await alertes()).toEqual({ lihv: true, limite: false, decharge: true, dechargeLiIon: false });
    await changer(inconnu, li_ion);
    expect(await alertes()).toEqual({ lihv: false, limite: true, decharge: false, dechargeLiIon: true });
    await changer(li_ion, lipo);
    expect(await alertes()).toEqual({ lihv: false, limite: false, decharge: true, dechargeLiIon: false });
  });

  it.each([[412, 1], [320, 2]])('décharge Li-ion, écran de %d, police × %d : entière sans rien déplier, à l’écran comme à la lecture', async (width, fontScale) => {
    Dimensions.set({ window: { width, height: 640, scale: 2, fontScale } });
    const id = await creer('Alpha', { batterie: await maPiece('batterie', { s: 6, capacite_mah: 4500, c: 10, chimie: 'li_ion' }) });
    await ouvrirEcran(`/build/${id}/resultats`);
    await screen.findByRole('header', { name: 'Alpha' });
    const phrases = enEspacesSimples(cal.decharge.insuffisante_li_ion).split(/(?<=\.) /);
    const texte = lignes().find((ligne) => ligne.startsWith('Ta batterie Li-ion annonce environ 45 A'))!;
    expect(phrases).toHaveLength(3);
    for (const phrase of phrases.slice(1)) expect(texte).toContain(phrase);
    const lue = screen.getAllByLabelText(/Ta batterie Li-ion annonce/).map((e) => enEspacesSimples(e.props.accessibilityLabel));
    expect(lue.some((label) => label.includes(texte))).toBe(true);
    expect(screen.getByText(/^Ta batterie Li-ion annonce/).props.numberOfLines).toBeUndefined();
  });
});

describe('notes du moteur de calcul', () => {
  /** Toutes les notes de `fr.json` : une note ajoutée au moteur doit trouver sa place à l'écran. */
  const NOTES = Object.values(cal).flatMap((bloc) =>
    typeof bloc === 'string' ? [] : Object.entries(bloc).flatMap(([cle, texte]) => (cle.startsWith('note_') ? [texte as string] : [])),
  );
  const HELICE = { diametre_po: 2.5, pas_po: 2.5, pales: 3 };
  const POUSSEE = [{ helice: HELICE, s: 4, points: [{ gaz_pct: 25, poussee_g: 60, courant_a: 1 }, { gaz_pct: 100, poussee_g: 700, courant_a: 20 }] }];
  const origine = async (chimie?: string, poussee_saisie_g: number | null = null) => {
    const id = await creer('Petit', {
      moteur: await maPiece('moteur', { kv: 4000, poussee: POUSSEE }, 'Moteur', 12),
      helice: await maPiece('helice', HELICE, 'Hélice', 1),
      batterie: await maPiece('batterie', { s: 4, capacite_mah: 850, c: 60, ...(chimie && { chimie }) }, 'Pack', 90),
    });
    if (poussee_saisie_g) await donnees.depots.builds.modifier(id, { poussee_saisie_g, poussee_saisie_pour: null });
    await renderRouter('./app', { initialUrl: `/build/${id}/origine` });
    await screen.findByRole('header', { name: cal.lien.origine });
    return NOTES.filter((note) => lignes().includes(enEspacesSimples(note)));
  };

  it('chaque note a sa place, une seule fois', async () => {
    expect(NOTES).toHaveLength(3);
    expect(await origine('li_ion')).toEqual(NOTES);
    for (const note of NOTES) expect(lignes().filter((texte) => texte === enEspacesSimples(note))).toHaveLength(1);
  });

  it('sans type, ou poussée saisie : pas de note sur la poussée', async () => {
    expect(await origine()).toEqual([cal.temps_vol.note_2_3_pouces]);
    await screen.unmount();
    expect(await origine('li_ion', 900)).toEqual([cal.temps_vol.note_2_3_pouces, cal.temps_vol.note_li_ion]);
  });
});
