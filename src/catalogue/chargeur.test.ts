import { chargerCatalogue, creerCatalogue, normaliser } from './chargeur';
import { fichierFictif, moteurFictif, pieceMinimale } from './pieces-de-test';
import { CATEGORIES } from './schema';

const catalogue = creerCatalogue([
  fichierFictif([
    moteurFictif(),
    moteurFictif({ id: 'moteur-retire', nom: 'Hélios ancien', retiree: true }),
  ]),
  fichierFictif([pieceMinimale('helice', { nom: 'Hélice tripale' })]),
]);

const ids = (...args: Parameters<typeof catalogue.rechercher>) => catalogue.rechercher(...args).map((p) => p.id);

describe('normaliser', () => {
  it.each([
    ['Écureuil', 'ecureuil'],
    ['  HÉLICE   Tripale ', 'helice tripale'],
    ['ça', 'ca'],
    ['2306,5', '2306.5'],
    ['5,1x3,6', '5.1x3.6'],
    ['1,2,3', '1.2.3'],
    ['xing, 2306', 'xing 2306'],
    ['xing,2306,', 'xing 2306'],
    [',', ''],
    ['5” d’essai', '5" d\'essai'],
    ['“a” ‘b’', '"a" \'b\''],
  ])('%s → %s', (texte, attendu) => {
    expect(normaliser(texte)).toBe(attendu);
  });
});

describe('rechercher', () => {
  it.each([
    ['morceau de nom sans accent', 'heli', ['moteur-fictif', 'helice-minimal']],
    ['majuscules et accents', 'HÉLIOS', ['moteur-fictif']],
    ['morceau de marque', 'cureu', ['moteur-fictif']],
    ['marque puis nom', 'ecureuil 2207', ['moteur-fictif']],
    ['mots dans le désordre', '2207 ecureuil', ['moteur-fictif']],
    ['un mot absent', 'helios 9999', []],
    ['texte vide', ' ', ['moteur-fictif', 'helice-minimal']],
  ])('%s', (_cas, texte, attendu) => {
    expect(ids(texte)).toEqual(attendu);
  });

  it.each([
    ['2306,5', ['m-5']],
    ['2306.5', ['m-5']],
    ['ambre, 2306', ['m-5']],
    ['ambre 5,1”', ['m-5']],
    ['ambre 5.1"', ['m-5']],
    ["l'eclair", ['m-6']],
    ['l’éclair 5,1', ['m-6']],
  ])('virgule décimale et guillemets courbes : « %s »', (texte, attendu) => {
    // Les noms aussi peuvent porter une virgule ou un signe courbe.
    const noms = creerCatalogue([
      fichierFictif([
        moteurFictif({ id: 'm-5', nom: 'Ambre 2306.5 5.1"' }),
        moteurFictif({ id: 'm-6', nom: 'L’Éclair 5,1”' }),
      ]),
    ]);
    expect(noms.rechercher(texte).map((p) => p.id)).toEqual(attendu);
  });

  it('filtre par catégorie et par classe', () => {
    expect(ids('heli', { categorie: 'helice' })).toEqual(['helice-minimal']);
    expect(ids('heli', { classe: '5po' })).toEqual(['moteur-fictif']);
    expect(ids('heli', { categorie: 'helice', classe: '5po' })).toEqual([]);
  });

  it('ne propose plus une pièce retirée, mais la retrouve par identifiant', () => {
    expect(ids('ancien')).toEqual([]);
    expect(catalogue.pieceParId('moteur-retire')?.nom).toBe('Hélios ancien');
    expect(catalogue.pieceParId('inconnu')).toBeUndefined();
  });
});

describe('creerCatalogue', () => {
  it('refuse un fichier mal formé', () => {
    expect(() => creerCatalogue([fichierFictif([moteurFictif({ poids_g: undefined })])])).toThrow();
  });
});

describe('catalogue livré avec l’appli', () => {
  it('contient au moins une pièce de chaque catégorie', () => {
    const livre = chargerCatalogue();
    for (const categorie of CATEGORIES) {
      expect(livre.rechercher('', { categorie }).length).toBeGreaterThan(0);
    }
    expect(livre.versionCatalogue).toMatch(/^\d{4}\.\d+\.\d+$/);
  });

  // Décision du PO (043) : GEPRC la destine aux 1,6 à 2,2 pouces ; 2 pouces ajouté au 041-12.
  it('propose la TAKER F405 20A aux whoops de 75 mm et aux 2 pouces, pas aux 3,5 pouces', () => {
    const trouvee = (classe: '75mm' | '2po' | '3.5po') =>
      chargerCatalogue()
        .rechercher('', { categorie: 'fc', classe })
        .some((p) => p.id === 'fc-geprc-taker-f405-20a-elrs');
    expect([trouvee('75mm'), trouvee('2po'), trouvee('3.5po')]).toEqual([true, true, false]);
  });

  it('n’est lu qu’une fois', () => {
    expect(chargerCatalogue()).toBe(chargerCatalogue());
  });

  it('retrouve une vraie pièce par un morceau de nom', () => {
    expect(chargerCatalogue().rechercher('xing2').map((p) => p.id)).toContain('moteur-iflight-xing2-2207-1855kv');
  });
});
