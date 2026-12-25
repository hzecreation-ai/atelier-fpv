/** Module `src/pieces` sur une vraie base (sql.js) : enregistrement, listes, builds, quads, sauvegarde (ticket 042). */
import { creerCatalogue } from '@/catalogue/chargeur';
import { fichierFictif, moteurFictif, pieceMinimale } from '@/catalogue/pieces-de-test';
import { poidsTotal } from '@/domaine/calcul/poids';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { BuildResolu } from '@/domaine/modele/build';
import type { RefType, Role } from '@/donnees/types';
import {
  chargerPieces,
  corrigerPiece,
  ErreurCorrectionInvalide,
  lireBuildPret,
  retablirPiece,
  type ValeursPilote,
} from '@/pieces';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { compterLignes, creerDepotsDeTest } from '../baseSqlJs';

const AIO = pieceMinimale('fc', {
  id: 'aio',
  nom: 'Carte AIO',
  caracteristiques: { roles_integres: ['esc'], courant_continu_a: 60, s_min: 3, s_max: 6, entraxe_mm: [30.5, 30.5] },
});
const PIECES = [
  moteurFictif(),
  moteurFictif({ id: 'moteur-whoop', nom: 'Abeille 0802', marque: undefined, classes: ['65mm'] }),
  moteurFictif({ id: 'moteur-retire', nom: 'Ancien', retiree: true }),
  AIO,
  pieceMinimale('chassis', {
    caracteristiques: { helice_max_po: 5.1, entraxe_moteur_mm: [16, 16], entraxes_pile_mm: [[30.5, 30.5]] },
  }),
  pieceMinimale('helice', { caracteristiques: { diametre_po: 5, pas_po: 4, pales: 3 } }),
  pieceMinimale('vtx', { caracteristiques: { s_min: 2, s_max: 6 } }),
  pieceMinimale('batterie', { caracteristiques: { s: 6, capacite_mah: 1300, c: 150 } }),
];
const catalogue = creerCatalogue([fichierFictif(PIECES)]);
const MOTEUR = 'moteur-fictif';
const AJOUTEE = { categorie: 'moteur', nom: 'Été 2207', marque: 'Bricolé', poids_g: 31, caracteristiques: { kv: 1800 } };

let base: Awaited<ReturnType<typeof creerDepotsDeTest>>['base'];
let depots: Awaited<ReturnType<typeof creerDepotsDeTest>>['depots'];
beforeEach(async () => {
  ({ base, depots } = await creerDepotsDeTest());
});

const charger = () => chargerPieces(depots, catalogue);
const corriger = (saisie: ValeursPilote, id = MOTEUR) => corrigerPiece(depots, id, saisie, catalogue);
const lignesPerso = () => base.lire<Record<string, unknown>>('SELECT * FROM piece_perso ORDER BY rowid');
const noms = (pieces: { piece: { nom: string } }[]) => pieces.map(({ piece }) => piece.nom);
/** Ligne de correction écrite sans passer par `src/pieces`, comme dans un fichier modifié à la main. */
const ligneCorrection = (poids_g: number | null, id_catalogue_origine = MOTEUR, caracteristiques = {}) =>
  depots.piecesPerso.creer({ categorie: 'moteur', nom: 'M', poids_g, caracteristiques, id_catalogue_origine });
async function sansContraintes(sql: string, parametres: string[]) {
  await base.executerScript('PRAGMA ignore_check_constraints = ON');
  await base.executer(sql, parametres);
  await base.executerScript('PRAGMA ignore_check_constraints = OFF');
}
async function creerBuild(...pieces: [Role, string, RefType?][]) {
  const { id } = await depots.builds.creer({ nom: 'B' });
  for (const [role, ref_id, ref_type = 'catalogue'] of pieces) {
    await depots.builds.poserPiece(id, { role, ref_type, ref_id, quantite: 1 });
  }
  return id;
}
const lireBuild = async (id: string) => (await lireBuildPret(depots, id, catalogue))!;
const poidsMoteur = async (id: string) => {
  const ligne = (await lireBuild(id)).build.lignes.find((l) => l.role === 'moteur');
  return ligne?.role === 'moteur' ? ligne.piece?.poids_g : undefined;
};

