/**
 * Revue + QA du ticket 034 (ADR 0011) : builds avec cartes tout-en-un calculés à la main
 * (valeurs inventées), et rôles intégrés absurdes venus d'une base ou d'un import.
 */
import { schemaFichierCatalogue } from '@/catalogue/schema';
import { fichierFictif, pieceMinimale } from '@/catalogue/pieces-de-test';
import { poidsTotal } from '@/domaine/calcul/poids';
import { prixTotal } from '@/domaine/calcul/prix';
import { rapportPousseePoids } from '@/domaine/calcul/rapport';
import { type BuildResolu, type LigneBuild, pieceQuiAssure, rolesCouverts } from '@/domaine/modele/build';
import type { FormatCamera, Piece } from '@/domaine/modele/piece';

import { buildAio, buildComplet, helice, moteur, tableau } from '../jeux/builds';

const WHOOP: BuildResolu = {
  id: 'w', nom: 'Whoop 65 mm 1S, AIO avec ESC, VTX et récepteur',
  lignes: [
    { role: 'chassis', quantite: 1, piece: { id: 'c', categorie: 'chassis', nom: 'Châssis', poids_g: 3.4, prix_centimes: 690, caracteristiques: {} } },
    { role: 'moteur', quantite: 4, piece: { ...moteur([tableau(1.22, 0.8, 3, 1, 18.5)]), poids_g: 1.45, prix_centimes: 990 } },
    { role: 'helice', quantite: 4, piece: { ...helice(1.22, 0.8, 3), poids_g: 0.16, prix_centimes: 40 } },
    { role: 'fc', quantite: 1, piece: { id: 'f', categorie: 'fc', nom: 'AIO 1S', poids_g: 4.3, prix_centimes: 4590, caracteristiques: { roles_integres: ['esc', 'vtx', 'recepteur'], courant_continu_a: 5 } } },
    { role: 'camera', quantite: 1, piece: { id: 'k', categorie: 'camera', nom: 'Caméra', poids_g: 1.2, prix_centimes: 1500, caracteristiques: {} } },
    { role: 'batterie', quantite: 1, piece: { id: 'b', categorie: 'batterie', nom: 'Lipo 1S', poids_g: 8.2, prix_centimes: 590, caracteristiques: { s: 1 } } },
  ],
};

const UNITE_VIDEO: BuildResolu = {
  id: 'u', nom: '3,5 pouces 4S, AIO avec ESC et unité caméra + VTX',
  lignes: [
    { role: 'chassis', quantite: 1, piece: { id: 'c', categorie: 'chassis', nom: 'Châssis', poids_g: 62.3, prix_centimes: 3990, caracteristiques: {} } },
    { role: 'moteur', quantite: 4, piece: { ...moteur(), poids_g: 14.2, prix_centimes: 1690 } },
    { role: 'helice', quantite: 4, piece: { ...helice(3.5, 2, 3), poids_g: 1.9, prix_centimes: 75 } },
    { role: 'fc', quantite: 1, piece: { id: 'f', categorie: 'fc', nom: 'AIO', poids_g: 12.4, prix_centimes: 7490, caracteristiques: { roles_integres: ['esc'], courant_continu_a: 35 } } },
    { role: 'vtx', quantite: 1, piece: { id: 'v', categorie: 'vtx', nom: 'Unité vidéo', poids_g: 11.7, prix_centimes: 7990, caracteristiques: { roles_integres: ['camera'], format: 'nano' } } },
    { role: 'recepteur', quantite: 1, piece: { id: 'r', categorie: 'recepteur', nom: 'Récepteur', poids_g: 0.8, prix_centimes: 1290, caracteristiques: {} } },
    { role: 'batterie', quantite: 1, piece: { id: 'b', categorie: 'batterie', nom: 'Lipo 4S', poids_g: 78.5, prix_centimes: 1890, caracteristiques: { s: 4 } } },
    { role: 'divers', quantite: 3, poids_divers_g: 1.1 },
  ],
};

const ESC_SEPARE: LigneBuild = {
  role: 'esc', quantite: 1,
  piece: { id: 'esc-separe', categorie: 'esc', nom: 'ESC séparé', poids_g: 15.2, prix_centimes: 6000, caracteristiques: { courant_continu_a: 30 } },
};

