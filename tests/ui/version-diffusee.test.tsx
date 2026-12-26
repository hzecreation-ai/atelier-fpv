/**
 * Version diffusée simulée (tickets 019 et 060) : `__DEV__` faux et vrais interrupteurs de `src/fonctions.ts`. Elle montre
 * tout, sauf la démonstration. Si une fonction est cachée de nouveau, aucun écran n'y mène, et rien n'en parle hors des
 * textes connus de `SANS_VARIANTE`.
 */
import { router } from 'expo-router';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';

import { chargerCatalogue } from '@/catalogue/chargeur';
import type { Role } from '@/donnees/types';
import { VISIBLE_EN_VERSION_DIFFUSEE, type Fonction } from '@/fonctions';
import fr from '@/i18n/fr.json';
import { cleLicence, groupesLicences } from '@/licences';
import { ajouterPiece } from '@/pieces';
import { validerBuild } from '@/quads/validation';

import { enEspacesSimples } from '../jeux/textes';
import { nouvelleBase } from './donnees-appli';
import { lancerAppli, onglets, prechargerAppli } from './lancer-appli';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { readdirSync, readFileSync } = require('fs') as {
  readdirSync(chemin: string, options: { recursive: true; encoding: 'utf8' }): string[];
  readFileSync(chemin: string, format: 'utf8'): string;
};

/** Ce que l'appli demande au téléphone pour ses rappels. */
const mockRappels: string[] = [];
/** Pareil pour le rappel de sauvegarde, planifié à part (032). */
const mockRappelSauvegarde: string[] = [];
jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('@/rappels/planificateurExpo', () => {
  const creer = (journal: string[]) => {
    const noter = (nom: string, reponse: unknown) => async () => {
      journal.push(nom);
      return reponse;
    };
    return { estAutorise: noter('estAutorise', true), lister: noter('lister', []), annuler: noter('annuler', undefined), planifier: noter('planifier', undefined) };
  };
  return {
    CANAL_RAPPELS: 'rappels',
    planificateurExpo: creer(mockRappels),
    planificateurSauvegarde: creer(mockRappelSauvegarde),
  };
});
jest.mock('expo-camera', () => ({ CameraView: () => null, useCameraPermissions: () => [{ granted: true }, async () => {}, async () => {}] }));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));

const { bat, build, cal, cat, perso, quad, apropos, commun } = fr;
const TOUTES = Object.keys(VISIBLE_EN_VERSION_DIFFUSEE) as Fonction[];
/** La dernière est la vraie (060). Les autres : une ou plusieurs fonctions cachées de nouveau, dans l'ordre inverse de leur arrivée. */
const COMBINAISONS: Fonction[][] = [
  ['calculateur'],
  ['calculateur', 'atelier'],
  ['calculateur', 'atelier', 'batteries'],
  ['calculateur', 'atelier', 'batteries', 'sauvegarde'],
];
const PIECES: Partial<Record<Role, string>> = {
  chassis: 'chassis-tbs-source-one-v6-5po', moteur: 'moteur-iflight-xing2-2207-1855kv', helice: 'helice-gemfan-hurricane-mck-51466-3',
  fc: 'fc-speedybee-f405-v4-30x30', esc: 'esc-speedybee-bls-55a-30x30', batterie: 'batterie-tattu-r-line-v6-6s-1300-160c-st',
  camera: 'camera-foxeer-micro-toothless-3', vtx: 'vtx-speedybee-tx-ultra', recepteur: 'recepteur-geprc-elrs-nano',
};

