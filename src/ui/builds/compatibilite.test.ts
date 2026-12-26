import { CONTROLES } from '@/domaine/compatibilite/resultat';
import type { BuildResolu } from '@/domaine/modele/build';
import type { Role } from '@/donnees/types';
import { i18n } from '@/i18n';

import { buildComplet } from '../../../tests/jeux/builds';
import { avecBatteries, buildCompatible } from '../../../tests/jeux/compatibilite';
import { enEspacesSimples } from '../../../tests/jeux/textes';
import { preparerCompatibilite, reunirRemarques, texteManqueControle, textesControle, texteSujet, type ControleAffiche } from './compatibilite';

const { t } = i18n;
const preparer = (build: BuildResolu, ...introuvables: Role[]) => preparerCompatibilite({ build, introuvables });
const noms = (liste: readonly ControleAffiche[]) => liste.map(({ controle }) => controle);
const manques = ({ manquants }: ControleAffiche) => manquants.map((m) => enEspacesSimples(texteManqueControle(t, m)));

const SANS_MAXIMUM = { helice_max_po: undefined, helice_conseillee_po: 5 };

describe('où va chaque contrôle', () => {
  it.each<[string, BuildResolu]>([
    ['compatible', buildCompatible()],
    ['sans hélice ni batterie', buildCompatible({ helice: null, batterie: null })],
    ['châssis seul', buildComplet({ lignes: buildCompatible().lignes.filter(({ role }) => role === 'chassis') })],
    ['sans caractéristiques', buildComplet()],
    ['deux batteries', avecBatteries(2)],
    ['rouges', buildCompatible({ helice: { diametre_po: 7 }, camera: { format: 'standard' }, esc: { courant_continu_a: 10 } })],
  ])('%s : les 8 sont retrouvés, et seuls les « ok » du moteur sont OK', (_nom, build) => {
    const { lignes, enAttente, ok } = preparer(build);
    expect([...noms(lignes), ...noms(enAttente), ...noms(ok)].sort()).toEqual([...CONTROLES].sort());
    expect(ok.every(({ niveau }) => niveau === 'ok')).toBe(true);
    expect([...lignes, ...enAttente].some(({ niveau }) => niveau === 'ok')).toBe(false);
  });

  it('tout OK : aucun rappel', () => {
    expect(preparer(buildCompatible())).toMatchObject({ lignes: [], enAttente: [], rappel: undefined });
  });

  it('sans hélice ni batterie : 5 en attente, aucun rappel', () => {
    const { lignes, enAttente, ok, rappel } = preparer(buildCompatible({ helice: null, batterie: null }));
    expect([noms(lignes), noms(enAttente), ok.length, rappel]).toEqual([[], ['helice', 'esc', 'elements', 'kv', 'decharge'], 3, undefined]);
    expect(manques(enAttente[3])).toEqual(['hélices : pièce non choisie', 'batterie : pièce non choisie']);
  });

  it('ESC sans courant publié : sa propre ligne et un rappel gris', () => {
    const { lignes, enAttente, rappel } = preparer(buildCompatible({ esc: { courant_continu_a: undefined } }));
    expect([noms(lignes), enAttente, rappel]).toEqual([['esc'], [], { niveau: 'non_verifie', nombre: 1 }]);
    expect(manques(lignes[0])).toEqual(["ESC « ESC » : courant continu de l'ESC"]);
  });

  it('châssis 5 pouces sans maximum, hélices de 5,1 : aucun manque cité, mais sa propre ligne', () => {
    const { lignes, enAttente, rappel } = preparer(buildCompatible({ chassis: SANS_MAXIMUM }));
    expect(lignes).toMatchObject([{ controle: 'helice', manquants: [], message: { cle: 'cal.helice.non_verifie_conseillee' } }]);
    expect([enAttente, rappel]).toEqual([[], { niveau: 'non_verifie', nombre: 1 }]);
  });

  it('pièce absente et donnée absente pour le même contrôle : sa propre ligne', () => {
    const { lignes, enAttente } = preparer(buildCompatible({ batterie: null, moteur: { kv: undefined } }));
    expect(noms(lignes)).toEqual(['kv']);
    expect(noms(enAttente)).toEqual(['esc', 'elements', 'decharge']);
  });

  it('pièce introuvable : elle a été choisie, donc rien n’« attend » ; elle est dite introuvable', () => {
    const { lignes, enAttente, rappel } = preparer(buildCompatible({ camera: null }), 'camera');
    expect([noms(lignes), enAttente, rappel?.nombre]).toEqual([['camera'], [], 1]);
    expect(manques(lignes[0])).toEqual(['caméra : pièce introuvable']);
  });
});

