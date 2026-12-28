/**
 * Châssis, hélices et moteurs de 7 pouces (041-15) : valeurs figées une fois comparées au texte de chaque page,
 * réserves, essais, et recherche de faux « ok » avec des règles réécrites ici. Une donnée absente l'est volontairement.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import type { PieceCatalogueDe } from '@/catalogue/schema';
import { rapportPousseePoids } from '@/domaine/calcul/rapport';
import { poidsTotal } from '@/domaine/calcul/poids';
import { tempsVol } from '@/domaine/calcul/temps-vol';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';

const M16 = [16, 16];
const M19 = [19, 19];
const P20 = [20, 20];
const P25 = [25.5, 25.5];
const P30 = [30.5, 30.5];

type Trous = number[][] | undefined;
type LigneChassis = [id: string, poids_g: number, borne: 'max' | 'conseillee', helice_po: number | undefined, moteur: Trous, pile: Trous, camera: string[] | undefined, reserves: string];
const CHASSIS: LigneChassis[] = [
  ['deepspace-roc-7', 300, 'max', 7.5, [M19], [P20, P30], ['micro', '20mm'], 'poids_approche'],
  ['foxeer-aura-7-v3', 183.5, 'conseillee', 7, undefined, [P30], ['micro', '20mm'], 'poids_sans_tpu'],
  ['foxeer-mega-dc-7', 221, 'conseillee', 7, undefined, [P30], ['micro', '20mm'], 'poids_sans_tpu'],
  ['geprc-lc75-v3', 266, 'max', 7.5, [M16, M19], [P30], ['micro', '20mm'], ''],
  ['geprc-mark4-7', 121, 'conseillee', 7, [M16, M19], [P30, P20], ['micro'], ''],
  ['iflight-aos-7-v5', 325, 'conseillee', 7, [M19], [P20, P30], ['micro', '20mm'], ''],
  ['iflight-aos-ul7-v5', 230, 'conseillee', 7, [M16, M19], [P20, P30], ['micro', '20mm'], ''],
  ['kd-drones-kd7', 263, 'conseillee', 7, [M16, M19], [P30], undefined, ''],
  ['axisflying-manta-7-true-x', 183, 'max', 7, [M16, M19], [P20, P30], ['micro', '20mm'], ''],
  ['iflight-sh-cinelr-7-o4', 336, 'conseillee', undefined, [M19], [P20, P30], undefined, ''],
  ['iflight-specter-7', 315, 'conseillee', undefined, [M19], [P30], undefined, ''],
  ['geprc-lc7', 153, 'conseillee', 7, undefined, undefined, ['micro'], ''],
  ['geprc-lc7hd', 174, 'conseillee', 7, undefined, [P30], ['micro', '20mm'], ''],
  ['geprc-moz7', 310, 'max', 7.5, [M16, M19], [P30], ['micro', '20mm'], 'poids_approche'],
  ['pilotix-rocky-7-se', 240, 'max', 7, [M19], [P30], ['micro'], ''],
  ['rotorama-buddy-7', 158, 'max', 7, undefined, [P20, P30], undefined, 'poids_avec_tpu'],
  ['tbs-source-one-v6-7-dc', 173, 'conseillee', 7, [M16, M19], [P30, P20], undefined, ''],
  ['geprc-moz7-v2', 270, 'max', 8, [M16, M19], [P30, P25, P20], ['20mm'], ''],
  ['iflight-chimera7-eco', 357, 'max', 7.5, [M16, M19], [P30], undefined, ''],
  ['iflight-chimera7-pro-v2-o4', 355, 'max', 7.5, [M16, M19], [P30], undefined, ''],
  ['iflight-titan-x7', 378, 'max', 7.5, [M19], [P20, P30], undefined, ''],
];

/** Poids, pas, pales ; diamètre de 7 pouces partout. */
const HELICES: [id: string, poids_g: number, pas_po: number, pales: number][] = [
  ['hqprop-durable-7x3-5x3-v1s', 7.76, 3.5, 3],
  ['hqprop-7x3-5x3', 8.8, 3.5, 3],
  ['hqprop-7x3-7x3', 8.2, 3.7, 3],
  ['hqprop-durable-7x4x3', 9.7, 4, 3],
  ['hqprop-juicy-j75', 8.8, 5, 3],
  ['hqprop-7x5-5x3', 10, 5.5, 3],
  ['hqprop-durable-7x5-5', 6.4, 5.5, 2],
  ['hqprop-durable-7x4-5', 6.6, 4.5, 2],
  ['hqprop-cine7-7x4x3', 10.3, 4, 3],
  ['hqprop-macroquad-7x4-5x3', 9, 4.5, 3],
  ['gemfan-hurricane-7035-3', 6.5, 3.5, 3],
  ['gemfan-lr-7035-2', 4.2, 3.5, 2],
  ['gemfan-flash-7042-2', 5.52, 3.6, 2],
  ['gemfan-flash-7040-3', 7.9, 3.6, 3],
  ['gemfan-7035-3-carbon-nylon', 6.9, 3.5, 3],
  ['gemfan-7037-3-carbon-nylon', 8.7, 3.7, 3],
  ['gemfan-hurricane-7050-3', 8.9, 5, 3],
];

