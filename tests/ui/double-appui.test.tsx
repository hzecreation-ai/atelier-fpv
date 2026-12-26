/** BUG-032 : deux appuis rapides n'ouvrent qu'une page, et un seul retour du téléphone ramène à l'écran de départ. */
import { router } from 'expo-router';
import { act, fireEvent, screen, waitFor } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import type { Role } from '@/donnees/types';
import fr from '@/i18n/fr.json';
import { monterDivers } from '@/quads/changements';
import { validerBuild } from '@/quads/validation';

import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));

const { apropos, bat, build, cal, cat, glossaire, perso, plus, quad, sauvegarde } = fr;
/** Moteurs 4S et batterie 6S : une alerte. Pas de récepteur : un rôle vide. */
const PIECES: Partial<Record<Role, string>> = {
  chassis: 'chassis-tbs-source-one-v6-5po', moteur: 'moteur-iflight-xing2-2207-2755kv', helice: 'helice-gemfan-hurricane-mck-51466-3',
  fc: 'fc-speedybee-f405-v4-30x30', esc: 'esc-speedybee-bls-55a-30x30', batterie: 'batterie-tattu-r-line-v6-6s-1300-160c-st',
  camera: 'camera-foxeer-micro-toothless-3', vtx: 'vtx-speedybee-tx-ultra',
};
const MOTEUR = 'moteur-iflight-xing2-2207-1855kv';
const debut = (texte: string) => new RegExp(`^${texte.split('{{')[0].replace(/[.*+?^$()[\]\\|]/g, '\\$&')}`);

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let ids: Record<'build' | 'autre' | 'quad' | 'batterie' | 'piece', string>;

const creerBuild = async (nom: string, pieces = PIECES) => {
  const { builds } = donnees.depots;
  const { id } = await builds.creer({ nom });
  for (const [role, ref_id] of Object.entries(pieces)) await builds.poserPiece(id, { role: role as Role, ref_type: 'catalogue', ref_id, quantite: 1 });
  for (const libelle_divers of ['GoPro', 'Sangle']) await builds.poserPiece(id, { role: 'divers', libelle_divers, poids_divers_g: 20, quantite: 1 });
  return id;
};
const bouton = async (name: string | RegExp) => (await screen.findAllByRole('button', { name })).at(-1)!;
type Element = Awaited<ReturnType<typeof bouton>>;

prechargerAppli('/plus', '/atelier', '/batteries', '/builds', '/plus/catalogue');
beforeEach(async () => {
  donnees = await nouvelleBase();
  Dimensions.set({ window: { width: 412, height: 4000, scale: 2, fontScale: 1 } });
  const { batteries, batteriesQuads } = donnees.depots;
  const [alpha, bravo] = [await creerBuild('Alpha'), await creerBuild('Bravo')];
  const idQuad = (await validerBuild(donnees.depots, await creerBuild('Hibou', { ...PIECES, moteur: MOTEUR }), { nom: 'Hibou', date_construction: '2026-01-01' }))!;
  const creees: string[] = [];
  for (let n = 1; n <= 9; n++) {
    const { id } = await batteries.creer({ numero: `B-0${n}`, code: `BATTAAA${'ABCDEFGHJ'[n - 1]}`, s: 6, capacite_mah: 1300, c: 100, chimie: 'lipo' });
    await batteriesQuads.associer(id, idQuad);
    creees.push(id);
  }
  ids = { build: alpha, autre: bravo, quad: idQuad, batterie: creees[0], piece: MOTEUR };
});
afterEach(() => jest.restoreAllMocks());

const deuxAppuis = {
  'dans le même instant': async (e: Element) =>
    act(async () => {
      e.props.onClick();
      e.props.onClick();
    }),
  'l’un après l’autre': async (e: Element) => {
    const { onClick } = e.props;
    await act(async () => onClick());
    await act(async () => onClick());
  },
};

