/** Revue de BUG-004 : doublons au hasard comparés à une règle écrite à part, codes presque identiques, `__proto__` partout. */
import { type LigneBrute, NOMS_TABLES, type NomTable } from '@/donnees/depots/sauvegarde';
import { analyserSauvegarde } from '@/sauvegarde/import';

import reference from './reference-v1.json';

type Fichier = Omit<typeof reference, 'donnees'> & { donnees: Record<NomTable, LigneBrute[]> };
const copier = () => structuredClone(reference) as unknown as Fichier;
const B = copier().donnees.batteries[0]!;
const ENFANTS = ['cycles', 'evenementsBatteries', 'resistancesInternes', 'batteriesQuads'] as const;

function analyser(fichier: Fichier) {
  const analyse = analyserSauvegarde(JSON.stringify(fichier));
  if (!analyse.valide) throw new Error(analyse.refus);
  const donnees = analyse.sauvegarde.donnees as unknown as Record<NomTable, LigneBrute[]>;
  for (const table of NOMS_TABLES) {
    const notees = analyse.trouves.filter((m) => m.table === table && m.effet === 'ligne_ecartee').length;
    // `expect` seulement en cas d'écart : appelé des dizaines de milliers de fois, il prenait la moitié du temps.
    const ecartees = fichier.donnees[table].length - donnees[table].length;
    if (ecartees !== notees) expect([table, ecartees]).toEqual([table, notees]);
  }
  const batteries = new Set(donnees.batteries.map((b) => b.id));
  for (const table of ENFANTS) {
    const orphelines = donnees[table].filter((l) => !batteries.has(l.batterie_id));
    if (orphelines.length > 0) expect(orphelines).toEqual([]);
  }
  return { donnees, trouves: analyse.trouves };
}

function creerHasard(graine: number) {
  let a = graine;
  return (n: number) => {
    a = (Math.imul(a, 1_103_515_245) + 12_345) & 0x7fffffff;
    return Math.floor((a / 0x80000000) * n);
  };
}

const ETATS = ['bonne', 'a_surveiller', 'gonflee', 'retiree'];
const IDS = ['a', 'b', 'c', 'A', '__proto__', 'constructor', '../x', null];
const CODES = ['HJKLMNP2', 'HJKLMNP3', 'HJKLMNP4', 'hjklmnp2', 'HJKLMNP2 ', null];
const idValable = (l: LigneBrute) => typeof l.id === 'string' && /^[A-Za-z0-9_-]+$/.test(l.id) && l.id !== '__proto__';
const codeValable = (l: LigneBrute) => typeof l.code === 'string' && /^HJKLMNP[234]$/.test(l.code);
const liees = (x: LigneBrute, y: LigneBrute) =>
  (idValable(x) && idValable(y) && x.id === y.id) || (codeValable(x) && codeValable(y) && x.code === y.code);

/** Groupe d'une ligne, par parcours de proche en proche. */
function groupe(lignes: LigneBrute[], depart: LigneBrute) {
  const vues = [depart];
  for (const vue of vues) for (const l of lignes) if (!vues.includes(l) && liees(vue, l)) vues.push(l);
  return vues;
}

