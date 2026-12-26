import type { BaseSql } from '@/donnees/base';
import type { NouvelleBatterie } from '@/donnees/depots/batteries';
import type { NouvellePiecePerso } from '@/donnees/depots/piecesPerso';
import type { NouvellePieceQuad } from '@/donnees/depots/quads';
import { ErreurLigneIllisible } from '@/donnees/tables';

import { compterLignes, creerDepotsDeTest } from '../baseSqlJs';

type Depots = Awaited<ReturnType<typeof creerDepotsDeTest>>['depots'];

let base: BaseSql;
let depots: Depots;

beforeEach(async () => {
  ({ base, depots } = await creerDepotsDeTest());
});

const MOTEUR: NouvellePiecePerso = {
  categorie: 'moteur',
  nom: 'Moteur A',
  poids_g: 32.5,
  caracteristiques: { kv: 1950, entraxe_mm: [16, 16] },
};
const pieceQuad = (role: NouvellePieceQuad['role'], nom: string): NouvellePieceQuad => ({
  role,
  ref_type: 'catalogue',
  ref_id: `cat-${nom}`,
  quantite: 1,
  instantane: { nom, poids_g: 10 },
});
const batterie = (code: string, numero = code): NouvelleBatterie => ({ code, numero, s: 6, capacite_mah: 1100 });

describe('pièces perso', () => {
  it('enregistre et relit une pièce, champs inconnus à null', async () => {
    const piece = await depots.piecesPerso.creer(MOTEUR);
    expect(piece).toMatchObject({ ...MOTEUR, marque: null, prix_centimes: null, archive: 0 });
    expect(await depots.piecesPerso.lire(piece.id)).toEqual(piece);
    expect(await depots.piecesPerso.lire('inconnue')).toBeNull();
  });

  it('liste par nom sans tenir compte de la casse, et par catégorie', async () => {
    await depots.piecesPerso.creer({ ...MOTEUR, nom: 'zeta' });
    await depots.piecesPerso.creer({ ...MOTEUR, nom: 'Beta' });
    await depots.piecesPerso.creer({ ...MOTEUR, nom: 'alpha', categorie: 'esc' });
    expect((await depots.piecesPerso.lister()).lignes.map((p) => p.nom)).toEqual(['alpha', 'Beta', 'zeta']);
    expect((await depots.piecesPerso.lister('moteur')).lignes.map((p) => p.nom)).toEqual(['Beta', 'zeta']);
  });

  it('modifie les champs fournis, efface avec null, garde les autres', async () => {
    const piece = await depots.piecesPerso.creer({ ...MOTEUR, marque: 'M', prix_centimes: 2500 });
    await depots.piecesPerso.modifier(piece.id, { poids_g: 33, prix_centimes: null, nom: undefined });
    const relue = await depots.piecesPerso.lire(piece.id);
    expect(relue).toMatchObject({ nom: 'Moteur A', marque: 'M', poids_g: 33, prix_centimes: null });
    expect(relue!.modifie_le > piece.modifie_le).toBe(true);
  });

  it('refuse de modifier une pièce absente ou une colonne inconnue', async () => {
    await expect(depots.piecesPerso.modifier('inconnue', { nom: 'X' })).rejects.toThrow('introuvable');
    const piece = await depots.piecesPerso.creer(MOTEUR);
    const injection = { 'nom = 1; --': 'x' } as object;
    await expect(depots.piecesPerso.modifier(piece.id, injection)).rejects.toThrow('Colonne inconnue');
  });

  it('exige un poids, sauf pour la copie d’une pièce du catalogue', async () => {
    await expect(depots.piecesPerso.creer({ ...MOTEUR, poids_g: null })).rejects.toThrow(/CHECK/);
    const copie = await depots.piecesPerso.creer({ ...MOTEUR, poids_g: null, id_catalogue_origine: 'mot-1' });
    expect(copie.poids_g).toBeNull();
    expect(await depots.piecesPerso.lireToutes()).toEqual([copie]);
  });

  it('supprime une pièce libre, archive une pièce utilisée par un build ou un quad', async () => {
    const libre = await depots.piecesPerso.creer(MOTEUR);
    const duBuild = await depots.piecesPerso.creer(MOTEUR);
    const duQuad = await depots.piecesPerso.creer(MOTEUR);
    const build = await depots.builds.creer({ nom: 'B', style_vol: 'calme' });
    await depots.builds.poserPiece(build.id, { role: 'moteur', ref_type: 'perso', ref_id: duBuild.id, quantite: 4 });
    await depots.quads.creer({ nom: 'Q', style_vol: 'calme' }, [
      { role: 'moteur', ref_type: 'perso', ref_id: duQuad.id, quantite: 4, instantane: {} },
    ]);

    expect(await depots.piecesPerso.supprimer(libre.id)).toBe('supprimee');
    expect(await depots.piecesPerso.supprimer(duBuild.id)).toBe('archivee');
    expect(await depots.piecesPerso.supprimer(duQuad.id)).toBe('archivee');
    await expect(depots.piecesPerso.supprimer(libre.id)).rejects.toThrow('introuvable');

    expect(await depots.piecesPerso.lire(libre.id)).toBeNull();
    expect((await depots.piecesPerso.lister()).lignes).toEqual([]);
    expect((await depots.piecesPerso.lire(duBuild.id))!.archive).toBe(1);
    await depots.piecesPerso.restaurer(duBuild.id);
    expect((await depots.piecesPerso.lister()).lignes).toHaveLength(1);
    await depots.piecesPerso.archiver(duBuild.id);
    expect((await depots.piecesPerso.lister()).lignes).toHaveLength(0);
  });
});

