/** Fusion pure d'une pièce du catalogue et de sa correction (ADR 0012, ticket 042). */
import { chargerCatalogue, creerCatalogue } from '@/catalogue/chargeur';
import { fichierFictif, moteurFictif, pieceMinimale } from '@/catalogue/pieces-de-test';
import type { PieceCatalogue } from '@/catalogue/schema';
import { appliquerCorrection, extraireCorrection } from '@/pieces/correction';

const lue = (piece: object): PieceCatalogue => creerCatalogue([fichierFictif([piece])]).pieces[0];
const moteur = (changements: object = {}, caracteristiques: object = {}) => lue(moteurFictif(changements, caracteristiques));
const chassis = (caracteristiques: object) => lue(pieceMinimale('chassis', { caracteristiques }));

describe('type de batterie (ticket 041-14b)', () => {
  const batterie = (caracteristiques: object) => lue(pieceMinimale('batterie', { caracteristiques }));
  const sansType = batterie({ s: 6 });
  const liIon = batterie({ s: 6, chimie: 'li_ion' });

  it('type corrigé : gardé et appliqué ; absent ou égal au catalogue : aucune correction', () => {
    const { caracteristiques } = extraireCorrection(sansType, { caracteristiques: { s: 6, chimie: 'li_ion' } });
    expect(caracteristiques).toEqual({ chimie: 'li_ion' });
    expect(appliquerCorrection(sansType, { caracteristiques }).piece.caracteristiques).toEqual({ s: 6, chimie: 'li_ion' });
    expect(extraireCorrection(liIon, { caracteristiques: { s: 6 } }).caracteristiques).toEqual({});
    expect(extraireCorrection(liIon, { caracteristiques: { chimie: 'li_ion' } }).caracteristiques).toEqual({});
  });

  it('type inconnu : correction refusée, la pièce du catalogue reste', () => {
    const fusion = appliquerCorrection(liIon, { caracteristiques: { chimie: 'nimh' } });
    expect(fusion).toMatchObject({ piece: liIon, caracteristiquesRefusees: true });
  });
});

describe('hélice de vol 3D (ticket 048)', () => {
  const helice = (caracteristiques: object) => lue(pieceMinimale('helice', { caracteristiques }));
  const vol3d = helice({ diametre_po: 5, profil_3d: true });
  const classique = helice({ diametre_po: 5 });

  it('case décochée : gardée dans la correction, et la pièce redevient classique', () => {
    const { caracteristiques } = extraireCorrection(vol3d, { caracteristiques: { diametre_po: 5, profil_3d: false } });
    expect(caracteristiques).toEqual({ profil_3d: false });
    const fusion = appliquerCorrection(vol3d, { caracteristiques });
    expect(fusion).toMatchObject({ champsCorriges: ['profil_3d'], caracteristiquesRefusees: false });
    expect(fusion.piece.caracteristiques).toEqual({ diametre_po: 5 });
  });

  it('case cochée : la pièce passe en vol 3D', () => {
    const { caracteristiques } = extraireCorrection(classique, { caracteristiques: { profil_3d: true } });
    expect(appliquerCorrection(classique, { caracteristiques }).piece.caracteristiques).toEqual({ diametre_po: 5, profil_3d: true });
  });

  it('comme le catalogue, y compris après sa mise à jour : aucune correction', () => {
    expect(extraireCorrection(vol3d, { caracteristiques: { profil_3d: true } }).caracteristiques).toEqual({});
    expect(extraireCorrection(classique, { caracteristiques: { profil_3d: false } }).caracteristiques).toEqual({});
    expect(appliquerCorrection(classique, { caracteristiques: { profil_3d: false } }).champsCorriges).toEqual([]);
  });

  it('toute autre valeur fausse reste refusée', () => {
    expect(appliquerCorrection(vol3d, { caracteristiques: { diametre_po: false } }).caracteristiquesRefusees).toBe(true);
    expect(appliquerCorrection(vol3d, { caracteristiques: { profil_3d: 'non' } }).caracteristiquesRefusees).toBe(true);
  });
});