type LigneMoteur = [id: string, poids_g: number, kv: number, entraxe: number | null, courant: number | null, sMin: number | null, sMax: number | null, reserves: string];
const MOTEURS: LigneMoteur[] = [
  ['t-motor-f90-2806-5-1300kv', 46.6, 1300, 19, null, 5, 6, 'helice_rapprochee'],
  ['t-motor-f90-2806-5-1500kv', 46.7, 1500, 19, 47.4, 5, 6, 'courant_bref helice_rapprochee'],
  ['t-motor-velox-v2808-1300kv', 61.1, 1300, null, 62.4, null, 6, 'courant_bref helice_rapprochee'],
  ['t-motor-velox-v2808-1500kv', 60.5, 1500, null, 74.3, null, 6, 's_max_deduit courant_bref helice_rapprochee'],
  ['t-motor-velox-v2808-1950kv', 61.1, 1950, null, 82.3, null, 6, 's_max_deduit courant_bref helice_rapprochee'],
  ['rcinpower-aos-supernova-2807-1400kv', 47, 1400, 19, 40.0, 4, 6, 'poids_fil_court courant_bref'],
  ['rcinpower-aos-supernova-2807-plus-1333kv', 48.5, 1333, 19, 40.2, 4, 6, 'poids_fil_court courant_bref'],
  ['geprc-speedx2-2806-5-1350kv', 48, 1350, 19, 40, 4, 6, 'courant_bref'],
  ['geprc-speedx2-2806-5-1760kv', 48, 1760, 19, 50, 4, 6, 'courant_bref'],
  ['geprc-em2807-1350kv', 57, 1350, 19, 47, null, 6, ''],
  ['geprc-em2810-1280kv', 69.5, 1280, 19, 54, null, 6, ''],
  ['geprc-em2810-1350kv', 69.5, 1350, 19, 61, null, 6, ''],
  ['geprc-speedx2-2809-1280kv', 71.4, 1280, 19, 49.35, null, 6, ''],
  ['geprc-speedx2-2809-v1-1-1450kv', 60.1, 1450, 19, 60.88, null, 6, ''],
  ['iflight-xing2-2809-1250kv', 60.7, 1250, 19, 50, null, 6, 's_max_deduit'],
  ['iflight-xing2-2809-1600kv', 59.9, 1600, 19, 62.24, null, 6, 's_max_deduit'],
  ['iflight-xing-e-2809-1250kv', 60.4, 1250, 19, 49.23, null, 6, 's_max_deduit'],
  ['iflight-xing-2806-5-1300kv', 54.3, 1300, 19, 48.33, null, 6, 's_max_deduit'],
  ['iflight-xing-2806-5-1800kv', 53.3, 1800, 19, 72.3, null, 6, 's_max_deduit'],
  ['iflight-xing2-2806-5-1400kv', 54, 1400, 19, 55.54, null, 6, 's_max_deduit'],
  ['iflight-nidici-2807-1300kv', 60.5, 1300, 19, 40.28, null, 6, 's_max_deduit'],
  ['iflight-vyro-2807-1250kv', 56.4, 1250, 19, 78.44, null, 6, ''],
  ['axisflying-c287-2807-5-1350kv', 47, 1350, 19, 48.6, 4, 6, 'poids_sans_cable'],
  ['axisflying-c287-2807-5-1750kv', 47.5, 1750, 19, 63.3, 4, 6, 'poids_sans_cable'],
  ['brotherhobby-se-2807-1300kv', 48, 1300, 19, 42.2, null, 6, 's_max_deduit'],
  ['brotherhobby-se-2808-1350kv', 58, 1350, 19, null, null, null, ''],
  ['deepspace-redline-2807-1350kv', 52, 1350, 19, null, null, 6, 's_max_deduit'],
  ['diatone-mamba-toka-2808-1100kv', 63.5, 1100, 16, null, null, 6, 's_max_deduit'],
  ['emax-eco-ii-2807-1300kv', 47.6, 1300, 19, null, null, 6, 's_max_deduit poids_approche'],
  ['emax-eco-iii-2807-1300kv', 49.6, 1300, 19, null, null, null, 'poids_sans_cable'],
];

