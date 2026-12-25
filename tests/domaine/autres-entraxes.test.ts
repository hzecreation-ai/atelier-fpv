/** Moteur ou carte à plusieurs entraxes (ticket 045) : exemples du PO, puis cas de l'architecte. */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { controlerEntraxeMoteur, controlerEntraxePile } from '@/domaine/compatibilite/mecanique';
import type { BuildResolu } from '@/domaine/modele/build';

import { buildCompatible } from '../jeux/compatibilite';

const carre = (mm: number) => [mm, mm];
const texte = (mm: number) => ({ cle: 'cal.entraxe', parametres: { largeur_mm: mm, longueur_mm: mm } });
/** Premier entraxe, puis les autres ; `null` : valeur illisible. */
const fixation = ([premier, ...autres]: readonly (number | null)[]) => {
  const lire = (mm: number | null) => (mm === null ? null : carre(mm));
  return { entraxe_mm: lire(premier), ...(autres.length > 0 && { autres_entraxes_mm: autres.map(lire) }) };
};
type Mm = readonly (number | null)[];
const pile = (chassis: Mm | undefined, fc: Mm, esc: Mm, vtx: Mm = [chassis?.[0] ?? null]) =>
  controlerEntraxePile(
    buildCompatible({
      chassis: { entraxes_pile_mm: chassis?.map((mm) => (mm === null ? null : carre(mm))) },
      fc: fixation(fc), esc: fixation(esc), vtx: fixation(vtx),
    }),
  );

describe('pile TBS Lucid du catalogue', () => {
  const lucid = (chassis: number[]): BuildResolu => {
    const caracteristiques = (id: string) => chargerCatalogue().pieceParId(id)!.caracteristiques;
    return buildCompatible({
      chassis: { entraxes_pile_mm: chassis.map(carre) },
      fc: { ...caracteristiques('fc-tbs-lucid-fc-pro') },
      esc: { ...caracteristiques('esc-tbs-lucid-6s-60a-4-en-1') },
    });
  };

  it.each([
    [[20, 30.5], 'ok'],
    [[20], 'ok'],
    [[30.5], 'rouge'],
  ])('châssis %j mm : %s', (chassis, niveau) => {
    expect(controlerEntraxePile(lucid(chassis)).niveau).toBe(niveau);
  });

  it('châssis en 30,5 mm : le rouge vient du FC', () => {
    expect(controlerEntraxePile(lucid([30.5])).message).toMatchObject({
      cle: 'cal.entraxe_pile.different', textes: { entraxe: [texte(20)], chassis: [texte(30.5)] },
    });
  });
});