/** Mots qui promettent une fonction. « ton quad », « ta batterie », « Quad : 5 pouces » parlent du build. */
const PROMESSES: Record<Fonction, RegExp> = {
  calculateur: /catalogue|\bbuilds?\b|comparer/i,
  atelier: /fiches? quad|en quad|(les|tes|des) quads|ton atelier|^Atelier$/im,
  batteries: /\brappels?\b|\bcycles?\b|\bQR\b|scann|en stockage|(tes|mes|aux|choisir les|toutes les) batteries|onglet batteries|(ajouter|supprimer) (une|la) batterie/i,
  sauvegarde: /sauvegard|importe|exporte/i,
};

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let ids: Record<'build' | 'autre' | 'quad' | 'montee' | 'batterie' | 'perso', string>;
const appuyer = async (name: string | RegExp) => fireEvent.press(await screen.findByRole('button', { name }));
const titre = (name: string | RegExp) => screen.findByRole('header', { name });
/** Laisse finir les lectures en cours. `renderRouter` fige les minuteries : seules des promesses avancent. */
const attendre = async () => {
  for (let i = 0; i < 5; i += 1) await act(async () => {});
};
/** Bouton dont le nom commence par celui d'une pièce ou d'un build. */
const parNom = (nom: string) => new RegExp(`^${nom.replace(/[.()+*?[\]|]/g, '\\$&').replace(/ /g, '\\s')},`);

function diffuser(visibles: Fonction[]) {
  jest.replaceProperty(globalThis as unknown as { __DEV__: boolean }, '__DEV__', false);
  for (const fonction of TOUTES) {
    jest.replaceProperty(VISIBLE_EN_VERSION_DIFFUSEE as Record<Fonction, boolean>, fonction, visibles.includes(fonction));
  }
}

const texteDe = (noeud: unknown): string =>
  typeof noeud === 'string' ? noeud : Array.isArray(noeud) ? noeud.map(texteDe).join('') : texteDe((noeud as { children?: unknown })?.children ?? '');
/** Tout ce qui est écrit ou lu à l'écran. */
const dit = () =>
  [
    ...screen.queryAllByText(/./).map((e) => texteDe(e.children)),
    ...screen.queryAllByLabelText(/./).map((e) => String(e.props.accessibilityLabel)),
  ].map(enEspacesSimples);
/**
 * Textes qui citeraient une fonction cachée de nouveau : leurs variantes ont été retirées au 060, une fois tout visible.
 * Seule liste admise : tout autre texte qui parle d'une fonction cachée est une fuite.
 */
const SANS_VARIANTE = [
  build.supprimer.question, perso['retirer.aide'], perso.corriger.effet_one, perso.corriger.effet_other,
  quad.supprimer.question, quad.photo.aide, fr.glossaire.cycle,
];
/** Entier, ou coupé en morceaux par l'écran : mot du glossaire et sa définition, question de suppression. */
const estSansVariante = (texte: string) =>
  // Un mot seul, comme « Batteries », n'est pas un morceau de phrase : ce serait un titre ou un bouton.
  (texte.includes(' ') || texte === 'Cycle') &&
  SANS_VARIANTE.some((modele) => {
    const fixes = modele.split(/\{\{[^}]+\}\}/);
    const entier = new RegExp(`^${fixes.map((fixe) => fixe.replace(/[.*+?^$()|[\]\\]/g, '\\$&')).join('.+')}$`);
    return entier.test(texte) || fixes.some((fixe) => fixe.toLowerCase().includes(texte.toLowerCase()));
  });
const promessesDe = (cachees: Fonction[]) =>
  cachees.flatMap((fonction) => dit().filter((texte) => PROMESSES[fonction].test(texte) && !estSansVariante(texte)).map((texte) => `${fonction} : ${texte}`));

/** Fonction dont dépend une adresse ; aucune pour Plus, « Glossaire », « À propos » et les licences. Les batteries d'un quad arrivent après l'atelier. */
function fonctionDe(adresse: string): Fonction | 'demonstration' | undefined {
  if (/^\/demonstration/.test(adresse)) return 'demonstration';
  if (/^\/quad\/[^/]+\/batteries/.test(adresse)) return 'batteries';
  if (/^\/(atelier|quad)|^\/build\/[^/]+\/valider/.test(adresse)) return 'atelier';
  if (/^\/batteries|^\/plus\/rappel/.test(adresse)) return 'batteries';
  if (/sauvegarde/.test(adresse)) return 'sauvegarde';
  if (/^\/(builds?|catalogue)|^\/plus\/catalogue/.test(adresse)) return 'calculateur';
  return undefined;
}

