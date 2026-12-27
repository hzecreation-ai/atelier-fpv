import { creerCatalogue } from '@/catalogue/chargeur';
import { fichierFictif, pieceMinimale } from '@/catalogue/pieces-de-test';
import { CATEGORIES, schemasCaracteristiques, type CategoriePiece, type PieceCatalogue } from '@/catalogue/schema';

import { CARACTERISTIQUES, champsDeSaisie } from '../catalogue/caracteristiques';
import {
  changerCategorie,
  changerLigne,
  changerRole,
  COCHEE,
  controler,
  lireLigne,
  pieceAjoutee,
  reprendreSaisie,
  SAISIE_VIDE,
  saisieDe,
  valeursCorrigees,
  type Saisie,
} from './saisie';

const saisir = (categorie: CategoriePiece, changements: Partial<Saisie> = {}): Saisie => ({
  ...SAISIE_VIDE,
  categorie,
  nom: 'Pièce',
  poids: '10',
  ...changements,
});
const ligne = (cle: string, ...textes: string[]) => ({ lignes: { [`cat.champ.${cle}`]: textes } });
const lire = (categorie: CategoriePiece, changements: Partial<Saisie>) => {
  const { erreurs, caracteristiques } = controler(saisir(categorie, changements));
  return erreurs.length > 0 ? erreurs.map(({ texte }) => texte) : caracteristiques;
};
const duCatalogue = (categorie: string, caracteristiques: object): PieceCatalogue =>
  creerCatalogue([fichierFictif([pieceMinimale(categorie, { caracteristiques })])]).pieces[0];
const telle = (catalogue: PieceCatalogue) => ({
  piece: catalogue,
  origine: 'catalogue' as const,
  reference: { ref_type: 'catalogue' as const, ref_id: catalogue.id },
  catalogue,
  champsCorriges: [],
  caracteristiquesRefusees: false,
});

it.each(CATEGORIES)('%s : chaque champ du schéma se saisit, sauf les rôles, le tableau de poussée, le taux maximal et le courant annoncé', (categorie) => {
  const saisis = CARACTERISTIQUES[categorie].flatMap(({ saisie }) => champsDeSaisie(saisie));
  const attendus = Object.keys(schemasCaracteristiques[categorie].shape).filter(
    (champ) => !['roles_integres', 'poussee', 'c_max', 'courant_annonce_a'].includes(champ),
  );
  expect([...new Set(saisis)].sort()).toEqual(attendus.sort());
});

it.each(CATEGORIES)('%s : les trois champs obligatoires suffisent', (categorie) => {
  const saisie = saisir(categorie, { nom: ' Pièce ' });
  const controle = controler(saisie);
  expect(controle.erreurs).toEqual([]);
  expect(pieceAjoutee(saisie, controle)).toEqual({
    categorie, nom: 'Pièce', marque: null, poids_g: 10, prix_centimes: null, caracteristiques: {},
  });
});

it('obligatoires vides : une erreur chacun, dans l’ordre de l’écran', () => {
  expect(controler({ ...SAISIE_VIDE, nom: '  ', poids: ' ' }).erreurs).toEqual([
    { champ: 'categorie', texte: 'perso.categorie.manquante' },
    { champ: 'nom', texte: 'perso.nom.manquant' },
    { champ: 'poids', texte: 'perso.poids.manquant' },
  ]);
});

describe('poids et prix', () => {
  it.each([['4,6', 4.6], ['4.6', 4.6], [' 1 250 ', 1250]])('poids « %s »', (poids, attendu) => {
    expect(controler(saisir('fc', { poids })).poids_g).toBe(attendu);
  });
  it.each(['0', '0,0', '-1', 'abc', '1,2,3', '1e3'])('poids « %s » refusé', (poids) => {
    expect(controler(saisir('fc', { poids })).erreurs).toEqual([{ champ: 'poids', texte: 'perso.poids.invalide' }]);
  });
  it.each(['9'.repeat(400), '1000001', '0,0004'])('poids démesuré refusé avec un message (%#)', (poids) => {
    expect(controler(saisir('fc', { poids })).erreurs).toEqual([{ champ: 'poids', texte: 'perso.valeur.hors_limites' }]);
  });
  it.each([['0', 0], ['21,90', 2190], ['22,475', 2248], ['0,29', 29], ['', undefined]])('prix « %s »', (prix, centimes) => {
    expect(controler(saisir('moteur', { prix }))).toMatchObject({ erreurs: [], prix_centimes: centimes });
  });
  it.each([['-1', 'perso.prix.invalide'], ['x', 'perso.prix.invalide'], ['9'.repeat(400), 'perso.valeur.hors_limites']])(
    'prix « %.5s » refusé',
    (prix, texte) => expect(controler(saisir('moteur', { prix })).erreurs).toEqual([{ champ: 'prix', texte }]),
  );
  it.each<[CategoriePiece, string, string[], boolean]>([
    ['moteur', '325', [], true],
    ['moteur', '32,5', [], false],
    ['fc', '60', [], true],
    ['fc', '60', ['esc'], false],
  ])('%s de %s g, rôles %j : inhabituel = %p, sans bloquer', (categorie, poids, roles, poidsDouteux) => {
    expect(controler(saisir(categorie, { poids, roles }))).toMatchObject({ erreurs: [], poidsDouteux });
  });
});

