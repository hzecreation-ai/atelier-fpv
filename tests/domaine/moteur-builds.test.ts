/**
 * Revue + QA du ticket 002 : le moteur entier sur deux autres classes de quads, avec des
 * résultats calculés à la main (valeurs inventées), et les données absurdes.
 */
import { poidsTotal } from '@/domaine/calcul/poids';
import { pousseeMax } from '@/domaine/calcul/poussee';
import { prixTotal } from '@/domaine/calcul/prix';
import { rapportPousseePoids } from '@/domaine/calcul/rapport';
import type { BuildResolu } from '@/domaine/modele/build';
import type { TableauPoussee } from '@/domaine/modele/piece';

import { buildComplet, helice, moteur, tableau } from '../jeux/builds';

const TROIS_POUCES_ET_DEMI: BuildResolu = {
  id: 'b35', nom: '3,5 pouces 4S, carte tout-en-un',
  lignes: [
    { role: 'chassis', quantite: 1, piece: { id: 'c', categorie: 'chassis', nom: 'Châssis', poids_g: 62.3, prix_centimes: 3990, caracteristiques: {} } },
    { role: 'moteur', quantite: 4, piece: { ...moteur([tableau(3.5, 2, 3, 4, 462), tableau(3.6, 2, 3, 4, 480)]), poids_g: 14.2, prix_centimes: 1690 } },
    { role: 'helice', quantite: 4, piece: { ...helice(3.5, 2, 3), poids_g: 1.9, prix_centimes: 75 } },
    { role: 'fc', quantite: 1, piece: { id: 'f', categorie: 'fc', nom: 'AIO', poids_g: 12.4, prix_centimes: 7490, caracteristiques: {} } },
    { role: 'camera', quantite: 1, piece: { id: 'k', categorie: 'camera', nom: 'Caméra', poids_g: 6.2, prix_centimes: 2990, caracteristiques: {} } },
    { role: 'vtx', quantite: 1, piece: { id: 'v', categorie: 'vtx', nom: 'VTX', poids_g: 5.1, prix_centimes: 3490, caracteristiques: {} } },
    { role: 'recepteur', quantite: 1, piece: { id: 'r', categorie: 'recepteur', nom: 'Récepteur', poids_g: 0.8, prix_centimes: 1290, caracteristiques: {} } },
    { role: 'batterie', quantite: 1, piece: { id: 'b', categorie: 'batterie', nom: 'Lipo 4S', poids_g: 78.5, prix_centimes: 1890, caracteristiques: { s: 4 } } },
    { role: 'divers', quantite: 3, poids_divers_g: 1.1 },
  ],
};

const WHOOP: BuildResolu = {
  id: 'b65', nom: 'Whoop 65 mm 1S, récepteur intégré',
  lignes: [
    { role: 'chassis', quantite: 1, piece: { id: 'c', categorie: 'chassis', nom: 'Châssis', poids_g: 3.4, prix_centimes: 690, caracteristiques: {} } },
    { role: 'moteur', quantite: 4, piece: { ...moteur([tableau(1.2, 0.8, 3, 1, 18.5)]), poids_g: 1.45, prix_centimes: 990 } },
    { role: 'helice', quantite: 4, piece: { ...helice(1.22, 0.8, 3), poids_g: 0.16, prix_centimes: 40 } },
    { role: 'fc', quantite: 1, piece: { id: 'f', categorie: 'fc', nom: 'AIO 1S', poids_g: 4.3, caracteristiques: {} } },
    { role: 'camera', quantite: 1, piece: { id: 'k', categorie: 'camera', nom: 'Caméra', poids_g: 1.2, prix_centimes: 1500, caracteristiques: {} } },
    { role: 'vtx', quantite: 1, piece: { id: 'v', categorie: 'vtx', nom: 'VTX', poids_g: 0.9, prix_centimes: 1200, caracteristiques: {} } },
    { role: 'batterie', quantite: 1, piece: { id: 'b', categorie: 'batterie', nom: 'Lipo 1S', poids_g: 8.2, prix_centimes: 590, caracteristiques: { s: 1 } } },
  ],
};