/** Toutes les adresses de l'appli, lues dans le dossier `app` : un écran ajouté plus tard est contrôlé aussi. */
function adresses(): string[] {
  const role = 'camera';
  return readdirSync(`${process.cwd()}/app`, { recursive: true, encoding: 'utf8' })
    .map((nom) => nom.replace(/\\/g, '/'))
    .filter((nom) => nom.endsWith('.tsx') && !nom.endsWith('_layout.tsx'))
    .map((nom) => {
      const chemin = `/${nom.replace(/\.tsx$/, '').replace(/\(onglets\)\//, '').replace(/(^|\/)index$/, '')}`;
      const id = chemin.startsWith('/quad') ? ids.quad : chemin.startsWith('/batteries') ? ids.batterie : chemin.startsWith('/catalogue') ? ids.perso : ids.build;
      return chemin
        .replace('[id]', id)
        .replace('[role]', role)
        .replace('[sens]', 'stocker')
        .replace('[categorie]', 'moteur')
        .replace('[cle]', encodeURIComponent(cleLicence(groupesLicences()[0].data[0])))
        .replace('[autre]', ids.autre)
        .replace('[voir]', PIECES.camera!)
        .replace('[piece]', chemin.startsWith('/quad') ? ids.montee : PIECES.camera!);
    })
    .sort();
}

async function creerBuild(nom: string) {
  const { id } = await donnees.depots.builds.creer({ nom, style_vol: 'freestyle' });
  for (const [role, ref_id] of Object.entries(PIECES)) {
    await donnees.depots.builds.poserPiece(id, { role: role as Role, ref_type: 'catalogue', ref_id, quantite: 1 });
  }
  return id;
}

prechargerAppli('/builds', '/plus/catalogue');
beforeEach(async () => {
  donnees = await nouvelleBase();
  mockRappels.length = 0;
  mockRappelSauvegarde.length = 0;
});
afterEach(() => jest.restoreAllMocks());

