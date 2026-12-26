/** Remplacer, corriger, retirer une pièce d'un quad, et son historique (ticket 022), dans la vraie appli et sur une vraie base. */
import { router } from 'expo-router';
import { act, fireEvent, screen } from 'expo-router/testing-library';
import { BackHandler, Dimensions } from 'react-native';

import type { Role } from '@/donnees/types';
import fr from '@/i18n/fr.json';
import { corrigerPiece } from '@/pieces';
import { validerBuild } from '@/quads/validation';

import { enEspacesSimples } from '../jeux/textes';
import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { ouvrirEcran, passerDelaiAnnuler, prechargerAppli, simulerVersionDiffusee, styleDe } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));

const { quad: textes, build, cal, cat, commun, perso } = fr;
/** « Freestyle 5 pouces 6S » de la planche. */
const FREESTYLE: Partial<Record<Role, string>> = {
  chassis: 'chassis-tbs-source-one-v6-5po', moteur: 'moteur-iflight-xing2-2207-1855kv', helice: 'helice-gemfan-hurricane-mck-51466-3',
  fc: 'fc-speedybee-f405-v4-30x30', esc: 'esc-speedybee-bls-55a-30x30', batterie: 'batterie-tattu-r-line-v6-6s-1300-160c-st',
  camera: 'camera-foxeer-micro-toothless-3', vtx: 'vtx-speedybee-tx-ultra', recepteur: 'recepteur-geprc-elrs-nano',
};
const M1755 = 'moteur-iflight-xing2-2306-1755kv';
const RETRAIT = build.retire['annuler.a11y'];

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let id: string;
let idBuild: string;

const lectures = () => screen.queryAllByLabelText(/./).map((e) => enEspacesSimples(String(e.props.accessibilityLabel)));
const bouton = async (name: string | RegExp) => (await screen.findAllByRole('button', { name })).at(-1)!;
const appuyer = async (name: string | RegExp) => fireEvent.press(await bouton(name));
const absent = (texte: string | RegExp) => expect(screen.queryByText(texte)).toBeNull();
const voir = (texte: string | RegExp) => screen.findByText(texte);
const champ = (libelle: string) => screen.findByLabelText(new RegExp(`^${libelle}(, .)?$`));
const ecrire = async (libelle: string, valeur: string) => fireEvent.changeText(await champ(libelle), valeur);
/** La fiche est devant, à jour. */
const surFiche = async () => {
  await bouton(textes.menu.a11y);
  await act(async () => {});
};
const ouvrirFiche = async () => {
  await ouvrirEcran(`/quad/${id}`);
  await surFiche();
};
const tables = async () => ({
  pieces: await donnees.base.lire('SELECT rowid, * FROM quad_piece ORDER BY rowid'),
  historique: await donnees.base.lire('SELECT * FROM quad_historique ORDER BY rowid'),
});
const historique = async (quad = id) => (await donnees.depots.quads.listerHistorique(quad)).lignes.map(({ role, piece_retiree, piece_posee }) => [role, piece_retiree?.nom ?? null, piece_posee?.nom ?? null]);
const pieceDe = async (role: Role, quad = id) => (await donnees.depots.quads.listerPieces(quad)).lignes.filter((l) => l.role === role).at(-1)!;
const abimer = async (role: Role) => {
  await donnees.base.executerScript('PRAGMA ignore_check_constraints = ON');
  await donnees.base.executer("UPDATE quad_piece SET instantane = '{abîmé' WHERE quad_id = ? AND role = ?", [id, role]);
};
/** Touche la pièce, puis « Remplacer » et la nouvelle. */
async function remplacer(rang: RegExp, action: string, recherche: string, nouvelle: RegExp) {
  await appuyer(rang);
  await appuyer(action);
  await ecrire(cat.recherche, recherche);
  await appuyer(nouvelle);
}
const remplacerMoteurs = () => remplacer(/^Moteurs, /, textes.remplacer.moteur, 'XING2 2306 1755', /^XING2 2306 1755KV/);
const annuler = async (name = commun.annuler) => {
  passerDelaiAnnuler();
  await appuyer(name);
  await act(async () => {});
};
const noter = (n: number, date: string, posee: object | null, retiree: object | null = null, role: Role = 'moteur') =>
  donnees.base.executer('INSERT INTO quad_historique (id, quad_id, date, role, piece_retiree, piece_posee, note) VALUES (?, ?, ?, ?, ?, ?, ?)', [
    `h${n}`, id, date, role, retiree && JSON.stringify(retiree), posee && JSON.stringify(posee), null,
  ]);