describe('moteur entier, calculé à la main', () => {
  it('3,5 pouces 4S', () => {
    // 62,3 + 4 × 14,2 + 4 × 1,9 + 12,4 + 6,2 + 5,1 + 0,8 + 3 × 1,1 = 154,5 ; + 78,5 = 233
    const poids = poidsTotal(TROIS_POUCES_ET_DEMI);
    expect(poids.sansBatterie.valeur).toBe(154.5);
    expect(poids.avecBatterie.valeur).toBe(233);
    expect(poids.rolesNonComptes).toEqual(['esc']);
    // 3990 + 4 × 1690 + 4 × 75 + 7490 + 2990 + 3490 + 1290 + 1890
    expect(prixTotal(TROIS_POUCES_ET_DEMI)).toMatchObject({ valeur: 28200, incomplet: false });
    // 4 × 462 = 1848 ; 1848 ÷ 233 = 7,93133
    const rapport = rapportPousseePoids(TROIS_POUCES_ET_DEMI);
    expect(rapport).toMatchObject({ qualite: 'exacte', etiquette: 'freestyle' });
    expect(rapport.valeur).toBeCloseTo(7.93133, 5);
  });

  it('whoop 65 mm 1S, hélice de 31 mm et tableau en 1,2 pouce', () => {
    // 3,4 + 4 × 1,45 + 4 × 0,16 + 4,3 + 1,2 + 0,9 = 16,24 ; + 8,2 = 24,44
    const poids = poidsTotal(WHOOP);
    expect(poids.sansBatterie.valeur).toBe(16.24);
    expect(poids.avecBatterie.valeur).toBe(24.44);
    // 690 + 4 × 990 + 4 × 40 + 1500 + 1200 + 590, sans le FC
    expect(prixTotal(WHOOP)).toMatchObject({ valeur: 8100, incomplet: true, manquants: [{ role: 'fc' }] });
    // 4 × 18,5 = 74 ; 74 ÷ 24,44 = 3,02782
    const rapport = rapportPousseePoids(WHOOP);
    expect(rapport).toMatchObject({ qualite: 'approchee', etiquette: 'tranquille' });
    expect(rapport.valeur).toBeCloseTo(3.02782, 5);
  });
});

describe('limites d’écart d’hélice, des deux côtés, au centième de pouce', () => {
  const accepte = (build: [number, number], essai: [number, number]) =>
    pousseeMax(moteur([tableau(...essai, 3, 6, 1000)]), helice(...build, 3), 6).valeur !== undefined;

  // Comparaison attendue faite en entiers (centièmes), donc sans bruit de virgule.
  it('diamètre : 4 % compris', () => {
    for (let voulu = 100; voulu <= 800; voulu += 5) {
      const max = Math.floor((voulu * 4) / 100);
      for (const [ecart, attendu] of [[-max - 1, false], [-max, true], [max, true], [max + 1, false]] as const) {
        expect([voulu, ecart, accepte([voulu / 100, 3], [(voulu + ecart) / 100, 3])]).toEqual([voulu, ecart, attendu]);
      }
    }
  });

  it('pas : 15 % compris', () => {
    for (let voulu = 60; voulu <= 800; voulu += 5) {
      const max = Math.floor((voulu * 15) / 100);
      for (const [ecart, attendu] of [[-max - 1, false], [-max, true], [max, true], [max + 1, false]] as const) {
        expect([voulu, ecart, accepte([5, voulu / 100], [5, (voulu + ecart) / 100])]).toEqual([voulu, ecart, attendu]);
      }
    }
  });
});

/**
 * Défauts relevés en revue le 2026-12-25 et corrigés (ticket 002, R1 et R2).
 */