// Bornes élargies au 041-14a : une faute d'unité ou un zéro de trop reste signalé, sans jamais bloquer.
it.each<[CategoriePiece, string, string[], string[]]>([
  ['esc', 'plage_s', ['4', '12'], ['4', '13']],
  ['fc', 'plage_s', ['4', '12'], ['4', '36']],
  ['moteur', 'plage_s', ['4', '8'], ['4', '12']],
  ['moteur', 'kv', ['500'], ['196']],
  ['batterie', 'capacite_mah', ['16000'], ['130000']],
  ['batterie', 'capacite_mah', ['8000'], ['1,3']],
  ['batterie', 'c', ['1'], ['0,5']],
])('%s, %s : « %s » sans avertissement, « %s » avec', (categorie, cle, normale, absurde) => {
  const caracteristique = CARACTERISTIQUES[categorie].find(({ libelle }) => libelle === `cat.champ.${cle}`)!;
  const lues = [normale, absurde].map((textes) => lireLigne(saisir(categorie, ligne(cle, ...textes)), caracteristique));
  expect(lues.map(({ erreur, douteuse }) => [erreur, douteuse])).toEqual([[undefined, false], [undefined, true]]);
});

it.each([['2000', false], ['2001', true], ['0,2', true]])('batterie de « %s » g : avertissement %s', (poids, attendu) => {
  expect(controler(saisir('batterie', { poids }))).toMatchObject({ erreurs: [], poidsDouteux: attendu });
});

describe('caractéristiques', () => {
  it.each<[CategoriePiece, string, string[], unknown]>([
    ['moteur', 'kv', ['1 755'], { kv: 1755 }],
    ['moteur', 'taille', ['1303,5'], { taille: '1303.5' }],
    ['moteur', 'taille', ['23'], ['perso.taille.invalide']],
    ['moteur', 'taille', ['22070'], ['perso.taille.invalide']],
    ['moteur', 'taille', ['grand'], ['perso.taille.invalide']],
    ['moteur', 'taille', ['99999999'], ['perso.valeur.hors_limites']],
    ['moteur', 'kv', ['x'], ['perso.valeur.invalide']],
    ['moteur', 'kv', ['0'], ['perso.valeur.invalide']],
    ['moteur', 'plage_s', ['4', '6'], { s_min: 4, s_max: 6 }],
    ['moteur', 'plage_s', ['', '6'], { s_max: 6 }],
    ['moteur', 'plage_s', ['6', '4'], ['perso.plage.inversee']],
    ['moteur', 'plage_s', ['4,5', '6'], ['perso.elements.invalide']],
    ['moteur', 'plage_s', ['', 'x'], ['perso.elements.invalide']],
    ['moteur', 'plage_s', ['4', '9999999'], ['perso.valeur.hors_limites']],
    ['batterie', 's', ['0'], ['perso.elements.invalide']],
    ['vtx', 'tension', ['x', '26'], ['perso.valeur.invalide']],
    ['vtx', 'tension', ['7', '26,4'], { tension_min_v: 7, tension_max_v: 26.4 }],
    ['moteur', 'entraxe_moteur_mm', ['16', '19'], { entraxe_mm: [16, 19] }],
    ['moteur', 'entraxe_moteur_mm', ['16', ''], ['perso.entraxe.incomplet']],
    ['moteur', 'entraxe_moteur_mm', ['', '16'], ['perso.entraxe.incomplet']],
    ['moteur', 'entraxe_moteur_mm', ['16', 'x'], ['perso.valeur.invalide']],
    ['moteur', 'entraxe_moteur_mm', ['16', '9999999'], ['perso.valeur.hors_limites']],
    ['chassis', 'entraxes_pile_mm', ['20', '20', '30,5'], ['perso.entraxe.incomplet']],
    ['chassis', 'entraxe_moteur_mm', ['16', '16', '', '', '19', '19'],
      { entraxe_moteur_mm: [16, 16], autres_entraxes_moteur_mm: [[19, 19]] }],
    ['chassis', 'entraxes_pile_mm', ['20', '20', '30,5', '30,5'], { entraxes_pile_mm: [[20, 20], [30.5, 30.5]] }],
    ['chassis', 'formats_camera', ['micro', 'nano'], { formats_camera: ['micro', 'nano'] }],
    ['camera', 'format', ['micro'], { format: 'micro' }],
    ['helice', 'pales', ['1'], ['perso.pales.invalide']],
    ['helice', 'pales', ['2,5'], ['perso.pales.invalide']],
    ['helice', 'pales', ['trois'], ['perso.pales.invalide']],
    ['batterie', 'capacite_mah', ['99999999'], ['perso.valeur.hors_limites']],
  ])('%s, %s = %j', (categorie, cle, textes, attendu) => {
    expect(lire(categorie, ligne(cle, ...textes))).toEqual(attendu);
  });

  it('une autre catégorie efface ses seules valeurs propres ; la même ne change rien', () => {
    const saisie = saisir('fc', { marque: 'M', prix: '5', roles: ['esc'], ...ligne('plage_s', '4', '6') });
    expect(changerCategorie(saisie, 'fc')).toBe(saisie);
    expect(changerCategorie(saisie, 'vtx')).toEqual({ ...saisie, categorie: 'vtx', roles: [], lignes: {} });
  });

  it.each<[CategoriePiece, string, string, string[]]>([
    ['fc', 'esc', 'courant_continu_a', ['45']],
    ['vtx', 'camera', 'format', ['nano']],
  ])('%s : décocher « %s » enlève %s, et garde le reste', (categorie, role, cle, textes) => {
    const base = saisir(categorie, ligne('entraxe_mm', '20', '20'));
    const cochee = changerLigne(changerRole(base, role, true), `cat.champ.${cle}`, textes);
    const { caracteristiques } = pieceAjoutee(cochee, controler(cochee));
    expect(schemasCaracteristiques[categorie].safeParse(caracteristiques).success).toBe(true);
    expect(caracteristiques).toMatchObject({ roles_integres: [role], entraxe_mm: [20, 20] });
    expect(Object.keys(caracteristiques)).toContain(cle);
    expect(changerRole(cochee, role, false)).toEqual(base);
  });
});

