/** Revue du 029 : état changé écran ouvert, alerte qui suit les pièces, associations, case bleue, et saisies gardées au retour dans l'appli. */
import { router } from 'expo-router';
import { act, fireEvent, screen } from 'expo-router/testing-library';
import { render } from '@testing-library/react-native';
import { AppState, Dimensions, type AppStateStatus } from 'react-native';

import type { Role } from '@/donnees/types';
import type { EtatBatterie } from '@/domaine/modele/batterie';
import fr from '@/i18n/fr.json';
import { validerBuild } from '@/quads/validation';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';
import { LigneCase } from '@/ui/composants/Ligne';
import { ThemeAtelier } from '@/ui/theme';
import { JETONS } from '@/ui/theme/jetons';

import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { ouvrirEcran, passerDelaiAnnuler, prechargerAppli, styleDe } from './lancer-appli';

let mockApparence: string | null = null;
jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: (cle: string) => (/apparence/i.test(cle) ? mockApparence : null), setItemSync: () => {}, removeItemSync: () => {} },
}));

const { quad: textes, bat, build, cal } = fr;
const PIECES: [Role, string][] = [
  ['moteur', 'moteur-iflight-xing2-2207-1855kv'],
  ['fc', 'fc-speedybee-f405-v4-30x30'],
  ['esc', 'esc-speedybee-bls-55a-30x30'],
  ['vtx', 'vtx-speedybee-tx-ultra'],
  ['batterie', 'batterie-tattu-r-line-v6-6s-1300-160c-st'],
];
let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let id: string;
let ecoutes: jest.SpyInstance;

const visible = (texte: string | RegExp) => screen.queryAllByText(texte).length > 0;
const bouton = async (name: string | RegExp) => (await screen.findAllByRole('button', { name })).at(-1)!;
const appuyer = async (name: string | RegExp) => fireEvent.press(await bouton(name));
const calmer = () => act(async () => {});
const numeros = () =>
  screen.queryAllByLabelText(/^Batterie B-\d+,/).map((e) => /B-\d+/.exec(String(e.props.accessibilityLabel))![0]);
const numerosCoches = () =>
  screen.getAllByRole('checkbox', { checked: true }).map((c) => /B-\d+/.exec(String(c.props.accessibilityLabel))![0]);
const creerQuad = async (nom: string) => {
  const { id: idBuild } = await donnees.depots.builds.creer({ nom });
  for (const [role, ref_id] of PIECES) await donnees.depots.builds.poserPiece(idBuild, { role, ref_type: 'catalogue', ref_id, quantite: 1 });
  return (await validerBuild(donnees.depots, idBuild, { nom, date_construction: '2026-01-01' }))!;
};
const CODES = 'ABCDEFGHJKMNPQRSTUVW';
const creer = async (n: number, s = 6) =>
  (await donnees.depots.batteries.creer({ numero: `B-${String(n).padStart(2, '0')}`, code: `BATTAAA${CODES[n]}`, s, capacite_mah: 1300, chimie: 'lipo' })).id;
const associer = async (n: number, s = 6) => {
  const batterie = await creer(n, s);
  await donnees.depots.batteriesQuads.associer(batterie, id);
  return batterie;
};
const abimerEtat = async (batterie: string) => {
  await donnees.base.executerScript('PRAGMA ignore_check_constraints = ON');
  await donnees.base.executer("UPDATE batterie SET etat = 'bizarre' WHERE id = ?", [batterie]);
  await donnees.base.executerScript('PRAGMA ignore_check_constraints = OFF');
};
const changerEtat = (batterie: string, etat: EtatBatterie) => donnees.depots.batteries.changerEtat(batterie, etat);
const liees = async (quad: string) => [...(await donnees.depots.batteriesQuads.idsDuQuad(quad))].sort();
/** L'appli passe derrière une autre, puis revient. */
const allerRetour = async () => {
  for (const etat of ['background', 'active'] satisfies AppStateStatus[]) {
    await act(async () => ecoutes.mock.calls.slice().forEach(([, ecouter]) => (ecouter as (e: AppStateStatus) => void)(etat)));
    await calmer();
  }
};

prechargerAppli('/atelier', '/batteries');
beforeEach(async () => {
  mockApparence = null;
  donnees = await nouvelleBase();
  Dimensions.set({ window: { width: 412, height: 2000, scale: 2, fontScale: 1 } });
  ecoutes = jest.spyOn(AppState, 'addEventListener').mockClear().mockImplementation(() => ({ remove: () => {} }) as never);
  id = await creerQuad('Hibou');
});
afterEach(() => jest.restoreAllMocks());

