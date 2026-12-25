import { ALPHABET_CODE, estCodeBatterie, genererCode, type SourceOctets } from './code';

/** Source d'aléa qui rend les tirages donnés, dans l'ordre. */
function sourceFixe(...tirages: number[][]): SourceOctets {
  let i = 0;
  return () => Uint8Array.from(tirages[i++] ?? []);
}

const HUIT_ZEROS = Array<number>(8).fill(0);
const HUIT_UNS = Array<number>(8).fill(1);

describe('alphabet du code', () => {
  it('compte 32 caractères distincts, sans 0/O ni 1/I', () => {
    expect(new Set(ALPHABET_CODE).size).toBe(32);
    expect(ALPHABET_CODE).toHaveLength(32);
    expect(ALPHABET_CODE).not.toMatch(/[0O1I]/);
  });
});

describe('estCodeBatterie', () => {
  it.each([
    ['ABCDEFGH', true],
    ['Z9Y8X7W2', true],
    ['', false],
    ['ABCDEFG', false],
    ['ABCDEFGHJ', false],
    ['ABCDEFG0', false],
    ['ABCDEFGO', false],
    ['ABCDEFG1', false],
    ['ABCDEFGI', false],
    ['abcdefgh', false],
    ['ABCD FGH', false],
    ['ABCDEFG\n', false],
  ])('%j → %s', (texte, attendu) => {
    expect(estCodeBatterie(texte)).toBe(attendu);
  });
});

describe('genererCode', () => {
  it.each([
    ['premiers caractères', [0, 1, 2, 3, 4, 5, 6, 7], 'ABCDEFGH'],
    ['limites de l’alphabet', [0, 31, 32, 63, 64, 224, 255, 0], 'A9A9AA9A'],
  ])('%s', (_cas, octets, attendu) => {
    expect(genererCode(sourceFixe(octets), new Set())).toBe(attendu);
  });

  it('donne un code valide quel que soit l’octet tiré', () => {
    for (let octet = 0; octet < 256; octet += 1) {
      expect(estCodeBatterie(genererCode(() => new Uint8Array(8).fill(octet), new Set()))).toBe(true);
    }
  });

  it('retire un code tant qu’il existe déjà', () => {
    const source = sourceFixe(HUIT_ZEROS, HUIT_UNS, HUIT_ZEROS.map(() => 2));
    expect(genererCode(source, new Set(['AAAAAAAA', 'BBBBBBBB']))).toBe('CCCCCCCC');
  });

  it('échoue au lieu de boucler si la source rend toujours le même code', () => {
    expect(() => genererCode(() => new Uint8Array(8), new Set(['AAAAAAAA']))).toThrow('Aucun code');
  });

  it('échoue si la source rend trop peu d’octets', () => {
    expect(() => genererCode(() => new Uint8Array(7), new Set())).toThrow('7 octets');
  });
});

describe('genererCode : répartition (revue + QA)', () => {
  it('chaque caractère sort exactement 8 fois sur les 256 octets possibles', () => {
    const comptes = new Map<string, number>();
    for (let octet = 0; octet < 256; octet += 1) {
      const c = genererCode(() => new Uint8Array(8).fill(octet), new Set()).charAt(0);
      comptes.set(c, (comptes.get(c) ?? 0) + 1);
    }
    expect([...comptes.values()]).toEqual(Array(32).fill(8));
  });
});
