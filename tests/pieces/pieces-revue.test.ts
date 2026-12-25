/**
 * Revue du ticket 042 : corrections abîmées sur les pièces réelles, pièce introuvable dans chaque rôle,
 * panne à chaque écriture, dates égales. Rien ne dépend du nombre de pièces livrées.
 */
import { chargerCatalogue, creerCatalogue } from '@/catalogue/chargeur';
import { fichierFictif, pieceMinimale } from '@/catalogue/pieces-de-test';
import { CATEGORIES, type CategoriePiece, type PieceCatalogue, schemasCaracteristiques } from '@/catalogue/schema';
import { poidsTotal } from '@/domaine/calcul/poids';
import { prixTotal } from '@/domaine/calcul/prix';
import { tempsVol } from '@/domaine/calcul/temps-vol';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { BuildResolu } from '@/domaine/modele/build';
import { type BaseSql, creerBaseSql, type MoteurSql } from '@/donnees/base';
import { creerDepots } from '@/donnees/depots';
import { appliquerMigrations } from '@/donnees/migrations';
import { chargerPieces, corrigerPiece, lireBuildPret, retablirPiece } from '@/pieces';
import { appliquerCorrection, extraireCorrection } from '@/pieces/correction';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { creerDepotsDeTest, creerMoteurSqlJs } from '../baseSqlJs';
import { buildCompatible } from '../jeux/compatibilite';

const embarque = chargerCatalogue();
/** Les premières pièces de chaque catégorie livrée. */
const REELLES = CATEGORIES.flatMap((categorie) => embarque.pieces.filter((p) => p.categorie === categorie).slice(0, 8));

describe('corrections abîmées sur les pièces réelles', () => {
  const VALEURS: readonly unknown[] = [
    Number.NaN, Number.POSITIVE_INFINITY, -1, 0, 1e-9, 3, 4.5, 1e300, '', '5', 'micro', true, null, undefined, [], [16], [16, 16], [16, Number.NaN],
    [[19, 19]], [[]], ['micro'], {}, { valueOf: 1 }, { toString: 1 },
  ];
  const CHAMPS = [...new Set(CATEGORIES.flatMap((c) => Object.keys(schemasCaracteristiques[c].shape))), 'inconnu', 'constructor', 'toString', 'hasOwnProperty'];

  it('le résultat passe toujours le schéma, et garde rôles intégrés, poussée, nom et identifiant', () => {
    for (const origine of REELLES) {
      const copie = JSON.stringify(origine);
      const { roles_integres, poussee } = origine.caracteristiques as Record<string, unknown>;
      for (const champ of CHAMPS) {
        for (const valeur of VALEURS) {
          const { piece, champsCorriges, caracteristiquesRefusees } = appliquerCorrection(origine, { caracteristiques: { [champ]: valeur } });
          const cas = `${origine.id}, ${champ} = ${JSON.stringify(valeur)}`;
          if (!schemasCaracteristiques[origine.categorie].safeParse(piece.caracteristiques).success) throw new Error(`schéma : ${cas}`);
          const lues = piece.caracteristiques as Record<string, unknown>;
          if (lues.roles_integres !== roles_integres || lues.poussee !== poussee) throw new Error(`non corrigeable : ${cas}`);
          if (caracteristiquesRefusees && piece !== origine) throw new Error(`refusée mais changée : ${cas}`);
          if (caracteristiquesRefusees && champsCorriges.length > 0) throw new Error(`refusée mais annoncée : ${cas}`);
        }
      }
      expect(JSON.stringify(origine)).toBe(copie);
    }
  });

  const avecClePiegee = (json: string) => {
    const carte = creerCatalogue([fichierFictif([pieceMinimale('fc')])]).pieces[0];
    return { carte, ...appliquerCorrection(carte, { caracteristiques: JSON.parse(json) }) };
  };
  it.each(['{"__proto__":{}}', '{"__proto__":null}'])('clé piégée %s : pièce du catalogue', (json) => {
    const { carte, piece } = avecClePiegee(json);
    expect(piece).toEqual(carte);
    expect(Object.getPrototypeOf(piece.caracteristiques)).toBe(Object.prototype);
  });
  // Défaut m1 de la revue : à passer en `it.each` une fois corrigé. Le second cas donne un ESC à une carte qui n'en a pas.
  it.failing.each(['{"__proto__":5}', '{"__proto__":{"roles_integres":["esc"],"courant_continu_a":60}}'])('clé piégée %s : refusée', (json) => {
    const { carte, piece, caracteristiquesRefusees } = avecClePiegee(json);
    expect(caracteristiquesRefusees).toBe(true);
    expect(piece).toBe(carte);
  });

  it('formulaire rouvert et enregistré sans rien changer : aucune correction, pour toutes les pièces livrées', () => {
    for (const origine of embarque.pieces) {
      const relue = JSON.parse(JSON.stringify(origine)) as PieceCatalogue;
      expect(extraireCorrection(origine, relue)).toEqual({ poids_g: null, prix_centimes: null, caracteristiques: {} });
    }
  });

  it('pièce corrigée enregistrée à nouveau telle qu’affichée : même correction', () => {
    const origine = REELLES.find((p) => p.categorie === 'moteur')!;
    const correction = extraireCorrection(origine, { poids_g: 99, prix_centimes: 0, caracteristiques: { kv: 1234, s_min: 2, s_max: 3 } });
    expect(correction).toEqual({ poids_g: 99, prix_centimes: 0, caracteristiques: { kv: 1234, s_min: 2, s_max: 3 } });
    expect(extraireCorrection(origine, appliquerCorrection(origine, correction).piece)).toEqual(correction);
  });
});