describe('batterie à écarter pendant que l’écran est ouvert', () => {
  const CHANGEMENTS: [string, (b: string) => Promise<unknown>][] = [
    ['gonflée', (b) => changerEtat(b, 'gonflee')],
    ['retirée', (b) => changerEtat(b, 'retiree')],
    ['à l’état illisible', abimerEtat],
  ];

  it.each(CHANGEMENTS)('%s : au retour dans l’appli, sans appui, elle passe dans « Déjà sur ce quad » ; le lien reste', async (_nom, changer) => {
    const batterie = await associer(1);
    await creer(2);
    await ouvrirEcran(`/quad/${id}/batteries/choisir`);
    expect(await screen.findAllByRole('checkbox')).toHaveLength(2);
    await changer(batterie);
    await allerRetour();
    // Depuis le 056 : montrée pour être enlevée, plus parmi celles à ajouter.
    expect(visible(textes.batteries.deja)).toBe(true);
    expect(numerosCoches()).toEqual(['B-01']);
    expect(await liees(id)).toEqual([batterie]);
  });

  it('huit associées, la dernière notée gonflée dans sa fiche : en tête au retour, sur la fiche et sur la page complète', async () => {
    for (let n = 1; n <= 8; n += 1) await associer(n);
    const derniere = (await donnees.depots.batteries.lister()).lignes.find(({ numero }) => numero === 'B-08')!.id;
    await ouvrirEcran(`/quad/${id}`);
    await bouton(textes.menu.a11y);
    expect(numeros()).not.toContain('B-08');
    await appuyer('Toutes les batteries (8)');
    await screen.findAllByRole('button', { name: /^Batterie B-08,/ });
    await appuyer(/^Batterie B-08,/);
    await screen.findByRole('header', { name: 'B-08' });
    await changerEtat(derniere, 'gonflee');
    await act(async () => router.back());
    await calmer();
    expect(numeros()[0]).toBe('B-08');
    await act(async () => router.back());
    await bouton(textes.menu.a11y);
    await calmer();
    expect(numeros()).toEqual(['B-08', 'B-01', 'B-02', 'B-03', 'B-04']);
    expect(visible(bat.etat['gonflee.badge'])).toBe(true);
  });
});

describe('l’alerte suit les pièces montées', () => {
  it('ESC retiré : « Non vérifié » ; « Annuler » : plus rien', async () => {
    await associer(1);
    await ouvrirEcran(`/quad/${id}`);
    await appuyer(/^ESC, /);
    await appuyer(textes.piece.retirer);
    await bouton(textes.menu.a11y);
    await calmer();
    expect(visible(cal.niveau.non_verifie)).toBe(true);
    expect(visible(cal.elements.non_verifie)).toBe(true);
    passerDelaiAnnuler();
    await appuyer(/^Annuler/);
    await calmer();
    expect(visible(cal.elements.non_verifie)).toBe(false);
  });

  it('poids corrigé sur la fiche, pièce corrigée dans le catalogue : l’alerte reste celle de la copie', async () => {
    await associer(1, 8);
    const esc = (await donnees.depots.quads.listerPieces(id)).lignes.find(({ role }) => role === 'esc')!;
    await ouvrirEcran(`/quad/${id}`);
    await bouton(textes.menu.a11y);
    const alertes = () => screen.getAllByText(/^Ta batterie 8S dépasse/).map((e) => String(e.props.children));
    const avant = alertes();
    expect(avant.length).toBeGreaterThan(1);
    await donnees.depots.quads.corrigerPiece(esc.id, { poids_g: 9 });
    await donnees.depots.piecesPerso.enregistrerCorrection({
      id_catalogue_origine: 'esc-speedybee-bls-55a-30x30', categorie: 'esc', nom: 'BLS 55A', marque: null, poids_g: null, prix_centimes: null, caracteristiques: { s_max: 12 },
    } as never);
    await allerRetour();
    expect(alertes()).toEqual(avant);
  });
});

it('sauvegarde et import : même batterie sur deux quads, gonflée et retirée gardées, une suppression ne touche que ses liens', async () => {
  const autre = await creerQuad('Chouette');
  const [a, b, c] = [await associer(1), await associer(2), await associer(3)];
  await donnees.depots.batteriesQuads.associer(a, autre);
  await donnees.depots.batteriesQuads.associer(b, autre);
  await changerEtat(b, 'gonflee');
  await changerEtat(c, 'retiree');
  const { contenu } = await exporterSauvegarde(donnees.depots, {
    versionAppli: '0.1.0', versionCatalogue: 'x', exporteLe: '2026-12-26T10:00:00.000Z', photos: new Map(), momentLocal: { jour: 20_813, heure_ms: 0 },
  });
  donnees = await nouvelleBase();
  const analyse = analyserSauvegarde(contenu);
  if (!analyse.valide) throw new Error(analyse.refus);
  await importerSauvegarde(donnees.depots, analyse, { cheminsPhotos: new Map(), maintenant: '2026-12-26T11:00:00.000Z' });
  expect(await liees(id)).toEqual([a, b, c].sort());
  expect(await liees(autre)).toEqual([a, b].sort());
  await donnees.depots.batteries.supprimer(a);
  expect(await liees(autre)).toEqual([b]);
  await donnees.depots.quads.supprimer(id);
  expect(await liees(autre)).toEqual([b]);
  expect((await donnees.depots.batteries.lister()).lignes).toHaveLength(2);
});