prechargerAppli('/builds', '/atelier');
beforeEach(async () => {
  donnees = await nouvelleBase();
  Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } });
  const { builds } = donnees.depots;
  ({ id: idBuild } = await builds.creer({ nom: 'Freestyle' }));
  for (const [role, ref_id] of Object.entries(FREESTYLE)) await builds.poserPiece(idBuild, { role: role as Role, ref_type: 'catalogue', ref_id, quantite: 1 });
  await builds.poserPiece(idBuild, { role: 'divers', libelle_divers: 'GoPro et sangle', poids_divers_g: 165, quantite: 1 });
  id = (await validerBuild(donnees.depots, idBuild, { nom: 'Freestyle', date_construction: '2026-01-01' }))!;
});
afterEach(() => jest.restoreAllMocks());

describe('remplacer', () => {
  it('moteurs : 494,2 devient 497,8 g, une ligne d’historique ; « Annuler » remet tout, exactement', async () => {
    const avant = await tables();
    await ouvrirFiche();
    absent(textes.historique.titre);
    expect(lectures()).toContain('Poids sans batterie, 494,2 g, estimation, Calculé');
    await appuyer(/^Moteurs, /);
    expect(await screen.findByRole('header', { name: 'XING2 2207 1855KV' })).toBeTruthy();
    expect(screen.getByText('iFlight · Moteurs')).toBeTruthy();
    expect(lectures()).toEqual(expect.arrayContaining(["Poids d'un seul moteur, 31,6 g", 'Prix payé pour un seul moteur, Donnée manquante', 'KV, 1 855']));
    expect(screen.getByText(textes.piece.valeurs)).toBeTruthy();
    absent(textes.piece.hors_catalogue);
    await appuyer(textes.remplacer.moteur);
    expect(await voir(textes.remplacer.sans_controle)).toBeTruthy();
    await ecrire(cat.recherche, 'XING2 2207 1855');
    expect(await bouton(new RegExp(`^XING2 2207 1855KV, .*, ${textes.remplacer.actuelle}$`))).toBeTruthy();
    await ecrire(cat.recherche, 'XING2 2306 1755');
    await appuyer(/^XING2 2306 1755KV/);
    await surFiche();
    expect(screen.getAllByText(build.remplace.moteur)).toHaveLength(2);
    expect(lectures()).toEqual(expect.arrayContaining(['Poids sans batterie, 497,8 g, estimation, Calculé', 'Moteurs, XING2 2306 1755KV, 4 × 32,5 grammes']));
    expect(lectures().filter((l) => /remplacés, Avant : XING2 2207 1855KV, Après : XING2 2306 1755KV$/.test(l))).toHaveLength(1);
    expect(await historique()).toEqual([['moteur', 'XING2 2207 1855KV', 'XING2 2306 1755KV']]);
    expect(router.canDismiss()).toBe(false);

    await annuler();
    expect(await tables()).toEqual(avant);
    expect(lectures()).toContain('Poids sans batterie, 494,2 g, estimation, Calculé');
    absent(textes.historique.titre);
    absent(build.remplace.moteur);
  });

  it('double appui sur la nouvelle pièce, puis sur « Annuler » trop tôt : le changement et sa ligne restent', async () => {
    await ouvrirFiche();
    await appuyer(/^Moteurs, /);
    await appuyer(textes.remplacer.moteur);
    await ecrire(cat.recherche, 'XING2 2306 1755');
    const nouvelle = await bouton(/^XING2 2306 1755KV/);
    await act(async () => {
      nouvelle.props.onClick();
      nouvelle.props.onClick();
    });
    await surFiche();
    await appuyer(commun.annuler);
    await act(async () => {});
    expect(await historique()).toHaveLength(1);
    expect((await pieceDe('moteur')).ref_id).toBe(M1755);
  });

  it('deux « Annuler » avant que l’écran se redessine : une seule annulation, sans erreur ; la suivante marche', async () => {
    const avant = await tables();
    await ouvrirFiche();
    const appel = jest.spyOn(donnees.depots.quads, 'annulerChangement');
    for (const n of [1, 2]) {
      await remplacerMoteurs();
      await surFiche();
      passerDelaiAnnuler();
      const cible = await bouton(commun.annuler);
      await act(async () => {
        cible.props.onClick();
        cible.props.onClick();
      });
      await act(async () => {});
      expect(appel).toHaveBeenCalledTimes(n);
      absent(commun.erreur_enregistrement);
      expect(await tables()).toEqual(avant);
    }
  });

  it('même pièce choisie : acceptée, avec sa ligne ; ses corrections du catalogue sont copiées, puis figées', async () => {
    await corrigerPiece(donnees.depots, FREESTYLE.moteur!, { poids_g: 33, prix_centimes: 2490 });
    await ouvrirFiche();
    await remplacer(/^Moteurs, /, textes.remplacer.moteur, 'XING2 2207 1855', /^XING2 2207 1855KV/);
    await surFiche();
    expect(await historique()).toEqual([['moteur', 'XING2 2207 1855KV', 'XING2 2207 1855KV']]);
    expect(lectures()).toContain('Moteurs, XING2 2207 1855KV, 4 × 33 grammes');
    await corrigerPiece(donnees.depots, FREESTYLE.moteur!, { poids_g: 50 });
    await screen.unmount();
    await ouvrirFiche();
    expect(lectures()).toContain('Moteurs, XING2 2207 1855KV, 4 × 33 grammes');
  });

  it('depuis le « i » : la fiche de la pièce, puis monter', async () => {
    await ouvrirFiche();
    await appuyer(/^Moteurs, /);
    await appuyer(textes.remplacer.moteur);
    await ecrire(cat.recherche, 'XING2 2306 1755');
    await appuyer(cat.fiche['voir.a11y'].replace('{{nom}}', 'XING2 2306 1755KV'));
    expect(await screen.findByRole('header', { name: 'XING2 2306 1755KV' })).toBeTruthy();
    await appuyer(textes.remplacer.moteur);
    await surFiche();
    expect(await historique()).toHaveLength(1);
  });

  it('pièce ajoutée pendant le choix : dans « Mes pièces » et montée, ensemble ou pas du tout', async () => {
    await ouvrirFiche();
    await appuyer(/^VTX, /);
    await appuyer(textes.remplacer.vtx);
    await ecrire(cat.recherche, 'Mon VTX');
    await appuyer(build.choix.ma_piece);
    await ecrire('Poids', '9');
    await donnees.base.executerScript("CREATE TRIGGER panne BEFORE INSERT ON quad_historique BEGIN SELECT RAISE(ABORT, 'disque plein'); END");
    await appuyer(perso.enregistrer);
    expect(await voir(commun.erreur_enregistrement)).toBeTruthy();
    expect(await donnees.base.lire('SELECT 1 FROM piece_perso')).toHaveLength(0);
    await donnees.base.executerScript('DROP TRIGGER panne');
    await appuyer(perso.enregistrer);
    await surFiche();
    expect(screen.getAllByText(build.remplace.vtx)).toHaveLength(2);
    expect(await historique()).toEqual([['vtx', 'TX Ultra', 'Mon VTX']]);
    expect(await donnees.base.lire('SELECT 1 FROM piece_perso')).toHaveLength(1);
  });

  it.each(['quad_piece', 'quad_historique', 'quad'])('panne en écrivant dans %s : rien ne change, c’est dit, puis réussite', async (table) => {
    const avant = await tables();
    await ouvrirFiche();
    await appuyer(/^Moteurs, /);
    await appuyer(textes.remplacer.moteur);
    await ecrire(cat.recherche, 'XING2 2306 1755');
    await donnees.base.executerScript(`CREATE TRIGGER panne BEFORE ${table === 'quad' ? 'UPDATE' : 'INSERT'} ON ${table} BEGIN SELECT RAISE(ABORT, 'disque plein'); END`);
    await appuyer(/^XING2 2306 1755KV/);
    expect(await voir(commun.erreur_enregistrement)).toBeTruthy();
    expect(await tables()).toEqual(avant);
    await donnees.base.executerScript('DROP TRIGGER panne');
    await appuyer(/^XING2 2306 1755KV/);
    await surFiche();
    expect(await historique()).toHaveLength(1);
  });

  it('retour du téléphone pendant l’écriture : la fiche est à jour, et rien d’autre ne se ferme', async () => {
    await ouvrirEcran('/atelier');
    await appuyer(/^Freestyle, /);
    await appuyer(/^Moteurs, /);
    const { quads } = donnees.depots;
    const vrai = quads.retirerPiece;
    let laisserEcrire = () => {};
    const attente = new Promise<void>((fini) => (laisserEcrire = fini));
    jest.spyOn(quads, 'retirerPiece').mockImplementation(async (...a) => attente.then(() => vrai(...a)));
    await appuyer(textes.piece.retirer);
    await act(async () => router.back());
    await surFiche();
    expect(lectures()).toContain('Moteurs, XING2 2207 1855KV, 4 × 31,6 grammes');
    await act(async () => laisserEcrire());
    await surFiche();
    expect(lectures()).toContain(`Moteurs, ${textes.role.vide}, ${build.choisir}`);
    expect(await historique()).toHaveLength(1);
  });
});

