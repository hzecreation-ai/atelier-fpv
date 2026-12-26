/** Revue du ticket 017 : vraies pièces du catalogue tirées au hasard, comparées au moteur sans passer par la préparation. */
import { render } from '@testing-library/react-native';
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import { chargerCatalogue } from '@/catalogue/chargeur';
import { CATEGORIES } from '@/catalogue/schema';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { MessageControle, ResultatControle } from '@/domaine/compatibilite/resultat';
import type { Role } from '@/donnees/types';
import { i18n } from '@/i18n';
import fr from '@/i18n/fr.json';
import { traduireMessage } from '@/i18n/messages';
import { lireBuildPret, type BuildPret } from '@/pieces';
import { BlocCompatibilite } from '@/ui/builds/BlocCompatibilite';
import { preparerCompatibilite } from '@/ui/builds/compatibilite';
import { JETONS, ThemeAtelier } from '@/ui/theme';

import { enEspacesSimples } from '../jeux/textes';
import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli, styleDe } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));

const { cal, build: textesBuild } = fr;
const MOTS = { rouge: 'Bloquant probable', orange: 'À vérifier', non_verifie: 'Non vérifié' } as const;
const RISQUE = /risque|surchauff|chauffer|gonfler|cass(?:e|er)\b|peut ne pas entrer|trop large|ne touchent rien|ne correspondent pas/i;
const VERT = JETONS.nuit.couleurs.vert;

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let graine = 17;
/** Mulberry32 : un simple produit se répète vite et ne tire que quelques formes de build. */
const hasard = (n: number) => {
  graine = (graine + 0x6d2b79f5) | 0;
  let x = Math.imul(graine ^ (graine >>> 15), 1 | graine);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return Math.floor((((x ^ (x >>> 14)) >>> 0) / 2 ** 32) * n);
};
const { pieces } = chargerCatalogue();

/** Build aux pièces tirées au hasard : `absentes` rôles sur 24 vides en moyenne, d'autres introuvables, ou en plusieurs exemplaires. */
async function tirer(absentes = 1): Promise<string> {
  const { id } = await donnees.depots.builds.creer({ nom: 'Essai', style_vol: 'freestyle' });
  for (const role of CATEGORIES) {
    const sort = hasard(24);
    if (sort < absentes) continue;
    const choix = pieces.filter(({ categorie }) => categorie === role);
    const ref_id = sort === 23 ? 'disparue' : choix[hasard(choix.length)].id;
    const quantite = role === 'batterie' && hasard(10) === 0 ? 2 : 1;
    await donnees.depots.builds.poserPiece(id, { role: role as Role, ref_type: 'catalogue', ref_id, quantite });
  }
  return id;
}

const texteDe = (noeud: unknown): string =>
  typeof noeud === 'string' ? noeud : Array.isArray(noeud) ? noeud.map(texteDe).join('') : texteDe((noeud as { children?: unknown })?.children ?? '');
const elements = () => screen.queryAllByText(/./);
const lignes = () => elements().map((e) => enEspacesSimples(texteDe(e.children)));
const boutons = () => screen.queryAllByRole('button');
const lectures = () => screen.queryAllByLabelText(/./).map((e) => enEspacesSimples(String(e.props.accessibilityLabel)));
const texte = (message: MessageControle) => enEspacesSimples(traduireMessage(i18n.t, message));
const phrases = (t: string) => t.split(/(?<=[.!?]) /);

/** Rappel attendu, recompté depuis le moteur. */
function rappelAttendu(resultats: readonly ResultatControle[], introuvables: readonly string[]) {
  const nombre = (niveau: string) => resultats.filter((r) => r.niveau === niveau).length;
  if (nombre('rouge') > 0) return `${nombre('rouge')} ${nombre('rouge') > 1 ? 'bloquants probables' : 'bloquant probable'}`;
  if (nombre('orange') > 0) return `${nombre('orange')} à vérifier`;
  const gris = resultats.filter(
    ({ niveau, manquants }) =>
      niveau === 'non_verifie' && (manquants.length === 0 || manquants.some((m) => m.donnee !== 'piece' || introuvables.includes(m.role))),
  ).length;
  return gris === 0 ? undefined : `${gris} ${gris > 1 ? 'non vérifiés' : 'non vérifié'}`;
}

/** Compléments du moteur absents de l'écran, tout déplié : contrôle et clé. */
const perdus: string[] = [];