describe('enregistrer une correction', () => {
  it('deux fois la même pièce : une seule ligne, seulement les valeurs changées', async () => {
    await corriger({ poids_g: 33.1, caracteristiques: { kv: 1900, courant_max_a: 44 } });
    const [premiere] = await lignesPerso();
    await corriger({ poids_g: 33.2, prix_centimes: 2500, caracteristiques: { kv: 1950 } });
    expect(await lignesPerso()).toEqual([
      {
        ...premiere, poids_g: 33.2, prix_centimes: 2500, caracteristiques: '{"kv":1950}', modifie_le: expect.any(String),
        categorie: 'moteur', nom: 'Hélios 2207', marque: null, source_texte: null, archive: 0, id_catalogue_origine: MOTEUR,
      },
    ]);
  });

  it('plus aucune valeur ni prix : la ligne est effacée', async () => {
    await corriger({ poids_g: 33.1 });
    await corriger({ poids_g: 30, prix_centimes: null, caracteristiques: { kv: 1900, courant_max_a: null } });
    expect(await lignesPerso()).toEqual([]);
    await corriger({});
    expect(await lignesPerso()).toEqual([]);
  });

  it.each([0, 1999])('un prix de %p suffit à garder la correction', async (prix_centimes) => {
    await corriger({ poids_g: 30, prix_centimes });
    expect(await lignesPerso()).toMatchObject([{ poids_g: null, prix_centimes, caracteristiques: '{}' }]);
    expect((await charger()).lire('catalogue', MOTEUR)).toMatchObject({
      origine: 'corrigee', champsCorriges: ['prix_centimes'], piece: { poids_g: 30, prix_centimes },
    });
  });

  it('plusieurs lignes : la plus récente compte, les autres partent au prochain enregistrement', async () => {
    const ancienne = await ligneCorrection(31);
    const recente = await ligneCorrection(32);
    await ligneCorrection(33);
    await depots.piecesPerso.modifier(recente.id, { poids_g: 34 });
    await depots.piecesPerso.archiver(ancienne.id);
    expect((await charger()).lire('catalogue', MOTEUR)?.piece.poids_g).toBe(34);
    await corriger({ poids_g: 35 });
    expect(await lignesPerso()).toMatchObject([{ id: recente.id, poids_g: 35, archive: 0 }]);
  });

  it.each<[string, ValeursPilote]>([
    ['poids_g', { poids_g: 0 }],
    ['poids_g', { poids_g: Number.NaN }],
    ['prix_centimes', { prix_centimes: -1 }],
    ['prix_centimes', { prix_centimes: 1.5 }],
    ['caracteristiques', { caracteristiques: { s_min: 6, s_max: 4 } }],
    ['caracteristiques', { caracteristiques: { inconnu: 1 } }],
    ['caracteristiques', { caracteristiques: [1] }],
    ['caracteristiques', { caracteristiques: 'kv' }],
    ['caracteristiques', { caracteristiques: null }],
    ['caracteristiques', { caracteristiques: new Date(0) }],
    ['caracteristiques', { caracteristiques: JSON.parse('{"__proto__":{"kv":1}}') }],
  ])('saisie refusée (%s) : erreur, et la correction d’avant reste', async (champ, saisie) => {
    await corriger({ poids_g: 33.1 });
    const avant = await lignesPerso();
    await expect(corriger(saisie)).rejects.toMatchObject({ name: 'ErreurCorrectionInvalide', champ });
    await expect(corriger(saisie)).rejects.toBeInstanceOf(ErreurCorrectionInvalide);
    expect(await lignesPerso()).toEqual(avant);
  });

  it('pièce inconnue du catalogue : erreur', async () => {
    await expect(corriger({ poids_g: 1 }, 'inconnue')).rejects.toThrow('introuvable');
  });

  it('échec au milieu : rien n’est effacé', async () => {
    await ligneCorrection(31);
    await ligneCorrection(32);
    const avant = await lignesPerso();
    await base.executerScript("CREATE TRIGGER panne BEFORE UPDATE ON piece_perso BEGIN SELECT RAISE(ABORT, 'panne'); END");
    await expect(corriger({ poids_g: 33 })).rejects.toThrow('panne');
    expect(await lignesPerso()).toEqual(avant);
  });

  it('dans enTransaction, avec les dépôts reçus : annulée avec le reste', async () => {
    const essai = depots.enTransaction(async (tx) => {
      await corrigerPiece(tx, MOTEUR, { poids_g: 33.1 }, catalogue);
      expect((await chargerPieces(tx, catalogue)).lire('catalogue', MOTEUR)?.piece.poids_g).toBe(33.1);
      throw new Error('annulation');
    });
    await expect(essai).rejects.toThrow('annulation');
    expect(await lignesPerso()).toEqual([]);
  });
});