describe('poser et retirer', () => {
  it('récepteur retiré : « Avant » seul ; double appui sans effet ; « Choisir » : « Après » seul', async () => {
    await ouvrirFiche();
    await appuyer(/^Récepteur, /);
    const retirer = await bouton(textes.piece.retirer);
    await act(async () => {
      retirer.props.onClick();
      retirer.props.onClick();
    });
    await surFiche();
    await appuyer(RETRAIT);
    expect(screen.getAllByText(build.retire.recepteur)).toHaveLength(2);
    expect(lectures().filter((l) => /Récepteur retiré, Avant : [^,]*$/.test(l))).toHaveLength(1);
    expect(await historique()).toHaveLength(1);
    await appuyer(`Récepteur, ${textes.role.vide}, ${build.choisir}`);
    expect(await screen.findByRole('header', { name: build.choix.titre.recepteur })).toBeTruthy();
    expect(screen.getByText(textes.remplacer.sans_controle)).toBeTruthy();
    await ecrire(cat.recherche, 'ELRS Nano');
    await appuyer(/^ELRS Nano/);
    await surFiche();
    expect(screen.getAllByText(textes.pose.recepteur)).toHaveLength(2);
    expect(lectures().filter((l) => /Récepteur posé, Après : ELRS Nano$/.test(l))).toHaveLength(1);
    await annuler();
    expect(await historique()).toHaveLength(1);
    expect(lectures()).toContain(`Récepteur, ${textes.role.vide}, ${build.choisir}`);
  });

  it('batterie prévue : ses propres phrases, et à quoi sert son poids', async () => {
    await ouvrirFiche();
    await appuyer(/^Batterie prévue, /);
    expect(await voir(textes.piece.poids_batterie)).toBeTruthy();
    await appuyer('Remplacer la batterie prévue');
    expect(await screen.findByRole('header', { name: 'Remplacer la batterie prévue' })).toBeTruthy();
    await ecrire(cat.recherche, 'R-Line V6 6S 1300');
    await appuyer(/^Voir la fiche de R-Line V6 6S 1300/);
    expect(await bouton('Remplacer la batterie prévue')).toBeTruthy();
    await appuyer(cal.nav.retour);
    await appuyer(commun.annuler);
    await appuyer(textes.piece.retirer);
    await surFiche();
    expect(screen.getAllByText(textes.retire.batterie)).toHaveLength(2);
    absent(build.retire.batterie);
    await appuyer(new RegExp(`^Batterie prévue, ${textes.role.vide}`));
    expect(await screen.findByRole('header', { name: 'Choisir la batterie prévue' })).toBeTruthy();
    await ecrire(cat.recherche, 'R-Line V6 6S 1300');
    await appuyer(/^Voir la fiche de R-Line V6 6S 1300/);
    absent(build.choix.titre.batterie);
    await appuyer('Choisir la batterie prévue');
    await surFiche();
    expect(screen.getAllByText(textes.pose.batterie)).toHaveLength(2);
  });

  it('FC avec ESC : les deux comptent, la note le dit et retire l’ESC ; sens inverse : « Choisir » sur l’ESC', async () => {
    await ouvrirFiche();
    await remplacer(/^FC, /, textes.remplacer.fc, 'F405 AIO', /^F405 AIO/);
    await surFiche();
    const hote = String((await pieceDe('fc')).instantane.nom);
    expect(screen.getByText(build.doublon.esc.replace('{{piece}}', hote))).toBeTruthy();
    expect(lectures()).toEqual(expect.arrayContaining([expect.stringMatching(/^ESC, BLS 55A.*23,5 grammes$/)]));
    const [poids] = lectures().filter((l) => l.startsWith('Poids sans batterie'));
    await appuyer(/^Retirer « BLS 55A/);
    await act(async () => {});
    expect(lectures()).toContain(`ESC, Intégré à « ${hote} »`);
    expect(lectures().filter((l) => l.startsWith('Poids sans batterie'))).not.toEqual([poids]);
    await annuler(RETRAIT);
    expect(screen.getByText(build.doublon.esc.replace('{{piece}}', hote))).toBeTruthy();
    await appuyer(/^Retirer « BLS 55A/);
    await act(async () => {});
    await remplacer(/^FC, /, textes.remplacer.fc, 'F405 V4 30x30', /^F405 V4 30x30/);
    await surFiche();
    expect(lectures()).toContain(`ESC, ${textes.role.vide}, ${build.choisir}`);
    expect(await historique()).toHaveLength(3);
  });
});

