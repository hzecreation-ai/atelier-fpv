/**
 * Contre-vérification du ticket 038 : une pièce posée à part mais illisible n'est jamais remplacée par
 * celle que la carte ou le VTX intègre (B1), et le temps de vol ne remonte jamais avec le poids (I1),
 * sur des tableaux abîmés au hasard (graine fixe) et sur tous les moteurs du catalogue. Enfin, ni la base
 * ni l'import ne rendent une ligne sans rôle lisible : le moteur ne saurait pas quelle pièce elle porte.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { poidsTotal } from '@/domaine/calcul/poids';
import { tempsVol } from '@/domaine/calcul/temps-vol';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';
import type { RoleIntegrableFc, RoleIntegrableVtx } from '@/domaine/modele/piece';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { creerDepotsDeTest } from '../baseSqlJs';
import { buildComplet } from '../jeux/builds';
import { buildCompatible } from '../jeux/compatibilite';
import reference from '../sauvegarde/reference-v1.json';

/** Remplace la pièce d'un rôle, telle que la rendrait une base ou un catalogue incomplet. */
const avecPiece = (build: BuildResolu, role: string, piece: unknown) =>
  ({ ...build, lignes: build.lignes.map((l) => (l.role === role ? { ...l, piece } : l)) }) as BuildResolu;

describe('B1 : pièce posée à part mais illisible, alors qu’une autre intègre son rôle', () => {
  /** Typé pour qu'un rôle intégrable ajouté plus tard manque ici à la compilation. */
  const HOTES: Record<RoleIntegrableFc, 'fc'> & Record<RoleIntegrableVtx, 'vtx'> = { esc: 'fc', vtx: 'fc', recepteur: 'fc', camera: 'vtx' };
  const CAS = Object.entries(HOTES);
  /** Contrôles qui lisent la pièce de ce rôle : aucun ne peut être « ok » sans elle. */
  const CONTROLES: Readonly<Record<string, string[]>> = { esc: ['entraxe_pile', 'esc', 'elements'], vtx: ['elements'], recepteur: [], camera: ['camera'] };

  // `undefined` : référence au catalogue introuvable (`pieceParId`).
  const ILLISIBLES = [chargerCatalogue().pieceParId('reference-inconnue'), null, 7, 'abc', [], true];
  it.each(CAS.flatMap(([role, hote]) => ILLISIBLES.map((piece) => [role, hote, JSON.stringify(piece) ?? 'introuvable', piece] as const)))(
    '%s intégré par %s, pièce : %s', (role, hote, _nom, piece) => {
      const integre = { roles_integres: [role], courant_continu_a: 60, format: 'micro' };
      const avec = avecPiece(buildCompatible({ [hote]: integre }), role, piece);
      const sans = avecPiece(buildCompatible({ [hote]: { ...integre, roles_integres: undefined } }), role, piece);
      // Ce que l'hôte intègre ne change rien : ni un avis, ni un poids.
      expect(controlerCompatibilite(avec)).toEqual(controlerCompatibilite(sans));
      expect(poidsTotal(avec)).toEqual(poidsTotal(sans));
      const niveaux = controlerCompatibilite(avec).filter((r) => CONTROLES[role].includes(r.controle)).map((r) => r.niveau);
      expect(niveaux).toEqual(CONTROLES[role].map(() => 'non_verifie'));
      expect(poidsTotal(avec).avecBatterie).toMatchObject({ qualite: 'manquante', manquants: [{ role, donnee: 'piece' }] });
    },
  );
});