describe.each(COMBINAISONS.map((visibles) => ({ visibles, nom: visibles.join(' + ') })))('$nom', ({ visibles }) => {
  const cachees = TOUTES.filter((fonction) => !visibles.includes(fonction));

  beforeEach(async () => {
    const [a, b] = [await creerBuild('Alpha'), await creerBuild('Bravo')];
    const { depots } = donnees;
    const fiche = (await validerBuild(depots, a, { nom: 'Charlie', date_construction: null }))!;
    const montee = (await depots.quads.listerPieces(fiche)).lignes.find(({ role }) => role === 'camera')!.id;
    const mienne = await ajouterPiece(depots, { categorie: 'moteur', nom: 'Delta', marque: null, poids_g: 30, prix_centimes: null, caracteristiques: {} });
    await depots.builds.poserPiece(b, { role: 'moteur', ref_type: 'perso', ref_id: mienne, quantite: 4 });
    const batterie = await depots.batteries.creer({ numero: 'B-07', code: 'K7M2Q9XR', s: 6, capacite_mah: 1300 });
    await depots.batteriesQuads.associer(batterie.id, fiche);
    ids = { build: a, autre: b, quad: fiche, montee, batterie: batterie.id, perso: mienne };
    diffuser(visibles);
  });

  it('chaque adresse : un écran caché mène à un écran visible, jamais vide ; aucun texte ne promet ce qui est caché', async () => {
    const fuites: string[] = [];
    for (const adresse of adresses()) {
      const rendu = await renderRouter('./app', { initialUrl: adresse });
      await waitFor(() => expect(screen.queryAllByRole('button').length + screen.queryAllByRole('tab').length).toBeGreaterThan(0)).catch(() =>
        fuites.push(`${adresse} : écran vide`),
      );
      await attendre();
      const arrivee = rendu.getPathname();
      const [demandee, obtenue] = [fonctionDe(adresse), fonctionDe(arrivee)];
      const cachee = (f: typeof demandee) => f === 'demonstration' || (f !== undefined && cachees.includes(f));
      if (cachee(obtenue)) fuites.push(`${adresse} : ouvre ${arrivee}, caché`);
      if (!cachee(demandee) && demandee !== obtenue && adresse !== '/') fuites.push(`${adresse} : visible, mais mène à ${arrivee}`);
      if (dit().includes(fr.plus.demo)) fuites.push(`${adresse} : démonstration proposée`);
      fuites.push(...promessesDe(cachees).map((promesse) => `${adresse} : ${promesse}`));
      await rendu.unmount();
    }
    expect(fuites).toEqual([]);
  }, 60_000);

  it('onglets et écran d’ouverture ; rappels préparés au lancement seulement si les batteries sont visibles', async () => {
    await lancerAppli();
    const attendus = [
      ...(visibles.includes('batteries') ? ['Batteries'] : []), 'Builds', ...(visibles.includes('atelier') ? ['Atelier'] : []), 'Plus',
    ];
    expect(onglets()).toEqual(attendus);
    expect(screen.getByRole('tab', { name: attendus[0] })).toBeSelected();
    if (visibles.includes('batteries')) await waitFor(() => expect(mockRappels).toContain('lister')); // la liste des batteries, elle, ne demande que l’autorisation
    else {
      await attendre();
      expect(mockRappels).toEqual([]);
    }
    // Cachée, elle cherche seulement ses anciens rappels à retirer : ni canal, ni planification.
    if (visibles.includes('sauvegarde')) await waitFor(() => expect(mockRappelSauvegarde).toContain('planifier'));
    else {
      await attendre();
      expect(mockRappelSauvegarde).toEqual(['lister']);
    }
  });

  it('questions et aides ouvertes par un appui : rien de caché n’y est promis', async () => {
    const avecQuad = visibles.includes('atelier');
    // Menu d'un build, puis la question de suppression.
    await renderRouter('./app', { initialUrl: `/build/${ids.build}` });
    await appuyer(build.menu.a11y);
    await screen.findByRole('button', { name: build.menu.supprimer });
    expect(screen.queryByRole('button', { name: cal.bouton.valider_quad }) !== null).toBe(avecQuad);
    expect(promessesDe(cachees)).toEqual([]);
    await appuyer(build.menu.supprimer);
    const question = build.supprimer.question.replace('{{nom}}', 'Alpha');
    expect(dit()).toContain(question);
    expect(promessesDe(cachees)).toEqual([]);
    await screen.unmount();

    // Pièce du pilote : retrait, puis effet d'une modification.
    await renderRouter('./app', { initialUrl: `/catalogue/piece/${ids.perso}` });
    await screen.findByText(perso['retirer.aide']);
    await screen.unmount();
    await renderRouter('./app', { initialUrl: `/catalogue/modifier/${ids.perso}` });
    const effet = perso.corriger.effet_one.replace('{{count, number}}', '1');
    await waitFor(() => expect(dit()).toContain(effet));
    expect(promessesDe(cachees)).toEqual([]);
    await screen.unmount();
    if (!avecQuad) return;

    // Fiche d'un quad : photo, puis suppression.
    await renderRouter('./app', { initialUrl: `/quad/${ids.quad}` });
    await appuyer(quad.photo.ajouter);
    await screen.findByText(quad.photo.aide);
    expect(promessesDe(cachees)).toEqual([]);
    await appuyer(commun.annuler);
    await appuyer(quad.menu.a11y);
    await appuyer(quad.menu.supprimer);
    await waitFor(() => expect(dit().join(' ')).toContain('Tes builds'));
    expect(dit().join(' ')).toContain('tes batteries restent');
    expect(promessesDe(cachees)).toEqual([]);
  });

  it('fiche quad : ses batteries seulement si elles sont visibles, même déjà associées', async () => {
    if (!visibles.includes('atelier')) return;
    await renderRouter('./app', { initialUrl: `/quad/${ids.quad}` });
    await titre(quad.notes.titre);
    const avecBatteries = visibles.includes('batteries');
    expect(screen.queryByRole('header', { name: quad.batteries.titre }) !== null).toBe(avecBatteries);
    expect(dit().some((texte) => texte.includes('B-07'))).toBe(avecBatteries);
  });

  it('« À propos » : les rappels de l’appli seulement s’ils existent ; la batterie gonflée, toujours', async () => {
    await renderRouter('./app', { initialUrl: '/plus/a-propos' });
    await screen.findByText(apropos.catalogue.voir);
    expect(dit().includes(apropos.batteries.rappels)).toBe(visibles.includes('batteries'));
    expect(dit()).toContain(fr.glossaire.batterie_gonflee);
  });
});