describe('pièce illisible', () => {
  it('remplacée : l’avis disparaît, « Avant : pièce illisible », sans « Annuler »', async () => {
    await abimer('vtx');
    await ouvrirFiche();
    expect(screen.getByText(textes.pieces['illisibles.aide_one'])).toBeTruthy();
    await appuyer(`VTX, ${textes.piece.illisible}, ${textes.remplacer.court}`);
    expect(await bouton(textes.piece.retirer)).toBeTruthy();
    absent(textes.piece.corriger);
    await appuyer(textes.remplacer.vtx);
    await ecrire(cat.recherche, 'TX Ultra');
    await appuyer(/^TX Ultra/);
    await surFiche();
    expect(screen.getAllByText(build.remplace.vtx)).toHaveLength(2);
    expect(screen.queryAllByRole('button', { name: commun.annuler })).toHaveLength(0);
    absent('1 pièce illisible');
    expect(lectures().filter((l) => /VTX remplacé, Avant : pièce illisible, Après : TX Ultra$/.test(l))).toHaveLength(1);
    expect(lectures()).toContain('Poids sans batterie, 494,2 g, estimation, Calculé');
  });

  it.each(['esc', 'divers'] as const)('%s retiré : sans erreur ni « Annuler »', async (role) => {
    await abimer(role);
    await ouvrirFiche();
    await appuyer(new RegExp(`^${build.role[role]}, ${textes.piece.illisible}`));
    await appuyer(textes.piece.retirer);
    await surFiche();
    expect(screen.getAllByText(build.retire[role])).toHaveLength(2);
    expect(screen.queryAllByRole('button', { name: RETRAIT })).toHaveLength(0);
    expect(screen.getByText('Avant : pièce illisible')).toBeTruthy();
  });

  it('divers à la copie vidée : se corrige, son prix se dit manquant tant qu’il est vide', async () => {
    await donnees.base.executer("UPDATE quad_piece SET instantane = '{}' WHERE role = 'divers'");
    await ouvrirFiche();
    await appuyer(/^Divers, /);
    await appuyer(build.divers.modifier);
    await champ(perso.champ.nom);
    expect(screen.getByText(commun.donnee_manquante)).toBeTruthy();
    await ecrire(perso.champ.nom, 'Sangle');
    await ecrire(perso.champ.prix, '3');
    absent(commun.donnee_manquante);
    await appuyer(build.divers.enregistrer);
    await surFiche();
    expect((await pieceDe('divers')).instantane).toEqual({ nom: 'Sangle', prix_centimes: 300 });
    expect(await historique()).toHaveLength(0);
  });
});