it.each(['nuit', 'terrain'] as const)('case cochée, %s : fond et contour bleus, coche lisible ; vide : contour seul', async (apparence) => {
  mockApparence = apparence;
  await render(
    <>
      <LigneCase libelle="A" cochee onChange={() => {}} />
      <LigneCase libelle="B" detail="6S" cochee onChange={() => {}} />
      <LigneCase libelle="C" cochee={false} onChange={() => {}} />
    </>,
    { wrapper: ThemeAtelier },
  );
  const { couleurs } = JETONS[apparence];
  const [a, b, c] = screen.getAllByRole('checkbox');
  const cadre = (ligne: typeof a, rang: number) => styleDe(ligne.children[rang] as typeof a);
  for (const style of [cadre(a, 1), cadre(b, 0)]) expect(style).toMatchObject({ backgroundColor: couleurs.accent, borderColor: couleurs.accent });
  expect(cadre(c, 1)).toMatchObject({ borderColor: couleurs.bordure });
  expect(cadre(c, 1).backgroundColor).toBeUndefined();
  for (const icone of screen.getAllByTestId('icone', { includeHiddenElements: true })) {
    expect(JSON.stringify(icone.children.map((e) => (typeof e === 'string' ? e : styleDe(e))))).toContain(couleurs.surAccent);
  }
});

describe('saisie en cours, l’appli passe derrière et revient', () => {
  const champ = (nom: string) => screen.findByLabelText(new RegExp(`^${nom}(, .*)?$`));
  const lien = (suite: string) => `/quad/${id}/${suite}`;
  const SAISIES: [string, () => Promise<string>, string, string][] = [
    ['note', async () => lien('notes'), textes.notes.titre, 'Vis à resserrer'],
    ['poids pesé', async () => lien('pesee'), textes.pesee.champ, '512'],
    ['divers', async () => lien('divers'), build.divers.poids, '7'],
    ['correction', async () => lien(`corriger/${(await donnees.depots.quads.listerPieces(id)).lignes.find(({ role }) => role === 'esc')!.id}`), 'Poids', '31'],
  ];
  it.each(SAISIES.flatMap(([nom, ...suite]) => [false, true].map((panne) => [nom, panne, ...suite] as const)))(
    '%s, relecture en panne = %s : rien n’est perdu',
    async (_nom, panne, adresse, libelle, valeur) => {
      await ouvrirEcran(await adresse());
      await fireEvent.changeText(await champ(libelle), valeur);
      mettreEnPanne(panne);
      await allerRetour();
      expect((await champ(libelle)).props.value).toBe(valeur);
      mettreEnPanne(false);
    },
  );

  const renommer = async (panne: boolean) => {
    await ouvrirEcran(`/quad/${id}`);
    await appuyer(textes.menu.a11y);
    await appuyer(build.menu.renommer);
    await fireEvent.changeText(await champ(textes.champ.nom), 'Hibou grand');
    mettreEnPanne(panne);
    await allerRetour();
    mettreEnPanne(false);
    expect((await champ(textes.champ.nom)).props.value).toBe('Hibou grand');
  };
  it('nom du quad : gardé', () => renommer(false));
  // Revue du 029, point 1 : la fiche entière laisse la place à l'erreur. Remettre `it` une fois corrigé.
  it.failing('nom du quad, relecture en panne : gardé', () => renommer(true));

  it('nom d’un quad à valider : gardé', async () => {
    const { id: idBuild } = await donnees.depots.builds.creer({ nom: 'B' });
    await ouvrirEcran(`/build/${idBuild}/valider`);
    await fireEvent.changeText(await champ(textes.champ.nom), 'Mon quad');
    await allerRetour();
    expect((await champ(textes.champ.nom)).props.value).toBe('Mon quad');
  });

  it('recherche d’une pièce de remplacement : gardée', async () => {
    await ouvrirEcran(lien('choisir/esc'));
    const recherche = await champ(fr.cat.recherche);
    await fireEvent.changeText(recherche, 'BLS');
    await allerRetour();
    expect((await champ(fr.cat.recherche)).props.value).toBe('BLS');
  });
});

it('quad supprimé pendant le choix : retour à la liste, sans planter', async () => {
  await creer(1);
  await ouvrirEcran(`/quad/${id}/batteries/choisir`);
  await screen.findAllByRole('checkbox');
  await donnees.depots.quads.supprimer(id);
  await allerRetour();
  expect(await screen.findByText(fr.atelier.liste.vide)).toBeTruthy();
});