describe('listes et recherche', () => {
  it('une pièce corrigée sort une seule fois, avec sa mention et ses valeurs d’origine', async () => {
    await corriger({ poids_g: 33.1 });
    const pieces = await charger();
    const [trouvee, ...autres] = pieces.rechercher('helios', { categorie: 'moteur' });
    expect(autres).toEqual([]);
    expect(trouvee).toMatchObject({
      origine: 'corrigee', champsCorriges: ['poids_g'], piece: { poids_g: 33.1 }, catalogue: { poids_g: 30 },
      reference: { ref_type: 'catalogue', ref_id: MOTEUR },
    });
    expect(pieces.mesPieces()).toEqual([trouvee]);
  });

  it('trie par nom, sans accents, et garde une pièce ajoutée quel que soit le filtre de taille', async () => {
    const { id } = await depots.piecesPerso.creer(AJOUTEE);
    const pieces = await charger();
    expect(noms(pieces.rechercher('', { categorie: 'moteur' }))).toEqual(['Abeille 0802', 'Été 2207', 'Hélios 2207']);
    expect(noms(pieces.rechercher('', { categorie: 'moteur', classe: '65mm' }))).toEqual(['Abeille 0802', 'Été 2207']);
    expect(pieces.rechercher('ETE bricole')).toEqual([
      {
        piece: { id, ...AJOUTEE }, origine: 'perso', reference: { ref_type: 'perso', ref_id: id },
        champsCorriges: [], caracteristiquesRefusees: false,
      },
    ]);
    expect(pieces.rechercher('ete', { categorie: 'helice' })).toEqual([]);
  });

  it('virgule décimale et guillemets courbes : même règle que le catalogue, pièces ajoutées comprises', async () => {
    await depots.piecesPerso.creer({ ...AJOUTEE, nom: 'Été 2306.5 5.1"' });
    const pieces = await charger();
    for (const texte of ['2306,5', 'été, 2306', '5,1”']) expect(noms(pieces.rechercher(texte))).toEqual(['Été 2306.5 5.1"']);
  });

  it.each(['', 'hélios', '  ECUREUIL 22 ', 'minimale', 'zzz'])('sans donnée du pilote, « %s » donne les pièces de la recherche du catalogue', async (texte) => {
    const ids = (liste: { id: string }[]) => liste.map(({ id }) => id).sort();
    const pieces = (await charger()).rechercher(texte).map(({ piece }) => piece);
    expect(ids(pieces)).toEqual(ids(catalogue.rechercher(texte)));
  });

  it('pièce ajoutée puis retirée : hors des listes, présente dans son build, remise par « Annuler »', async () => {
    const { id } = await depots.piecesPerso.creer(AJOUTEE);
    const build = await creerBuild(['moteur', id, 'perso']);
    await depots.piecesPerso.archiver(id);
    const pieces = await charger();
    expect(pieces.rechercher('ete')).toEqual([]);
    expect(pieces.mesPieces()).toEqual([]);
    expect(pieces.lire('perso', id)?.piece).toMatchObject({ poids_g: 31, retiree: true });
    expect(await poidsMoteur(build)).toBe(31);
    await depots.piecesPerso.restaurer(id);
    expect((await charger()).rechercher('ete')).toHaveLength(1);
  });

  it('pièce du catalogue retirée du choix : hors des listes, sauf « Mes pièces » si elle est corrigée', async () => {
    await corriger({ poids_g: 33 }, 'moteur-retire');
    const pieces = await charger();
    expect(pieces.rechercher('ancien')).toEqual([]);
    expect(noms(pieces.mesPieces())).toEqual(['Ancien']);
    expect(pieces.lire('catalogue', 'moteur-retire')?.piece.poids_g).toBe(33);
  });

  it('pièces abîmées : comptées à part, les autres sortent ; une pièce retirée n’est pas comptée', async () => {
    const abimees = [];
    for (let i = 0; i < 4; i += 1) abimees.push((await depots.piecesPerso.creer(AJOUTEE)).id);
    await depots.piecesPerso.creer({ ...AJOUTEE, nom: 'Saine' });
    await sansContraintes("UPDATE piece_perso SET caracteristiques = '{' WHERE id IN (?, ?)", [abimees[0], abimees[3]]);
    await depots.piecesPerso.modifier(abimees[1], { categorie: 'inconnue' });
    await depots.piecesPerso.modifier(abimees[2], { caracteristiques: { kv: 'vite' } });
    await depots.piecesPerso.archiver(abimees[3]);
    const pieces = await charger();
    expect(pieces.illisibles).toBe(3);
    expect(noms(pieces.mesPieces())).toEqual(['Saine']);
    for (const id of abimees) expect(pieces.lire('perso', id)).toBeUndefined();
  });

  it('correction au JSON illisible : signalée, le poids du pilote reste, et un enregistrement la répare', async () => {
    await corriger({ poids_g: 33.1, caracteristiques: { kv: 1950 } });
    await sansContraintes("UPDATE piece_perso SET caracteristiques = '{' WHERE id_catalogue_origine = ?", [MOTEUR]);
    const lue = (await charger()).lire('catalogue', MOTEUR);
    expect(lue).toMatchObject({ origine: 'corrigee', caracteristiquesRefusees: true, piece: { poids_g: 33.1, caracteristiques: { kv: 1900 } } });
    await corriger({ poids_g: 33.1 });
    expect((await charger()).lire('catalogue', MOTEUR)?.caracteristiquesRefusees).toBe(false);
  });

  it('correction d’une pièce inconnue de ce catalogue : gardée, jamais affichée', async () => {
    const { id } = await ligneCorrection(12, 'moteur-futur');
    const pieces = await charger();
    expect(pieces.mesPieces()).toEqual([]);
    expect(pieces.illisibles).toBe(0);
    expect(pieces.lire('perso', id)).toBeUndefined();
    await corriger({ poids_g: 33.1 });
    expect(await compterLignes(base, 'piece_perso')).toBe(2);
    const { contenu, manques } = await exporter();
    expect(manques).toEqual([]);
    expect(JSON.parse(contenu).donnees.piecesPerso[0]).toMatchObject({ id, id_catalogue_origine: 'moteur-futur', poids_g: 12 });
  });
});