describe('corriger ici', () => {
  it('poids et prix de cette fiche seulement ; ni catalogue, ni build, ni autre quad, ni historique', async () => {
    const autre = (await validerBuild(donnees.depots, idBuild, { nom: 'Autre', date_construction: null }))!;
    const temoins = async () => [await pieceDe('moteur', autre), await donnees.depots.builds.listerPieces(idBuild), await donnees.base.lire('SELECT * FROM piece_perso'), await historique()];
    const avant = await temoins();
    await ouvrirFiche();
    await appuyer(/^Moteurs, /);
    await appuyer(textes.piece.corriger);
    expect(await voir(textes.piece['corriger.aide'])).toBeTruthy();
    expect((await champ(cat.poids.moteur)).props.value).toBe('31,6');
    await ecrire(cat.poids.moteur, '0');
    await ecrire(perso.champ.prix_moteur, 'x');
    await appuyer(build.divers.enregistrer);
    expect(screen.getByText(perso.poids.invalide)).toBeTruthy();
    expect(screen.getByText(perso.prix.invalide)).toBeTruthy();
    await ecrire(cat.poids.moteur, '32,6');
    await ecrire(perso.champ.prix_moteur, '24,90');
    await appuyer(build.divers.enregistrer);
    await surFiche();
    expect(lectures()).toEqual(expect.arrayContaining(['Moteurs, XING2 2207 1855KV, 4 × 32,6 grammes', 'Poids sans batterie, 498,2 g, estimation, Calculé']));
    expect(lectures().filter((l) => l.startsWith('Prix des pièces, 99,60 €'))).toHaveLength(1);
    expect(await temoins()).toEqual(avant);
    expect(screen.queryAllByRole('button', { name: commun.annuler })).toHaveLength(0);
  });

  it('valeur vidée : « Donnée manquante », jamais 0 ; l’autre ne change pas', async () => {
    await ouvrirFiche();
    await appuyer(/^Moteurs, /);
    await appuyer(textes.piece.corriger);
    await ecrire(cat.poids.moteur, '');
    await appuyer(build.divers.enregistrer);
    await surFiche();
    const { instantane } = await pieceDe('moteur');
    expect(instantane).not.toHaveProperty('poids_g');
    expect(instantane).toMatchObject({ nom: 'XING2 2207 1855KV', caracteristiques: { kv: 1855 } });
    expect(lectures()).toContain('Moteurs, XING2 2207 1855KV, Donnée manquante');
    expect(lectures()).toContain('Poids sans batterie, Donnée manquante, Calculé');
  });

  it('saisie en cours : la croix et le bouton du téléphone demandent ; panne : la saisie reste', async () => {
    const ecoute = jest.spyOn(BackHandler, 'addEventListener');
    await ouvrirFiche();
    await appuyer(/^Moteurs, /);
    await appuyer(textes.piece.corriger);
    await ecrire(cat.poids.moteur, '40');
    await appuyer(commun.annuler);
    expect(await voir(perso.abandon)).toBeTruthy();
    await appuyer(perso['abandon.non']);
    await act(async () => void ecoute.mock.calls.at(-1)![1]({} as never));
    expect(await voir(perso.abandon)).toBeTruthy();
    await appuyer(perso['abandon.non']);
    mettreEnPanne();
    await appuyer(build.divers.enregistrer);
    expect(await voir(commun.erreur_enregistrement)).toBeTruthy();
    expect((await champ(cat.poids.moteur)).props.value).toBe('40');
    mettreEnPanne(false);
    await appuyer(commun.annuler);
    await appuyer(perso['abandon.oui']);
    expect((await pieceDe('moteur')).instantane.poids_g).toBe(31.6);
    await appuyer(textes.piece.corriger);
    await ecrire(cat.poids.moteur, '40');
    await act(async () => void ecoute.mock.calls.at(-1)![1]({} as never));
    await appuyer(perso['abandon.oui']);
    expect(await bouton(textes.piece.corriger)).toBeTruthy();
    expect((await pieceDe('moteur')).instantane.poids_g).toBe(31.6);
  });
});