describe('builds', () => {
  it('accepte un build incomplet : sans style de vol, divers sans libellé ni poids', async () => {
    const build = await depots.builds.creer({ nom: 'Brouillon' });
    expect(build.style_vol).toBeNull();
    const divers = await depots.builds.poserPiece(build.id, { role: 'divers', quantite: 1 });
    expect(divers).toMatchObject({ ref_id: null, libelle_divers: null, poids_divers_g: null });
  });

  const creerBuild = () => depots.builds.creer({ nom: 'Build', style_vol: 'freestyle' });

  it('accepte un build vide, le modifie et liste le dernier modifié d’abord', async () => {
    const a = await creerBuild();
    const b = await creerBuild();
    expect((await depots.builds.lister()).map((x) => x.id)).toEqual([b.id, a.id]);
    await depots.builds.modifier(a.id, { poussee_saisie_g: 1500, poussee_saisie_pour: 'x|-|6', style_vol: 'course' });
    expect((await depots.builds.lister()).map((x) => x.id)).toEqual([a.id, b.id]);
    expect(await depots.builds.lire(a.id)).toMatchObject({ poussee_saisie_g: 1500, poussee_saisie_pour: 'x|-|6', style_vol: 'course' });
  });

  it('remplace la pièce du même rôle, ajoute les divers', async () => {
    const build = await creerBuild();
    const piece = { role: 'esc', ref_type: 'catalogue', quantite: 1 } as const;
    await depots.builds.poserPiece(build.id, { ...piece, ref_id: 'esc-1' });
    await depots.builds.poserPiece(build.id, { ...piece, ref_id: 'esc-2' });
    await depots.builds.poserPiece(build.id, { role: 'divers', quantite: 1, libelle_divers: 'Sangle' });
    await depots.builds.poserPiece(build.id, { role: 'divers', quantite: 2, libelle_divers: 'Vis', poids_divers_g: 3 });
    const pieces = await depots.builds.listerPieces(build.id);
    expect(pieces.map((p) => p.ref_id ?? p.libelle_divers)).toEqual(['esc-2', 'Sangle', 'Vis']);
    expect(pieces[1].poids_divers_g).toBeNull();
    expect((await depots.builds.lire(build.id))!.modifie_le > build.modifie_le).toBe(true);
  });

  it('modifie et retire une pièce', async () => {
    const build = await creerBuild();
    const vis = await depots.builds.poserPiece(build.id, { role: 'divers', quantite: 1, libelle_divers: 'Vis' });
    await depots.builds.modifierPiece(vis.id, { poids_divers_g: 4.5 });
    expect(await depots.builds.listerPieces(build.id)).toEqual([{ ...vis, poids_divers_g: 4.5 }]);
    await depots.builds.retirerPiece(vis.id);
    expect(await depots.builds.listerPieces(build.id)).toEqual([]);
  });

  it('garde l’ancienne pièce si la nouvelle est refusée', async () => {
    const build = await creerBuild();
    const esc = await depots.builds.poserPiece(build.id, { role: 'esc', ref_type: 'catalogue', ref_id: 'e', quantite: 1 });
    // Échec avant la suppression (pièce perso inconnue), puis après (quantité refusée par la base).
    await expect(
      depots.builds.poserPiece(build.id, { role: 'esc', ref_type: 'perso', ref_id: 'absente', quantite: 1 }),
    ).rejects.toThrow('Pièce perso introuvable');
    await expect(
      depots.builds.poserPiece(build.id, { role: 'esc', ref_type: 'catalogue', ref_id: 'f', quantite: 0 }),
    ).rejects.toThrow(/CHECK/);
    expect(await depots.builds.listerPieces(build.id)).toEqual([esc]);
  });

  it('refuse une pièce sans référence hors divers, ou sur un build absent', async () => {
    const build = await creerBuild();
    await expect(depots.builds.poserPiece(build.id, { role: 'esc', quantite: 1 })).rejects.toThrow(/CHECK/);
    await expect(
      depots.builds.poserPiece('absent', { role: 'divers', quantite: 1, libelle_divers: 'x' }),
    ).rejects.toThrow('introuvable');
  });

  it('supprime le build et ses pièces, sans toucher au quad qui en vient', async () => {
    const build = await creerBuild();
    await depots.builds.poserPiece(build.id, { role: 'esc', ref_type: 'catalogue', ref_id: 'e', quantite: 1 });
    const quad = await depots.quads.creer(
      { nom: 'Q', style_vol: 'freestyle', build_origine_id: build.id },
      [pieceQuad('esc', 'e')],
    );
    await depots.builds.supprimer(build.id);
    expect(await compterLignes(base, 'build_piece')).toBe(0);
    expect((await depots.quads.lire(quad.id))!.build_origine_id).toBeNull();
    expect((await depots.quads.listerPieces(quad.id)).lignes).toHaveLength(1);
  });
});