const catalogue = chargerCatalogue();
type Categorie = 'chassis' | 'helice' | 'moteur' | 'esc' | 'fc' | 'batterie';
const toutes = <C extends Categorie>(categorie: C) => catalogue.pieces.filter((p): p is PieceCatalogueDe<C> => p.categorie === categorie);
const lot = <C extends Categorie>(categorie: C) => 
  catalogue.pieces.filter((p): p is PieceCatalogueDe<C> => p.categorie === categorie && p.classes.includes('7po'));

function piece(id: string) {
  const trouvee = catalogue.pieceParId(id);
  if (!trouvee) throw new Error(`Pièce absente du catalogue : ${id}`);
  return trouvee;
}
// La catégorie de la pièce est son rôle ; TypeScript ne relie pas les deux unions.
const quad = (...pieces: ReturnType<typeof piece>[]): BuildResolu => ({
  id: 'sept', nom: 'sept', lignes: pieces.map((p) => ({ role: p.categorie, quantite: 1, piece: p }) as LigneBuild),
});
const niveaux = (build: BuildResolu) => Object.fromEntries(controlerCompatibilite(build).map((c) => [c.controle, c.niveau]));

describe('valeurs publiées, rien de plus', () => {
  it.each(CHASSIS)('châssis %s', (id, poids_g, borne, helice_po, moteur, pile, camera, reserves) => {
    const { source, caracteristiques, ...reste } = piece(`chassis-${id}`);
    expect(reste).toMatchObject({ poids_g, classes: ['7po'] });
    expect([source.verifie_le, (source.reserves ?? []).join(' ')]).toEqual(['2026-12-27', reserves]);
    // `toEqual` ignore un champ `undefined`, mais refuse un champ saisi en trop.
    expect(caracteristiques).toEqual({
      [borne === 'max' ? 'helice_max_po' : 'helice_conseillee_po']: helice_po,
      entraxe_moteur_mm: moteur?.[0],
      autres_entraxes_moteur_mm: moteur && moteur.length > 1 ? moteur.slice(1) : undefined,
      entraxes_pile_mm: pile,
      formats_camera: camera,
    });
  });

  it.each(HELICES)('hélice %s', (id, poids_g, pas_po, pales) => {
    const helice = piece(`helice-${id}`);
    expect(helice).toMatchObject({ poids_g, classes: ['7po'], source: { type: 'fabricant', verifie_le: '2026-12-27' } });
    expect(helice.caracteristiques).toEqual({ diametre_po: 7, pas_po, pales });
    // Gemfan ne publie pas le nombre de pales : il vient du nom, et la remarque le dit.
    const duNom = helice.source.remarque?.includes("Nombre de pales d'après le nom.") ?? false;
    expect(duNom).toBe(id.startsWith('gemfan-'));
    if (duNom) expect(Number(/\d-(\d)(?= |$)/.exec(helice.nom)?.[1])).toBe(pales);
  });

  it.each(MOTEURS)('moteur %s', (id, poids_g, kv, entraxe, courant, sMin, sMax, reserves) => {
    const moteur = piece(`moteur-${id}`) as PieceCatalogueDe<'moteur'>;
    const { poussee, taille, ...c } = moteur.caracteristiques;
    expect(moteur.poids_g).toBe(poids_g);
    expect(c).toEqual({ kv, entraxe_mm: entraxe ? [entraxe, entraxe] : undefined, courant_max_a: courant ?? undefined, s_min: sMin ?? undefined, s_max: sMax ?? undefined });
    expect([moteur.nom.includes(String(taille)), moteur.nom.includes(`${kv}KV`)]).toEqual([true, true]);
    expect((moteur.source.reserves ?? []).join(' ')).toBe(reserves);
    expect(poussee !== undefined).toBe(id.startsWith('t-motor-') || id === 'brotherhobby-se-2807-1300kv');
  });

  it('le lot est complet, sans pièce de plus', () => {
    const ids = (c: Categorie, lignes: readonly (readonly unknown[])[]) => [lot(c).map((p) => p.id).sort(), lignes.map(([id]) => `${c}-${String(id)}`).sort()];
    for (const [vus, attendus] of [ids('chassis', CHASSIS), ids('helice', HELICES), ids('moteur', MOTEURS)]) expect(vus).toEqual(attendus);
    // Un sachet de quatre hélices pèserait au moins 16 g.
    expect(lot('helice').filter((h) => h.poids_g < 4 || h.poids_g > 11).map((h) => h.id)).toEqual([]);
  });

  it('aussi en 5 pouces : les moteurs annoncés pour des cinewhoops de 5 pouces, sauf ceux de 1 300 et 1 350 KV', () => {
    expect(lot('moteur').filter((m) => m.classes.length > 1).map((m) => [m.nom, m.classes.join(' ')])).toEqual(
      ['Velox V2808 1500KV', 'Velox V2808 1950KV', 'C287 2807.5 1750KV'].map((nom) => [nom, '7po 5po']),
    );
  });
});