describe('divers', () => {
  it('ajouté avec un nom exigé, remplacé, corrigé, retiré : trois lignes, la correction n’en a pas', async () => {
    await ouvrirFiche();
    await appuyer(build.divers.ajouter);
    await appuyer(textes.divers.ajouter);
    expect(screen.getByText(build.divers.nom_manquant)).toBeTruthy();
    expect(screen.getByText(perso.poids.invalide)).toBeTruthy();
    await ecrire(perso.champ.nom, '  ');
    await ecrire(build.divers.poids, '5');
    await appuyer(textes.divers.ajouter);
    expect(await historique()).toHaveLength(0);
    await ecrire(perso.champ.nom, ' Sangle ');
    await appuyer(textes.divers.ajouter);
    await surFiche();
    expect(screen.getAllByText(textes.pose.divers)).toHaveLength(2);
    expect(lectures()).toContain('Poids sans batterie, 499,2 g, estimation, Calculé');

    await appuyer(/^Divers, Sangle/);
    await appuyer(textes.remplacer.divers);
    expect((await champ(perso.champ.nom)).props.value).toBe('');
    await ecrire(perso.champ.nom, 'Buzzer');
    await appuyer(textes.remplacer.divers);
    expect(screen.getByText(perso.poids.invalide)).toBeTruthy();
    expect(await historique()).toHaveLength(1);
    await ecrire(build.divers.poids, '2');
    await appuyer(textes.remplacer.divers);
    await surFiche();
    expect(screen.getAllByText(textes.historique.divers_remplace)).toHaveLength(2);

    await appuyer(/^Divers, Buzzer/);
    await appuyer(build.divers.modifier);
    await ecrire(build.divers.poids, '3');
    await ecrire(perso.champ.prix, '1,50');
    await appuyer(build.divers.enregistrer);
    await surFiche();
    expect((await pieceDe('divers')).instantane).toEqual({ nom: 'Buzzer', poids_g: 3, prix_centimes: 150 });

    await appuyer(/^Divers, Buzzer/);
    await appuyer(textes.piece.retirer);
    await surFiche();
    expect(await historique()).toEqual([['divers', 'Buzzer', null], ['divers', 'Sangle', 'Buzzer'], ['divers', null, 'Sangle']]);
    await annuler(RETRAIT);
    expect(lectures()).toContain('Divers, Buzzer, 3 grammes');

    await appuyer(/^Divers, Buzzer/);
    await appuyer(build.divers.modifier);
    await ecrire(build.divers.poids, '');
    await appuyer(build.divers.enregistrer);
    await surFiche();
    expect((await pieceDe('divers')).instantane).toEqual({ nom: 'Buzzer', prix_centimes: 150 });
    expect(lectures()).toContain('Poids sans batterie, Donnée manquante, Calculé');
  });

  it('deux exemplaires d’un build : le poids et le prix de l’ensemble ne changent pas en corrigeant le nom', async () => {
    await donnees.base.executer(`UPDATE quad_piece SET quantite = 2, instantane = '{"nom":"Vis","poids_g":1.5,"prix_centimes":100}' WHERE role = 'divers'`);
    await ouvrirFiche();
    const totaux = () => lectures().filter((l) => /^(Poids|Prix)/.test(l));
    const avant = totaux();
    await appuyer(/^Divers, Vis, 3 grammes/);
    expect(lectures()).toEqual(expect.arrayContaining(["Poids de l'ensemble, 3 g", 'Prix payé, 2,00 €']));
    await appuyer(build.divers.modifier);
    await ecrire(perso.champ.nom, 'Visserie');
    await appuyer(build.divers.enregistrer);
    await surFiche();
    expect(totaux()).toEqual(avant);
    expect(await pieceDe('divers')).toMatchObject({ quantite: 1, instantane: { nom: 'Visserie', poids_g: 3, prix_centimes: 200 } });
  });
});