it('caméra sans taille connue et sans châssis : ligne propre, ses deux textes visibles', () => {
  const ligne = preparer(buildCompatible({ chassis: null, camera: { format: undefined } })).lignes.find(({ controle }) => controle === 'camera')!;
  expect(textesControle(t, ligne).visibles).toHaveLength(2);
});

describe('rappel : le plus grave seulement', () => {
  const orange = { camera: { format: 'mini' } };
  it.each([
    ['rouge', buildCompatible({ ...orange, helice: { diametre_po: 7 }, chassis: { entraxes_pile_mm: undefined } })],
    ['orange', buildCompatible({ ...orange, chassis: { entraxes_pile_mm: undefined } })],
    ['non_verifie', buildCompatible({ chassis: { entraxes_pile_mm: undefined } })],
  ])('%s', (niveau, build) => {
    const { rappel, lignes } = preparer(build);
    expect(rappel).toEqual({ niveau, nombre: lignes.filter((l) => l.niveau === niveau).length });
  });
});

describe('conseil d’un complément', () => {
  const lire = (build: BuildResolu, controle: string) => {
    const { visibles, conseil } = textesControle(t, preparer(build).lignes.find((l) => l.controle === controle)!);
    return { visibles: visibles.map(enEspacesSimples), conseil: enEspacesSimples(conseil ?? '') };
  };

  it('FC et ESC hors entraxe : deux constats, deux risques, un seul conseil, au dépliage', () => {
    const { visibles, conseil } = lire(buildCompatible({ chassis: { entraxes_pile_mm: [[16, 16]] } }), 'entraxe_pile');
    expect(visibles.filter((texte) => /^Les trous de .* Tu risques de ne pas pouvoir la visser\.$/.test(texte))).toHaveLength(2);
    expect(visibles.join(' ')).not.toContain('Choisis');
    expect(conseil).toMatch(/^Choisis une carte ou un châssis/);
  });

  it('ESC et VTX au-dessus de leur maximum : le conseil du VTX reste visible, sous son constat', () => {
    const { visibles, conseil } = lire(buildCompatible({ esc: { s_max: 4 }, vtx: { s_min: 2, s_max: 4 } }), 'elements');
    expect(visibles.find((texte) => texte.includes('VTX'))).toMatch(/Alimente-le par une sortie régulée/);
    expect(conseil).toMatch(/^Choisis une batterie/);
  });
});

describe('remarques sur des contrôles OK', () => {
  const remarques = (build: BuildResolu) => {
    const compatibilite = preparer(build);
    return { nombreOk: compatibilite.ok.length, liste: reunirRemarques(t, compatibilite, 'ok') };
  };

  it('la même sur deux contrôles : une seule, avec les deux sujets ; le compte ne change pas', () => {
    const { nombreOk, liste } = remarques(buildCompatible({ moteur: { poussee: undefined, courant_max_a: 40 } }));
    expect(nombreOk).toBe(8);
    expect(liste.map(({ titre }) => enEspacesSimples(titre))).toEqual(['Remarque : ESC et moteurs, Courant de la batterie']);
  });

  it('LiHV', () => {
    const { nombreOk, liste } = remarques(buildCompatible({ esc: { s_max: undefined, tension_max_v: 25.2 } }));
    expect(nombreOk).toBe(8);
    expect(liste).toMatchObject([{ titre: expect.stringMatching(/Tension de la batterie$/), texte: expect.stringMatching(/^Si ta batterie est une LiHV/) }]);
  });

  it('la remarque d’une alerte n’est pas répétée sous les OK', () => {
    expect(remarques(buildCompatible({ esc: { courant_continu_a: 10 }, moteur: { poussee: undefined, courant_max_a: 40 } })).liste)
      .toMatchObject([{ titre: expect.not.stringContaining('ESC') }]);
  });
});

it('sujet du KV : son nombre, ou rien s’il est illisible', () => {
  expect(enEspacesSimples(texteSujet(t, 'kv', preparer(buildCompatible()).kv))).toBe('KV des moteurs (1 950 KV)');
  for (const kv of [undefined, NaN, 0, 'x']) expect(texteSujet(t, 'kv', preparer(buildCompatible({ moteur: { kv } })).kv)).toBe('KV des moteurs');
});