it('réglage réel de la version diffusée : tout', () => {
  expect(TOUTES.filter((fonction) => VISIBLE_EN_VERSION_DIFFUSEE[fonction])).toEqual(['calculateur', 'atelier', 'batteries', 'sauvegarde']);
  expect(COMBINAISONS.at(-1)).toEqual(TOUTES);
});

/** Un outil de développement ajouté ailleurs doit être vu ici, et caché comme la démonstration. */
it('`__DEV__` : la démonstration, sa ligne dans Plus et les interrupteurs, rien d’autre', () => {
  const lire = (dossier: string) =>
    readdirSync(`${process.cwd()}/${dossier}`, { recursive: true, encoding: 'utf8' })
      .map((nom) => `${dossier}/${nom.replace(/\\/g, '/')}`)
      .filter((nom) => /(?<!\.test)\.tsx?$/.test(nom) && readFileSync(`${process.cwd()}/${nom}`, 'utf8').includes('__DEV__'));
  expect([...lire('app'), ...lire('src')].sort()).toEqual(['app/(onglets)/plus/index.tsx', 'app/_layout.tsx', 'src/fonctions.ts']);
});

/** Un texte ajouté plus tard dans une partie visible, et qui parle d'une fonction encore cachée, doit être vu ici. */
describe('textes d’une partie visible qui parlent d’une autre fonction : tous connus', () => {
  const aplatir = (noeud: object, prefixe: string): [string, string][] =>
    Object.entries(noeud).flatMap(([cle, valeur]) =>
      typeof valeur === 'string' ? [[`${prefixe}.${cle}`, valeur] as [string, string]] : aplatir(valeur, `${prefixe}.${cle}`),
    );
  const quiParlentDe = (textes: object, fonctions: readonly Fonction[]) =>
    aplatir(textes, 'fr').filter(([, texte]) => fonctions.some((f) => PROMESSES[f].test(texte))).map(([cle]) => cle.slice(3)).sort();

  it('calculateur', () => {
    const partage = { build, cal, cat, perso, commun, apropos, plus: fr.plus, reglages: fr.reglages, glossaire: fr.glossaire };
    expect(quiParlentDe(partage, ['atelier', 'batteries', 'sauvegarde'])).toEqual([
    'apropos.batteries.rappels', // caché sans les batteries
    'apropos.donnees.texte', // Android : nomme les données du pilote et la sauvegarde
    'apropos.donnees.mlkit', // toujours dit : ML Kit est embarqué même sans les batteries
    'build.supprimer.question', // sans variante
    'glossaire.cycle', // sans variante
    'cal.batteries.alerte', // les batteries mises dans le build
    'cal.batteries.non_verifie',
    'cal.bouton.valider_quad', // bouton caché sans l'atelier
    'perso.corriger.effet_one', // sans variante
    'perso.corriger.effet_other',
    'perso.retirer.aide', // sans variante
    ].sort());
  });

  it('atelier', () => {
    expect(quiParlentDe({ quad, atelier: fr.atelier }, ['batteries', 'sauvegarde'])).toEqual([
      'quad.batteries.aller', // section et écrans cachés sans les batteries
      'quad.batteries.aucune',
      'quad.batteries.choisir',
      'quad.batteries.titre',
      'quad.batteries.toutes',
      'quad.photo.aide', // sans variante
      'quad.supprimer.question', // sans variante
    ]);
  });

  it('batteries', () => {
    expect(quiParlentDe({ bat }, ['sauvegarde'])).toEqual(['bat.scan.inconnu.aide']); // absent sans la sauvegarde
  });
});

