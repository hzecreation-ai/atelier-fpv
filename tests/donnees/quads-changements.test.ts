/** Pièces d'un quad : pièce illisible, annuler un changement, corriger une pièce montée, pesée (ticket 049). */
import { type BaseSql, creerBaseSql, type MoteurSql } from '@/donnees/base';
import { creerDepots } from '@/donnees/depots';
import { type AnnulationChangement, ErreurAnnulationRefusee, type NouvellePieceQuad } from '@/donnees/depots/quads';
import { appliquerMigrations } from '@/donnees/migrations';
import type { Role } from '@/donnees/types';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { compterLignes, creerDepotsDeTest, creerMoteurSqlJs } from '../baseSqlJs';

/** Base dont la n-ième écriture échoue, une fois `provoquer(n)` appelé. */
async function creerAtelier() {
  const moteur = await creerMoteurSqlJs();
  let restantes = Number.POSITIVE_INFINITY;
  const avecPanne: MoteurSql = {
    ...moteur,
    async executer(sql, parametres) {
      restantes -= 1;
      if (restantes === 0) throw new Error('disque plein');
      return moteur.executer(sql, parametres);
    },
  };
  const base = creerBaseSql(avecPanne);
  await base.executerScript('PRAGMA foreign_keys = ON');
  await appliquerMigrations(base);
  let ids = 0;
  let secondes = 0;
  const horloge = { decalage_ms: 0 };
  const depots = creerDepots({
    base,
    nouvelId: () => `id-${++ids}`,
    maintenant: () => new Date(Date.UTC(2026, 0, 10, 12, 0, secondes++) + horloge.decalage_ms).toISOString(),
  });
  return { base, depots, horloge, provoquer: (n: number) => void (restantes = n) };
}

let base: BaseSql;
let depots: ReturnType<typeof creerDepots>;
let horloge: { decalage_ms: number };
let provoquer: (n: number) => void;
let quadId: string;

const piece = (role: Role, nom: string, changements: object = {}): NouvellePieceQuad => ({
  role, ref_type: 'catalogue', ref_id: `cat-${nom}`, quantite: 1, instantane: { categorie: role, nom, poids_g: 10, caracteristiques: { a: [1, 2.5] } }, ...changements,
});
const divers = (nom: string): NouvellePieceQuad => ({ role: 'divers', quantite: 2, instantane: { nom, poids_g: 3 } });
const pieces = async (id = quadId) => (await depots.quads.listerPieces(id)).lignes;
const idDe = async (nom: string) => (await pieces()).find(({ instantane }) => instantane?.nom === nom)!.id;
const historique = async () => (await depots.quads.listerHistorique(quadId)).lignes;
/** Tout ce qu'une annulation doit rendre identique : pièces et historique bruts, rangs compris. */
const etat = async () => ({
  pieces: await base.lire('SELECT rowid AS rang, * FROM quad_piece ORDER BY rowid'),
  historique: await base.lire('SELECT rowid AS rang, * FROM quad_historique ORDER BY rowid'),
});
async function abimer(nom: string, valeur = '{abîmé') {
  const id = await idDe(nom);
  await base.executerScript('PRAGMA ignore_check_constraints = ON');
  await base.executer('UPDATE quad_piece SET instantane = ? WHERE id = ?', [valeur, id]);
  await base.executerScript('PRAGMA ignore_check_constraints = OFF');
  return id;
}

beforeEach(async () => {
  ({ base, depots, horloge, provoquer } = await creerAtelier());
  quadId = (await depots.quads.creer({ nom: 'Q' }, [piece('chassis', 'c'), piece('esc', 'e'), divers('Sangle'), piece('batterie', 'b')])).id;
});

type Geste = [string, () => Promise<{ annulation: AnnulationChangement | null }>];
const GESTES: Geste[] = [
  ['ajouter', () => depots.quads.ajouterPiece(quadId, piece('vtx', 'v'))],
  ['ajouter un divers', () => depots.quads.ajouterPiece(quadId, divers('GoPro'))],
  ['remplacer au milieu', async () => depots.quads.remplacerPiece(await idDe('e'), piece('esc', 'e2', { quantite: 2 }), 'grillé')],
  ['remplacer la dernière', async () => depots.quads.remplacerPiece(await idDe('b'), piece('batterie', 'b2'))],
  ['retirer la première', async () => depots.quads.retirerPiece(await idDe('c'))],
  ['retirer la dernière', async () => depots.quads.retirerPiece(await idDe('b'))],
];