describe('pièce sans valeur sûre : jamais « ok »', () => {
  const lignes = buildCompatible().lignes.flatMap((l) => (l.role === 'divers' ? [] : [l]));
  // Le contrôle 4 lit la carte à défaut d'ESC ; le contrôle 7, le VTX à défaut de caméra.
  const HOTES: Partial<Record<CategoriePiece, object>> = {
    fc: { roles_integres: ['esc', 'vtx', 'recepteur'], courant_continu_a: 60 },
    vtx: { roles_integres: ['camera'], format: 'micro' },
  };
  const catalogue = creerCatalogue([
    fichierFictif(
      lignes.map(({ role, piece }) => pieceMinimale(role, { caracteristiques: { ...piece!.caracteristiques, ...HOTES[role] } })),
    ),
  ]);
  const LUS_PAR: Record<CategoriePiece, string[]> = {
    chassis: ['helice', 'entraxe_moteur', 'entraxe_pile', 'camera'],
    moteur: ['entraxe_moteur', 'esc', 'elements', 'kv', 'decharge'],
    helice: ['helice'],
    esc: ['entraxe_pile', 'esc', 'elements'],
    fc: ['entraxe_pile', 'elements'],
    batterie: ['elements', 'kv', 'decharge'],
    camera: ['camera'],
    vtx: ['elements'],
    recepteur: [],
  };
  const oks = (build: BuildResolu) => controlerCompatibilite(build).flatMap(({ controle, niveau }) => (niveau === 'ok' ? [controle as string] : []));

  async function preparer() {
    const { base, depots } = await creerDepotsDeTest();
    const { id } = await depots.builds.creer({ nom: 'B', style_vol: 'freestyle' });
    for (const { role } of lignes) await depots.builds.poserPiece(id, { role, ref_type: 'catalogue', ref_id: `${role}-minimal`, quantite: 1 });
    return { base, depots, id, lire: async () => (await lireBuildPret(depots, id, catalogue))! };
  }

  it('témoin : tout est « ok » et chiffré', async () => {
    const { build, introuvables } = await (await preparer()).lire();
    expect(oks(build)).toHaveLength(8);
    expect(introuvables).toEqual([]);
    expect(poidsTotal(build).avecBatterie.valeur).toBeGreaterThan(0);
    expect(tempsVol(build, 'freestyle').valeur).toBeGreaterThan(0);
  });

  const FORMES: [string, (base: BaseSql, role: CategoriePiece) => Promise<unknown>][] = [
    ['référence inconnue du catalogue', (base, role) => base.executer("UPDATE build_piece SET ref_id = 'futur' WHERE role = ?", [role])],
    ['pièce ajoutée absente', (base, role) => base.executer("UPDATE build_piece SET ref_type = 'perso', ref_id = 'partie' WHERE role = ?", [role])],
    [
      'pièce d’une autre catégorie',
      (base, role) => base.executer('UPDATE build_piece SET ref_id = ? WHERE role = ?', [role === 'esc' ? 'fc-minimal' : 'esc-minimal', role]),
    ],
    [
      'correction d’une pièce inconnue',
      async (base, role) => {
        await base.executer(
          `INSERT INTO piece_perso (id, categorie, nom, poids_g, caracteristiques, id_catalogue_origine, cree_le, modifie_le)
           VALUES ('c', ?, 'C', 5, '{}', 'futur', '2026-01-01', '2026-01-01')`,
          [role],
        );
        await base.executer("UPDATE build_piece SET ref_type = 'perso', ref_id = 'c' WHERE role = ?", [role]);
      },
    ],
  ];
  it.each(FORMES.flatMap(([nom, abimer]) => CATEGORIES.map((role) => [nom, role, abimer] as const)))('%s, rôle %s', async (_nom, role, abimer) => {
    const { base, lire } = await preparer();
    await abimer(base, role);
    const { build, introuvables, lignes: rendues } = await lire();
    expect(introuvables).toEqual([role]);
    expect(rendues).toHaveLength(lignes.length);
    expect(build.lignes.find((l) => l.role === role)).toStrictEqual({ role, quantite: 1, piece: undefined });
    expect(oks(build).filter((controle) => LUS_PAR[role].includes(controle))).toEqual([]);
    expect(poidsTotal(build).avecBatterie).toMatchObject({ qualite: 'manquante', manquants: [{ role, donnee: 'piece' }] });
    expect(tempsVol(build, 'freestyle').valeur).toBeUndefined();
    expect(prixTotal(build).incomplet).toBe(true);
  });

  it.each([
    ['esc', { courant_continu_a: 'fort' }, 'esc'],
    ['batterie', { s: -6 }, 'elements'],
  ] as const)('correction refusée (%s) : même avis que le catalogue, et signalée', async (role, caracteristiques, controle) => {
    const { depots, lire } = await preparer();
    await depots.piecesPerso.creer({ categorie: role, nom: 'C', caracteristiques, id_catalogue_origine: `${role}-minimal` });
    const { build, lignes: rendues } = await lire();
    expect(oks(build)).toContain(controle);
    expect(rendues.find(({ ligne }) => ligne.role === role)?.prete).toMatchObject({ origine: 'corrigee', caracteristiquesRefusees: true });
  });

  it('une borne vidée par le pilote : le contrôle ne dit plus « ok »', async () => {
    const { depots, lire } = await preparer();
    await corrigerPiece(depots, 'esc-minimal', { caracteristiques: { s_min: 3, s_max: null } }, catalogue);
    expect(oks((await lire()).build)).not.toContain('elements');
  });
});