describe('builds et quads', () => {
  it('deux builds suivent la correction, puis reprennent le catalogue', async () => {
    const builds = [await creerBuild(['moteur', MOTEUR]), await creerBuild(['moteur', MOTEUR])];
    await corriger({ poids_g: 33.1 });
    for (const id of builds) expect(await poidsMoteur(id)).toBe(33.1);
    await retablirPiece(depots, MOTEUR);
    for (const id of builds) expect(await poidsMoteur(id)).toBe(30);
    expect(await lignesPerso()).toEqual([]);
  });

  it('rend le build, ses divers et ses lignes ; null si le build n’existe pas', async () => {
    const { id } = await depots.builds.creer({ nom: 'Hibou', style_vol: 'freestyle' });
    await depots.builds.poserPiece(id, { role: 'divers', quantite: 2, libelle_divers: 'Sangle', poids_divers_g: 7 });
    await depots.builds.poserPiece(id, { role: 'divers', quantite: 1, libelle_divers: 'GoPro' });
    const { build, lignes, introuvables } = await lireBuild(id);
    expect(build).toStrictEqual({
      id, nom: 'Hibou', style_vol: 'freestyle',
      lignes: [
        { role: 'divers', quantite: 2, libelle_divers: 'Sangle', poids_divers_g: 7 },
        { role: 'divers', quantite: 1, libelle_divers: 'GoPro' },
      ],
    });
    expect(lignes.map(({ ligne }) => ligne)).toEqual(await depots.builds.listerPieces(id));
    expect(introuvables).toEqual([]);
    expect(await lireBuildPret(depots, 'inconnu', catalogue)).toBeNull();
  });

  it('le dépôt refuse de poser une correction, dans un build ou un quad', async () => {
    const { id: ref_id } = await ligneCorrection(33.1);
    const piece = { role: 'moteur', ref_type: 'perso', ref_id, quantite: 4 } as const;
    const build = await creerBuild(['moteur', MOTEUR]);
    await expect(depots.builds.poserPiece(build, piece)).rejects.toThrow('Correction posée');
    await expect(depots.quads.creer({ nom: 'Q' }, [{ ...piece, instantane: {} }])).rejects.toThrow('Correction posée');
    expect(await depots.builds.listerPieces(build)).toMatchObject([{ ref_type: 'catalogue', ref_id: MOTEUR }]);
    expect(await compterLignes(base, 'quad')).toBe(0);
  });

  it('renvoi vers une correction, écrit à la main : pièce d’origine corrigée, et rien ne se perd au rétablissement', async () => {
    const build = await creerBuild(['moteur', MOTEUR]);
    const quad = await depots.quads.creer({ nom: 'Q' }, [
      { role: 'moteur', ref_type: 'catalogue', ref_id: MOTEUR, quantite: 4, instantane: { nom: 'Posé', poids_g: 29 } },
    ]);
    const ancienne = await ligneCorrection(31);
    await ligneCorrection(33.1);
    for (const table of ['build_piece', 'quad_piece']) {
      await base.executer(`UPDATE ${table} SET ref_type = 'perso', ref_id = ?`, [ancienne.id]);
    }
    expect((await lireBuild(build)).lignes[0].prete).toMatchObject({
      piece: { id: MOTEUR, poids_g: 33.1 }, reference: { ref_type: 'catalogue', ref_id: MOTEUR },
    });
    await retablirPiece(depots, MOTEUR);
    expect(await poidsMoteur(build)).toBe(30);
    expect((await exporter()).manques).toEqual([]);
    expect((await depots.quads.listerPieces(quad.id)).lignes).toMatchObject([
      { ref_type: 'catalogue', ref_id: MOTEUR, instantane: { nom: 'Posé', poids_g: 29 } },
    ]);
  });

  it('l’instantané d’un quad ne change ni à la correction ni au rétablissement', async () => {
    await corriger({ poids_g: 33.1 });
    const { piece, reference } = (await charger()).lire('catalogue', MOTEUR)!;
    const quad = await depots.quads.creer({ nom: 'Q' }, [{ role: 'moteur', ...reference, quantite: 4, instantane: { ...piece } }]);
    const avant = await depots.quads.listerPieces(quad.id);
    expect(avant.lignes[0].instantane).toMatchObject({ poids_g: 33.1 });
    await corriger({ poids_g: 40 });
    expect(await depots.quads.listerPieces(quad.id)).toEqual(avant);
    await retablirPiece(depots, MOTEUR);
    expect(await depots.quads.listerPieces(quad.id)).toEqual(avant);
  });

  describe('pièce introuvable ou illisible', () => {
    const complet: [Role, string][] = [
      ['chassis', 'chassis-minimal'], ['moteur', MOTEUR], ['helice', 'helice-minimal'], ['batterie', 'batterie-minimal'], ['fc', 'aio'],
      ['vtx', 'vtx-minimal'],
    ];
    const niveaux = (build: BuildResolu) =>
      Object.fromEntries(controlerCompatibilite(build).map(({ controle, niveau }) => [controle, niveau]));

    it('ESC à part introuvable, carte avec ESC intégré : jamais « ok » sur l’ESC de la carte', async () => {
      const temoin = await lireBuild(await creerBuild(...complet));
      const { build, introuvables, lignes } = await lireBuild(await creerBuild(...complet, ['esc', 'esc-futur']));
      // Contrôles 3, 4 et 5. Sans la ligne vide, ils liraient la carte et diraient « ok », comme le témoin.
      expect(niveaux(temoin.build)).toMatchObject({ entraxe_pile: 'ok', esc: 'ok', elements: 'ok' });
      expect(niveaux(build)).toMatchObject({ entraxe_pile: 'non_verifie', esc: 'non_verifie', elements: 'non_verifie' });
      expect(poidsTotal(temoin.build).avecBatterie.qualite).toBe('exacte');
      expect(poidsTotal(build).avecBatterie).toMatchObject({ qualite: 'manquante', manquants: [{ role: 'esc', donnee: 'piece' }] });
      expect(introuvables).toEqual(['esc']);
      expect(build.lignes).toHaveLength(7);
      expect(lignes.filter(({ prete }) => prete)).toHaveLength(6);
    });

    it('pièce ajoutée abîmée, ou pièce d’une autre catégorie que son rôle : signalée, le reste est rendu', async () => {
      const { id } = await depots.piecesPerso.creer(AJOUTEE);
      const build = await creerBuild(['moteur', id, 'perso'], ['esc', MOTEUR], ['fc', 'aio']);
      await depots.piecesPerso.modifier(id, { caracteristiques: { kv: 'vite' } });
      const resolu = await lireBuild(build);
      expect(resolu.introuvables).toEqual(['moteur', 'esc']);
      expect(resolu.lignes[2].prete?.piece.id).toBe('aio');
    });
  });
});