describe('relire une pièce', () => {
  it.each<[CategoriePiece, object]>([
    ['chassis', { helice_max_po: 5.1, entraxe_moteur_mm: [16, 16], autres_entraxes_moteur_mm: [[19, 19]], entraxes_pile_mm: [[20, 20]], formats_camera: ['micro', 'nano'] }],
    ['moteur', { taille: '1303.5', kv: 1755, entraxe_mm: [16, 16], s_max: 6 }],
    ['esc', { entraxe_mm: [30.5, 30.5], autres_entraxes_mm: [[20, 20]] }],
    ['fc', { roles_integres: ['esc', 'vtx'], courant_continu_a: 45, s_min: 3 }],
    ['vtx', { roles_integres: ['camera'], format: 'nano', tension_min_v: 7 }],
    ['batterie', { s: 6, capacite_mah: 1300, c: 150 }],
    ['helice', { diametre_po: 5, pas_po: 3.5, pales: 3, profil_3d: true }],
    ['helice', { diametre_po: 5 }],
  ])('%s : les mêmes valeurs après un aller-retour', (categorie, caracteristiques) => {
    const saisie = saisieDe({ piece: duCatalogue(categorie, caracteristiques) });
    expect(pieceAjoutee(saisie, controler(saisie)).caracteristiques).toEqual(caracteristiques);
  });

  it('type de batterie : gardé, retiré par « Je ne sais pas », inconnu ignoré (ticket 041-14c)', () => {
    const prete = telle(duCatalogue('batterie', { s: 6, chimie: 'li_ion' }));
    const lu = (saisie: Saisie) => pieceAjoutee(saisie, controler(saisie), prete).caracteristiques;
    expect(lu(saisieDe(prete))).toEqual({ s: 6, chimie: 'li_ion' });
    expect(lu(changerLigne(saisieDe(prete), 'cat.champ.chimie', []))).toEqual({ s: 6 });
    expect(lu(changerLigne(saisieDe(prete), 'cat.champ.chimie', ['nimh']))).toEqual({ s: 6 });
  });

  it('un tableau de poussée, que le formulaire ne montre pas, est gardé', () => {
    const poussee = [{ helice: { diametre_po: 5, pas_po: 4, pales: 3 }, s: 6, points: [{ gaz_pct: 100, poussee_g: 1500, courant_a: 36 }] }];
    const prete = telle(duCatalogue('moteur', { kv: 1900, poussee }));
    const saisie = saisieDe(prete);
    expect(pieceAjoutee(saisie, controler(saisie), prete).caracteristiques).toEqual({ kv: 1900, poussee });
    const autre = changerCategorie(saisie, 'helice');
    expect(pieceAjoutee(autre, controler(autre), prete).caracteristiques).toEqual({});
  });
});