describe('contrôle 3 : FC et ESC', () => {
  it('entraxe commun refusé par le châssis : orange, et le message ne cite que les entraxes comparés', () => {
    expect(pile([20, 30.5], [20, 25.5], [30.5, 25.5])).toMatchObject({
      niveau: 'orange', manquants: [],
      message: { cle: 'cal.entraxe_pile.cartes_differentes', textes: { fc: [texte(20)], esc: [texte(30.5)] } },
    });
  });

  it.each<[string, Mm | undefined]>([
    ['sans donnée', undefined],
    ['en partie illisible', [20, 30.5, null]],
  ])('même paire, châssis %s : non vérifié, sans orange', (_cas, chassis) => {
    expect(pile(chassis, [20, 25.5], [30.5, 25.5])).toMatchObject({
      niveau: 'non_verifie', manquants: [{ role: 'chassis', donnee: 'entraxes_pile_mm' }],
    });
  });

  it('châssis sans donnée et aucun entraxe commun : orange, tous les entraxes cités', () => {
    expect(pile(undefined, [20, 25.5], [30.5, 16])).toMatchObject({
      niveau: 'orange', message: { textes: { fc: [texte(20), texte(25.5)], esc: [texte(30.5), texte(16)] } },
    });
  });

  it('aucun entraxe de la carte ne convient : rouge, tous cités', () => {
    expect(pile([30.5], [30.5], [20, 25.5])).toMatchObject({
      niveau: 'rouge', message: { cle: 'cal.entraxe_pile.different', textes: { entraxe: [texte(20), texte(25.5)] } },
    });
  });

  it('tolérance de 0,5 mm sur le second entraxe, limite comprise', () => {
    expect(pile([30.5], [30.5], [20, 30]).niveau).toBe('ok');
    expect(pile([30.5], [30.5], [20, 29.9]).niveau).toBe('rouge');
  });

  it.each<[string, Mm, Mm, string, string[]]>([
    ['une autre valeur convient', [30.5], [30.5, null], 'ok', []],
    ['premier entraxe illisible, le second convient', [30.5], [null, 30.5], 'ok', []],
    ['aucune autre ne convient', [30.5], [16, null], 'non_verifie', ['esc']],
    ['l’entraxe commun est peut-être l’illisible', [30.5], [20, null], 'non_verifie', ['esc']],
    ['les deux cartes', [30.5, null], [20, null], 'non_verifie', ['fc', 'esc']],
  ])('valeur illisible, %s', (_cas, fc, esc, niveau, roles) => {
    const { niveau: obtenu, manquants = [] } = pile([20, 30.5], fc, esc);
    expect(obtenu).toBe(niveau);
    expect(manquants).toEqual(roles.map((role) => expect.objectContaining({ role, donnee: 'entraxe_mm' })));
  });

  it.each(['30x30', {}, [[30.5]]])('liste abîmée %j : une valeur illisible, pas d’exception', (autres_entraxes_mm) => {
    const esc = (mm: number) => controlerEntraxePile(buildCompatible({ esc: { entraxe_mm: carre(mm), autres_entraxes_mm } })).niveau;
    expect([esc(30.5), esc(16)]).toEqual(['ok', 'non_verifie']);
  });

  it('VTX : remarque seulement si aucun entraxe ne convient et que tous sont lisibles', () => {
    const remarques = (vtx: Mm) => {
      const { niveau, complements, manquants } = pile([20, 30.5], [30.5], [30.5], vtx);
      expect([niveau, manquants]).toEqual(['ok', []]);
      return complements;
    };
    expect(remarques([25.5, 20])).toEqual([]);
    expect(remarques([25.5, null])).toEqual([]);
    expect(remarques([25.5, 16])).toMatchObject([
      { cle: 'cal.entraxe_pile.vtx_different', textes: { entraxe: [texte(25.5), texte(16)] } },
    ]);
  });
});

describe('contrôle 2 : moteur', () => {
  const moteur = (...entraxes: Mm) => controlerEntraxeMoteur(buildCompatible({ moteur: fixation(entraxes) }));

  it('seul le second convient : ok, et le message ne cite que lui', () => {
    expect(moteur(19, 16)).toEqual({
      niveau: 'ok', message: { cle: 'cal.entraxe_moteur.ok', parametres: {}, textes: { moteur: [texte(16)] } },
    });
  });

  it.each<[Mm, string, string]>([
    [[12, 16.5], 'orange', 'proche'],
    [[12, 19], 'rouge', 'different'],
  ])('entraxes %j : %s, tous cités', (entraxes, niveau, cle) => {
    expect(moteur(...entraxes)).toMatchObject({
      niveau, message: { cle: `cal.entraxe_moteur.${cle}`, textes: { moteur: entraxes.map((mm) => texte(mm!)) } },
    });
  });

  it('valeur illisible : ok si une autre convient, sinon non vérifié, même si une autre est proche', () => {
    expect(moteur(16, null).niveau).toBe('ok');
    for (const mm of [12, 16.5]) {
      expect(moteur(mm, null)).toMatchObject({ niveau: 'non_verifie', manquants: [{ role: 'moteur', donnee: 'entraxe_mm' }] });
    }
  });
});

it('catalogue : quatre pièces, et elles seules, préviennent qu’un entraxe demande un support', () => {
  const pieces = chargerCatalogue().pieces.filter((p) => p.source.reserves?.includes('entraxe_avec_support'));
  expect(pieces.map((p) => p.id).sort()).toEqual([
    'esc-tbs-lucid-6s-60a-4-en-1',
    'esc-tbs-lucid-8s-60a-4-en-1',
    'vtx-hglrc-zeus-nano-350mw',
    'vtx-matek-vtx-mini',
  ]);
});