describe('historique', () => {
  it('200 changements : la fiche n’en lit que 3 ; la page est rangée par année, le plus récent d’abord', async () => {
    for (let n = 0; n < 200; n += 1) await noter(n, new Date(Date.UTC(2024, 0, 1 + n * 4, 12)).toISOString(), { nom: `Moteur ${n}` });
    const lire = jest.spyOn(donnees.depots.quads, 'listerHistorique');
    await ouvrirFiche();
    expect(lectures().filter((l) => /Moteurs posés/.test(l)).map((l) => l.split(' : ')[1])).toEqual(['Moteur 199', 'Moteur 198', 'Moteur 197']);
    for (const { value } of lire.mock.results) expect((await value).lignes).toHaveLength(3);
    await appuyer("Tout l'historique (200)");
    expect(await voir('200 changements')).toBeTruthy();
    expect(screen.getByRole('header', { name: '2026' })).toBeTruthy();
    const [premiere] = lectures().filter((l) => /Moteurs posés/.test(l));
    expect(premiere).toMatch(/2026, Moteurs posés, Après : Moteur 199$/);
    // L'année est en titre : la ligne ne la répète pas à l'œil.
    expect(screen.queryByText(/^\d+.*2026$/)).toBeNull();
  });

  it('même date : le dernier écrit d’abord ; ligne illisible comptée à la fin ; date illisible gardée', async () => {
    const midi = '2026-05-01T12:00:00.000Z';
    await noter(1, midi, { nom: 'un' });
    await noter(2, midi, { nom: 'deux' });
    await noter(3, 'hier', null, {});
    await donnees.base.executerScript('PRAGMA ignore_check_constraints = ON');
    await noter(4, midi, { nom: 'quatre' });
    await donnees.base.executer("UPDATE quad_historique SET piece_posee = '{abîmé' WHERE id = 'h4'");
    await ouvrirEcran(`/quad/${id}/historique`);
    expect(await voir('4 changements')).toBeTruthy();
    expect(lectures().filter((l) => /Moteurs/.test(l))).toEqual([
      '1er mai 2026, Moteurs posés, Après : deux', '1er mai 2026, Moteurs posés, Après : un', `${textes.date_inconnue}, Moteurs retirés, Avant : pièce illisible`,
    ]);
    expect(screen.getByText('1 changement illisible')).toBeTruthy();
  });

  it('erreur de lecture, puis « Réessayer » ; quad supprimé : retour à la liste', async () => {
    mettreEnPanne();
    await ouvrirEcran(`/quad/${id}/historique`);
    expect(await voir(textes.erreur)).toBeTruthy();
    mettreEnPanne(false);
    await appuyer(commun.reessayer);
    expect(await voir('0 changement')).toBeTruthy();
    await screen.unmount();
    await ouvrirEcran('/quad/disparu/historique');
    expect(await screen.findByRole('header', { name: fr.atelier.liste.titre })).toBeTruthy();
  });
});