const exporter = () =>
  exporterSauvegarde(depots, {
    versionAppli: '0.1.0', versionCatalogue: '2026.12.1', exporteLe: '2026-12-25T20:15:00.000Z',
    momentLocal: { jour: 20447, heure_ms: 0 }, photos: new Map(),
  });

describe('sauvegarde', () => {
  it('AIO dont seul le courant est corrigé : correction identique après export puis import', async () => {
    await corriger({ caracteristiques: { courant_continu_a: 55 } }, 'aio');
    await corriger({ prix_centimes: 0, caracteristiques: { s_min: 4 } });
    const avant = await lignesPerso();
    expect(avant[0].caracteristiques).toBe('{"courant_continu_a":55}');
    const { contenu, manques } = await exporter();
    expect(manques).toEqual([]);
    const analyse = analyserSauvegarde(contenu);
    if (!analyse.valide) throw new Error(analyse.refus);
    expect(analyse.trouves).toEqual([]);

    ({ base, depots } = await creerDepotsDeTest());
    await importerSauvegarde(depots, analyse, { cheminsPhotos: new Map(), maintenant: '2026-12-26T08:00:00.000Z' });
    expect(await lignesPerso()).toEqual(avant);
    expect((await charger()).lire('catalogue', 'aio')?.piece.caracteristiques).toMatchObject({ courant_continu_a: 55, roles_integres: ['esc'] });
  });

  it('plusieurs entraxes, dans une pièce ajoutée et dans une correction : identiques après export puis import', async () => {
    const caracteristiques = { entraxe_mm: [30.5, 30.5], autres_entraxes_mm: [[20, 20], [25.5, 25.5]] };
    for (const categorie of ['moteur', 'esc', 'fc', 'vtx']) {
      await depots.piecesPerso.creer({ categorie, nom: categorie, poids_g: 9, caracteristiques });
    }
    await corriger({ caracteristiques }, 'aio');
    const avant = await lignesPerso();
    expect(avant).toHaveLength(5);
    const { contenu, manques } = await exporter();
    expect(manques).toEqual([]);
    const analyse = analyserSauvegarde(contenu);
    if (!analyse.valide) throw new Error(analyse.refus);

    ({ base, depots } = await creerDepotsDeTest());
    await importerSauvegarde(depots, analyse, { cheminsPhotos: new Map(), maintenant: '2026-12-26T08:00:00.000Z' });
    expect(await lignesPerso()).toEqual(avant);
  });

  it('seules les règles entre champs sont levées, et seulement pour une correction', async () => {
    await depots.piecesPerso.creer({ categorie: 'fc', nom: 'Ajoutée', poids_g: 9, caracteristiques: { courant_continu_a: 55 } });
    await ligneCorrection(33, MOTEUR, { kv: 'vite' });
    await ligneCorrection(33, MOTEUR, { inconnu: 1 });
    expect((await exporter()).manques).toMatchObject([
      { nom: 'Ajoutée', champ: 'caracteristiques', effet: 'champ_vide' },
      { nom: 'M', champ: 'caracteristiques', effet: 'champ_vide' },
      { nom: 'M', champ: 'caracteristiques', effet: 'champ_vide' },
    ]);
  });
});