interface Cas {
  depuis: () => string;
  /** Appuis pour arriver au bouton essayé. */
  avant?: (string | RegExp)[];
  /** Texte cherché avant l'appui. */
  recherche?: string;
  preparer?: () => Promise<unknown>;
  sur: string | RegExp;
  vers: () => string;
}
const abimerEtat = async () => {
  await donnees.base.executerScript('PRAGMA ignore_check_constraints = ON');
  await donnees.base.executer("UPDATE batterie SET etat = 'bizarre' WHERE id = ?", [ids.batterie]);
  await donnees.base.executerScript('PRAGMA ignore_check_constraints = OFF');
};
/** Plus de changements que la fiche n'en montre. */
const changerSouvent = async () => {
  for (const nom of ['Un', 'Deux', 'Trois', 'Quatre']) await monterDivers(donnees.depots, ids.quad, { nom, poids_g: 1, prix_centimes: null });
};
const pieceDisparue = () => donnees.depots.builds.poserPiece(ids.build, { role: 'recepteur', ref_type: 'catalogue', ref_id: 'disparue', quantite: 1 });
const delaiIllisible = () => donnees.depots.reglages.ecrire('jours_rappel_stockage', 'abc');

const leBuild = () => `/build/${ids.build}`;
const leQuad = () => `/quad/${ids.quad}`;
const laBatterie = () => `/batteries/${ids.batterie}`;
const CAS: Record<string, Cas> = {
  'Plus, Catalogue': { depuis: () => '/plus', sur: cat.titre, vers: () => '/plus/catalogue' },
  'Plus, Sauvegarde': { depuis: () => '/plus', sur: debut(sauvegarde.titre), vers: () => '/plus/sauvegarde' },
  'Plus, Glossaire': { depuis: () => '/plus', sur: glossaire.titre, vers: () => '/plus/glossaire' },
  'Plus, À propos': { depuis: () => '/plus', sur: apropos.titre, vers: () => '/plus/a-propos' },
  'Plus, Rappel de stockage': { depuis: () => '/plus', sur: debut(bat.rappel.reglage), vers: () => '/plus/rappel' },
  'Plus, démonstration': { depuis: () => '/plus', sur: plus.demo, vers: () => '/demonstration' },
  'Catalogue, catégorie': { depuis: () => '/plus/catalogue', sur: /^Moteurs, /, vers: () => '/catalogue/moteur' },
  'Catalogue, Mes pièces': { depuis: () => '/plus/catalogue', sur: debut(perso.titre), vers: () => '/catalogue/mes-pieces' },
  'Mes pièces, ajouter': { depuis: () => '/catalogue/mes-pieces', sur: perso.ajouter, vers: () => '/catalogue/ajouter' },
  'Catégorie, pièce': { depuis: () => '/catalogue/moteur', recherche: '2207 1855', sur: /^XING2 2207 1855KV/, vers: () => `/catalogue/piece/${MOTEUR}` },
  'Fiche du catalogue, corriger': { depuis: () => `/catalogue/piece/${MOTEUR}`, sur: cat.fiche.corriger, vers: () => `/catalogue/modifier/${MOTEUR}` },
  'Atelier, quad': { depuis: () => '/atelier', sur: /^Hibou/, vers: leQuad },
  'Builds, build': { depuis: () => '/builds', sur: /^Alpha/, vers: leBuild },
  'Batteries, batterie': { depuis: () => '/batteries', sur: /^Batterie B-01,/, vers: laBatterie },
  'Batteries, ajouter': { depuis: () => '/batteries', sur: bat.ajout.titre, vers: () => '/batteries/ajouter' },
  'Batteries, planche': { depuis: () => '/batteries', avant: [bat.liste['menu.a11y']], sur: bat.planche.titre, vers: () => '/batteries/planche' },
  'Batteries, marquer chargées': { depuis: () => '/batteries', avant: [bat.liste['menu.a11y']], sur: bat.lot.charger, vers: () => '/batteries/marquer/charger' },
  'Planche, aperçu': { depuis: () => `/batteries/planche?ids=${ids.batterie}`, sur: bat.planche.continuer, vers: () => '/batteries/planche/apercu' },
  'Batterie, imprimer son QR code': { depuis: laBatterie, avant: [bat.fiche['menu.a11y']], sur: bat.fiche.imprimer_qr, vers: () => '/batteries/planche' },
  'Batterie, modifier': { depuis: laBatterie, avant: [bat.fiche['menu.a11y']], sur: bat.modifier, vers: () => `${laBatterie()}/modifier` },
  'Batterie, état': { depuis: laBatterie, sur: /^État/, vers: () => `${laBatterie()}/etat` },
  'Batterie, résistance': { depuis: laBatterie, sur: /^Résistance/, vers: () => `${laBatterie()}/resistance` },
  'Résistance, ajouter': { depuis: () => `${laBatterie()}/resistance`, sur: bat.ri.ajouter, vers: () => `${laBatterie()}/resistance/ajouter` },
  'Build, rôle': { depuis: leBuild, sur: /^FC, /, vers: () => `${leBuild()}/choisir/fc` },
  'Build, divers': { depuis: leBuild, sur: /GoPro/, vers: () => `${leBuild()}/divers` },
  'Build, ajouter un divers': { depuis: leBuild, sur: build.divers.ajouter, vers: () => `${leBuild()}/divers` },
  'Build, résultats': { depuis: leBuild, sur: build.resultats, vers: () => `${leBuild()}/resultats` },
  'Build, comparer': { depuis: leBuild, avant: [build.menu.a11y], sur: build.comparer, vers: () => `${leBuild()}/comparer` },
  'Build, valider': { depuis: leBuild, avant: [build.menu.a11y], sur: cal.bouton.valider_quad, vers: () => `${leBuild()}/valider` },
  'Choix, fiche': { depuis: () => `${leBuild()}/choisir/moteur`, recherche: '2207 1855', sur: /^Voir la fiche.*XING2 2207 1855KV/, vers: () => `${leBuild()}/piece/${MOTEUR}` },
  'Fiche dans un build, corriger': { depuis: () => `${leBuild()}/piece/${MOTEUR}`, sur: cat.fiche.corriger, vers: () => `/catalogue/modifier/${MOTEUR}` },
  'Résultats, origine': { depuis: () => `${leBuild()}/resultats`, sur: cal.lien.origine, vers: () => `${leBuild()}/origine` },
  'Résultats, valider': { depuis: () => `${leBuild()}/resultats`, sur: cal.bouton.valider_quad, vers: () => `${leBuild()}/valider` },
  'Résultats, comparer': { depuis: () => `${leBuild()}/resultats`, sur: build.comparer, vers: () => `${leBuild()}/comparer` },
  'Origine, poussée': { depuis: () => `${leBuild()}/origine`, sur: cal.poussee.lien_saisir, vers: () => `${leBuild()}/poussee` },
  'Validation, choisir': { depuis: () => `${leBuild()}/valider`, preparer: pieceDisparue, sur: /^Choisir : .*récepteur/i, vers: () => `${leBuild()}/choisir/recepteur` },
  'Validation, alertes': { depuis: () => `${leBuild()}/valider`, sur: quad.valider.voir_alertes, vers: () => `${leBuild()}/resultats` },
  'Comparaison, changer': { depuis: () => `${leBuild()}/comparer/${ids.autre}`, sur: 'Bravo, changer de build', vers: () => `${leBuild()}/comparer` },
  'Comparaison, résultats de ce build': { depuis: () => `${leBuild()}/comparer/${ids.autre}`, sur: 'Voir ce build : Alpha', vers: () => `${leBuild()}/resultats` },
  'Comparaison, résultats de l’autre': { depuis: () => `${leBuild()}/comparer/${ids.autre}`, sur: 'Voir ce build : Bravo', vers: () => `/build/${ids.autre}/resultats` },
  'Quad, pièce': { depuis: leQuad, sur: /^FC, /, vers: () => '/quad/*/piece/*' },
  'Pièce d’un quad, remplacer': { depuis: leQuad, avant: [/^FC, /], sur: quad.remplacer.fc, vers: () => `${leQuad()}/choisir/fc` },
  'Pièce d’un quad, corriger': { depuis: leQuad, avant: [/^FC, /], sur: quad.piece.corriger, vers: () => `${leQuad()}/corriger/*` },
  'Divers d’un quad, remplacer': { depuis: leQuad, avant: [/GoPro/], sur: quad.remplacer.divers, vers: () => `${leQuad()}/divers` },
  'Divers d’un quad, modifier': { depuis: leQuad, avant: [/GoPro/], sur: build.divers.modifier, vers: () => `${leQuad()}/divers` },
  'Quad, rôle vide': { depuis: leQuad, sur: /^Récepteur, /, vers: () => `${leQuad()}/choisir/recepteur` },
  'Quad, ajouter un divers': { depuis: leQuad, sur: build.divers.ajouter, vers: () => `${leQuad()}/divers` },
  'Quad, pesée': { depuis: leQuad, sur: quad.poids.entrer, vers: () => `${leQuad()}/pesee` },
  'Quad, notes': { depuis: leQuad, sur: quad.notes.ajouter, vers: () => `${leQuad()}/notes` },
  'Quad, batterie': { depuis: leQuad, sur: /^Batterie B-01,/, vers: laBatterie },
  'Quad, toutes les batteries': { depuis: leQuad, sur: debut(quad.batteries.toutes), vers: () => `${leQuad()}/batteries` },
  'Quad, choisir ses batteries': { depuis: leQuad, sur: quad.batteries.choisir, vers: () => `${leQuad()}/batteries/choisir` },
  'Choix pour un quad, fiche': { depuis: () => `${leQuad()}/choisir/moteur`, recherche: '2207 1855', sur: /^Voir la fiche.*XING2 2207 1855KV/, vers: () => `${leQuad()}/voir/${MOTEUR}` },
  'Fiche pour un quad, corriger': { depuis: () => `${leQuad()}/voir/${MOTEUR}`, sur: cat.fiche.corriger, vers: () => `/catalogue/modifier/${MOTEUR}` },
  'Catalogue, ajouter la pièce cherchée': { depuis: () => '/plus/catalogue', recherche: 'zzz', sur: cat.vide.ajouter, vers: () => '/catalogue/ajouter' },
  'Catégorie, ajouter la pièce cherchée': { depuis: () => '/catalogue/moteur', recherche: 'zzz', sur: cat.vide.ajouter, vers: () => '/catalogue/ajouter' },
  'Choix, ajouter la pièce cherchée': { depuis: () => `${leBuild()}/choisir/moteur`, recherche: 'zzz', sur: cat.vide.ajouter, vers: () => `${leBuild()}/ajouter/moteur` },
  'Choix pour un quad, ajouter la pièce cherchée': { depuis: () => `${leQuad()}/choisir/moteur`, recherche: 'zzz', sur: cat.vide.ajouter, vers: () => `${leQuad()}/ajouter/moteur` },
  'Batteries, état illisible': { depuis: () => '/batteries', preparer: abimerEtat, sur: /B-01/, vers: () => `${laBatterie()}/etat` },
  'Batteries, délai de rappel illisible': { depuis: () => '/batteries', preparer: delaiIllisible, sur: bat.rappel['reglage.choisir'], vers: () => '/plus/rappel' },
  'Quad, batterie à l’état illisible': { depuis: leQuad, preparer: abimerEtat, sur: /B-01/, vers: () => `${laBatterie()}/etat` },
  'Quad, historique': { depuis: leQuad, preparer: changerSouvent, sur: debut(quad.historique.tout), vers: () => `${leQuad()}/historique` },
};