describe('pièce particulière, liens, accès', () => {
  it('sortie du catalogue : la fiche garde ses valeurs et le dit', async () => {
    await donnees.base.executer("UPDATE quad_piece SET ref_id = 'disparue' WHERE role = 'vtx'");
    await ouvrirFiche();
    await appuyer(/^VTX, /);
    expect(await voir(textes.piece.hors_catalogue)).toBeTruthy();
    expect(lectures()).toContain('Poids, 7 g');
  });

  it('caractéristiques abîmées : « Donnée manquante », sans planter', async () => {
    await donnees.base.executer(`UPDATE quad_piece SET instantane = '{"nom":"X","poids_g":"lourd","caracteristiques":{"kv":{"a":1}}}' WHERE role = 'moteur'`);
    await ouvrirFiche();
    await appuyer(/^Moteurs, X/);
    expect(await screen.findByRole('header', { name: 'X' })).toBeTruthy();
    expect(lectures()).toEqual(expect.arrayContaining(["Poids d'un seul moteur, Donnée manquante", 'KV, Donnée manquante']));
  });

  it('pièce qui n’est plus sur la fiche : retour à la fiche', async () => {
    for (const lien of ['piece/disparue', 'corriger/disparue', 'choisir/moteur?montee=disparue', 'divers?corrige=disparue']) {
      await ouvrirEcran(`/quad/${id}/${lien}`);
      await surFiche();
      await screen.unmount();
    }
  });

  it('version diffusée : aucun de ces écrans', async () => {
    simulerVersionDiffusee('calculateur');
    await ouvrirEcran(`/quad/${id}/historique`);
    absent(textes.historique.titre);
    absent('0 changement');
  });

  it('police × 2 : zones tactiles d’au moins 48', async () => {
    Dimensions.set({ window: { width: 320, height: 640, scale: 2, fontScale: 2 } });
    await ouvrirFiche();
    await appuyer(/^Moteurs, /);
    await bouton(textes.remplacer.moteur);
    for (const zone of screen.getAllByRole('button')) {
      const style = styleDe(zone);
      expect(Number(style.minHeight ?? style.height)).toBeGreaterThanOrEqual(48);
    }
  });
});

it('chaque rôle a ses phrases, sans rien composer', () => {
  const roles = Object.keys(build.role) as Role[];
  const phrases = roles.flatMap((role) => [textes.pose[role], textes.remplacer[role], build.retire[role]]);
  expect(new Set(phrases).size).toBe(30);
  expect(phrases.filter((phrase) => /undefined|\{\{/.test(phrase))).toEqual([]);
  expect(cal.nav.retour).toBeTruthy();
});