describe('annuler un changement', () => {
  it('le changement rend la pièce posée, ou null pour un retrait', async () => {
    const ajout = await depots.quads.ajouterPiece(quadId, piece('vtx', 'v'));
    expect((await pieces()).at(-1)).toEqual(ajout.piece);
    expect((await depots.quads.retirerPiece(ajout.piece.id)).piece).toBeNull();
  });

  it.each(GESTES)('%s, puis annuler : pièces et historique identiques à avant', async (_, geste) => {
    await depots.quads.ajouterPiece(quadId, piece('fc', 'f')); // un historique existe déjà
    const avant = await etat();
    const { annulation } = await geste();
    expect(await etat()).not.toEqual(avant);
    await depots.quads.annulerChangement(annulation!);
    expect(await etat()).toEqual(avant);
  });

  it('une copie est remise au caractère près', async () => {
    const id = await abimer('e', '{ "nom":"e", "poids_g":1.0, "grand":1e999 }');
    const avant = await etat();
    await depots.quads.annulerChangement((await depots.quads.retirerPiece(id)).annulation!);
    expect(await etat()).toEqual(avant);
  });

  it('rang repris entre-temps par un autre quad : la pièce revient quand même en dernier', async () => {
    const avant = await pieces();
    const { annulation } = await depots.quads.retirerPiece(await idDe('b'));
    const autre = await depots.quads.creer({ nom: 'Autre' }, [piece('esc', 'x')]);
    const lesSiennes = await pieces(autre.id);
    await depots.quads.annulerChangement(annulation!);
    expect(await pieces()).toEqual(avant);
    expect(await pieces(autre.id)).toEqual(lesSiennes);
  });

  it('un changement sur un autre quad n’empêche pas d’annuler', async () => {
    const autre = await depots.quads.creer({ nom: 'Autre' });
    const { annulation } = await depots.quads.retirerPiece(await idDe('e'));
    await depots.quads.ajouterPiece(autre.id, piece('esc', 'x'));
    await depots.quads.annulerChangement(annulation!);
    expect((await pieces()).map(({ role }) => role)).toEqual(['chassis', 'esc', 'divers', 'batterie']);
  });

  it.each([0, -86_400_000])('refus si un autre changement a suivi, heure décalée de %d ms ; le dernier s’annule', async (decalage_ms) => {
    const premier = await depots.quads.retirerPiece(await idDe('e'));
    horloge.decalage_ms = decalage_ms;
    const second = await depots.quads.ajouterPiece(quadId, piece('vtx', 'v'));
    const avant = await etat();
    await expect(depots.quads.annulerChangement(premier.annulation!)).rejects.toThrow(ErreurAnnulationRefusee);
    expect(await etat()).toEqual(avant);
    await depots.quads.annulerChangement(second.annulation!);
    await depots.quads.annulerChangement(premier.annulation!);
    expect(await historique()).toEqual([]);
  });

  it('annuler deux fois : refus au second appel, rien ne change', async () => {
    const { annulation } = await depots.quads.remplacerPiece(await idDe('e'), piece('esc', 'e2'));
    await depots.quads.annulerChangement(annulation!);
    const avant = await etat();
    await expect(depots.quads.annulerChangement(annulation!)).rejects.toThrow(ErreurAnnulationRefusee);
    expect(await etat()).toEqual(avant);
  });

  it('date d’historique abîmée, quad jamais pesé : l’annulation reste possible', async () => {
    const { annulation } = await depots.quads.retirerPiece(await idDe('e'));
    await base.executer("UPDATE quad_historique SET date = 'hier'");
    await depots.quads.annulerChangement(annulation!);
    expect(await historique()).toEqual([]);
  });

  it('pièce du pilote supprimée entre-temps : elle revient avec sa copie ; en poser une absente reste refusé (BUG-014)', async () => {
    const perso = await depots.piecesPerso.creer({ categorie: 'vtx', nom: 'V', poids_g: 5, caracteristiques: {} });
    const posee = piece('vtx', 'v', { ref_type: 'perso', ref_id: perso.id });
    const { piece: vtx } = await depots.quads.ajouterPiece(quadId, posee);
    const avant = await etat();
    const { annulation } = await depots.quads.retirerPiece(vtx.id);
    await depots.piecesPerso.supprimer(perso.id);
    const sansPiece = await etat();
    await expect(depots.quads.ajouterPiece(quadId, posee)).rejects.toThrow('introuvable');
    expect(await etat()).toEqual(sansPiece);
    await depots.quads.annulerChangement(annulation!);
    expect(await etat()).toEqual(avant);
  });

  it('quad supprimé entre-temps : refus, rien n’est remis', async () => {
    const { annulation } = await depots.quads.retirerPiece(await idDe('e'));
    await depots.quads.supprimer(quadId);
    await expect(depots.quads.annulerChangement(annulation!)).rejects.toThrow(ErreurAnnulationRefusee);
    expect(await compterLignes(base, 'quad_piece')).toBe(0);
  });

  it.each(['changer', 'annuler', 'corriger'])('%s : une panne à n’importe quelle écriture laisse tout comme avant', async (geste) => {
    const id = await idDe('e');
    const remplacer = () => depots.quads.remplacerPiece(id, piece('esc', 'e2'));
    const { annulation } = geste === 'annuler' ? await remplacer() : { annulation: null };
    const agir = () =>
      geste === 'changer' ? remplacer() : geste === 'annuler' ? depots.quads.annulerChangement(annulation!) : depots.quads.corrigerPiece(id, { poids_g: 9 });
    const tout = async () => [await etat(), await depots.quads.lire(quadId)];
    const avant = await tout();
    let pannes = 0;
    for (;;) {
      provoquer(pannes + 1);
      const erreur = await agir().then(() => null, (e: Error) => e);
      if (erreur === null) break;
      expect(erreur.message).toBe('disque plein');
      provoquer(Number.POSITIVE_INFINITY);
      expect(await tout()).toEqual(avant);
      pannes += 1;
    }
    expect(pannes).toBe({ changer: 4, annuler: 4, corriger: 2 }[geste]);
  });

  it.each([0, -86_400_000])('remplacer, peser, puis annuler : refus, rien ne change (heure décalée de %d ms)', async (decalage_ms) => {
    await depots.quads.peser(quadId, 500); // une pesée d'avant ne gêne pas
    const { annulation } = await depots.quads.remplacerPiece(await idDe('e'), piece('esc', 'e2'));
    horloge.decalage_ms = decalage_ms;
    await depots.quads.peser(quadId, 600);
    const avant = [await etat(), await depots.quads.lire(quadId)];
    await expect(depots.quads.annulerChangement(annulation!)).rejects.toThrow(ErreurAnnulationRefusee);
    expect([await etat(), await depots.quads.lire(quadId)]).toEqual(avant);
    // Pesée retirée : plus rien ne dépend de la nouvelle pièce.
    await depots.quads.retirerPesee(quadId);
    await depots.quads.annulerChangement(annulation!);
    expect(await historique()).toEqual([]);
  });

  it.each<[string, () => ReturnType<Geste[1]>]>([
    ['remplacée', async () => depots.quads.remplacerPiece(await idDe('b'), piece('batterie', 'b2'))],
    ['retirée', async () => depots.quads.retirerPiece(await idDe('b'))],
  ])('peser, batterie %s, peser à nouveau, annuler : l’ancienne batterie revient, la dernière pesée reste sans avis', async (_, geste) => {
    await depots.quads.peser(quadId, 500);
    const avant = await etat();
    const { annulation } = await geste();
    await depots.quads.peser(quadId, 600);
    const { poids_pese_le } = (await depots.quads.lire(quadId))!;
    await depots.quads.annulerChangement(annulation!);
    expect(await etat()).toEqual(avant);
    expect(await depots.quads.lire(quadId)).toMatchObject({ poids_pese_g: 600, poids_pese_le });
    expect(await depots.quads.listerPeseesAVerifier()).toEqual(new Set());
  });
});