// Hélice d'essai, S, tension, nombre de points, poussée et courant à 100 % : lus sur les pages T-Motor.
it.each([
  ['f90-2806-5-1300kv', [['7x4x3', 6, 23.48, 11, 2360.61, 45.11], ['7x3.6x2', 6, 23.54, 11, 2116.55, 41.26]]],
  // Son tableau GF 7042 recopie les tours par minute du 1300KV : il ne doit pas revenir.
  ['f90-2806-5-1500kv', [['7x4x3', 6, 23.01, 11, 2102.78, 47.37]]],
  ['velox-v2808-1300kv', [['5x4x6', 6, 24.5, 5, 1909.1, 45.6], ['7x3.6x3', 6, 24.5, 5, 2466.8, 47.4]]],
  ['velox-v2808-1500kv', [['5x4x6', 6, 24.3, 5, 2180.3, 63.5], ['7x3.6x3', 6, 24.2, 5, 2635.9, 66.1]]],
  ['velox-v2808-1950kv', [['5x4x6', 5, 19.8, 5, 2155.1, 77.3], ['7x3.6x3', 5, 19.7, 5, 2643.3, 82.3]]],
])('essais du %s', (id, attendus) => {
  const { poussee = [] } = (piece(`moteur-t-motor-${id}`) as PieceCatalogueDe<'moteur'>).caracteristiques;
  const resume = poussee.map(({ helice: h, s, tension_v, points }) => {
    const plein = points[points.length - 1];
    return [`${h.diametre_po}x${h.pas_po}x${h.pales}`, s, tension_v, points.length, plein.poussee_g, plein.courant_a];
  });
  expect(resume).toEqual(attendus);
});

// Les points sous 100 % servent au temps de vol : sommes de la poussée et du courant, calculées sur les pages T-Motor.
it.each([
  ['f90-2806-5-1300kv', [[13578.31, 181.31], [12368.24, 158.18]]],
  ['f90-2806-5-1500kv', [[13742.37, 215.47]]],
  ['velox-v2808-1300kv', [[4622, 94.6], [6131.2, 97.2]]],
  ['velox-v2808-1500kv', [[5570.4, 134.3], [7197.6, 138]]],
  ['velox-v2808-1950kv', [[5626.7, 171.4], [7238, 177.5]]],
])('tous les points des essais du %s', (id, attendus) => {
  const { poussee = [] } = (piece(`moteur-t-motor-${id}`) as PieceCatalogueDe<'moteur'>).caracteristiques;
  const somme = (valeurs: number[]) => Number(valeurs.reduce((total, v) => total + v, 0).toFixed(2));
  expect(poussee.map(({ points }) => [somme(points.map((p) => p.poussee_g)), somme(points.map((p) => p.courant_a))])).toEqual(attendus);
});

