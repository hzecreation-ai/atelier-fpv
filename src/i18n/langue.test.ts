import { choisirLangue } from './langue';

describe('choisirLangue', () => {
  it.each([
    [['fr'], 'fr'],
    [['fr-FR'], 'fr'],
    [['FR_be'], 'fr'],
    [['en', 'fr'], 'fr'],
    [['en', 'de'], 'fr'],
    [[], 'fr'],
    [[null, undefined, ''], 'fr'],
  ] as const)('%j donne « %s »', (codes, attendu) => {
    expect(choisirLangue(codes)).toBe(attendu);
  });
});