describe('pièce illisible', () => {
  it.each([['JSON abîmé', '{abîmé'], ['liste', '[]'], ['nombre', '5'], ['null', 'null']])(
    '%s : remplacée ou retirée, avec une ligne d’historique et sans annulation ; sauvegarde sans manque',
    async (_, valeur) => {
      const esc = await abimer('e', valeur);
      const sangle = await abimer('Sangle', valeur);
      const remplacement = await depots.quads.remplacerPiece(esc, piece('esc', 'e2'));
      const retrait = await depots.quads.retirerPiece(sangle, 'usée');
      expect([remplacement.annulation, retrait.annulation]).toEqual([null, null]);
      expect(remplacement.piece.instantane.nom).toBe('e2');
      expect(await historique()).toMatchObject([
        { role: 'divers', piece_retiree: {}, piece_posee: null, note: 'usée' },
        { role: 'esc', piece_retiree: {}, piece_posee: { nom: 'e2' } },
      ]);

      const { contenu, manques } = await exporterSauvegarde(depots, {
        versionAppli: '0.1.0', versionCatalogue: '2026.12.1', exporteLe: '2026-12-25T20:15:00.000Z',
        momentLocal: { jour: 20447, heure_ms: 0 }, photos: new Map(),
      });
      const analyse = analyserSauvegarde(contenu);
      if (!analyse.valide) throw new Error(analyse.refus);
      expect([manques, analyse.trouves]).toEqual([[], []]);
      const autre = await creerDepotsDeTest();
      await importerSauvegarde(autre.depots, analyse, { cheminsPhotos: new Map(), maintenant: '2026-12-26T08:00:00.000Z' });
      expect(await autre.depots.quads.listerPieces(quadId)).toEqual(await depots.quads.listerPieces(quadId));
      expect(await autre.depots.quads.listerHistorique(quadId)).toEqual(await depots.quads.listerHistorique(quadId));
    },
  );

  it('la liste rend son rôle ; les autres pièces restent lisibles', async () => {
    const id = await abimer('b');
    const { lignes, illisibles } = await depots.quads.listerPieces(quadId);
    expect(lignes).toHaveLength(3);
    expect(illisibles).toEqual([{ table: 'quad_piece', id, colonne: 'instantane', role: 'batterie' }]);
  });

  it('refuse un autre rôle, et une pièce absente', async () => {
    const id = await abimer('e');
    await expect(depots.quads.remplacerPiece(id, piece('vtx', 'v'))).rejects.toThrow('Rôle différent');
    await expect(depots.quads.retirerPiece('absente')).rejects.toThrow('introuvable');
    expect(await historique()).toEqual([]);
  });
});