describe.each(Object.entries(CAS))('%s', (_, { depuis, avant = [], recherche, preparer, sur, vers }) => {
  it.each(Object.entries(deuxAppuis))('deux appuis %s : une page, un retour', async (_nom, appuyer) => {
    await preparer?.();
    const rendu = await ouvrirEcran(depuis());
    for (const nom of avant) await fireEvent.press(await bouton(nom));
    if (recherche) await fireEvent.changeText(await screen.findByLabelText(debut(cat.recherche)), recherche);
    const cible = await bouton(sur);
    const depart = rendu.getPathname();
    await appuyer(cible);
    const attendu = new RegExp(`^${vers().replaceAll('*', '[^/]+')}$`);
    await waitFor(() => expect(rendu.getPathname()).toMatch(attendu));
    await act(async () => router.back());
    expect(rendu.getPathname()).toBe(depart);
  });
});

/** `navigate` garde la page ouverte et ne change que son adresse : la saisie doit suivre. */
describe('deux lignes différentes, qui ouvrent la même page : la dernière compte', () => {
  const NOM = debut(perso.champ.nom);
  const surDeux = async (adresse: string, avant: RegExp[], premier: string | RegExp, second: string | RegExp) => {
    const rendu = await ouvrirEcran(adresse);
    for (const nom of avant) await fireEvent.press(await bouton(nom));
    const appuis = [(await bouton(premier)).props.onClick, (await bouton(second)).props.onClick];
    const depart = rendu.getPathname();
    for (const appui of appuis) await act(async () => appui());
    const saisi = String((await screen.findByLabelText(NOM)).props.value ?? '');
    return { saisi, revenir: async () => (await act(async () => router.back()), expect(rendu.getPathname()).toBe(depart)) };
  };

  it.each([
    ['ajouter puis modifier', build.divers.ajouter, /Sangle/, 'Sangle'],
    ['modifier puis ajouter', /GoPro/, build.divers.ajouter, ''],
    ['un divers puis un autre', /GoPro/, /Sangle/, 'Sangle'],
  ])('build, %s', async (_, premier, second, attendu) => {
    const { saisi, revenir } = await surDeux(leBuild(), [], premier, second);
    expect(saisi).toBe(attendu);
    await revenir();
  });

  it.each([
    ['remplacer puis modifier', quad.remplacer.divers, build.divers.modifier, 'GoPro'],
    ['modifier puis remplacer', build.divers.modifier, quad.remplacer.divers, ''],
  ])('divers d’un quad, %s', async (_, premier, second, attendu) => {
    const { saisi, revenir } = await surDeux(leQuad(), [/GoPro/], premier, second);
    expect(saisi).toBe(attendu);
    await revenir();
  });
});

