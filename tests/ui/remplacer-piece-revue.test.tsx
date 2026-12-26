/** Revue du ticket 022 : gestes qui se croisent, doubles appuis, quad ou pièce disparus pendant un choix, lecture et zones tactiles. */
import { act, fireEvent, screen } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import { chargerCatalogue } from '@/catalogue/chargeur';
import type { CategoriePiece } from '@/catalogue/schema';
import type { Role } from '@/donnees/types';
import fr from '@/i18n/fr.json';
import { monterPiece } from '@/quads/changements';

import { enEspacesSimples } from '../jeux/textes';
import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, passerDelaiAnnuler, prechargerAppli, styleDe } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));

const { quad: textes, build, cat, commun, perso, atelier } = fr;
const PIECES: Partial<Record<CategoriePiece, string>> = {
  chassis: 'chassis-tbs-source-one-v6-5po', moteur: 'moteur-iflight-xing2-2207-1855kv', helice: 'helice-gemfan-hurricane-mck-51466-3',
  fc: 'fc-speedybee-f405-v4-30x30', esc: 'esc-speedybee-bls-55a-30x30', vtx: 'vtx-speedybee-tx-ultra', camera: 'camera-foxeer-micro-toothless-3',
};
let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let id: string;

const lectures = () => screen.queryAllByLabelText(/./).map((e) => enEspacesSimples(String(e.props.accessibilityLabel)));
const bouton = async (name: string | RegExp) => (await screen.findAllByRole('button', { name })).at(-1)!;
const appuyer = async (name: string | RegExp) => fireEvent.press(await bouton(name));
const deuxFois = async (name: string | RegExp) => {
  const cible = await bouton(name);
  await act(async () => {
    cible.props.onClick();
    cible.props.onClick();
  });
};
const ecrire = async (libelle: string, valeur: string) => fireEvent.changeText(await screen.findByLabelText(new RegExp(`^${libelle}(, .)?$`)), valeur);
const poser = () => act(async () => {});
const surFiche = async () => {
  await bouton(textes.menu.a11y);
  await poser();
};
const ouvrirFiche = async () => {
  await ouvrirEcran(`/quad/${id}`);
  await surFiche();
};
const annuler = async (name = commun.annuler) => {
  passerDelaiAnnuler();
  await appuyer(name);
  await poser();
};
const historique = async () => (await donnees.depots.quads.listerHistorique(id)).lignes.map(({ role, piece_retiree, piece_posee }) => [role, piece_retiree?.nom ?? null, piece_posee?.nom ?? null]);
const montees = async () => (await donnees.depots.quads.listerPieces(id)).lignes;
const photo = async () => [await donnees.base.lire('SELECT rowid, * FROM quad_piece ORDER BY rowid'), await donnees.base.lire('SELECT * FROM quad_historique ORDER BY rowid')];
const choisirMoteur = async () => {
  await appuyer(/^Moteurs, /);
  await appuyer(textes.remplacer.moteur);
  await ecrire(cat.recherche, 'XING2 2306 1755');
};

prechargerAppli('/builds', '/atelier');
beforeEach(async () => {
  donnees = await nouvelleBase();
  Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } });
  ({ id } = await donnees.depots.quads.creer({ nom: 'Hibou' }));
  for (const [role, ref_id] of Object.entries(PIECES)) await monterPiece(donnees.depots, id, role as CategoriePiece, { ref_type: 'catalogue', ref_id });
  await donnees.base.executer('DELETE FROM quad_historique');
});
afterEach(() => jest.restoreAllMocks());