// Deux points seulement, cités par la boutique. Sans eux, ses 42,2 A en 7x3.5x3 valaient pour toute hélice de 7 pouces.
it('SE 2807 : essai saisi, un ESC de 55 A n’est plus « ok » avec une hélice à grand pas', () => {
  const moteur = piece('moteur-brotherhobby-se-2807-1300kv') as PieceCatalogueDe<'moteur'>;
  expect(moteur.caracteristiques.poussee).toEqual([
    { helice: { diametre_po: 7, pas_po: 3.5, pales: 3 }, s: 6, tension_v: 23.7, points: [{ gaz_pct: 50, poussee_g: 892, courant_a: 9 }, { gaz_pct: 100, poussee_g: 2540, courant_a: 42.2 }] },
  ]);
  const batterie = lot('batterie').find((b) => b.caracteristiques.s === 6)!;
  const esc = piece('esc-geprc-taker-h60-bls-60a-4-en-1');
  const avec = (pas_po: number, courant_continu_a: number) => {
    const helice = lot('helice').find((h) => h.caracteristiques.pas_po === pas_po && h.caracteristiques.pales === 3)!;
    return niveaux(quad(moteur, helice, batterie, { ...esc, caracteristiques: { ...esc.caracteristiques, courant_continu_a } } as typeof esc)).esc;
  };
  expect([avec(3.5, 55), avec(5, 55), avec(5.5, 55), avec(5.5, 80)]).toEqual(['ok', 'non_verifie', 'non_verifie', 'ok']);
});