/** Base dont l'écriture numéro `panne` échoue ; horloge arrêtée : toutes les dates sont égales. */
async function atelierFige() {
  const moteur = await creerMoteurSqlJs();
  let ecritures = 0;
  let panne = Number.POSITIVE_INFINITY;
  const fragile: MoteurSql = {
    ...moteur,
    async executer(sql, parametres) {
      ecritures += 1;
      if (ecritures === panne) throw new Error('disque plein');
      return moteur.executer(sql, parametres);
    },
  };
  const base = creerBaseSql(fragile);
  await base.executerScript('PRAGMA foreign_keys = ON');
  await appliquerMigrations(base);
  let ids = 0;
  const depots = creerDepots({ base, nouvelId: () => `id-${++ids}`, maintenant: () => '2026-12-25T12:00:00.000Z' });
  const provoquer = (numero: number) => {
    ecritures = 0;
    panne = numero;
  };
  return { base, depots, provoquer };
}

const ID = 'moteur-minimal';
const catalogue = creerCatalogue([fichierFictif([pieceMinimale('moteur', { caracteristiques: { kv: 1900 } })])]);
const doublon = (depots: ReturnType<typeof creerDepots>, poids_g: number) =>
  depots.piecesPerso.creer({ categorie: 'moteur', nom: 'M', poids_g, caracteristiques: {}, id_catalogue_origine: ID });