describe('quads', () => {
  it('crée le quad avec ses instantanés', async () => {
    const quad = await depots.quads.creer({ nom: 'Q', style_vol: 'calme' }, [
      pieceQuad('chassis', 'c'),
      pieceQuad('moteur', 'm'),
    ]);
    expect(await depots.quads.lire(quad.id)).toEqual(quad);
    const { lignes: pieces } = await depots.quads.listerPieces(quad.id);
    expect(pieces.map((p) => p.instantane)).toEqual([
      { nom: 'c', poids_g: 10 },
      { nom: 'm', poids_g: 10 },
    ]);
    expect((await depots.quads.listerHistorique(quad.id)).lignes).toEqual([]);
  });

  it('ne crée rien si une pièce est refusée au milieu', async () => {
    await expect(
      depots.quads.creer({ nom: 'Q', style_vol: 'calme' }, [
        pieceQuad('chassis', 'c'),
        { ...pieceQuad('moteur', 'm'), quantite: 0 },
        pieceQuad('esc', 'e'),
      ]),
    ).rejects.toThrow(/CHECK/);
    expect(await compterLignes(base, 'quad')).toBe(0);
    expect(await compterLignes(base, 'quad_piece')).toBe(0);
  });

  it('remplace, ajoute et retire une pièce en gardant l’historique', async () => {
    const quad = await depots.quads.creer({ nom: 'Q', style_vol: 'calme' }, [pieceQuad('esc', 'e1')]);
    const [esc1] = (await depots.quads.listerPieces(quad.id)).lignes;
    const { piece: esc2 } = await depots.quads.remplacerPiece(esc1.id, pieceQuad('esc', 'e2'), 'grillé');
    await depots.quads.ajouterPiece(quad.id, pieceQuad('vtx', 'v'));
    await depots.quads.retirerPiece(esc2.id);

    expect((await depots.quads.listerPieces(quad.id)).lignes.map((p) => p.role)).toEqual(['vtx']);
    const { lignes: historique } = await depots.quads.listerHistorique(quad.id);
    expect(historique.map((h) => [h.role, h.piece_retiree?.nom, h.piece_posee?.nom, h.note])).toEqual([
      ['esc', 'e2', undefined, null],
      ['vtx', undefined, 'v', null],
      ['esc', 'e1', 'e2', 'grillé'],
    ]);
  });

  it('annule le remplacement en entier s’il échoue après le retrait', async () => {
    const quad = await depots.quads.creer({ nom: 'Q', style_vol: 'calme' }, [pieceQuad('esc', 'e1')]);
    const { lignes: avant } = await depots.quads.listerPieces(quad.id);
    await expect(
      depots.quads.remplacerPiece(avant[0].id, { ...pieceQuad('esc', 'e2'), quantite: 0 }),
    ).rejects.toThrow(/CHECK/);
    await expect(depots.quads.remplacerPiece(avant[0].id, pieceQuad('vtx', 'v'))).rejects.toThrow('Rôle différent');
    expect((await depots.quads.listerPieces(quad.id)).lignes).toEqual(avant);
    expect((await depots.quads.listerHistorique(quad.id)).lignes).toEqual([]);
    expect(await depots.quads.lire(quad.id)).toEqual(quad);
  });

  it('supprime pour de bon un quad, même lié à un cycle ou à une batterie ; archive et restaure', async () => {
    const [libre, vole, lie] = await Promise.all(
      ['libre', 'vole', 'lie'].map((nom) =>
        depots.quads.creer({ nom, style_vol: 'calme' }, [pieceQuad('esc', 'e')]),
      ),
    );
    const { id } = await depots.batteries.creer(batterie('AAAAAAAA'));
    await depots.cycles.ajouter(id, { quad_id: vole.id });
    await depots.batteriesQuads.associer(id, lie.id);

    await depots.quads.archiver(libre.id);
    expect((await depots.quads.lister()).map((q) => q.nom)).toEqual(['lie', 'vole']);
    expect((await depots.quads.lister({ archives: true })).map((q) => q.nom)).toEqual(['libre']);
    await depots.quads.restaurer(libre.id);
    expect(await depots.quads.lister()).toHaveLength(3);

    for (const quad of [libre, vole, lie]) await depots.quads.supprimer(quad.id);
    for (const archives of [false, true]) expect(await depots.quads.lister({ archives })).toEqual([]);
    for (const table of ['quad_piece', 'batterie_quad']) expect(await compterLignes(base, table)).toBe(0);
    expect(await base.lire('SELECT quad_id FROM cycle')).toEqual([{ quad_id: null }]);
    await expect(depots.quads.supprimer(libre.id)).rejects.toThrow('introuvable');
  });

  it('modifie la fiche', async () => {
    const quad = await depots.quads.creer({ nom: 'Q', style_vol: 'calme' });
    await depots.quads.modifier(quad.id, { nom: 'R', notes: 'ok' });
    expect(await depots.quads.lire(quad.id)).toMatchObject({ nom: 'R', style_vol: 'calme', notes: 'ok', poids_pese_g: null, poids_pese_le: null });
  });
});