describe('aucun faux « ok »', () => {
  it('châssis : hélice, entraxes et pile « ok » seulement si la page le dit', () => {
    const fautes: string[] = [];
    const commun = (a: Trous, b: Trous) => !!a && !!b && a.some(([x]) => b.some(([y]) => Math.abs(x - y) <= 0.5));
    const cartes = [...toutes('fc'), ...toutes('esc')];
    for (const [id, , , helice_po, moteurs, pile] of CHASSIS) {
      const chassis = piece(`chassis-${id}`);
      const voir = (controle: string, attendu: boolean, ...avec: ReturnType<typeof piece>[]) => {
        if ((niveaux(quad(chassis, ...avec))[controle] === 'ok') !== attendu) fautes.push(`${controle} ${id} ${avec.map((p) => p.id).join(' ')}`);
      };
      for (const h of toutes('helice')) voir('helice', helice_po !== undefined && (h.caracteristiques.diametre_po ?? Infinity) <= helice_po, h);
      for (const m of toutes('moteur')) {
        const { entraxe_mm, autres_entraxes_mm = [] } = m.caracteristiques;
        voir('entraxe_moteur', commun(moteurs, entraxe_mm && [entraxe_mm, ...autres_entraxes_mm]), m);
      }
      // Une pile entière : la même carte en FC et en ESC, pour ne juger que son entraxe.
      for (const carte of cartes) {
        const { entraxe_mm, autres_entraxes_mm = [] } = carte.caracteristiques;
        const lignes = (['fc', 'esc'] as const).map((role) => ({ role, quantite: 1, piece: { ...carte, categorie: role } }) as LigneBuild);
        const build = quad(chassis);
        const niveau = niveaux({ ...build, lignes: [...build.lignes, ...lignes] }).entraxe_pile;
        if (niveau === 'ok' && !commun(pile, entraxe_mm && [entraxe_mm, ...autres_entraxes_mm])) fautes.push(`pile ${id} ${carte.id}`);
      }
    }
    expect(fautes).toEqual([]);
  });

  it('moteurs sans essai : ESC, éléments et décharge « ok » seulement avec un courant et un S publiés qui suffisent', () => {
    const escs = ['esc-geprc-taker-h60-bls-60a-4-en-1', 'esc-geprc-taker-h80-8s-bls-80a-4-en-1'].map((id) => piece(id) as PieceCatalogueDe<'esc'>);
    const batteries = lot('batterie');
    const fautes: string[] = [];
    let oks = 0;
    for (const moteur of lot('moteur').filter((m) => !m.caracteristiques.poussee)) {
      const { courant_max_a = Infinity, s_max = 0 } = moteur.caracteristiques;
      for (const helice of lot('helice')) {
        for (const batterie of batteries) {
          const { s = Infinity, c = 0, capacite_mah = 0 } = batterie.caracteristiques;
          for (const esc of escs) {
            const vu = niveaux(quad(moteur, helice, esc, batterie));
            const permis = {
              esc: s <= s_max && courant_max_a <= (esc.caracteristiques.courant_continu_a ?? 0),
              decharge: s <= s_max && 4 * courant_max_a <= (capacite_mah / 1000) * c,
            };
            for (const controle of ['esc', 'decharge'] as const) {
              if (vu[controle] === 'ok') oks += 1;
              if (vu[controle] === 'ok' && !permis[controle]) fautes.push(`${controle} ${moteur.id} ${helice.id} ${batterie.id} ${esc.id}`);
            }
          }
        }
      }
    }
    expect(fautes).toEqual([]);
    expect(oks).toBeGreaterThan(1000);
  });

  // Sept châssis acceptent 7,5 pouces et le MOZ7 V2 accepte 8, mais aucun moteur du lot n'est prévu ni essayé avec (BUG-023, BUG-039).
  it.each([7.5, 8])('hélice de %s pouces : ESC et décharge jamais « ok », avec aucun moteur', (diametre_po) => {
    const helice = piece('helice-hqprop-7x3-5x3') as PieceCatalogueDe<'helice'>;
    const grande = { ...helice, classes: [], caracteristiques: { ...helice.caracteristiques, diametre_po } };
    const reste = [piece('esc-geprc-taker-h80-8s-bls-80a-4-en-1'), piece('batterie-cnhl-g-plus-6s-3000-70c')];
    const vus = lot('moteur').flatMap((m) => {
      const { esc, decharge } = niveaux(quad(m, grande, ...reste));
      return [esc, decharge];
    });
    expect(vus).toHaveLength(60);
    expect(vus).not.toContain('ok');
  });

  it('moteurs avec essai, hélices de 7 pouces : « ok » en ESC et décharge jamais sous le courant de l’essai le plus doux', () => {
    const escs = ['esc-iflight-blitz-e55s-4-en-1', 'esc-geprc-taker-h60-bls-60a-4-en-1', 'esc-geprc-taker-h80-8s-bls-80a-4-en-1'].map((id) => piece(id) as PieceCatalogueDe<'esc'>);
    const fautes: string[] = [];
    let oks = 0;
    for (const moteur of lot('moteur')) {
      const essais = (moteur.caracteristiques.poussee ?? []).filter((e) => e.helice.diametre_po === 7);
      if (!essais.length) continue;
      const plancher_a = Math.min(...essais.map(({ points }) => points[points.length - 1].courant_a));
      for (const helice of lot('helice')) {
        for (const batterie of lot('batterie')) {
          const dispo_a = ((batterie.caracteristiques.capacite_mah ?? 0) / 1000) * (batterie.caracteristiques.c ?? 0);
          for (const esc of escs) {
            const vu = niveaux(quad(moteur, helice, esc, batterie));
            oks += [vu.esc, vu.decharge].filter((n) => n === 'ok').length;
            const faux = (vu.esc === 'ok' && (esc.caracteristiques.courant_continu_a ?? 0) < plancher_a) || (vu.decharge === 'ok' && dispo_a < 4 * plancher_a);
            if (faux) fautes.push(`${moteur.id} ${helice.id} ${batterie.id} ${esc.id}`);
          }
        }
      }
    }
    expect(fautes).toEqual([]);
    expect(oks).toBeGreaterThan(100);
  });
});