describe('gestes qui se croisent', () => {
  it('nouvelle pièce corrigée dans la première seconde, puis « Annuler » : l’ancienne revient, à l’identique', async () => {
    const avant = await photo();
    await ouvrirFiche();
    await choisirMoteur();
    await appuyer(/^XING2 2306 1755KV/);
    await surFiche();
    await appuyer(/^Moteurs, /);
    await appuyer(textes.piece.corriger);
    await ecrire(cat.poids.moteur, '40');
    await appuyer(build.divers.enregistrer);
    await surFiche();
    expect(lectures()).toContain('Moteurs, XING2 2306 1755KV, 4 × 40 grammes');
    await annuler();
    expect(await photo()).toEqual(avant);
    expect(lectures()).toContain('Moteurs, XING2 2207 1855KV, 4 × 31,6 grammes');
  });

  it('deux gestes de suite : « Annuler » ne défait que le dernier', async () => {
    await ouvrirFiche();
    await choisirMoteur();
    await appuyer(/^XING2 2306 1755KV/);
    await surFiche();
    await appuyer(/^VTX, /);
    await appuyer(textes.piece.retirer);
    await surFiche();
    await annuler(build.retire['annuler.a11y']);
    expect(await historique()).toEqual([['moteur', 'XING2 2207 1855KV', 'XING2 2306 1755KV']]);
    expect(screen.queryAllByRole('button', { name: commun.annuler })).toHaveLength(0);
    expect(lectures()).toContain('VTX, TX Ultra, 7 grammes');
  });

  it('quad supprimé pendant le choix : c’est dit, rien n’est écrit, et le retour mène à la liste', async () => {
    await ouvrirFiche();
    await choisirMoteur();
    const nouvelle = await bouton(/^XING2 2306 1755KV/);
    await donnees.depots.quads.supprimer(id);
    await fireEvent.press(nouvelle);
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    expect(await photo()).toEqual([[], []]);
    await appuyer(commun.annuler);
    expect(await screen.findByRole('header', { name: atelier.liste.titre })).toBeTruthy();
  });

  it('pièce déjà changée pendant le choix : refusé, jamais deux moteurs, et le retour mène à la fiche à jour', async () => {
    await ouvrirFiche();
    await choisirMoteur();
    const nouvelle = await bouton(/^XING2 2306 1755KV/);
    await monterPiece(donnees.depots, id, 'moteur', { ref_type: 'catalogue', ref_id: PIECES.moteur! });
    const avant = await photo();
    await fireEvent.press(nouvelle);
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    expect(await photo()).toEqual(avant);
    await appuyer(commun.annuler);
    await surFiche();
    expect(lectures().filter((l) => l.startsWith('Moteurs, '))).toHaveLength(1);
  });
});

describe('double appui : un seul geste, un seul retour', () => {
  it('divers ajouté, corrigé, puis retiré', async () => {
    await ouvrirFiche();
    await appuyer(new RegExp(`^(${build.divers.ajouter}|Divers)`));
    await ecrire(perso.champ.nom, 'Vis');
    await ecrire(build.divers.poids, '3');
    await deuxFois(textes.divers.ajouter);
    await surFiche();
    await appuyer(/^Divers, Vis/);
    await appuyer(build.divers.modifier);
    await ecrire(build.divers.poids, '4');
    await deuxFois(build.divers.enregistrer);
    await surFiche();
    await appuyer(/^Divers, Vis, 4 grammes/);
    await deuxFois(textes.piece.retirer);
    await surFiche();
    expect(await historique()).toEqual([['divers', 'Vis', null], ['divers', null, 'Vis']]);
  });

  it('« Ajouter ma pièce » : une pièce, une ligne ; « Annuler » la garde dans « Mes pièces »', async () => {
    const [avant] = await photo();
    await ouvrirFiche();
    await appuyer(/^VTX, /);
    await appuyer(textes.remplacer.vtx);
    await ecrire(cat.recherche, 'Mon VTX');
    await appuyer(build.choix.ma_piece);
    await ecrire('Poids', '9');
    await deuxFois(perso.enregistrer);
    await surFiche();
    expect(await historique()).toHaveLength(1);
    await annuler();
    expect((await photo())[0]).toEqual(avant);
    expect(await donnees.base.lire('SELECT nom, archive FROM piece_perso')).toEqual([{ nom: 'Mon VTX', archive: 0 }]);
  });

  it('« Retirer » de la note de doublon', async () => {
    const carte = chargerCatalogue().pieces.find((p) => p.categorie === 'fc' && (p.caracteristiques as { roles_integres?: string[] }).roles_integres?.includes('esc'))!;
    await monterPiece(donnees.depots, id, 'fc', { ref_type: 'catalogue', ref_id: carte.id });
    await donnees.base.executer('DELETE FROM quad_historique');
    await ouvrirFiche();
    await deuxFois(/^Retirer « BLS 55A/);
    await poser();
    expect(await historique()).toHaveLength(1);
  });
});