it('4 000 fichiers au hasard : conflit = tout le groupe écarté et noté ; sans conflit, une ligne au moins est gardée', () => {
  const h = creerHasard(4);
  const vus = { conflits: 0, sansConflit: 0, chaines: 0 };
  for (let essai = 0; essai < 4000; essai += 1) {
    const etats = h(2) ? ['bonne', 'gonflee', 'Gonflée', undefined] : ['bonne', 'bonne', 'bonne', 'gonflee'];
    const lignes = Array.from({ length: 2 + h(5) }, (_, i): LigneBrute => ({
      ...B, id: IDS[h(IDS.length)], code: CODES[h(CODES.length)], etat: etats[h(4)], numero: `L-${i}`,
      capacite_mah: h(5) === 0 ? 'x' : 1100,
    }));
    const fichier = copier();
    fichier.donnees.batteries.splice(0, 1, ...lignes);
    fichier.donnees.cycles.push(...['a', 'b', 'c', 'A'].map((id) => ({ ...fichier.donnees.cycles[0]!, id: `cy-${id}`, batterie_id: id })));
    const { donnees, trouves } = analyser(fichier);
    const gardee = (l: LigneBrute) => donnees.batteries.find((b) => b.numero === l.numero);
    const notes = (l: LigneBrute) => trouves.filter((m) => m.table === 'batteries' && m.nom === l.numero && m.effet === 'ligne_ecartee');

    for (const ligne of lignes) {
      const g = groupe(lignes, ligne);
      if (g.length > 2) vus.chaines += 1;
      const [obtenue, notees] = [gardee(ligne), notes(ligne)];
      if (notees.length !== (obtenue ? 0 : 1)) expect(notees).toHaveLength(obtenue ? 0 : 1);
      if (obtenue && obtenue.etat !== ligne.etat) expect(obtenue.etat).toBe(ligne.etat);
      const conflit = g.length > 1 && g.some((l) => l.etat !== ligne.etat || !ETATS.includes(l.etat as string));
      const valables = g.filter((l) => idValable(l) && codeValable(l) && l.capacite_mah === 1100 && ETATS.includes(l.etat as string));
      if (conflit) {
        vus.conflits += 1;
        if (obtenue !== undefined) expect(obtenue).toBeUndefined();
        if (notees[0]!.champ !== 'etat') expect(notees[0]!.champ).toBe('etat');
      } else {
        vus.sansConflit += 1;
        if (valables.length > 0 && !g.some(gardee)) expect(g).toContain('une ligne gardée');
      }
    }
  }
  for (const total of Object.values(vus)) expect(total).toBeGreaterThan(1000);
});

describe('codes ou identifiants presque identiques', () => {
  const essayer = (autre: LigneBrute) =>
    [[B, autre], [autre, B]].map((lignes) => {
      const fichier = copier();
      fichier.donnees.batteries.splice(0, 1, ...lignes.map((l) => ({ ...l })));
      return analyser(fichier);
    });

  it.each(['abcdefg2', ' ABCDEFG2', 'ABCDEFG2 ', 'ABCDEFG2\n', '\u200BABCDEFG2', 'АBCDEFG2'])(
    'code « %j », autre identifiant, « gonflee » : ligne écartée et nommée, jamais gardée « bonne »',
    (code) => {
      for (const { donnees, trouves } of essayer({ ...B, id: 'b2', numero: 'B-02', code, etat: 'gonflee' })) {
        expect(donnees.batteries.some((b) => b.id === 'b2')).toBe(false);
        expect(trouves).toEqual([{ table: 'batteries', id: 'b2', nom: 'B-02', champ: 'code', effet: 'ligne_ecartee' }]);
      }
    },
  );

  it('identifiants qui ne diffèrent que par la casse, même code : conflit, les deux écartées', () => {
    for (const { donnees } of essayer({ ...B, id: String(B.id).toUpperCase(), etat: 'gonflee' })) {
      expect(donnees.batteries).toHaveLength(1);
    }
  });
});

it('sans conflit, une chaîne A-B-C aux états identiques garde A et C, avec leur historique (remarque m1)', () => {
  const fichier = copier();
  fichier.donnees.batteries.splice(0, 1, B, { ...B, code: 'HJKLMNP2' }, { ...B, id: 'b2', code: 'HJKLMNP2' });
  const { donnees } = analyser(fichier);
  expect(donnees.batteries.map((b) => b.id)).toEqual([B.id, 'b2', 'id-17']);
});

describe('`__proto__` refusé dans chaque identifiant et chaque renvoi', () => {
  const colonnes = NOMS_TABLES.flatMap((table) =>
    Object.keys(copier().donnees[table][0]!)
      .filter((c) => c === 'id' || c === 'cle' || c.endsWith('_id') || c === 'id_catalogue_origine')
      .map((c): [NomTable, string] => [table, c]),
  );
  it('24 colonnes trouvées', () => expect(colonnes).toHaveLength(24));

  it.each(colonnes)('%s.%s', (table, colonne) => {
    copier().donnees[table].forEach((_, i) => {
      const fichier = copier();
      fichier.donnees[table][i]![colonne] = '__proto__';
      const { donnees, trouves } = analyser(fichier);
      expect(JSON.stringify(donnees)).not.toContain('__proto__');
      expect(JSON.stringify(trouves)).not.toContain('__proto__');
      // Le champ noté peut être un autre : une copie du catalogue sans poids est écartée pour `poids_g`.
      expect(trouves.some((m) => m.table === table)).toBe(true);
    });
  });
});
