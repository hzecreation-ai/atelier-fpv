/** « Mes batteries pour ce quad » (ticket 029), dans la vraie appli et sur une vraie base. */
import { act, fireEvent, screen } from 'expo-router/testing-library';
import { router } from 'expo-router';
import { AppState, Dimensions, type AppStateStatus } from 'react-native';

import type { NouvelleBatterie } from '@/donnees/depots/batteries';
import type { EtatBatterie } from '@/domaine/modele/batterie';
import type { Role } from '@/donnees/types';
import fr from '@/i18n/fr.json';
import { validerBuild } from '@/quads/validation';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';
import { JETONS } from '@/ui/theme/jetons';

import { enEspacesSimples } from '../jeux/textes';
import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, passerDelaiAnnuler, prechargerAppli, styleDe } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));

const { quad: textes, bat, cal, cat, commun } = fr;
const { batteries: ici } = textes;
const M4S = 'moteur-iflight-xing2-2207-2755kv';
const FREESTYLE: Partial<Record<Role, string>> = {
  chassis: 'chassis-tbs-source-one-v6-5po', moteur: 'moteur-iflight-xing2-2207-1855kv', helice: 'helice-gemfan-hurricane-mck-51466-3',
  fc: 'fc-speedybee-f405-v4-30x30', esc: 'esc-speedybee-bls-55a-30x30', batterie: 'batterie-tattu-r-line-v6-6s-1300-160c-st',
  camera: 'camera-foxeer-micro-toothless-3', vtx: 'vtx-speedybee-tx-ultra',
};

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let id: string;

const lectures = () => screen.queryAllByLabelText(/./).map((e) => enEspacesSimples(String(e.props.accessibilityLabel)));
const visible = (texte: string | RegExp) => screen.queryAllByText(texte).length > 0;
const bouton = async (name: string | RegExp) => (await screen.findAllByRole('button', { name })).at(-1)!;
const appuyer = async (name: string | RegExp) => fireEvent.press(await bouton(name));
const calmer = () => act(async () => {});
const creerQuad = async (pieces: Partial<Record<Role, string | undefined>> = {}, nom = 'Hibou') => {
  const { builds } = donnees.depots;
  const { id: idBuild } = await builds.creer({ nom });
  for (const [role, ref_id] of Object.entries({ ...FREESTYLE, ...pieces })) {
    if (ref_id) await builds.poserPiece(idBuild, { role: role as Role, ref_type: 'catalogue', ref_id, quantite: 1 });
  }
  return (await validerBuild(donnees.depots, idBuild, { nom, date_construction: '2026-01-01' }))!;
};
const LETTRES = 'ABCDEFGHJKMNPQRSTUVW';
let codes = 0;
const creer = async (numero: string, s = 6, plus: Partial<NouvelleBatterie> = {}) =>
  (await donnees.depots.batteries.creer({ numero, code: `BATTAA${LETTRES[Math.floor(++codes / 20) % 20]}${LETTRES[codes % 20]}`, s, capacite_mah: 1300, c: 100, chimie: 'lipo', ...plus })).id;
const associer = async (numero: string, s = 6, etat?: EtatBatterie, plus: Partial<NouvelleBatterie> = {}) => {
  const batterie = await creer(numero, s, plus);
  await donnees.depots.batteriesQuads.associer(batterie, id);
  if (etat) await donnees.depots.batteries.changerEtat(batterie, etat);
  return batterie;
};
const abimerEtat = async (batterie: string) => {
  await donnees.base.executerScript('PRAGMA ignore_check_constraints = ON');
  await donnees.base.executer("UPDATE batterie SET etat = 'bizarre' WHERE id = ?", [batterie]);
  await donnees.base.executerScript('PRAGMA ignore_check_constraints = OFF');
};
const liees = async (quad = id) => [...(await donnees.depots.batteriesQuads.idsDuQuad(quad))].sort();
const ouvrirFiche = async () => {
  await ouvrirEcran(`/quad/${id}`);
  await bouton(textes.menu.a11y);
};
const ouvrirChoix = async () => {
  await ouvrirEcran(`/quad/${id}/batteries/choisir`);
  await screen.findByRole('header', { name: ici.choisir });
};
/** Numéros des batteries montrées, dans l'ordre. */
const numeros = () => lectures().flatMap((l) => /^Batterie (B-\d+),/.exec(l)?.[1] ?? []);
const cases = () => screen.queryAllByRole('checkbox').map((c) => [/B-\d+/.exec(String(c.props.accessibilityLabel))![0], c.props.accessibilityState.checked]);
const cocher = async (numero: string) => {
  await fireEvent.press(screen.getByRole('checkbox', { name: new RegExp(`^Batterie ${numero},`) }));
  await calmer();
};
const TROP = /^Ta batterie 6S dépasse ce que « XING2 2207 2755KV » accepte \(.*4S.*\)\. Risque de surchauffe ou de casse\. Choisis/;