async function verifier(pret: BuildPret) {
  const resultats = controlerCompatibilite(pret.build);
  await render(<BlocCompatibilite compatibilite={preparerCompatibilite(pret)} />, { wrapper: ThemeAtelier });
  const ok = resultats.filter(({ niveau }) => niveau === 'ok');

  // Un seul texte vert : le compte exact des OK. Un seul libellé lu dit « OK ».
  const verts = elements().filter((e) => styleDe(e).color === VERT).map((e) => enEspacesSimples(texteDe(e.children)));
  const compteOk = ok.length === 0 ? [] : [`${ok.length} ${ok.length > 1 ? 'contrôles' : 'contrôle'} OK`];
  expect(verts).toEqual(compteOk);
  expect(lectures().filter((l) => /\bOK\b/.test(l))).toEqual(compteOk);

  // Tout replié : chaque phrase de risque reste écrite, et lue.
  for (const bouton of boutons().filter((b) => b.props.accessibilityState?.expanded)) await fireEvent.press(bouton);
  const [replie, lu] = [lignes().join('\n'), lectures().join('\n')];
  for (const { niveau, message, complements } of resultats) {
    if (niveau !== 'rouge' && niveau !== 'orange' && message.cle !== 'cal.decharge.proche') continue;
    for (const phrase of [message, ...complements].flatMap((m) => phrases(texte(m))).filter((p) => RISQUE.test(p))) {
      expect(replie).toContain(phrase);
      expect(lu).toContain(phrase);
    }
    if (message.cle === 'cal.decharge.insuffisante' || message.cle === 'cal.decharge.proche') expect(replie).toContain(texte(message));
  }

  // Tout déplié : chaque contrôle une fois, sous son niveau, avec tout son texte.
  for (const bouton of boutons()) await fireEvent.press(bouton);
  const deplie = lignes();
  const debutOk = compteOk.length > 0 ? deplie.indexOf(compteOk[0]) : deplie.length;
  const kv = pret.lignes.find(({ ligne }) => ligne.role === 'moteur')?.prete?.piece.caracteristiques as { kv?: number } | undefined;
  for (const { controle, niveau, message, complements } of resultats) {
    const sujet = enEspacesSimples(
      controle !== 'kv' ? cal.sujet[controle] : kv?.kv ? i18n.t('cal.sujet.kv', { kv: kv.kv }) : cal.sujet.kv_inconnu,
    );
    const places = deplie.flatMap((l, i) => (l === sujet ? [i] : []));
    expect([sujet, places.length]).toEqual([sujet, 1]);
    expect([sujet, places[0] > debutOk]).toEqual([sujet, niveau === 'ok']);
    if (niveau === 'ok') {
      expect(deplie[places[0] + 1]).toBe(texte(message));
    } else if (deplie[places[0] - 1] === MOTS[niveau]) {
      for (const phrase of phrases(texte(message))) expect(deplie.join('\n')).toContain(phrase);
    } else {
      expect([sujet, niveau, deplie[places[0] + 1]]).toEqual([sujet, 'non_verifie', expect.stringMatching(/ : pièce non choisie$/)]);
    }
    for (const complement of complements) {
      if (!phrases(texte(complement)).every((phrase) => deplie.join('\n').includes(phrase))) perdus.push(`${niveau} ${complement.cle}`);
    }
  }

  // Une remarque est écrite et lue une seule fois, sous-ligne dépliée comprise.
  const remarques = lectures().filter((l) => l.startsWith('Remarque : '));
  expect(new Set(remarques).size).toBe(remarques.length);
  expect(deplie.filter((l) => l.startsWith('Remarque : '))).toHaveLength(remarques.length);
  await screen.unmount();
  return resultats;
}

prechargerAppli('/builds');
beforeEach(async () => {
  donnees = await nouvelleBase();
});

it('200 builds tirés au hasard : chaque résultat du moteur une fois, risque visible, un non vérifié jamais vert ni OK', async () => {
  const vus = new Set<string>();
  for (let i = 0; i < 200; i += 1) {
    const pret = (await lireBuildPret(donnees.depots, await tirer()))!;
    for (const { controle, niveau } of await verifier(pret)) vus.add(`${controle} ${niveau}`);
  }
  // Le tirage doit avoir montré chaque niveau de presque tous les contrôles, sinon il ne prouve rien.
  expect(vus.size).toBeGreaterThanOrEqual(24);
  // Seul tu : le complément qui répète « châssis : pièce non choisie ».
  expect(perdus.filter((perdu) => perdu !== 'non_verifie cal.camera.non_verifie')).toEqual([]);
}, 180_000);