const avecLignes = (build: BuildResolu, ...ajoutees: LigneBuild[]): BuildResolu => ({ ...build, lignes: [...build.lignes, ...ajoutees] });

describe('poids et prix calculés à la main', () => {
  it('whoop avec carte tout-en-un', () => {
    // 3,4 + 4 × 1,45 + 4 × 0,16 + 4,3 + 1,2 = 15,34 ; + 8,2 = 23,54
    const poids = poidsTotal(WHOOP);
    expect(poids.sansBatterie).toMatchObject({ valeur: 15.34, qualite: 'exacte', manquants: [] });
    expect(poids.avecBatterie).toMatchObject({ valeur: 23.54, qualite: 'exacte', manquants: [] });
    expect(poids.rolesNonComptes).toEqual([]);
    // 690 + 4 × 990 + 4 × 40 + 4590 + 1500 + 590
    expect(prixTotal(WHOOP)).toMatchObject({ valeur: 11490, incomplet: false, manquants: [] });
    // 4 × 18,5 = 74 ; 74 ÷ 23,54
    expect(rapportPousseePoids(WHOOP).valeur).toBe(3.143585);
  });

  it('carte tout-en-un et unité caméra + VTX', () => {
    // 62,3 + 4 × 14,2 + 4 × 1,9 + 12,4 + 11,7 + 0,8 + 3 × 1,1 = 154,9 ; + 78,5 = 233,4
    const poids = poidsTotal(UNITE_VIDEO);
    expect(poids.sansBatterie).toMatchObject({ valeur: 154.9, manquants: [] });
    expect(poids.avecBatterie).toMatchObject({ valeur: 233.4, manquants: [] });
    expect(poids.rolesNonComptes).toEqual([]);
    // 3990 + 4 × 1690 + 4 × 75 + 7490 + 7990 + 1290 + 1890
    expect(prixTotal(UNITE_VIDEO)).toMatchObject({ valeur: 29710, incomplet: false, manquants: [] });
  });

  it('carte tout-en-un et ESC séparé : les deux comptent, l’ESC séparé l’emporte', () => {
    const build = avecLignes(buildAio(), ESC_SEPARE);
    const poids = poidsTotal(build);
    expect(poids.sansBatterie.valeur).toBe(317.6); // 302,4 + 15,2
    expect(poids.avecBatterie.valeur).toBe(527.6); // 512,4 + 15,2
    expect(poids.rolesNonComptes).toEqual([]);
    expect(prixTotal(build)).toMatchObject({ valeur: 38400, incomplet: false }); // 32 400 + 6 000
    expect(pieceQuiAssure(build, 'esc')?.caracteristiques.courant_continu_a).toBe(30);
  });

  it('seuls les rôles déclarés sont couverts : les autres restent signalés', () => {
    const poids = poidsTotal(buildAio({ roles_integres: ['esc'] }));
    expect(poids.rolesNonComptes).toEqual(['vtx', 'recepteur']);
    expect(poids.sansBatterie.valeur).toBe(302.4);
  });
});

describe('pieceQuiAssure', () => {
  it('courant inconnu de l’ESC séparé : jamais remplacé par celui de la carte', () => {
    const inconnu = { ...ESC_SEPARE, piece: { ...ESC_SEPARE.piece, caracteristiques: {} } } as LigneBuild;
    const piece = pieceQuiAssure(avecLignes(buildAio(), inconnu), 'esc');
    expect(piece?.id).toBe('esc-separe');
    expect(piece?.caracteristiques.courant_continu_a).toBeUndefined();
  });

  it('types utilisables par les contrôles 4 et 7, sans conversion', () => {
    const courant_a: number | undefined = pieceQuiAssure(WHOOP, 'esc')?.caracteristiques.courant_continu_a;
    const format: FormatCamera | undefined = pieceQuiAssure(UNITE_VIDEO, 'camera')?.caracteristiques.format;
    expect([courant_a, format]).toEqual([5, 'nano']);
  });

  it('deux cartes qui intègrent le même rôle : poids des deux, première ligne retenue', () => {
    const seconde = { role: 'fc', quantite: 1, piece: { id: 'aio-2', categorie: 'fc', nom: 'AIO 2', poids_g: 10, caracteristiques: { roles_integres: ['esc'], courant_continu_a: 12 } } } as const;
    const build = avecLignes(buildAio(), seconde);
    expect(poidsTotal(build).sansBatterie.valeur).toBe(312.4); // 302,4 + 10
    expect(pieceQuiAssure(build, 'esc')?.id).toBe('aio');
  });
});