/** Trois lignes de même date pour une pièce ; un build et un quad renvoient à la première. */
async function atelierModifieALaMain() {
  const atelier = await atelierFige();
  const { base, depots } = atelier;
  const build = await depots.builds.creer({ nom: 'B' });
  const pose = { role: 'moteur', ref_type: 'catalogue', ref_id: ID, quantite: 4 } as const;
  await depots.builds.poserPiece(build.id, pose);
  await depots.quads.creer({ nom: 'Q' }, [{ ...pose, instantane: { nom: 'Posé', poids_g: 29, caracteristiques: { kv: 1 } } }]);
  const premiere = await doublon(depots, 6);
  await doublon(depots, 7);
  await doublon(depots, 8);
  for (const table of ['build_piece', 'quad_piece']) await base.executer(`UPDATE ${table} SET ref_type = 'perso', ref_id = ?`, [premiere.id]);
  return { ...atelier, build };
}
const etat = async (depots: ReturnType<typeof creerDepots>) => JSON.stringify(await depots.sauvegarde.lireTout());

describe('transactions', () => {
  it.each([
    ['rétablir', (depots: ReturnType<typeof creerDepots>) => retablirPiece(depots, ID)],
    ['corriger', (depots: ReturnType<typeof creerDepots>) => corrigerPiece(depots, ID, { poids_g: 9 }, catalogue)],
    ['vider', (depots: ReturnType<typeof creerDepots>) => corrigerPiece(depots, ID, {}, catalogue)],
  ])('%s : une panne à n’importe quelle écriture laisse la base intacte', async (_nom, agir) => {
    const { base, depots, provoquer } = await atelierModifieALaMain();
    const avant = await etat(depots);
    let pannes = 0;
    for (;;) {
      provoquer(pannes + 1);
      const erreur = await agir(depots).then(() => null, (e: Error) => e);
      if (erreur === null) break;
      expect(erreur.message).toBe('disque plein');
      expect(await etat(depots)).toBe(avant);
      pannes += 1;
    }
    expect(pannes).toBeGreaterThan(5);
    provoquer(Number.POSITIVE_INFINITY);
    // Réussi : build et quad au catalogue, instantané et reste de la base inchangés.
    const attendu = JSON.parse(avant);
    const obtenu = JSON.parse(await etat(depots));
    for (const table of ['buildPieces', 'quadPieces']) Object.assign(attendu[table][0], { ref_type: 'catalogue', ref_id: ID });
    expect({ ...obtenu, piecesPerso: [] }).toEqual({ ...attendu, piecesPerso: [] });
    expect(await base.lire('PRAGMA foreign_key_check')).toEqual([]);
  });

  it('rétablir et lire dans enTransaction, avec les dépôts reçus : tout est annulé ensemble', async () => {
    const { depots, build } = await atelierModifieALaMain();
    const avant = await etat(depots);
    const essai = depots.enTransaction(async (tx) => {
      await retablirPiece(tx, ID);
      expect((await lireBuildPret(tx, build.id, catalogue))?.lignes[0].prete).toMatchObject({ origine: 'catalogue', piece: { poids_g: 5 } });
      throw new Error('annulation');
    });
    await expect(essai).rejects.toThrow('annulation');
    expect(await etat(depots)).toBe(avant);
  });
});

describe('dates égales', () => {
  it('la dernière écrite compte, avant et après une sauvegarde, et c’est elle qui est gardée', async () => {
    const { depots } = await atelierModifieALaMain();
    const poids = async (d: typeof depots) => (await chargerPieces(d, catalogue)).lire('catalogue', ID)?.piece.poids_g;
    expect(await poids(depots)).toBe(8);

    const options = {
      versionAppli: '0.1.0', versionCatalogue: '2026.12.1', exporteLe: '2026-12-25T20:15:00.000Z',
      momentLocal: { jour: 20447, heure_ms: 0 }, photos: new Map<string, string>(),
    };
    const { contenu, manques } = await exporterSauvegarde(depots, options);
    expect(manques).toEqual([]);
    const analyse = analyserSauvegarde(contenu);
    if (!analyse.valide) throw new Error(analyse.refus);
    const { depots: autres } = await atelierFige();
    await importerSauvegarde(autres, analyse, { cheminsPhotos: new Map(), maintenant: options.exporteLe });
    expect(await poids(autres)).toBe(8);
    expect((await exporterSauvegarde(autres, options)).contenu.replace(/,?\{"cle":"derniere_sauvegarde"[^}]*\}/, '')).toBe(contenu);

    await corrigerPiece(autres, ID, { prix_centimes: 100 }, catalogue);
    const { lignes: restantes } = await autres.piecesPerso.listerCorrections(ID);
    expect(restantes).toMatchObject([{ id: 'id-7', poids_g: null, prix_centimes: 100 }]);
  });
});