prechargerAppli('/batteries', '/atelier');
beforeEach(async () => {
  donnees = await nouvelleBase();
  Dimensions.set({ window: { width: 412, height: 2000, scale: 2, fontScale: 1 } });
  id = await creerQuad();
});
afterEach(() => jest.restoreAllMocks());

describe('fiche', () => {
  it('6S sur des moteurs 4S : « Bloquant probable » et la raison, sans appui ; l’association est gardée', async () => {
    id = await creerQuad({ moteur: M4S }, 'Quatre');
    const batterie = await associer('B-01');
    await ouvrirFiche();
    expect(visible(cal.niveau.rouge)).toBe(true);
    expect(visible(TROP)).toBe(true);
    expect(lectures().some((l) => l.startsWith('B-01, Bloquant probable. Ta batterie 6S dépasse'))).toBe(true);
    expect(visible(ici.controle)).toBe(true);
    expect(await liees()).toEqual([batterie]);
  });

  it('tout convient : ni alerte, ni vert, ni « compatible » ou « OK » ; ce qui est contrôlé est dit', async () => {
    await associer('B-01');
    await ouvrirFiche();
    expect(numeros()).toEqual(['B-01']);
    for (const mot of Object.values(cal.niveau)) expect(visible(mot)).toBe(false);
    expect(lectures().filter((l) => /^B-01./.test(l))).toEqual([]);
    expect(visible(/compatible|acceptent/i)).toBe(false);
    expect(screen.getAllByText(bat.etat.bonne)).toHaveLength(1);
    expect(visible(ici.controle)).toBe(true);
  });

  it('pas d’ESC : « Non vérifié », en gris, et ce qui manque', async () => {
    id = await creerQuad({ esc: undefined }, 'Sans ESC');
    await associer('B-01');
    await ouvrirFiche();
    expect(styleDe(screen.getByText(cal.niveau.non_verifie)).color).toBe(JETONS.nuit.couleurs.gris);
    expect(visible(cal.elements.non_verifie)).toBe(true);
    expect(visible(/^ESC : /)).toBe(true);
  });

  it('4S acceptée, batterie prévue en 6S : dit sans niveau', async () => {
    await associer('B-01', 4);
    await ouvrirFiche();
    expect(visible('4S, alors que la batterie prévue est en 6S.')).toBe(true);
    for (const mot of Object.values(cal.niveau)) expect(visible(mot)).toBe(false);
  });

  it('gonflée en tête avec son badge, puis état inconnu ; un appui ouvre la fiche de la batterie', async () => {
    await associer('B-01');
    await associer('B-02', 6, 'gonflee');
    await abimerEtat(await associer('B-03'));
    await associer('B-04', 6, 'retiree');
    await ouvrirFiche();
    expect(numeros()).toEqual(['B-02', 'B-03', 'B-01', 'B-04']);
    expect(visible(bat.etat['gonflee.badge'])).toBe(true);
    expect(visible(bat.etat['retiree.badge'])).toBe(true);
    expect(lectures()).toContain(`Batterie B-03, ${cal.niveau.orange}. ${ici.etat_inconnu}`);
    await appuyer(/^Batterie B-02,/);
    expect(await screen.findByRole('header', { name: 'B-02' })).toBeTruthy();
  });

  it('40 batteries : 5, puis « Toutes les batteries (40) » ; gonflée et mauvais S toujours là', async () => {
    for (let i = 1; i <= 38; i += 1) await associer(`B-${String(i).padStart(2, '0')}`);
    await associer('B-39', 6, 'gonflee');
    await associer('B-40', 8);
    await ouvrirFiche();
    expect(numeros()).toEqual(['B-39', 'B-40', 'B-01', 'B-02', 'B-03']);
    await appuyer('Toutes les batteries (40)');
    expect((await screen.findAllByRole('header', { name: ici.titre })).length).toBeGreaterThan(0);
    await calmer();
    expect(numeros().slice(0, 7)).toEqual(['B-39', 'B-40', 'B-01', 'B-02', 'B-03', 'B-04', 'B-05']);
  });

  it('moteurs remplacés dans l’appli : l’alerte apparaît ; « Annuler » l’enlève', async () => {
    await associer('B-01');
    await ouvrirFiche();
    expect(visible(cal.niveau.rouge)).toBe(false);
    await appuyer(/^Moteurs, /);
    await appuyer(textes.remplacer.moteur);
    await fireEvent.changeText(await screen.findByLabelText(new RegExp(`^${cat.recherche}(, .)?$`)), 'XING2 2207 2755');
    await appuyer(/^XING2 2207 2755KV/);
    await bouton(textes.menu.a11y);
    await calmer();
    expect(visible(TROP)).toBe(true);
    passerDelaiAnnuler();
    await appuyer(commun.annuler);
    await calmer();
    expect(visible(cal.niveau.rouge)).toBe(false);
    expect(numeros()).toEqual(['B-01']);
  });

  it('batterie notée gonflée pendant que l’appli est derrière : à jour au retour', async () => {
    const ecoutes = jest.spyOn(AppState, 'addEventListener').mockImplementation(() => ({ remove: () => {} }) as never);
    const batterie = await associer('B-01');
    await ouvrirFiche();
    await donnees.depots.batteries.changerEtat(batterie, 'gonflee');
    await act(async () => ecoutes.mock.calls.forEach(([, ecouter]) => (ecouter as (etat: AppStateStatus) => void)('active')));
    expect(visible(bat.etat['gonflee.badge'])).toBe(true);
  });

  it('aucune associée : phrase et choix ; aucune enregistrée : l’onglet Batteries', async () => {
    await ouvrirFiche();
    expect(visible(ici.aucune)).toBe(true);
    expect(visible(ici.choisir)).toBe(false);
    await fireEvent.press(screen.getByRole('link', { name: ici.aller }));
    expect(await screen.findByText(bat.liste.vide)).toBeTruthy();
    await screen.unmount();
    await creer('B-01');
    await ouvrirFiche();
    expect(visible(ici.vide)).toBe(true);
    expect(visible(ici.controle)).toBe(false);
    await appuyer(ici.choisir);
    await screen.findByText(ici.meme_s.replace('{{s}}', '6'));
    await cocher('B-01');
    await act(async () => router.back());
    await calmer();
    expect(numeros()).toEqual(['B-01']);
  });
});