describe('I1 : le temps de vol ne remonte jamais quand le poids augmente', () => {
  /** Chaque pièce pèse 1 g : 14 g sans le châssis (4 moteurs, 4 hélices, 6 pièces), qui fait le reste du poids. */
  const SANS_CHASSIS_G = 14;
  function build(moteur: unknown, helice: unknown, s: number, saisie_g?: number) {
    const legeres = buildComplet().lignes.filter((l) => l.role !== 'divers').map((l) => ({ ...l, piece: { ...l.piece, poids_g: 1 } }) as LigneBuild);
    const base = avecPiece(avecPiece({ ...buildComplet(), lignes: legeres, poussee_saisie_g: saisie_g }, 'moteur', moteur), 'helice', helice);
    const batterie = { id: 'bat', categorie: 'batterie', nom: 'Lipo', poids_g: 1, caracteristiques: { s, capacite_mah: 1300 } };
    const pese = avecPiece(base, 'batterie', batterie);
    return (poids_g: number) => tempsVol(avecPiece(pese, 'chassis', { id: 'cha', categorie: 'chassis', nom: 'Châssis', poids_g: poids_g - SANS_CHASSIS_G, caracteristiques: {} }), 'freestyle');
  }

  /** Compte les lectures obtenues ; échoue à la première remontée, même après un trou sans valeur. */
  function parcourir(temps: ReturnType<typeof build>, poids: readonly number[], vus: Record<string, number>, contexte: () => string) {
    let precedent = Number.POSITIVE_INFINITY;
    // Chaque poids une seule fois : deux mesures égales donnaient deux fois le même calcul (BUG-010).
    for (const poids_g of [...new Set(poids)].sort((a, b) => a - b)) {
      const { valeur, explication } = temps(poids_g);
      vus[explication.cle] = (vus[explication.cle] ?? 0) + 1;
      if (valeur === undefined) continue;
      if (valeur > precedent + 1e-6) throw new Error(`${precedent} puis ${valeur} min à ${poids_g} g : ${contexte()}`);
      precedent = valeur;
    }
  }

  /** Poids juste avant, sur et juste après chaque mesure (× 4 moteurs), et quelques autres. */
  const poidsUtiles = (poussees_g: readonly unknown[]) =>
    [...poussees_g.filter((p): p is number => typeof p === 'number' && Number.isFinite(p) && p > 1).flatMap((p) => [4 * p - 0.4, 4 * p, 4 * p + 0.4, 4.4 * p]), 40, 400, 2500, 9000].filter((g) => g > SANS_CHASSIS_G);

  it('4 000 tableaux abîmés au hasard', () => {
    let graine = 380;
    const hasard = () => {
      graine = (graine + 0x6d2b79f5) | 0;
      let t = Math.imul(graine ^ (graine >>> 15), 1 | graine);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const un = <T>(...choix: T[]): T => choix[Math.floor(hasard() * choix.length)];
    const abimer = (n: number, part = 0.15) => (hasard() < part ? un<unknown>(undefined, null, Number.NaN, 0, -4, '9', Number.POSITIVE_INFINITY) : n);
    const vus: Record<string, number> = {};
    for (let i = 0; i < 4000; i++) {
      const nombre = un(1, 2, 3, 4, 5, 6);
      let [g, a] = [0, 0];
      const points = Array.from({ length: nombre }, (_, n) => {
        g += un(0, 50, 200, 450);
        a += un(0, 1, 5, 5, 12, 12, 12, -2);
        return { gaz_pct: n === nombre - 1 ? 100 : 20 + 10 * n, poussee_g: abimer(g), courant_a: abimer(a, n === nombre - 1 ? 0.4 : 0.15) };
      });
      const helice = { diametre_po: 5.1, pas_po: 3.6, pales: 3 };
      const melanges = hasard() < 0.3 ? [...points].reverse() : points;
      const moteur = { id: 'mot', categorie: 'moteur', nom: 'M', poids_g: 1, caracteristiques: { poussee: [{ helice, s: 6, points: melanges }] } };
      const temps = build(moteur, { id: 'hel', categorie: 'helice', nom: 'H', poids_g: 1, caracteristiques: helice }, 6, un(undefined, 800, 3000));
      parcourir(temps, poidsUtiles(points.map((p) => p.poussee_g)), vus, () => JSON.stringify(points));
    }
    // Chaque lecture doit être atteinte, sinon le tirage ne prouve rien.
    for (const cle of ['cal.temps_vol.tableau', 'cal.temps_vol.repli', 'cal.temps_vol.courant_inconnu', 'cal.temps_vol.au_dela_tableau', 'cal.courant.ne_vole_pas']) {
      expect([cle, (vus[cle] ?? 0) > 500]).toEqual([cle, true]);
    }
  });

  it('chaque moteur du catalogue, avec chaque hélice et chaque S de ses tableaux, avec et sans saisie', () => {
    const catalogue = chargerCatalogue();
    const vus: Record<string, number> = {};
    let tableaux = 0;
    for (const moteur of catalogue.pieces) {
      if (moteur.categorie !== 'moteur') continue;
      for (const { helice, s, points } of moteur.caracteristiques.poussee ?? []) {
        tableaux++;
        const piece = { id: 'hel', categorie: 'helice', nom: 'H', poids_g: 1, caracteristiques: helice };
        for (const saisie_g of [undefined, 5000]) {
          parcourir(build({ ...moteur, poids_g: 1 }, piece, s, saisie_g), poidsUtiles(points.map((p) => p.poussee_g)), vus, () => `${moteur.id}, ${s}S`);
        }
      }
    }
    expect(tableaux).toBeGreaterThan(0);
    expect(vus['cal.temps_vol.tableau']).toBeGreaterThan(tableaux);
  });
});

describe('ligne sans rôle lisible : ni la base ni l’import n’en rendent', () => {
  const ROLES_ABIMES: unknown[] = [undefined, null, '', 'aile', 'ESC', 'toString', 7, {}, ['esc']];
  const ROLES = ['chassis', 'moteur', 'helice', 'esc', 'fc', 'batterie', 'camera', 'vtx', 'recepteur', 'divers'];

  it('import : ces lignes sont écartées et signalées ; une référence inconnue du catalogue est gardée avec son rôle', async () => {
    const fichier = structuredClone(reference);
    const [piece, quadPiece] = [fichier.donnees.buildPieces[3], fichier.donnees.quadPieces[0]];
    const abimees = (ligne: object) => [null, 7, 'esc', [], ...ROLES_ABIMES.map((role, i) => ({ ...ligne, id: `abimee-${i}`, role }))];
    (fichier.donnees.buildPieces as unknown[]).push(...abimees(piece), { ...piece, id: 'inconnue', role: 'esc', ref_id: 'reference-inconnue' });
    (fichier.donnees.quadPieces as unknown[]).push(...abimees(quadPiece));

    const analyse = analyserSauvegarde(JSON.stringify(fichier));
    if (!analyse.valide) throw new Error(analyse.refus);
    const attendues = 4 + ROLES_ABIMES.length;
    for (const table of ['buildPieces', 'quadPieces']) {
      expect(analyse.trouves.filter((m) => m.table === table && m.effet === 'ligne_ecartee')).toHaveLength(attendues);
    }

    const { base, depots } = await creerDepotsDeTest();
    await importerSauvegarde(depots, analyse, { cheminsPhotos: new Map(Object.keys(analyse.sauvegarde.photos).map((id) => [id, null])), maintenant: '2026-12-26T08:00:00.000Z' });
    for (const [table, nombre] of [['build_piece', reference.donnees.buildPieces.length + 1], ['quad_piece', reference.donnees.quadPieces.length]] as const) {
      const lignes = await base.lire<{ role: string }>(`SELECT role FROM ${table}`);
      expect(lignes).toHaveLength(nombre);
      expect(lignes.filter((l) => !ROLES.includes(l.role))).toEqual([]);
      // La base refuse elle-même un rôle abîmé.
      for (const role of [null, '', 'aile', 'ESC', 7]) {
        await expect(base.executer(`UPDATE ${table} SET role = ?`, [role])).rejects.toThrow(/CHECK|NOT NULL/);
      }
    }
    expect(await base.lire("SELECT ref_id FROM build_piece WHERE role = 'esc'")).toEqual([{ ref_id: 'reference-inconnue' }]);
  });
});