describe('batteries', () => {
  it.each(['code', 'numero', 's', 'capacite_mah'])('exige %s', async (champ) => {
    await expect(depots.batteries.creer({ ...batterie('AAAAAAAA'), [champ]: null })).rejects.toThrow(/NOT NULL/);
  });

  it('accepte null pour tous les champs facultatifs', async () => {
    const inconnus = { nom: null, c: null, chimie: null, marque: null, date_achat: null, prix_centimes: null, poids_g: null };
    expect(await depots.batteries.creer({ ...batterie('AAAAAAAA'), ...inconnus })).toMatchObject(inconnus);
  });

  it('crée une batterie bonne et non chargée, retrouvée par son code', async () => {
    const creee = await depots.batteries.creer(batterie('AAAAAAAA', 'B-001'));
    expect(creee).toMatchObject({ etat: 'bonne', chargee_depuis: null, prix_centimes: null });
    expect(await depots.batteries.trouverParCode('AAAAAAAA')).toEqual(creee);
    expect(await depots.batteries.trouverParCode('ZZZZZZZZ')).toBeNull();
  });

  it('refuse un code déjà pris ou d’une autre longueur', async () => {
    await depots.batteries.creer(batterie('AAAAAAAA'));
    await expect(depots.batteries.creer(batterie('AAAAAAAA'))).rejects.toThrow(/UNIQUE.*batterie\.code/);
    await expect(depots.batteries.creer(batterie('AAA'))).rejects.toThrow(/CHECK/);
  });

  it('ajoute une série entière, ou rien si un code est en double au milieu', async () => {
    const serie = await depots.batteries.creerSerie([batterie('AAAAAAAA'), batterie('BBBBBBBB')]);
    expect(serie).toHaveLength(2);
    await expect(
      depots.batteries.creerSerie([batterie('CCCCCCCC'), batterie('AAAAAAAA'), batterie('DDDDDDDD')]),
    ).rejects.toThrow(/UNIQUE/);
    expect((await depots.batteries.lister()).lignes.map((b) => b.code)).toEqual(['AAAAAAAA', 'BBBBBBBB']);
  });

  it('liste un parc de 600 batteries en entier', async () => {
    const codes = Array.from({ length: 600 }, (_, i) => `T${String(i).padStart(7, '0')}`);
    await depots.batteries.creerSerie(codes.map((code) => batterie(code)));
    expect((await depots.batteries.lister()).lignes.map((b) => b.code)).toEqual(codes);
  });

  it('change l’état et la charge en notant chaque événement', async () => {
    const { id } = await depots.batteries.creer(batterie('AAAAAAAA'));
    await depots.batteries.marquerChargee(id, '2026-01-01T08:00:00.000Z');
    expect((await depots.batteries.lire(id))!.chargee_depuis).toBe('2026-01-01T08:00:00.000Z');
    await depots.batteries.marquerEnStockage(id);
    await depots.batteries.changerEtat(id, 'gonflee');
    expect(await depots.batteries.lire(id)).toMatchObject({ etat: 'gonflee', chargee_depuis: null });
    expect((await depots.batteries.listerEvenements(id)).map((e) => [e.type, e.valeur])).toEqual([
      ['chargee', null],
      ['stockage', null],
      ['etat', 'gonflee'],
    ]);
  });

  it('ne note aucun événement si l’état est refusé ou la batterie absente', async () => {
    const { id } = await depots.batteries.creer(batterie('AAAAAAAA'));
    await expect(depots.batteries.changerEtat(id, 'neuve' as 'bonne')).rejects.toThrow(/CHECK/);
    await expect(depots.batteries.marquerChargee('absente')).rejects.toThrow('introuvable');
    expect(await compterLignes(base, 'evenement_batterie')).toBe(0);
  });

  it('modifie la fiche sans toucher au reste', async () => {
    const creee = await depots.batteries.creer(batterie('AAAAAAAA', 'B-001'));
    await depots.batteries.modifier(creee.id, { numero: 'B-009', poids_g: 190 });
    expect(await depots.batteries.lire(creee.id)).toMatchObject({ code: 'AAAAAAAA', numero: 'B-009', poids_g: 190 });
  });

  it('supprime une batterie saisie par erreur, refuse dès qu’elle a un cycle ou une mesure', async () => {
    const [a, b, c] = await depots.batteries.creerSerie(['AAAAAAAA', 'BBBBBBBB', 'CCCCCCCC'].map((x) => batterie(x)));
    await depots.batteries.marquerChargee(a.id);
    await depots.cycles.ajouter(b.id);
    await depots.cycles.annulerDernier(b.id);
    await depots.resistancesInternes.ajouter({ batterie_id: c.id, valeur_totale_mohm: 12 });
    expect(await depots.batteries.supprimer(a.id)).toBe('supprimee');
    expect(await depots.batteries.supprimer(b.id)).toBe('refusee');
    expect(await depots.batteries.supprimer(c.id)).toBe('refusee');
    expect((await depots.batteries.lister()).lignes).toHaveLength(2);
    expect(await compterLignes(base, 'evenement_batterie')).toBe(0);
    // La base elle-même s'y oppose, même sans passer par le dépôt.
    await expect(base.executer('DELETE FROM batterie WHERE id = ?', [b.id])).rejects.toThrow(/FOREIGN KEY/);
  });
});