describe('corriger une pièce montée', () => {
  it('ne change que les valeurs données, sur cette fiche, sans historique', async () => {
    const build = await depots.builds.creer({ nom: 'B' });
    await depots.builds.poserPiece(build.id, { role: 'esc', ref_type: 'catalogue', ref_id: 'cat-e', quantite: 1 });
    const autre = await depots.quads.creer({ nom: 'Autre' }, [piece('esc', 'e')]);
    await depots.quads.ajouterPiece(quadId, piece('vtx', 'v'));
    const [reste, passe, avant] = [await Promise.all([depots.builds.lire(build.id), depots.builds.listerPieces(build.id), pieces(autre.id)]), await historique(), await pieces()];
    const id = await idDe('e');

    await depots.quads.corrigerPiece(id, { poids_g: 12.5 });
    await depots.quads.corrigerPiece(id, { prix_centimes: 0, poids_g: undefined });
    const attendu = avant.map((p) => (p.id === id ? { ...p, instantane: { ...p.instantane, poids_g: 12.5, prix_centimes: 0 } } : p));
    expect(await pieces()).toEqual(attendu);
    expect(await historique()).toEqual(passe);
    expect(await Promise.all([depots.builds.lire(build.id), depots.builds.listerPieces(build.id), pieces(autre.id)])).toEqual(reste);

    await depots.quads.corrigerPiece(id, { poids_g: null, prix_centimes: null });
    expect((await pieces())[1].instantane).toEqual({ categorie: 'esc', nom: 'e', caracteristiques: { a: [1, 2.5] } });
  });

  it('divers : aussi le nom et la quantité ; sans nom ni poids au départ, il se corrige aussi', async () => {
    await depots.quads.corrigerPiece(await idDe('Sangle'), { nom: 'Sangle large', quantite: 3, prix_centimes: 450 });
    expect((await pieces())[2]).toMatchObject({ quantite: 3, instantane: { nom: 'Sangle large', poids_g: 3, prix_centimes: 450 } });
    const { piece: vide } = await depots.quads.ajouterPiece(quadId, { role: 'divers', quantite: 1, instantane: {} });
    await depots.quads.corrigerPiece(vide.id, { poids_g: 4 });
    expect((await pieces()).at(-1)!.instantane).toEqual({ poids_g: 4 });
  });

  it.each<[string, string, object]>([
    ['poids de 0', 'e', { poids_g: 0 }],
    ['poids négatif', 'e', { poids_g: -1 }],
    ['poids infini', 'e', { poids_g: Number.POSITIVE_INFINITY }],
    ['poids NaN', 'e', { poids_g: Number.NaN }],
    ['prix de -1', 'e', { prix_centimes: -1 }],
    ['prix non entier', 'e', { prix_centimes: 1.5, poids_g: 9 }],
    ['nom d’une pièce', 'e', { nom: 'X' }],
    ['quantité d’une pièce', 'e', { quantite: 2 }],
    ['quantité de 0', 'Sangle', { quantite: 0 }],
    ['quantité non entière', 'Sangle', { quantite: 1.5 }],
  ])('refuse : %s', async (_, nom, correction) => {
    const [avant, quad] = [await etat(), await depots.quads.lire(quadId)];
    await expect(depots.quads.corrigerPiece(await idDe(nom), correction)).rejects.toThrow('Correction refusée');
    expect(await etat()).toEqual(avant);
    expect(await depots.quads.lire(quadId)).toEqual(quad);
  });

  it.each([['JSON abîmé', '{abîmé'], ['sans nom', '{}'], ['autre catégorie', '{"nom":"F","categorie":"fc"}']])('refuse une pièce illisible : %s', async (_, valeur) => {
    const id = await abimer('e', valeur);
    await expect(depots.quads.corrigerPiece(id, { poids_g: 9 })).rejects.toThrow('illisible');
  });
});