describe('données absurdes : jamais un chiffre faux', () => {
  it.each([undefined, null, NaN, -1, 0, 1.5])('R1 : quantité « %s » → poids et rapport manquants', (quantite) => {
    const build = buildComplet();
    const lignes = build.lignes.map((l) => (l.role === 'divers' ? { ...l, quantite: quantite as number } : l));
    expect(poidsTotal({ ...build, lignes }).avecBatterie.valeur).toBeUndefined();
    expect(rapportPousseePoids({ ...build, lignes }).etiquette).toBeUndefined();
  });

  it.each([undefined, NaN, -1, 0, 1.5])('R1 : quantité « %s » du VTX → pièce nommée, prix de la ligne inconnu', (quantite) => {
    const build = buildComplet();
    const abime = { ...build, lignes: build.lignes.map((l) => (l.role === 'vtx' ? { ...l, quantite: quantite as number } : l)) };
    const manquants = [{ role: 'vtx', donnee: 'quantite', nom: 'VTX' }];
    expect(poidsTotal(abime).avecBatterie).toMatchObject({ qualite: 'manquante', manquants });
    // 36 400 − 3 500 (VTX)
    expect(prixTotal(abime)).toMatchObject({ valeur: 32900, incomplet: true, manquants });
  });

  it.each<[string, object]>([
    ['diamètre absent', { pas_po: 3.6, pales: 3 }],
    ['pas absent', { diametre_po: 5.1, pales: 3 }],
    ['pas illisible', { diametre_po: 5.1, pas_po: NaN, pales: 3 }],
    ['pas nul', { diametre_po: 5.1, pas_po: 0, pales: 3 }],
    ['pales absentes', { diametre_po: 5.1, pas_po: 3.6 }],
  ])('R2 : hélice du tableau, %s → tableau ignoré', (_cas, dimensions) => {
    const abime = { ...tableau(5.1, 3.6, 3, 6, 1650), helice: dimensions } as TableauPoussee;
    // Hélice du build complète, puis pas et pales inconnus : les limites ne protègent plus.
    for (const duBuild of [helice(5.1, 3.6, 3), helice(5.1)]) {
      expect(pousseeMax(moteur([abime]), duBuild, 6)).toMatchObject({ qualite: 'manquante', manquants: [{ donnee: 'poussee' }] });
      // Un tableau abîmé n'empêche pas d'utiliser les autres.
      expect(pousseeMax(moteur([abime, tableau(5.1, 3.6, 3, 6, 1650)]), duBuild, 6).valeur).toBe(6600);
    }
  });

  it.each(['points', 'helice'])('R2 : tableau sans « %s » → ignoré, sans exception', (champ) => {
    const abime = { ...tableau(5.1, 3.6, 3, 6, 1650), [champ]: undefined } as TableauPoussee;
    expect(pousseeMax(moteur([abime]), helice(5.1, 3.6, 3), 6).qualite).toBe('manquante');
  });
});

describe('données absurdes, variantes de la contre-vérification', () => {
  const avecQuantite = (roles: string[], quantite: unknown): BuildResolu => {
    const build = buildComplet();
    return { ...build, lignes: build.lignes.map((l) => (roles.includes(l.role) ? { ...l, quantite: quantite as number } : l)) };
  };
  const ABSURDES = [undefined, null, NaN, Infinity, -1, 0, 1.5, '2', ''];

  it.each(ABSURDES)('quantité « %s » de la batterie : seul le poids en vol manque', (quantite) => {
    const { avecBatterie, sansBatterie } = poidsTotal(avecQuantite(['batterie'], quantite));
    expect(avecBatterie.valeur).toBeUndefined();
    expect(avecBatterie.manquants).toEqual([{ role: 'batterie', donnee: 'quantite', nom: 'Lipo 6S' }]);
    expect(sansBatterie.valeur).toBe(320.5);
  });

  it.each(ABSURDES)('quantité « %s » des moteurs et hélices : non lue, toujours × 4', (quantite) => {
    const build = avecQuantite(['moteur', 'helice'], quantite);
    expect(poidsTotal(build).avecBatterie).toMatchObject({ valeur: 530.5, qualite: 'exacte' });
    expect(prixTotal(build)).toMatchObject({ valeur: 36400, incomplet: false });
    expect(rapportPousseePoids(build).valeur).toBeCloseTo(12.4411, 4); // 6 600 ÷ 530,5
  });

  it.each(['diametre_po', 'pas_po', 'pales'])('tableau dont « %s » est une chaîne ou null : ignoré', (dimension) => {
    for (const valeur of ['3', null, -3, Infinity]) {
      const bon = tableau(5.1, 3.6, 3, 6, 1650);
      const abime = { ...bon, helice: { ...bon.helice, [dimension]: valeur } } as TableauPoussee;
      expect(pousseeMax(moteur([abime]), helice(5.1), 6).valeur).toBeUndefined();
    }
  });

  it('tableau avec « points » à null ou poussée en chaîne : ignoré', () => {
    const bon = tableau(5.1, 3.6, 3, 6, 1650);
    for (const points of [null, [{ gaz_pct: 100, poussee_g: '1650', courant_a: 40 }]]) {
      expect(pousseeMax(moteur([{ ...bon, points } as unknown as TableauPoussee]), helice(5.1, 3.6, 3), 6).valeur).toBeUndefined();
    }
  });
});