describe('cycles', () => {
  let id: string;
  beforeEach(async () => {
    ({ id } = await depots.batteries.creer(batterie('AAAAAAAA')));
  });

  it('compte +1 et -1 sans rien effacer', async () => {
    const premier = await depots.cycles.ajouter(id);
    const second = await depots.cycles.ajouter(id);
    expect(await depots.cycles.compter(id)).toBe(2);

    expect((await depots.cycles.annulerDernier(id))!.id).toBe(second.id);
    expect(await depots.cycles.compter(id)).toBe(1);
    expect((await depots.batteries.lister()).lignes[0].nombre_cycles).toBe(1);
    expect((await depots.cycles.annulerDernier(id))!.id).toBe(premier.id);
    expect(await depots.cycles.annulerDernier(id)).toBeNull();
    expect(await depots.cycles.compter(id)).toBe(0);
    expect((await depots.cycles.lister(id)).map((c) => c.annule)).toEqual([1, 1]);
  });

  it('ne touche pas aux cycles d’une autre batterie', async () => {
    const autre = await depots.batteries.creer(batterie('BBBBBBBB'));
    await depots.cycles.ajouter(id);
    await depots.cycles.ajouter(autre.id);
    await depots.cycles.annulerDernier(id);
    expect(await depots.cycles.compter(autre.id)).toBe(1);
  });

  it('complète un cycle après coup', async () => {
    const quad = await depots.quads.creer({ nom: 'Q', style_vol: 'calme' });
    const cycle = await depots.cycles.ajouter(id);
    await depots.cycles.completer(cycle.id, {
      quad_id: quad.id,
      duree_vol_s: 240,
      tension_repos_mv_par_element: 3650,
    });
    expect(await depots.cycles.lister(id)).toEqual([
      { ...cycle, quad_id: quad.id, duree_vol_s: 240, tension_repos_mv_par_element: 3650 },
    ]);
  });

  it('refuse une batterie ou un quad inconnu', async () => {
    await expect(depots.cycles.ajouter('absente')).rejects.toThrow(/FOREIGN KEY/);
    await expect(depots.cycles.ajouter(id, { quad_id: 'absent' })).rejects.toThrow(/FOREIGN KEY/);
  });
});