it.each<Role>(['esc', 'vtx', 'camera', 'recepteur'])('carte qui intègre %s, puis une pièce à part : les deux restent, la note le dit', async (role) => {
  const hote = chargerCatalogue().pieces.find((p) => p.categorie !== role && (p.caracteristiques as { roles_integres?: string[] }).roles_integres?.includes(role));
  if (!hote) throw new Error(`aucune carte avec ${role}`);
  const seule = chargerCatalogue().pieces.find((p) => p.categorie === role && !('roles_integres' in p.caracteristiques))!;
  const enPlace = (await montees()).find((l) => l.role === role);
  if (enPlace) await donnees.depots.quads.retirerPiece(enPlace.id);
  await monterPiece(donnees.depots, id, hote.categorie, { ref_type: 'catalogue', ref_id: hote.id });
  await ouvrirFiche();
  await appuyer(new RegExp(`^${build.role[role]}, Intégré à`));
  expect(await screen.findByText(textes.remplacer.sans_controle)).toBeTruthy();
  await ecrire(cat.recherche, seule.nom);
  await fireEvent.press((await screen.findAllByRole('button', { name: new RegExp(`^${seule.nom.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`) }))[0]);
  await surFiche();
  expect(screen.getByText((build.doublon as Record<string, string>)[role].replace('{{piece}}', hote.nom))).toBeTruthy();
  const roles = (await montees()).map((l) => l.role);
  expect(roles).toEqual(expect.arrayContaining([role, hote.categorie]));
});

it('prix inconnu après un remplacement : le total se dit incomplet, puis complet une fois corrigé ici', async () => {
  await donnees.base.executer("UPDATE quad_piece SET instantane = json_set(instantane, '$.prix_centimes', 1000)");
  await ouvrirFiche();
  const prix = () => lectures().find((l) => l.startsWith(textes.prix.titre))!;
  expect(prix()).toBe(`${textes.prix.titre}, 130,00 €`); // 5 pièces + 4 moteurs + 4 hélices
  await choisirMoteur();
  await appuyer(/^XING2 2306 1755KV/);
  await surFiche();
  expect(prix()).toMatch(/90,00 €.*(incomplet|sans prix)/);
  await appuyer(/^Moteurs, /);
  await appuyer(textes.piece.corriger);
  await ecrire(perso.champ.prix_moteur, '20');
  await appuyer(build.divers.enregistrer);
  await surFiche();
  expect(prix()).toBe(`${textes.prix.titre}, 170,00 €`);
});

it('rôle lui-même illisible : la ligne se montre, sans action, sans total', async () => {
  await donnees.base.executerScript('PRAGMA ignore_check_constraints = ON');
  await donnees.base.executer("UPDATE quad_piece SET role = 'aile' WHERE role = 'vtx'");
  await ouvrirFiche();
  expect(screen.getByText('1 pièce illisible')).toBeTruthy();
  expect(screen.queryByText(textes.remplacer.court)).toBeNull();
  expect(lectures().find((l) => l.startsWith('Poids sans batterie'))).toContain(commun.donnee_manquante);
});

it.each([[320, 1], [320, 2]])('%i de large, police × %i : tous les écrans du ticket ont des zones d’au moins 48', async (width, fontScale) => {
  Dimensions.set({ window: { width, height: 640, scale: 2, fontScale } });
  const moteur = (await montees()).find((l) => l.role === 'moteur')!.id;
  for (const suite of ['', '/historique', `/piece/${moteur}`, `/corriger/${moteur}`, `/choisir/moteur?montee=${moteur}`, `/voir/${PIECES.moteur}?montee=${moteur}`, '/divers', '/ajouter/vtx']) {
    await ouvrirEcran(`/quad/${id}${suite}`);
    await poser();
    for (const zone of screen.getAllByRole('button')) {
      const style = styleDe(zone);
      expect([suite, zone.props.accessibilityLabel, Number(style.minHeight ?? style.height) >= 48]).toEqual([suite, zone.props.accessibilityLabel, true]);
      expect(String(zone.props.accessibilityLabel ?? '')).not.toMatch(/undefined|\{\{|^$/);
    }
    await screen.unmount();
  }
});
