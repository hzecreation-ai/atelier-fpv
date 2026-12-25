import { buildAio, buildAvecPiece, buildComplet, buildSans } from '../../../tests/jeux/builds';

import { type BuildResolu, type LigneBuild, pieceDuRole, pieceQuiAssure, rolesCouverts } from './build';

const avecLigne = (build: BuildResolu, ligne: LigneBuild): BuildResolu => ({ ...build, lignes: [...build.lignes, ligne] });

/** Unité vidéo : le VTX intègre la caméra. */
const buildUniteVideo = () => {
  const build = buildAvecPiece('vtx', { caracteristiques: { roles_integres: ['camera'], format: 'mini' } });
  return { ...build, lignes: build.lignes.filter((l) => l.role !== 'camera') };
};

/** Données abîmées : fichier importé ou base modifiée, que les types ne protègent pas. */
const ABIMEES: [string, unknown][] = [
  ['liste absente', {}],
  ['liste vide', { roles_integres: [] }],
  ['liste à null', { roles_integres: null }],
  ['texte au lieu d’une liste', { roles_integres: 'esc' }],
  ['rôle inconnu', { roles_integres: ['aimant', null, 3] }],
  ['rôle impossible pour un FC', { roles_integres: ['batterie', 'chassis', 'camera', 'fc'] }],
  ['caractéristiques absentes', undefined],
  ['caractéristiques à null', null],
];

describe('rolesCouverts', () => {
  it('build sans rôle intégré : les rôles des lignes, sans « divers »', () => {
    expect([...rolesCouverts(buildSans('camera'))].sort()).toEqual(
      ['batterie', 'chassis', 'esc', 'fc', 'helice', 'moteur', 'recepteur', 'vtx'],
    );
  });

  it('ajoute les rôles intégrés par une carte tout-en-un ou une unité vidéo', () => {
    expect(rolesCouverts(buildAio())).toEqual(rolesCouverts(buildComplet()));
    expect(rolesCouverts(buildUniteVideo()).has('camera')).toBe(true);
  });

  it('build vide : aucun rôle', () => {
    expect(rolesCouverts(buildComplet({ lignes: [] })).size).toBe(0);
  });

  it.each(ABIMEES)('%s : aucun rôle intégré, sans exception', (_cas, caracteristiques) => {
    const build = buildAvecPiece('fc', { caracteristiques });
    const lignes = build.lignes.filter((l) => l.role === 'fc');
    expect([...rolesCouverts({ ...build, lignes })]).toEqual(['fc']);
  });

  it('garde le rôle valable d’une liste qui contient aussi un rôle inconnu ou en double', () => {
    const couverts = rolesCouverts(buildAio({ roles_integres: ['aimant', 'esc', 'esc'] }));
    expect(couverts.has('esc')).toBe(true);
    expect(couverts.has('vtx')).toBe(false);
    expect(couverts).not.toContain('aimant');
  });

  it('ignore les rôles intégrés d’une pièce qui n’est pas hôte', () => {
    const build = buildAvecPiece('esc', { caracteristiques: { roles_integres: ['recepteur'] } });
    const lignes = build.lignes.filter((l) => l.role !== 'recepteur');
    expect(rolesCouverts({ ...build, lignes }).has('recepteur')).toBe(false);
  });
});

describe('pieceQuiAssure', () => {
  it('rend la pièce du rôle quand il a sa ligne', () => {
    expect(pieceQuiAssure(buildComplet(), 'esc')?.id).toBe('esc');
  });

  it('sinon la pièce hôte ; pieceDuRole ne la rend pas', () => {
    // Le type rendu donne accès au courant et au format sans conversion (contrôles 4 et 7).
    expect(pieceQuiAssure(buildAio(), 'esc')?.caracteristiques.courant_continu_a).toBe(45);
    expect(pieceQuiAssure(buildUniteVideo(), 'camera')?.caracteristiques.format).toBe('mini');
    expect(pieceQuiAssure(buildAio(), 'recepteur')?.id).toBe('aio');
    expect(pieceDuRole(buildAio(), 'esc')).toBeUndefined();
  });

  it('rôle intégré et aussi posé à part : la pièce posée à part l’emporte, quel que soit l’ordre', () => {
    const externe: LigneBuild = { role: 'recepteur', quantite: 1, piece: { id: 'ext', categorie: 'recepteur', nom: 'Externe', caracteristiques: {} } };
    const build = avecLigne(buildAio(), externe);
    expect(pieceQuiAssure(build, 'recepteur')?.id).toBe('ext');
    expect(pieceQuiAssure({ ...build, lignes: [...build.lignes].reverse() }, 'recepteur')?.id).toBe('ext');
  });

  it('rien quand aucune pièce n’assure le rôle', () => {
    expect(pieceQuiAssure(buildSans('esc'), 'esc')).toBeUndefined();
    expect(pieceQuiAssure(buildAio({ roles_integres: ['aimant'] }), 'esc')).toBeUndefined();
  });
});