describe('liens batterie-quad', () => {
  it('associe sans doublon, lit dans les deux sens, dissocie', async () => {
    const [b2, b1] = await depots.batteries.creerSerie([batterie('AAAAAAAA', 'B-002'), batterie('BBBBBBBB', 'B-001')]);
    const quad = await depots.quads.creer({ nom: 'Q', style_vol: 'calme' });
    await depots.batteriesQuads.associer(b2.id, quad.id);
    await depots.batteriesQuads.associer(b2.id, quad.id);
    await depots.batteriesQuads.associer(b1.id, quad.id);
    expect(await depots.batteriesQuads.batteriesDuQuad(quad.id)).toEqual({ lignes: [b1, b2], illisibles: [] });
    expect(await depots.batteriesQuads.quadsDeLaBatterie(b1.id)).toEqual([quad]);
    expect(await depots.batteriesQuads.dissocier(b1.id, quad.id)).toEqual({ batterieId: b1.id, quadId: quad.id, etat: 'bonne' });
    expect(await depots.batteriesQuads.dissocier(b1.id, quad.id)).toBeNull();
    expect(await depots.batteriesQuads.batteriesDuQuad(quad.id)).toEqual({ lignes: [b2], illisibles: [] });
    await expect(depots.batteriesQuads.associer(b1.id, 'absent')).rejects.toThrow(/FOREIGN KEY/);
  });

  it('remet une gonflée enlevée ; redevenue bonne, aussi ; refuse si elle est à écarter dans un autre état, ou si elle est supprimée', async () => {
    const [b] = await depots.batteries.creerSerie([batterie('AAAAAAAA', 'B-001')]);
    const quad = await depots.quads.creer({ nom: 'Q', style_vol: 'calme' });
    const { associer, dissocier, remettre, idsDuQuad } = depots.batteriesQuads;
    const surLeQuad = async () => (await idsDuQuad(quad.id)).has(b.id);
    await associer(b.id, quad.id);
    const bonne = (await dissocier(b.id, quad.id))!;
    await associer(b.id, quad.id);
    await depots.batteries.changerEtat(b.id, 'gonflee');
    const gonflee = (await dissocier(b.id, quad.id))!;
    expect(gonflee.etat).toBe('gonflee');
    expect([await remettre(bonne), await surLeQuad()]).toEqual(['refusee', false]);
    expect([await remettre(gonflee), await remettre(gonflee), await surLeQuad()]).toEqual(['remise', 'remise', true]);
    await dissocier(b.id, quad.id);
    await depots.batteries.changerEtat(b.id, 'bonne', 'bat.etat.quitter_gonflee');
    expect([await remettre(gonflee), await surLeQuad()]).toEqual(['remise', true]);
    await dissocier(b.id, quad.id);
    await depots.batteries.changerEtat(b.id, 'retiree');
    expect([await remettre(gonflee), await surLeQuad()]).toEqual(['refusee', false]);
    await depots.batteries.supprimer(b.id);
    expect(await remettre(gonflee)).toBe('refusee');
  });
});