describe('appliquerCorrection', () => {
  it('XING2 2306 1755KV pesé à 33,1 g : seul le poids change, l’origine reste intacte', () => {
    const xing = chargerCatalogue().pieces.find(({ nom }) => /XING2 2306 1755KV/i.test(nom))!;
    const { piece, champsCorriges } = appliquerCorrection(xing, { poids_g: 33.1, caracteristiques: {} });
    expect(piece).toEqual({ ...xing, poids_g: 33.1 });
    expect(champsCorriges).toEqual(['poids_g']);
    expect(xing.poids_g).toBe(32.5);
  });

  it('le catalogue change : une valeur non corrigée suit, la valeur corrigée reste', () => {
    const correction = { poids_g: 33.1, caracteristiques: { courant_max_a: 44 } };
    const { piece } = appliquerCorrection(moteur({ poids_g: 31 }, { kv: 1950, courant_max_a: 41 }), correction);
    expect(piece).toMatchObject({ poids_g: 33.1, caracteristiques: { kv: 1950, courant_max_a: 44 } });
  });

  it.each([
    ['S', moteur(), { s_min: 5 }, ['s_min', 's_max']],
    [
      'tensions',
      lue(pieceMinimale('vtx', { caracteristiques: { tension_min_v: 7, tension_max_v: 28 } })),
      { tension_max_v: 36 },
      ['tension_min_v', 'tension_max_v'],
    ],
    [
      'entraxes moteur',
      chassis({ entraxe_moteur_mm: [16, 16], autres_entraxes_moteur_mm: [[19, 19]] }),
      { entraxe_moteur_mm: [12, 12] },
      ['entraxe_moteur_mm', 'autres_entraxes_moteur_mm'],
    ],
    [
      'entraxes d’une carte',
      lue(pieceMinimale('esc', { caracteristiques: { entraxe_mm: [30.5, 30.5], autres_entraxes_mm: [[20, 20]] } })),
      { entraxe_mm: [25.5, 25.5] },
      ['entraxe_mm', 'autres_entraxes_mm'],
    ],
  ])('champs liés (%s) : tout le groupe vient de la correction', (_nom, origine, caracteristiques, groupe) => {
    const { piece, champsCorriges, caracteristiquesRefusees } = appliquerCorrection(origine, { caracteristiques });
    const obtenues: Record<string, unknown> = { ...piece.caracteristiques };
    const voulues: Record<string, unknown> = caracteristiques;
    for (const champ of groupe) expect(obtenues[champ]).toEqual(voulues[champ]);
    expect([...champsCorriges].sort()).toEqual([...groupe].sort());
    expect(caracteristiquesRefusees).toBe(false);
  });

  it('une plage corrigée ne s’inverse pas quand le catalogue change', () => {
    const { piece } = appliquerCorrection(moteur({}, { s_min: 6, s_max: 8 }), { caracteristiques: { s_min: 3, s_max: 4 } });
    expect(piece.caracteristiques).toMatchObject({ s_min: 3, s_max: 4 });
  });

  it('ignore roles_integres et poussee, mais garde le reste de la correction', () => {
    const carte = lue(pieceMinimale('fc', { caracteristiques: { roles_integres: ['esc'], courant_continu_a: 12 } }));
    const { piece } = appliquerCorrection(carte, { caracteristiques: { roles_integres: ['vtx'], courant_continu_a: 15 } });
    expect(piece.caracteristiques).toEqual({ roles_integres: ['esc'], courant_continu_a: 15 });

    const origine = moteur();
    const resultat = appliquerCorrection(origine, { caracteristiques: { poussee: [] } });
    expect(resultat).toEqual({ piece: origine, champsCorriges: [], caracteristiquesRefusees: false });
  });

  it.each([
    ['plage inversée', { s_min: 6, s_max: 4 }],
    ['valeur impossible', { kv: -1 }],
    ['champ inconnu', { kv: 2000, inconnu: 1 }],
    ['nom piégé', { constructor: 1 }],
    ['liste', [1]],
    ['texte', 'abc'],
    ['JSON illisible', null],
  ])('caractéristiques refusées (%s) : celles du catalogue, avec le poids et le prix du pilote', (_nom, caracteristiques) => {
    const origine = moteur();
    const resultat = appliquerCorrection(origine, { poids_g: 33.1, prix_centimes: 0, caracteristiques });
    expect(resultat.piece).toEqual({ ...origine, poids_g: 33.1, prix_centimes: 0 });
    expect(resultat).toMatchObject({ champsCorriges: ['poids_g', 'prix_centimes'], caracteristiquesRefusees: true });
  });

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])('un poids de %p n’en est pas un : celui du catalogue reste', (poids_g) => {
    expect(appliquerCorrection(moteur(), { poids_g }).piece.poids_g).toBe(30);
  });
});

describe('extraireCorrection', () => {
  it('une valeur égale à celle du catalogue n’est pas une correction', () => {
    const origine = moteur();
    const saisie = { poids_g: 30, caracteristiques: { ...origine.caracteristiques, entraxe_mm: [16, 16] } };
    expect(extraireCorrection(origine, saisie)).toEqual({ poids_g: null, prix_centimes: null, caracteristiques: {} });
  });

  it('un groupe dont une seule borne change est enregistré entier', () => {
    const { caracteristiques } = extraireCorrection(moteur(), { caracteristiques: { kv: 1900, s_min: 5, s_max: 6 } });
    expect(caracteristiques).toEqual({ s_min: 5, s_max: 6 });
  });

  it('une borne vidée le reste ; un groupe vidé est rétabli', () => {
    const origine = moteur();
    const uneBorne = extraireCorrection(origine, { caracteristiques: { s_min: 4, s_max: null } });
    expect(uneBorne.caracteristiques).toEqual({ s_min: 4 });
    expect(appliquerCorrection(origine, uneBorne).piece.caracteristiques).not.toHaveProperty('s_max');
    expect(extraireCorrection(origine, { caracteristiques: { s_min: null, s_max: null, kv: null } }).caracteristiques).toEqual({});
  });
});