/** Repère KV assoupli par le porteur, pilote, le 2026-12-28 (D38, ticket 067). Avant : 13 « ok », 13 orange, 4 rouges. */
it('repère KV en 6S : 25 moteurs « ok », 4 orange, 1 rouge', () => {
  const [helice, batterie] = [piece('helice-hqprop-7x3-5x3'), piece('batterie-geprc-storm-6s-3300')];
  const kv = (niveau: string) => lot('moteur').filter((m) => niveaux(quad(m, helice, batterie)).kv === niveau).map((m) => m.caracteristiques.kv).sort();
  expect(kv('ok')).toEqual([
    1100, 1250, 1250, 1250, 1280, 1280, 1300, 1300, 1300, 1300, 1300, 1300, 1300,
    1333, 1350, 1350, 1350, 1350, 1350, 1350, 1400, 1400, 1450, 1500, 1500,
  ]);
  expect(kv('orange')).toEqual([1600, 1750, 1760, 1800]);
  expect(kv('rouge')).toEqual([1950]);
});

/** Trois quads d'exemple de la fiche. Poids additionnés à la main ; poussée : 4 × la valeur à 100 % de l'essai. */
describe('quads complets de 7 pouces', () => {
  const OK = { helice: 'ok', entraxe_moteur: 'ok', entraxe_pile: 'ok', esc: 'ok', elements: 'ok', kv: 'ok', camera: 'ok', decharge: 'ok' };
  const F90 = ['chassis-geprc-mark4-7', 'moteur-t-motor-f90-2806-5-1300kv', 'helice-hqprop-durable-7x4x3', 'esc-geprc-taker-h60-bls-60a-4-en-1',
    'fc-geprc-gep-f722-hd-v2', 'batterie-tattu-r-line-v5-6s-2200', 'camera-foxeer-micro-toothless-3', 'vtx-geprc-maten-5-8g-2-5w', 'recepteur-geprc-elrs-nano'];
  const V2808 = ['chassis-iflight-aos-7-v5', 'moteur-t-motor-velox-v2808-1300kv', 'helice-gemfan-flash-7040-3', 'esc-iflight-blitz-e55s-4-en-1',
    'fc-iflight-borg-f7', 'batterie-dogcom-6s-li-ion-4000-10c', 'vtx-dji-o4-air-unit-pro', 'recepteur-iflight-elrs-nano'];
  const EM2807 = ['chassis-deepspace-roc-7', 'moteur-geprc-em2807-1350kv', 'helice-gemfan-hurricane-7050-3', 'esc-speedybee-bls-60a-30x30-4-en-1',
    'fc-speedybee-f405-v4-30x30', 'batterie-cnhl-g-plus-6s-3000-70c', 'vtx-dji-o4-air-unit-pro', 'recepteur-radiomaster-rp1-v2'];

  it.each([
    // 121 + 4 × 46,6 + 4 × 9,7 + 14,9 + 8,1 + 346 + 8,5 + 18 + 0,6 ; taux continu de la batterie non publié (041-16).
    ['F90, lipo', F90, 742.3, 4 * 2360.61, 'exacte', 'approchee', { decharge: 'non_verifie' }],
    // 325 + 4 × 61,1 + 4 × 7,9 + 14,7 + 14 + 490 + 32 + 0,5 ; entraxe du moteur non publié, 4 Ah × 10C = 40 A.
    ['V2808, Li-ion', V2808, 1152.2, 4 * 2466.8, 'approchee', 'approchee', { esc: 'orange', decharge: 'orange', entraxe_moteur: 'non_verifie' }],
    // 300 + 4 × 57 + 4 × 8,9 + 23,5 + 10,5 + 461 + 32 + 2,2 ; aucun essai publié.
    ['EM2807, sans essai', EM2807, 1092.8, undefined, 'manquante', 'tres_approximative', {}],
  ])('%s', (_nom, ids, poids_g, poussee_g, qualiteRapport, qualiteTemps, ecarts) => {
    const build = quad(...ids.map(piece));
    expect(poidsTotal(build).avecBatterie.valeur).toBeCloseTo(poids_g, 6);
    const rapport = rapportPousseePoids(build);
    expect(rapport.qualite).toBe(qualiteRapport);
    if (poussee_g === undefined) expect(rapport.valeur).toBeUndefined();
    else expect(rapport.valeur).toBeCloseTo(poussee_g / poids_g, 4);
    expect(tempsVol(build, 'calme').qualite).toBe(qualiteTemps);
    expect(niveaux(build)).toEqual({ ...OK, ...ecarts });
  });
});