describe('parcours complet du calculateur, version diffusée', () => {
  /** Écrit le nom dans la recherche, puis choisit la pièce ; le build se rouvre tout seul. */
  const choisir = async (role: Role) => {
    const { nom } = chargerCatalogue().pieceParId(PIECES[role]!)!;
    await appuyer(`Choisir : ${cal.role[role as keyof typeof cal.role]}`);
    await fireEvent.changeText(await screen.findByLabelText(cat.recherche), nom);
    await appuyer(parNom(nom));
    await screen.findByRole('button', { name: build.menu.a11y });
  };

  it('premier lancement, pièces, build, résultats, alertes, comparaison, relance', async () => {
    diffuser(['calculateur']);
    // Premier lancement : liste vide, puis une pièce à soi depuis le catalogue.
    await lancerAppli();
    expect(await screen.findByText(cal.liste.vide)).toBeTruthy();
    await fireEvent.press(screen.getByRole('tab', { name: fr.onglets.plus }));
    await appuyer(cat.titre);
    await appuyer(new RegExp(`^${perso.titre}`));
    await appuyer(perso.ajouter);
    await fireEvent.press(await screen.findByRole('radio', { name: cat.categorie.recepteur }));
    await fireEvent.changeText(screen.getByLabelText(perso.champ.nom), 'Mon récepteur');
    await fireEvent.changeText(screen.getByLabelText(`${cat.poids.unite}, g`), '1,2');
    await appuyer(perso.enregistrer);
    await titre('Mon récepteur');

    // Un build, pièce par pièce, dont la sienne.
    await act(async () => router.dismissTo('/builds'));
    await appuyer(build.nouveau);
    for (const role of ['chassis', 'moteur', 'helice', 'fc', 'esc', 'batterie', 'camera', 'vtx'] as const) await choisir(role);
    await appuyer(`Choisir : ${cal.role.recepteur}`);
    await fireEvent.changeText(await screen.findByLabelText(cat.recherche), 'Mon récepteur');
    await appuyer(/^Mon récepteur,/);
    await screen.findByRole('button', { name: build.menu.a11y });
    expect(screen.queryByRole('button', { name: /^Choisir : / })).toBeNull();

    // Résultats et contrôles.
    await appuyer(build.resultats);
    await screen.findByText(cal.alertes.titre);
    const nom = (await donnees.depots.builds.lister())[0].nom;
    expect(dit()).toEqual(expect.arrayContaining(['12,7:1', '8 contrôles OK'])); // 4 × 1 685 g ÷ 532,8 g

    // Une copie, avec un châssis trop petit pour l'hélice : l'alerte s'affiche, puis la comparaison.
    await appuyer(cal.nav.pieces);
    await appuyer(build.menu.a11y);
    await appuyer(build.menu.dupliquer);
    await waitFor(async () => expect(await donnees.depots.builds.lister()).toHaveLength(2));
    const copie = (await donnees.depots.builds.lister()).find((b) => b.nom !== nom)!;
    await titre(copie.nom);
    await appuyer(/^Châssis,/);
    const petit = chargerCatalogue().pieceParId('chassis-betafpv-meteor65-pro')!.nom;
    await fireEvent.changeText(await screen.findByLabelText(cat.recherche), petit);
    if (!screen.queryByRole('button', { name: parNom(petit) })) await appuyer(cat.vide.toutes_tailles);
    await appuyer(parNom(petit));
    await screen.findByRole('button', { name: build.menu.a11y });
    await appuyer(build.resultats);
    await screen.findAllByText(cal.niveau.rouge);
    await appuyer(build.comparer);
    await appuyer(parNom(nom));
    await titre(build['comparer.titre']);
    expect(dit().join('\n')).toMatch(/\d bloquants? probables?/);
    expect(promessesDe(['atelier', 'batteries', 'sauvegarde'])).toEqual([]);

    // Appli relancée : tout est là.
    await screen.unmount();
    await lancerAppli();
    for (const b of [nom, copie.nom]) await screen.findByRole('button', { name: parNom(b) });
    expect(mockRappels).toEqual([]);
  }, 30_000);
});
