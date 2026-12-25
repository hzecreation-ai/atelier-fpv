import { buildAio, buildAvecPiece, buildComplet, buildSans } from '../../../tests/jeux/builds';

import type { RoleBuild } from '../modele/build';

import { poidsTotal } from './poids';

describe('poidsTotal', () => {
  it('additionne les pièces (moteurs × 4, hélices × 4) et les divers, avec et sans batterie', () => {
    const poids = poidsTotal(buildComplet());
    expect(poids.sansBatterie).toMatchObject({ valeur: 320.5, qualite: 'exacte', manquants: [] });
    expect(poids.avecBatterie).toMatchObject({ valeur: 530.5, qualite: 'exacte', manquants: [] });
    expect(poids.rolesNonComptes).toEqual([]);
  });

  it('compte 4 moteurs et 4 hélices même si la ligne dit une seule référence', () => {
    const build = buildComplet();
    const lignes = build.lignes.map((l) => (l.role === 'moteur' || l.role === 'helice' ? { ...l, quantite: 1 } : l));
    expect(poidsTotal({ ...build, lignes }).avecBatterie.valeur).toBe(530.5);
  });

  it('ne garde pas le bruit des nombres décimaux (0,1 + 0,2)', () => {
    const build = buildSans('divers', 'camera', 'vtx', 'recepteur', 'esc', 'fc', 'batterie');
    const lignes = [
      ...build.lignes, // 120,5 + 130 + 16,4 = 266,9
      { role: 'fc', quantite: 1, piece: { id: 'f', categorie: 'fc', nom: 'FC', poids_g: 0.1, caracteristiques: {} } } as const,
      { role: 'divers', quantite: 1, poids_divers_g: 0.2 } as const,
    ];
    expect(poidsTotal({ ...build, lignes }).sansBatterie.valeur).toBe(267.2);
  });

  it.each<[string, number | null | undefined]>([
    ['absent', undefined],
    ['vide en base', null],
    ['nul', 0],
    ['négatif', -5],
    ['illisible', NaN],
  ])('poids %s : aucun chiffre, et la pièce est nommée', (_cas, poids_g) => {
    const { avecBatterie, sansBatterie } = poidsTotal(buildAvecPiece('vtx', { poids_g }));
    for (const poids of [avecBatterie, sansBatterie]) {
      expect(poids.valeur).toBeUndefined();
      expect(poids.qualite).toBe('manquante');
      expect(poids.manquants).toEqual([{ role: 'vtx', donnee: 'poids_g', nom: 'VTX' }]);
    }
  });

  it('signale un divers sans poids', () => {
    const build = buildSans('divers');
    const lignes = [...build.lignes, { role: 'divers', quantite: 1, libelle_divers: 'GoPro' } as const];
    expect(poidsTotal({ ...build, lignes }).sansBatterie.manquants).toEqual([
      { role: 'divers', donnee: 'poids_g', nom: 'GoPro' },
    ]);
  });

  it.each<RoleBuild>(['chassis', 'moteur', 'helice'])('sans « %s », le poids est manquant', (role) => {
    const { avecBatterie, sansBatterie } = poidsTotal(buildSans(role));
    expect(avecBatterie.valeur).toBeUndefined();
    expect(sansBatterie.manquants).toEqual([{ role, donnee: 'piece' }]);
  });

  it('sans batterie choisie, seul le poids avec batterie est manquant', () => {
    const { avecBatterie, sansBatterie } = poidsTotal(buildSans('batterie'));
    expect(sansBatterie.valeur).toBe(320.5);
    expect(avecBatterie.valeur).toBeUndefined();
    expect(avecBatterie.manquants).toEqual([{ role: 'batterie', donnee: 'piece' }]);
  });

  it('accepte une pile FC + ESC en une seule pièce, mais dit ce qui n’est pas compté', () => {
    const poids = poidsTotal(buildSans('fc', 'recepteur'));
    expect(poids.sansBatterie.valeur).toBe(310.7); // 320,5 − 8,3 − 1,5
    expect(poids.rolesNonComptes).toEqual(['fc', 'recepteur']);
  });

  it('sans ESC ni FC, le poids est manquant', () => {
    const poids = poidsTotal(buildSans('esc', 'fc'));
    expect(poids.sansBatterie.manquants).toEqual([{ role: 'esc', donnee: 'piece' }]);
    expect(poids.rolesNonComptes).toEqual(['fc']);
  });

  it('carte tout-en-un : son poids compte une fois, et aucun rôle intégré n’est signalé', () => {
    const poids = poidsTotal(buildAio());
    expect(poids.sansBatterie).toMatchObject({ valeur: 302.4, qualite: 'exacte', manquants: [] });
    expect(poids.avecBatterie).toMatchObject({ valeur: 512.4, qualite: 'exacte', manquants: [] });
    expect(poids.rolesNonComptes).toEqual([]);
  });

  it('unité caméra + VTX : la caméra n’est pas signalée', () => {
    const build = buildAvecPiece('vtx', { caracteristiques: { roles_integres: ['camera'] } });
    const poids = poidsTotal({ ...build, lignes: build.lignes.filter((l) => l.role !== 'camera') });
    expect(poids.sansBatterie.valeur).toBe(311.5); // 320,5 − 9
    expect(poids.rolesNonComptes).toEqual([]);
  });

  it('rôle intégré et aussi posé à part : les deux poids comptent', () => {
    const build = buildAio();
    const recepteur = buildComplet().lignes.filter((l) => l.role === 'recepteur');
    const poids = poidsTotal({ ...build, lignes: [...build.lignes, ...recepteur] });
    expect(poids.sansBatterie.valeur).toBe(303.9); // 302,4 + 1,5
    expect(poids.rolesNonComptes).toEqual([]);
  });

  it.each([[[]], [['aimant']], [null]])('rôles intégrés %j : poids juste, rôles signalés non comptés', (roles_integres) => {
    const poids = poidsTotal(buildAio({ roles_integres }));
    expect(poids.sansBatterie.valeur).toBe(302.4);
    expect(poids.rolesNonComptes).toEqual(['esc', 'vtx', 'recepteur']);
  });

  it('carte tout-en-un sans poids : aucun chiffre, et la carte est nommée une seule fois', () => {
    const build = buildAio();
    const lignes = build.lignes.map((l) => (l.role === 'fc' ? { ...l, piece: { ...l.piece!, poids_g: undefined } } : l));
    const { sansBatterie } = poidsTotal({ ...build, lignes });
    expect(sansBatterie.valeur).toBeUndefined();
    expect(sansBatterie.manquants).toEqual([{ role: 'fc', donnee: 'poids_g', nom: 'AIO' }]);
  });

  it('build vide : tout est manquant', () => {
    const { avecBatterie } = poidsTotal(buildComplet({ lignes: [] }));
    expect(avecBatterie.valeur).toBeUndefined();
    expect(avecBatterie.manquants.map((m) => m.role)).toEqual(['chassis', 'moteur', 'helice', 'esc', 'batterie']);
  });
});