describe('correction', () => {
  const chassis = duCatalogue('chassis', { formats_camera: ['nano', 'micro'], entraxes_pile_mm: [[20, 20], [30.5, 30.5]] });
  const moteur = duCatalogue('moteur', { s_min: 4, s_max: 6, kv: 1900 });
  const corriger = (piece: PieceCatalogue, changements: Partial<Saisie>) => {
    const saisie = saisieDe({ piece });
    const complete = { ...saisie, ...changements, lignes: { ...saisie.lignes, ...changements.lignes } };
    return { controle: controler(complete, piece), valeurs: valeursCorrigees(controler(complete, piece), telle(piece)) };
  };

  it('cocher ou écrire dans un autre ordre n’est pas une correction', () => {
    const { valeurs } = corriger(chassis, {
      lignes: { ...ligne('formats_camera', 'micro', 'nano').lignes, ...ligne('entraxes_pile_mm', '30,5', '30,5', '20', '20').lignes },
    });
    expect(valeurs.caracteristiques).toEqual(chassis.caracteristiques);
  });

  it('champs vidés : rétablis, jamais « manquants » ; une seule borne peut rester vide', () => {
    const { controle, valeurs } = corriger(moteur, { poids: '', ...ligne('plage_s', '4', '') });
    expect(controle.erreurs).toEqual([]);
    expect(valeurs).toEqual({ poids_g: null, prix_centimes: null, caracteristiques: { s_min: 4, kv: 1900 } });
  });
});

describe('case « Hélice de vol 3D » (ticket 048)', () => {
  const CASE = 'cat.champ.profil_3d';
  const vol3d = duCatalogue('helice', { diametre_po: 5, profil_3d: true });
  const classique = duCatalogue('helice', { diametre_po: 5 });
  const valeurs = (piece: PieceCatalogue, textes: string[]) =>
    valeursCorrigees(controler(changerLigne(saisieDe({ piece }), CASE, textes), piece), telle(piece)).caracteristiques;

  it('cochée puis décochée : la même saisie qu’au départ', () => {
    const depart = saisieDe({ piece: classique });
    const cochee = changerLigne(depart, CASE, [COCHEE]);
    expect(pieceAjoutee(cochee, controler(cochee)).caracteristiques).toEqual({ diametre_po: 5, profil_3d: true });
    expect(changerLigne(cochee, CASE, [])).toEqual(depart);
  });

  it('pièce du catalogue : décocher corrige, cocher aussi ; sans changement, rien', () => {
    expect(valeurs(vol3d, [])).toEqual({ diametre_po: 5, profil_3d: false });
    expect(valeurs(vol3d, [COCHEE])).toEqual({ diametre_po: 5, profil_3d: true });
    expect(valeurs(classique, [COCHEE])).toEqual({ diametre_po: 5, profil_3d: true });
    expect(valeurs(classique, [])).toEqual({ diametre_po: 5 });
  });

  it('brouillon d’une case décochée, repris après une mise à jour du catalogue : reste décochée', () => {
    const depart = saisieDe({ piece: vol3d });
    const saisie = changerLigne(depart, CASE, []);
    expect(reprendreSaisie({ saisie, depart }, depart).lignes).toEqual(saisie.lignes);
  });
});

describe('reprendre un brouillon après une mise à jour du catalogue', () => {
  const de = (caracteristiques: object) => saisieDe({ piece: duCatalogue('esc', caracteristiques) });
  const E = { entraxe_mm: [30.5, 30.5], autres_entraxes_mm: [[20, 20]] };
  const depart = de({ ...E, courant_continu_a: 50, s_min: 3, s_max: 6 });
  const actuelle = de({ entraxe_mm: [30.5, 30.5], courant_continu_a: 60, s_min: 3, s_max: 8 });

  it('rien de touché : les valeurs d’aujourd’hui', () => {
    expect(reprendreSaisie({ saisie: depart, depart }, actuelle)).toEqual(actuelle);
  });

  it('chaque valeur touchée est gardée, même illisible ou vidée ; une plage ou un groupe d’entraxes en entier', () => {
    const touches = { ...ligne('plage_s', '4', '6').lignes, ...ligne('entraxe_mm', '30,5', '30,5', 'x', '20').lignes };
    const { 'cat.champ.courant_continu_a': _, ...autres } = depart.lignes;
    const saisie = { ...depart, poids: '15,', lignes: { ...autres, ...touches } };
    expect(reprendreSaisie({ saisie, depart }, actuelle)).toEqual({ ...actuelle, poids: '15,', lignes: touches });
  });

  it('valeur nouvelle au catalogue : reprise ; valeur ajoutée par le pilote : gardée', () => {
    const vide = de({});
    const saisie = { ...vide, ...ligne('plage_s', '', '6') };
    const { lignes } = reprendreSaisie({ saisie, depart: vide }, actuelle);
    expect(lignes).toEqual({ ...actuelle.lignes, ...ligne('plage_s', '', '6').lignes });
  });
});