describe('choix', () => {
  it('même S d’abord, puis « Autres » ; chaque appui est enregistré, cases bleues', async () => {
    const [b10, b2, b3] = [await creer('B-10'), await creer('B-2'), await creer('B-3', 4)];
    await ouvrirChoix();
    expect(screen.getAllByRole('header').map((h) => enEspacesSimples(String(h.props.children)))).toEqual([ici.choisir, '6S, comme la batterie prévue', ici.autres]);
    expect(cases()).toEqual([['B-2', false], ['B-10', false], ['B-3', false]]);
    await cocher('B-3');
    await cocher('B-10');
    await cocher('B-2');
    expect(await liees()).toEqual([b10, b2, b3].sort());
    await cocher('B-2');
    expect(await liees()).toEqual([b10, b3].sort());
    expect(cases()).toEqual([['B-2', false], ['B-10', true], ['B-3', true]]);
    const [, , ligne] = screen.getAllByRole('checkbox');
    expect(JSON.stringify(styleDe(ligne.children[0] as never))).toContain(JETONS.nuit.couleurs.accent);
    for (const c of screen.getAllByRole('checkbox')) expect(styleDe(c).minHeight).toBeGreaterThanOrEqual(56);
  });

  it('deux cases touchées avant toute écriture : les deux comptent', async () => {
    const attendues = [await creer('B-01'), await creer('B-02')].sort();
    await ouvrirChoix();
    const [a, b] = screen.getAllByRole('checkbox');
    await act(async () => {
      a.props.onClick();
      b.props.onClick();
    });
    await calmer();
    expect(await liees()).toEqual(attendues);
  });

  it('sans batterie prévue : une seule liste', async () => {
    id = await creerQuad({ batterie: undefined }, 'Sans batterie');
    await creer('B-01', 6);
    await creer('B-02', 4);
    await ouvrirChoix();
    expect(screen.getAllByRole('header')).toHaveLength(1);
    expect(cases()).toHaveLength(2);
  });

  describe('gonflée, retirée, état illisible', () => {
    const ECARTER: [string, (b: string) => Promise<unknown>][] = [
      ['gonflée', (b) => donnees.depots.batteries.changerEtat(b, 'gonflee')],
      ['retirée', (b) => donnees.depots.batteries.changerEtat(b, 'retiree')],
      ['à l’état illisible', abimerEtat],
    ];
    const titres = () => screen.getAllByRole('header').map((h) => enEspacesSimples(String(h.props.children)));

    it('déjà sur ce quad : premier groupe, cochées, avec leur état ; rien touché, liens gardés', async () => {
      const ids = [await associer('B-01', 6, 'retiree'), await associer('B-02'), await associer('B-03', 4, 'gonflee'), await associer('B-04')];
      await abimerEtat(ids[1]);
      await ouvrirChoix();
      expect(titres()).toEqual([ici.choisir, ici.deja, '6S, comme la batterie prévue']);
      expect(visible(ici.deja_aide)).toBe(true);
      expect(cases()).toEqual([['B-03', true], ['B-02', true], ['B-01', true], ['B-04', true]]);
      expect(lectures()).toContain(`Batterie B-02, ${cal.niveau.orange}, ${ici.etat_inconnu}`);
      expect(visible(bat.etat['gonflee.badge'])).toBe(true);
      expect(visible(bat.etat['retiree.badge'])).toBe(true);
      expect(visible(bat.liste.masquees.info)).toBe(false);
      expect(visible(/état illisible/)).toBe(false);
      await screen.unmount();
      expect(await liees()).toEqual([...ids].sort());
    });

    it('pas sur ce quad, même associées ailleurs : absentes, groupe compris ; c’est dit', async () => {
      const autre = await creerQuad({}, 'Chouette');
      for (const [i, [, ecarter]] of ECARTER.entries()) {
        const batterie = await creer(`B-0${i}`);
        await donnees.depots.batteriesQuads.associer(batterie, autre);
        await ecarter(batterie);
      }
      await ouvrirChoix();
      expect(cases()).toEqual([]);
      expect(visible(ici.deja)).toBe(false);
      expect(visible(bat.liste.masquees.info)).toBe(true);
      expect(visible(bat.lot.illisibles_one.replace('{{n}}', '1'))).toBe(true);
      expect(visible(ici.aucune)).toBe(false);
    });

    it.each(ECARTER)('%s : décochée, recochée, décochée ; écran rouvert, plus proposée ; cycles et autre quad intacts', async (_, ecarter) => {
      const batterie = await associer('B-01');
      const autre = await creerQuad({}, 'Chouette');
      await donnees.depots.batteriesQuads.associer(batterie, autre);
      await donnees.depots.cycles.ajouter(batterie);
      await ecarter(batterie);
      await ouvrirChoix();
      for (const attendu of [false, true, false]) {
        await cocher('B-01');
        expect(cases()).toEqual([['B-01', attendu]]);
        expect(await liees()).toEqual(attendu ? [batterie] : []);
      }
      await screen.unmount();
      await ouvrirChoix();
      expect(cases()).toEqual([]);
      expect(visible(ici.deja)).toBe(false);
      expect(await liees(autre)).toEqual([batterie]);
      expect(await donnees.depots.cycles.compter(batterie)).toBe(1);
    });

    it.each(ECARTER)('%s après avoir été décochée comme une autre : absente, jamais recochable', async (_, ecarter) => {
      const batterie = await associer('B-01');
      await ouvrirChoix();
      await cocher('B-01');
      await ecarter(batterie);
      await cocher('B-01');
      expect(cases()).toEqual([]);
      expect(await liees()).toEqual([]);
    });

    it('enlevée, puis de nouveau bonne : proposée comme les autres', async () => {
      const batterie = await associer('B-01', 6, 'gonflee');
      await ouvrirChoix();
      await cocher('B-01');
      expect(await donnees.depots.batteries.changerEtat(batterie, 'bonne', 'bat.etat.quitter_gonflee')).toBeNull();
      await cocher('B-01');
      expect(visible(ici.deja)).toBe(false);
      expect(cases()).toEqual([['B-01', true]]);
    });

    it('panne en l’enlevant : c’est dit, elle reste cochée', async () => {
      const batterie = await associer('B-01', 6, 'gonflee');
      await ouvrirChoix();
      jest.spyOn(donnees.depots.batteriesQuads, 'dissocier').mockRejectedValueOnce(new Error('disque plein'));
      await cocher('B-01');
      expect(visible(commun.erreur_enregistrement)).toBe(true);
      expect(cases()).toEqual([['B-01', true]]);
      expect(await liees()).toEqual([batterie]);
    });

    it('sans batterie prévue : celles à ajouter sont sous « Autres », pas sous « Déjà sur ce quad »', async () => {
      id = await creerQuad({ batterie: undefined }, 'Sans batterie');
      await associer('B-01', 6, 'gonflee');
      await creer('B-02');
      await ouvrirChoix();
      expect(titres()).toEqual([ici.choisir, ici.deja, ici.autres]);
    });
  });

  it.each<[string, (batterie: string) => Promise<unknown>]>([
    ['gonflée', (b) => donnees.depots.batteries.changerEtat(b, 'gonflee')],
    ['retirée', (b) => donnees.depots.batteries.changerEtat(b, 'retiree')],
    ['à l’état illisible', abimerEtat],
    ['supprimée', (b) => donnees.depots.batteries.supprimer(b)],
  ])('devenue %s pendant que l’écran est ouvert : l’appui n’associe rien, elle disparaît', async (_, changer) => {
    const batterie = await creer('B-01');
    await creer('B-02');
    await ouvrirChoix();
    await changer(batterie);
    await cocher('B-01');
    expect(await liees()).toEqual([]);
    expect(cases()).toEqual([['B-02', false]]);
    expect(visible(commun.erreur_enregistrement)).toBe(false);
  });

  it('panne : c’est dit, la case revient ; l’appui suivant marche', async () => {
    const batterie = await creer('B-01');
    await ouvrirChoix();
    jest.spyOn(donnees.depots.batteriesQuads, 'associer').mockRejectedValueOnce(new Error('disque plein'));
    await cocher('B-01');
    expect(visible(commun.erreur_enregistrement)).toBe(true);
    expect(cases()).toEqual([['B-01', false]]);
    await cocher('B-01');
    expect(visible(commun.erreur_enregistrement)).toBe(false);
    expect(await liees()).toEqual([batterie]);
  });
});