describe('pesée à vérifier', () => {
  const JOUR_MS = 86_400_000;
  const aVerifier = async (id = quadId) => (await depots.quads.listerPeseesAVerifier()).has(id);
  const pesee = async () => {
    const { poids_pese_g, poids_pese_le } = (await depots.quads.lire(quadId))!;
    return { poids_pese_g, poids_pese_le };
  };

  it.each<[string, () => Promise<unknown>, boolean]>([
    ['ESC remplacé', async () => depots.quads.remplacerPiece(await idDe('e'), piece('esc', 'e2')), true],
    ['pièce posée', () => depots.quads.ajouterPiece(quadId, piece('vtx', 'v')), true],
    ['divers retiré', async () => depots.quads.retirerPiece(await idDe('Sangle')), true],
    ['batterie remplacée', async () => depots.quads.remplacerPiece(await idDe('b'), piece('batterie', 'b2')), false],
    ['batterie retirée', async () => depots.quads.retirerPiece(await idDe('b')), false],
    ['poids corrigé ici', async () => depots.quads.corrigerPiece(await idDe('e'), { poids_g: 9 }), false],
    ['fiche modifiée', () => depots.quads.modifier(quadId, { nom: 'R', notes: 'n', photo_chemin: 'p', date_construction: '2026-01-02' }), false],
    ['changement annulé', async () => depots.quads.annulerChangement((await depots.quads.retirerPiece(await idDe('e'))).annulation!), false],
  ])('%s après la pesée', async (_, geste, attendu) => {
    await depots.quads.retirerPiece(await idDe('c')); // changement d'avant la pesée
    await depots.quads.peser(quadId, 612.4);
    expect(await aVerifier()).toBe(false);
    await geste();
    expect(await aVerifier()).toBe(attendu);
    // Même base, dépôts rouverts : l'avis ne vit pas en mémoire.
    const rouverts = creerDepots({ base, nouvelId: () => 'x', maintenant: () => '2026-01-11T00:00:00.000Z' });
    expect((await rouverts.quads.listerPeseesAVerifier()).has(quadId)).toBe(attendu);
    await depots.quads.peser(quadId, 612.4);
    expect(await aVerifier()).toBe(false);
  });

  it('la batterie changée après l’ESC n’efface pas l’avis', async () => {
    await depots.quads.peser(quadId, 600);
    await depots.quads.retirerPiece(await idDe('e'));
    await depots.quads.retirerPiece(await idDe('b'));
    expect(await aVerifier()).toBe(true);
  });

  it('peser : même chiffre, nouvelle date ; retirer : poids et date vides, sans avis', async () => {
    await depots.quads.peser(quadId, 600);
    const premiere = await pesee();
    await depots.quads.peser(quadId, 600);
    const seconde = await pesee();
    expect(seconde.poids_pese_g).toBe(600);
    expect(seconde.poids_pese_le! > premiere.poids_pese_le!).toBe(true);
    await depots.quads.retirerPiece(await idDe('e'));
    await depots.quads.retirerPesee(quadId);
    expect(await pesee()).toEqual({ poids_pese_g: null, poids_pese_le: null });
    expect(await aVerifier()).toBe(false);
  });

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])('refuse un poids de %s, garde la pesée', async (poids) => {
    await depots.quads.peser(quadId, 600);
    const avant = await depots.quads.lire(quadId);
    await expect(depots.quads.peser(quadId, poids)).rejects.toThrow('Pesée refusée');
    expect(await depots.quads.lire(quadId)).toEqual(avant);
  });

  it('quad absent : erreur ; jamais pesé : pas d’avis', async () => {
    await expect(depots.quads.peser('absent', 600)).rejects.toThrow('introuvable');
    await expect(depots.quads.retirerPesee('absent')).rejects.toThrow('introuvable');
    await depots.quads.retirerPiece(await idDe('e'));
    expect(await aVerifier()).toBe(false);
  });

  it.each([['absente', null], ['illisible', 'hier']])('poids dont la date est %s : avis dès qu’un changement hors batterie existe', async (_, date) => {
    await depots.quads.peser(quadId, 600);
    const effacerDate = () => base.executer('UPDATE quad SET poids_pese_le = ?', [date]);
    await effacerDate();
    expect(await aVerifier()).toBe(false);
    await depots.quads.retirerPiece(await idDe('b'));
    expect(await aVerifier()).toBe(false);
    const { annulation } = await depots.quads.remplacerPiece(await idDe('e'), piece('esc', 'e2'));
    expect(await aVerifier()).toBe(true);
    await depots.quads.annulerChangement(annulation!);
    expect(await aVerifier()).toBe(false);
  });

  it.each([-JOUR_MS, -1000])('heure reculée entre la pesée et le changement (%d ms) : à vérifier, 1 ms après au moins', async (decalage_ms) => {
    await depots.quads.peser(quadId, 600);
    horloge.decalage_ms = decalage_ms;
    const { annulation } = await depots.quads.remplacerPiece(await idDe('e'), piece('esc', 'e2'));
    const { poids_pese_le } = await pesee();
    expect(Date.parse((await historique())[0].date)).toBeGreaterThan(Date.parse(poids_pese_le!));
    expect(await aVerifier()).toBe(true);
    await depots.quads.annulerChangement(annulation!);
    expect(await aVerifier()).toBe(false);
  });

  it('heure reculée entre le changement et la pesée : pas d’avis ; le changement suivant compte', async () => {
    await depots.quads.remplacerPiece(await idDe('e'), piece('esc', 'e2'));
    horloge.decalage_ms = -JOUR_MS;
    await depots.quads.peser(quadId, 600);
    expect(await aVerifier()).toBe(false);
    await depots.quads.retirerPiece(await idDe('Sangle'));
    expect(await aVerifier()).toBe(true);
    await depots.quads.peser(quadId, 590);
    expect(await aVerifier()).toBe(false);
  });

  it('ligne d’historique abîmée : elle compte aussi, copie ou date', async () => {
    await depots.quads.peser(quadId, 600);
    await depots.quads.retirerPiece(await idDe('e'));
    await base.executerScript('PRAGMA ignore_check_constraints = ON');
    await base.executer("UPDATE quad_historique SET piece_retiree = '{abîmé'");
    expect(await aVerifier()).toBe(true);
    await base.executer("UPDATE quad_historique SET date = 'hier'");
    expect(await aVerifier()).toBe(true);
  });

  it('date importée sans millisecondes : comparée comme un instant, pas comme un texte', async () => {
    await depots.quads.peser(quadId, 600);
    await depots.quads.retirerPiece(await idDe('e'));
    await base.executer("UPDATE quad SET poids_pese_le = '2026-01-10T12:00:00Z'");
    await base.executer("UPDATE quad_historique SET date = '2026-01-10T12:00:00.500Z'");
    expect(await aVerifier()).toBe(true);
  });

  it('toute la liste en une seule requête, chaque quad pour lui-même', async () => {
    const autres = await Promise.all(['A', 'B', 'C'].map((nom) => depots.quads.creer({ nom }, [piece('esc', nom)])));
    for (const { id } of autres) await depots.quads.peser(id, 500);
    for (const { id } of autres.slice(0, 2)) await depots.quads.retirerPiece((await pieces(id))[0].id);
    const lire = jest.spyOn(base, 'lire');
    expect(await depots.quads.listerPeseesAVerifier()).toEqual(new Set([autres[0].id, autres[1].id]));
    expect(lire).toHaveBeenCalledTimes(1);
  });
});