describe('rôles intégrés absurdes : jamais un chiffre faux ni un rôle caché', () => {
  // Poids de la carte inchangé ; seuls les rôles réellement déclarés cessent d'être signalés.
  it.each<[string, unknown, string[]]>([
    ['null', null, ['esc', 'vtx', 'recepteur']],
    ['vide', [], ['esc', 'vtx', 'recepteur']],
    ['chaîne', 'esc', ['esc', 'vtx', 'recepteur']],
    ['chaîne qui les contient tous', 'esc,vtx,recepteur', ['esc', 'vtx', 'recepteur']],
    ['objet', { 0: 'esc', length: 1 }, ['esc', 'vtx', 'recepteur']],
    ['liste imbriquée', [['esc']], ['esc', 'vtx', 'recepteur']],
    ['casse différente', ['ESC'], ['esc', 'vtx', 'recepteur']],
    ['rôle inconnu', ['aimant', null, 3], ['esc', 'vtx', 'recepteur']],
    ['rôle principal répété', ['fc', 'esc'], ['vtx', 'recepteur']],
    ['rôle en double', ['esc', 'esc'], ['vtx', 'recepteur']],
    ['rôle impossible', ['camera', 'batterie', 'moteur', 'esc'], ['vtx', 'recepteur']],
  ])('%s', (_cas, roles_integres, signales) => {
    const poids = poidsTotal(buildAio({ roles_integres }));
    expect(poids.sansBatterie.valeur).toBe(302.4);
    expect(poids.avecBatterie.valeur).toBe(512.4);
    expect(poids.rolesNonComptes).toEqual(signales);
    expect(prixTotal(buildAio({ roles_integres })).valeur).toBe(32400);
  });

  it.each(['chassis', 'moteur', 'helice', 'batterie'] as const)(
    '« %s » déclaré intégré : la pièce indispensable reste manquante, sans chiffre',
    (role) => {
      const build = buildAio({ roles_integres: ['esc', 'vtx', 'recepteur', role] });
      const sans = { ...build, lignes: build.lignes.filter((l) => l.role !== role) };
      expect(poidsTotal(sans).avecBatterie.valeur).toBeUndefined();
      expect(poidsTotal(sans).avecBatterie.manquants).toEqual([{ role, donnee: 'piece' }]);
      expect(pieceQuiAssure(sans, role)).toBeUndefined();
    },
  );

  it('VTX qui se déclare ESC ou FC : ESC toujours manquant', () => {
    const base = buildComplet();
    const lignes = base.lignes
      .filter((l) => l.role !== 'esc' && l.role !== 'fc')
      .map((l) => (l.role === 'vtx' ? { ...l, piece: { ...l.piece, caracteristiques: { roles_integres: ['esc', 'fc'] } } } : l)) as LigneBuild[];
    const { sansBatterie } = poidsTotal({ ...base, lignes });
    expect(sansBatterie).toMatchObject({ qualite: 'manquante', manquants: [{ role: 'esc', donnee: 'piece' }] });
    expect(rolesCouverts({ ...base, lignes }).has('fc')).toBe(false);
  });
});

it('une carte tout-en-un et une unité vidéo valides du catalogue passent telles quelles dans le moteur', () => {
  const { pieces } = schemaFichierCatalogue.parse(fichierFictif([
    pieceMinimale('fc', { caracteristiques: { roles_integres: ['esc', 'vtx', 'recepteur'], courant_continu_a: 12 } }),
    pieceMinimale('vtx', { caracteristiques: { roles_integres: ['camera'], format: 'nano' } }),
  ]));
  const duDomaine: readonly Piece[] = pieces; // contrôle fait par `npm run typecheck`
  const lignes = duDomaine.map((piece) => ({ role: piece.categorie, quantite: 1, piece })) as LigneBuild[];
  expect([...rolesCouverts(buildComplet({ lignes }))].sort()).toEqual(['camera', 'esc', 'fc', 'recepteur', 'vtx']);
});