describe('associations gardées', () => {
  it('même batterie sur deux quads : retirée de l’un, elle reste sur l’autre, avec ses cycles', async () => {
    const batterie = await associer('B-01');
    await donnees.depots.cycles.ajouter(batterie);
    const autre = await creerQuad({}, 'Chouette');
    await donnees.depots.batteriesQuads.associer(batterie, autre);
    await ouvrirChoix();
    await cocher('B-01');
    expect(await liees()).toEqual([]);
    expect(await liees(autre)).toEqual([batterie]);
    expect(await donnees.depots.cycles.compter(batterie)).toBe(1);
  });

  it('quad supprimé : la batterie et ses autres quads restent ; batterie supprimée : le quad reste', async () => {
    const batterie = await associer('B-01');
    const autre = await creerQuad({}, 'Chouette');
    await donnees.depots.batteriesQuads.associer(batterie, autre);
    await donnees.depots.quads.supprimer(id);
    expect(await liees(autre)).toEqual([batterie]);
    expect(await donnees.depots.batteries.supprimer(batterie)).toBe('supprimee');
    expect(await liees(autre)).toEqual([]);
    id = autre;
    await ouvrirFiche();
    expect(visible(ici.aucune)).toBe(true);
  });

  it('sauvegarde puis import : mêmes batteries, gonflée comprise, même alerte', async () => {
    await associer('B-01', 6, 'gonflee');
    await associer('B-02', 8);
    const avant = await liees();
    const { contenu } = await exporterSauvegarde(donnees.depots, {
      versionAppli: '0.1.0', versionCatalogue: 'x', exporteLe: '2026-12-26T10:00:00.000Z', photos: new Map(), momentLocal: { jour: 20_813, heure_ms: 0 },
    });
    donnees = await nouvelleBase();
    const analyse = analyserSauvegarde(contenu);
    if (!analyse.valide) throw new Error(analyse.refus);
    expect([...analyse.dejaNotes, ...analyse.trouves]).toEqual([]);
    await importerSauvegarde(donnees.depots, analyse, { cheminsPhotos: new Map(), maintenant: '2026-12-26T11:00:00.000Z' });
    expect(await liees()).toEqual(avant);
    await ouvrirFiche();
    expect(numeros()).toEqual(['B-01', 'B-02']);
    expect(visible(cal.niveau.rouge)).toBe(true);
  });
});
