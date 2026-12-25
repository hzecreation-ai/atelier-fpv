import { construireContenuQr, lireContenuQr } from './contenu';

describe('contenu du QR code', () => {
  it('construit AFPV:B:<code> et le relit', () => {
    expect(construireContenuQr('ABCD2345')).toBe('AFPV:B:ABCD2345');
    expect(lireContenuQr('AFPV:B:ABCD2345')).toBe('ABCD2345');
  });

  it.each(['', 'ABCD234', 'ABCD23450', 'ABCD234O', 'abcd2345'])('refuse de construire avec %j', (code) => {
    expect(() => construireContenuQr(code)).toThrow('invalide');
  });

  it.each([
    ['vide', ''],
    ['adresse web', 'https://example.com'],
    ['code sans préfixe', 'ABCD2345'],
    ['préfixe seul', 'AFPV:B:'],
    ['autre type', 'AFPV:Q:ABCD2345'],
    ['préfixe en minuscules', 'afpv:b:ABCD2345'],
    ['code trop court', 'AFPV:B:ABCD234'],
    ['code trop long', 'AFPV:B:ABCD23456'],
    ['caractère ambigu', 'AFPV:B:ABCD2340'],
    ['texte avant', ' AFPV:B:ABCD2345'],
    ['texte après', 'AFPV:B:ABCD2345\n'],
    ['préfixe tronqué', 'AFPV:B'],
    ['préfixe doublé', 'AFPV:B:AFPV:B:ABCD2345'],
    ['injection SQL', "AFPV:B:' OR 1=1"],
    ['lettres pleine chasse', 'AFPV:B:ＡＢＣＤ２３４５'],
    ['émojis (8 unités UTF-16)', 'AFPV:B:\u{1F50B}\u{1F50B}\u{1F50B}\u{1F50B}'],
    ['caractère invisible', 'AFPV:B:ABCD234\u200B'],
    ['octet nul', 'AFPV:B:ABCD234\0'],
    ['texte très long', 'AFPV:B:' + 'A'.repeat(100_000)],
  ])('refuse à la lecture : %s', (_cas, contenu) => {
    expect(lireContenuQr(contenu)).toBeNull();
  });
});