it('200 builds à moitié vides : rien n’est tu, sauf la caméra qui répète la pièce à choisir', async () => {
  perdus.length = 0;
  let remarques = 0;
  const formes = new Set<string>();
  for (let i = 0; i < 200; i += 1) {
    const pret = (await lireBuildPret(donnees.depots, await tirer(12)))!;
    await verifier(pret);
    formes.add(pret.lignes.map(({ ligne }) => ligne.role).join());
    const { enAttente } = preparerCompatibilite(pret);
    remarques += enAttente.flatMap(({ complements }) => complements).filter(({ cle }) => cle !== 'cal.camera.non_verifie').length;
  }
  expect(formes.size).toBeGreaterThan(100); // tirage varié
  expect(remarques).toBeGreaterThan(0);
  expect(perdus.filter((perdu) => perdu !== 'non_verifie cal.camera.non_verifie')).toEqual([]);
}, 180_000);

describe.each<[string, Partial<Record<Role, string>>, string, RegExp, string]>([
  ['VTX qui ne se fixe pas, ESC pas encore choisi', {
    chassis: 'chassis-tbs-source-one-v6-5po', fc: 'fc-speedybee-f405-v4-30x30', vtx: 'vtx-iflight-blitz-whoop-1-6w',
  }, 'Fixation du FC et de l\'ESC', /^Les trous du VTX « .*vérifie qu'il a sa place\.$/, 'esc-speedybee-bls-55a-30x30'],
  ['LiHV trop haute pour le VTX, ESC et FC pas encore choisis', {
    batterie: 'batterie-geprc-6s-lihv-1550-60c', vtx: 'vtx-walksnail-avatar-gt-2w',
  }, 'Tension de la batterie', /^Si ta batterie est une LiHV.*\.$/, 'esc-speedybee-bls-55a-30x30'],
])('contrôle en attente d’une pièce : sa remarque reste lisible (%s)', (_nom, choix, sujet, remarque, esc) => {
  const titre = `Remarque : ${sujet}`;
  const montrer = async (ajout: Partial<Record<Role, string>> = {}) => {
    const { id } = await donnees.depots.builds.creer({ nom: 'Essai', style_vol: 'freestyle' });
    for (const [role, ref_id] of Object.entries({ ...choix, ...ajout })) {
      await donnees.depots.builds.poserPiece(id, { role: role as Role, ref_type: 'catalogue', ref_id, quantite: 1 });
    }
    const compatibilite = preparerCompatibilite((await lireBuildPret(donnees.depots, id))!);
    await render(<BlocCompatibilite compatibilite={compatibilite} />, { wrapper: ThemeAtelier });
    return compatibilite;
  };
  const remarques = () => lignes().filter((ligne) => remarque.test(ligne));

  it('sous la ligne grise, avant les OK, sans appui ; une seule fois, repliée ou dépliée', async () => {
    await montrer();
    const places = () => {
      const l = lignes();
      const [grise, ok] = [/non vérifiés?$/, /OK$/].map((motif) => l.findIndex((ligne) => motif.test(ligne)));
      return { titre: l.indexOf(titre), grise, ok: ok === -1 ? l.length : ok, suite: l[l.indexOf(titre) + 1] };
    };
    for (let i = 0; i < 2; i += 1) {
      const { titre: place, grise, ok, suite } = places();
      expect([grise < place, place < ok]).toEqual([true, true]);
      expect(suite).toMatch(remarque);
      expect([remarques().length, lignes().filter((l) => l === titre).length]).toEqual([1, 1]);
      await fireEvent.press(boutons()[0]);
    }
    expect(lectures().filter((l) => l.startsWith(`${titre}. `) && remarque.test(l.slice(titre.length + 2)))).toHaveLength(1);
  });

  it('ne change ni les comptes ni le rappel', async () => {
    const compatibilite = await montrer();
    const { enAttente, ok, rappel } = compatibilite;
    expect(rappel).toBeUndefined();
    const attendus = lignes().filter((l) => /^\d/.test(l));
    await screen.unmount();
    const nue = { ...compatibilite, enAttente: enAttente.map((c) => ({ ...c, complements: [] })) };
    await render(<BlocCompatibilite compatibilite={nue} />, { wrapper: ThemeAtelier });
    expect(lignes().filter((l) => /^\d/.test(l))).toEqual(attendus);
    expect(remarques()).toEqual([]);
    expect(enAttente.length + ok.length).toBe(8);
  });

  it('suit son contrôle une fois l’ESC choisi, sans se répéter', async () => {
    await montrer({ esc, fc: 'fc-speedybee-f405-v4-30x30' });
    expect(lignes().join('\n').split(/Les trous du VTX|Si ta batterie est une LiHV/)).toHaveLength(2);
  });
});

it('ni châssis ni caméra : aucune remarque sous la ligne grise', async () => {
  const { id } = await donnees.depots.builds.creer({ nom: 'Essai', style_vol: 'freestyle' });
  await donnees.depots.builds.poserPiece(id, { role: 'fc', ref_type: 'catalogue', ref_id: 'fc-speedybee-f405-v4-30x30', quantite: 1 });
  const compatibilite = preparerCompatibilite((await lireBuildPret(donnees.depots, id))!);
  expect(compatibilite.enAttente.flatMap(({ complements }) => complements.map(({ cle }) => cle))).toEqual(['cal.camera.non_verifie']);
  await render(<BlocCompatibilite compatibilite={compatibilite} />, { wrapper: ThemeAtelier });
  expect(lignes().join('\n')).not.toMatch(/Remarque|Donnée manquante/);
});

it('12 builds tirés au hasard : le même rappel, au compte exact, sous le nom et dans le résumé', async () => {
  const vus = new Set<string | undefined>();
  for (let i = 0; i < 12; i += 1) {
    const id = await tirer();
    const pret = (await lireBuildPret(donnees.depots, id))!;
    const attendu = rappelAttendu(controlerCompatibilite(pret.build), pret.introuvables);
    vus.add(attendu);
    const rappels = () => lignes().filter((l) => /^\d+ (bloquants? probables?|à vérifier|non vérifiés?)$/.test(l));
    await ouvrirEcran(`/build/${id}`);
    await screen.findByRole('button', { name: textesBuild.resultats });
    expect(rappels()).toEqual(attendu === undefined ? [] : [attendu]);
    await screen.unmount();
    await renderRouter('./app', { initialUrl: `/build/${id}/resultats` });
    await screen.findByText(cal.alertes.titre);
    expect(rappels()).toEqual(attendu === undefined ? [] : [attendu]);
    await screen.unmount();
  }
  expect(vus.size).toBeGreaterThan(1);
}, 120_000);

it('build sans pièce : ni alerte, ni OK, ni rappel', async () => {
  const { id } = await donnees.depots.builds.creer({ nom: 'Essai', style_vol: 'freestyle' });
  const pret = (await lireBuildPret(donnees.depots, id))!;
  expect(preparerCompatibilite(pret)).toMatchObject({ lignes: [], ok: [], rappel: undefined });
});

it('une pièce change sous l’écran : une alerte devenue rouge s’ouvre, une ligne inchangée garde son état', async () => {
  const { id } = await donnees.depots.builds.creer({ nom: 'Essai', style_vol: 'freestyle' });
  const poser = (role: Role, ref_id: string) =>
    donnees.depots.builds.poserPiece(id, { role, ref_type: 'catalogue', ref_id, quantite: 1 });
  await poser('chassis', 'chassis-geprc-vapor-d5');
  await poser('moteur', 'moteur-iflight-xing2-2207-1855kv');
  await poser('helice', 'helice-gemfan-hurricane-mck-51466-3');
  await poser('batterie', 'batterie-tattu-r-line-v6-6s-1300-160c-st');
  await poser('fc', 'fc-speedybee-f405-v4-30x30');
  await poser('esc', 'esc-jhemcu-em-40a-4-en-1');
  const bloc = async () => <BlocCompatibilite compatibilite={preparerCompatibilite((await lireBuildPret(donnees.depots, id))!)} />;
  const rang = (debut: string) => boutons().find((b) => enEspacesSimples(String(b.props.accessibilityLabel)).startsWith(debut))!;
  await render(await bloc(), { wrapper: ThemeAtelier });
  expect(rang('Bloquant probable')).toBeUndefined();
  expect(lectures().filter((l) => l.startsWith('À vérifier, ESC et moteurs'))).toHaveLength(1);
  await fireEvent.press(rang('Non vérifié, Taille des hélices'));
  await poser('esc', 'esc-speedybee-bls-35a-mini-v2-4-en-1');
  await screen.rerender(await bloc());
  expect(rang('Bloquant probable, ESC et moteurs')).toBeExpanded();
  expect(rang('Non vérifié, Taille des hélices')).toBeExpanded();
  await fireEvent.press(rang('Bloquant probable, ESC et moteurs'));
  await poser('esc', 'esc-jhemcu-em-40a-4-en-1');
  await screen.rerender(await bloc());
  expect(rang('Bloquant probable')).toBeUndefined();
  await poser('esc', 'esc-speedybee-bls-35a-mini-v2-4-en-1');
  await screen.rerender(await bloc());
  expect(rang('Bloquant probable, ESC et moteurs')).toBeExpanded();
});