describe('même page déjà ouverte plus bas : rien ne se perd, chaque retour montre la précédente', () => {
  const suivre = async (depart: string, etapes: [string | RegExp, string][]) => {
    const rendu = await ouvrirEcran(depart);
    const chemins = [rendu.getPathname()];
    for (const [nom, vers] of etapes) {
      await fireEvent.press(await bouton(nom));
      await waitFor(() => expect(rendu.getPathname()).toBe(vers));
      chemins.push(vers);
    }
    return { rendu, chemins };
  };

  it('résultats d’Alpha, comparaison, résultats de Bravo, puis nouvelle comparaison', async () => {
    const autre = `/build/${ids.autre}`;
    const { rendu, chemins } = await suivre(`${leBuild()}/resultats`, [
      [build.comparer, `${leBuild()}/comparer`],
      [/^Bravo, /, `${leBuild()}/comparer/${ids.autre}`],
      ['Voir ce build : Bravo', `${autre}/resultats`],
      [build.comparer, `${autre}/comparer`],
      [/^Alpha, /, `${autre}/comparer/${ids.build}`],
      ['Voir ce build : Alpha', `${leBuild()}/resultats`],
    ]);
    // Une page par étape, sauf le choix du build : la comparaison prend sa place.
    const attendus = chemins.slice(0, -1).filter((chemin) => !chemin.endsWith('/comparer')).reverse();
    const vus: string[] = [];
    for (let n = 0; n < attendus.length; n++) {
      await act(async () => router.back());
      vus.push(rendu.getPathname());
    }
    expect(vus).toEqual(attendus);
  });

  it('délai de rappel déjà ouvert dans Plus, rouvert depuis Batteries : une page, un retour', async () => {
    await delaiIllisible();
    const { rendu } = await suivre('/plus', [[debut(bat.rappel.reglage), '/plus/rappel']]);
    await act(async () => router.navigate('/batteries'));
    await fireEvent.press(await bouton(bat.rappel['reglage.choisir']));
    await waitFor(() => expect(rendu.getPathname()).toBe('/plus/rappel'));
    await fireEvent.press(await bouton(fr.reglages.titre));
    await waitFor(() => expect(rendu.getPathname()).toBe('/plus'));
  });
});