describe('résistance interne', () => {
  it('garde l’historique, la mesure la plus récente d’abord', async () => {
    const { id } = await depots.batteries.creer(batterie('AAAAAAAA'));
    const recente = await depots.resistancesInternes.ajouter({
      batterie_id: id,
      valeur_totale_mohm: 14.2,
      valeurs_par_element_mohm: [2.3, 2.4, 2.4, 2.3, 2.4, 2.4],
    });
    const ancienne = await depots.resistancesInternes.ajouter({
      batterie_id: id,
      valeur_totale_mohm: 12,
      date: '2025-06-01T00:00:00.000Z',
    });
    expect((await depots.resistancesInternes.lister(id)).lignes).toEqual([recente, ancienne]);
    await depots.resistancesInternes.supprimer(ancienne.id);
    expect((await depots.resistancesInternes.lister(id)).lignes).toEqual([recente]);
  });
});

describe('réglages', () => {
  it('rend null si jamais réglé, puis la dernière valeur écrite', async () => {
    expect(await depots.reglages.lire('jours_rappel_stockage')).toBeNull();
    await depots.reglages.ecrire('jours_rappel_stockage', '2');
    await depots.reglages.ecrire('jours_rappel_stockage', '4');
    expect(await depots.reglages.lire('jours_rappel_stockage')).toBe('4');
    expect(await compterLignes(base, 'reglage')).toBe(1);
  });
});

describe('transaction sur plusieurs dépôts', () => {
  it('annule tout, y compris les opérations qui ont leur propre transaction', async () => {
    await expect(
      depots.enTransaction(async (tx) => {
        const [b] = await tx.batteries.creerSerie([batterie('AAAAAAAA')]);
        await tx.cycles.ajouter(b.id);
        await tx.quads.creer({ nom: 'Q', style_vol: 'calme' }, [pieceQuad('esc', 'e')]);
        await tx.cycles.ajouter('absente');
      }),
    ).rejects.toThrow(/FOREIGN KEY/);
    for (const table of ['batterie', 'cycle', 'quad', 'quad_piece']) {
      expect(await compterLignes(base, table)).toBe(0);
    }
  });
});

describe('types stricts', () => {
  it('refuse un texte dans une colonne numérique', async () => {
    const poids_g = 'lourd' as unknown as number;
    await expect(depots.piecesPerso.creer({ ...MOTEUR, poids_g })).rejects.toThrow(/cannot store TEXT/);
  });
});

describe('valeurs hostiles', () => {
  it('range et cherche du SQL comme un simple texte', async () => {
    const texte = "x'); DROP TABLE batterie; -- \" ? é 🔋";
    await depots.batteries.creer({ ...batterie('AAAAAAAA', texte), nom: texte });
    expect((await depots.batteries.lister()).lignes).toMatchObject([{ numero: texte, nom: texte }]);
    const piece = await depots.piecesPerso.creer({ ...MOTEUR, nom: texte, caracteristiques: { note: texte } });
    expect(await depots.piecesPerso.lire(piece.id)).toEqual(piece);

    const toujoursVrai = "x' OR '1'='1";
    expect(await depots.batteries.trouverParCode(toujoursVrai)).toBeNull();
    expect(await depots.batteries.lire(toujoursVrai)).toBeNull();
    expect((await depots.piecesPerso.lister(toujoursVrai)).lignes).toEqual([]);
    await depots.piecesPerso.effacerCorrection(toujoursVrai);
    expect(await compterLignes(base, 'piece_perso')).toBe(1);
    await depots.builds.supprimer(toujoursVrai);
    await depots.resistancesInternes.supprimer(toujoursVrai);
    expect(await compterLignes(base, 'batterie')).toBe(1);
  });
});

describe('JSON abîmé', () => {
  /** Écrit un JSON illisible malgré la contrainte, comme le ferait un fichier endommagé. */
  async function abimer(table: string, colonne: string, id: string) {
    await base.executerScript('PRAGMA ignore_check_constraints = ON');
    await base.executer(`UPDATE ${table} SET ${colonne} = '{"kv":' WHERE id = ?`, [id]);
    await base.executerScript('PRAGMA ignore_check_constraints = OFF');
  }

  it('écarte la pièce illisible, la signale et garde les autres', async () => {
    const abimee = await depots.piecesPerso.creer({ ...MOTEUR, id_catalogue_origine: 'mot-1' });
    const saine = await depots.piecesPerso.creer({ ...MOTEUR, id_catalogue_origine: 'mot-1' });
    await abimer('piece_perso', 'caracteristiques', abimee.id);
    const attendu = {
      lignes: [saine],
      illisibles: [{ table: 'piece_perso', id: abimee.id, colonne: 'caracteristiques' }],
    };
    expect(await depots.piecesPerso.lister()).toEqual(attendu);
    expect(await depots.piecesPerso.lister('moteur')).toEqual(attendu);
    expect(await depots.piecesPerso.lireToutes()).toEqual([{ ...abimee, caracteristiques: null }, saine]);
  });

  it('signale la ligne demandée par une erreur nommée, et permet de la supprimer', async () => {
    const { id } = await depots.piecesPerso.creer(MOTEUR);
    await abimer('piece_perso', 'caracteristiques', id);
    await expect(depots.piecesPerso.lire(id)).rejects.toThrow(ErreurLigneIllisible);
    expect(await depots.piecesPerso.supprimer(id)).toBe('supprimee');
  });

  it('archive une pièce illisible encore utilisée, et permet de la réparer', async () => {
    const { id } = await depots.piecesPerso.creer(MOTEUR);
    const build = await depots.builds.creer({ nom: 'B' });
    await depots.builds.poserPiece(build.id, { role: 'moteur', ref_type: 'perso', ref_id: id, quantite: 4 });
    await abimer('piece_perso', 'caracteristiques', id);
    expect(await depots.piecesPerso.supprimer(id)).toBe('archivee');
    await depots.piecesPerso.modifier(id, { caracteristiques: { kv: 1 } });
    expect(await depots.piecesPerso.lire(id)).toMatchObject({ archive: 1, caracteristiques: { kv: 1 } });
  });

  it('signale aussi pièces de quad, historique et mesures', async () => {
    const quad = await depots.quads.creer({ nom: 'Q', style_vol: 'calme' });
    const { piece } = await depots.quads.ajouterPiece(quad.id, pieceQuad('esc', 'e'));
    const [change] = (await depots.quads.listerHistorique(quad.id)).lignes;
    const { id } = await depots.batteries.creer(batterie('AAAAAAAA'));
    const mesure = await depots.resistancesInternes.ajouter({ batterie_id: id, valeur_totale_mohm: 12 });
    await abimer('quad_piece', 'instantane', piece.id);
    await abimer('quad_historique', 'piece_posee', change.id);
    await abimer('resistance_interne', 'valeurs_par_element_mohm', mesure.id);

    expect(await depots.quads.listerPieces(quad.id)).toMatchObject({ lignes: [], illisibles: [{ id: piece.id, role: 'esc' }] });
    expect(await depots.quads.listerHistorique(quad.id)).toMatchObject({ lignes: [], illisibles: [{ id: change.id, role: 'esc' }] });
    expect(await depots.resistancesInternes.lister(id)).toMatchObject({ lignes: [], illisibles: [{ id: mesure.id }] });
  });
});
