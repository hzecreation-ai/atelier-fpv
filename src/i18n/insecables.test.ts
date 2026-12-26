import fr from './fr.json';
import { i18n } from './index';
import { rendreInsecables } from './insecables';

/** Montre les insécables : « ~ ». */
const montrer = (texte: string) => rendreInsecables(texte).replace(/\u00A0/g, '~');

describe('modèles de texte', () => {
  it.each([
    ['Elle est là ? Ajoute-la !', 'Elle est là~? Ajoute-la~!'],
    ['Il manque : la pièce ; puis « Gonflée ».', 'Il manque~: la pièce~; puis «~Gonflée~».'],
    ['« {{nom}} » : {{poids_g, number}} g.', '«~{{nom}}~»~: {{poids_g, number}}~g.'],
    ['{{a, number(maximumFractionDigits: 1)}} A, {{b}} % et 12 €', '{{a, number(maximumFractionDigits: 1)}}~A, {{b}}~% et 12~€'],
    ['({{x, number}} × {{y, number}} pouces, {{n}} pales)', '({{x, number}} × {{y, number}}~pouces, {{n}} pales)'],
    ['Scanner un QR code, {{n}} QR codes à imprimer.', 'Scanner un QR~code, {{n}} QR~codes à imprimer.'],
    ['moteurs × 4, whoop 65 mm, {{jours}} jours', 'moteurs × 4, whoop 65~mm, {{jours}}~jours'],
  ])('%s', (modele, attendu) => expect(montrer(modele)).toBe(attendu));

  it.each([
    '18:30', 'https://exemple.fr/a?b=1;c', 'Oui, non. (peut-être)', '{{nom}} s’use', "{{nom}} s'use", '{{n}} batteries', '3 grandes hélices',
    'déjà\u00A0: posé', '1\u202F250\u00A0g', 'en {{s}}S', '$t(cat.a : b)', 'un QR codé', '',
  ])('« %s » : inchangé', (texte) => expect(rendreInsecables(texte)).toBe(texte));

  it('deux passages donnent le même texte, sans espace doublée, et l’original reste intact', () => {
    const avant = JSON.stringify(fr);
    const une = rendreInsecables(fr);
    expect(rendreInsecables(une)).toEqual(une);
    expect(JSON.stringify(fr)).toBe(avant);
    expect(JSON.stringify(une).replace(/\u00A0/g, ' ')).toBe(avant);
  });
});

describe('textes affichés', () => {
  const NOM = 'Lipo : « 6S » ? 5 g ; 18:30';

  it('la valeur insérée n’est jamais modifiée, seul le texte autour l’est', () => {
    const texte = i18n.t('cal.entraxe_pile.different', { piece: NOM } as never);
    expect(texte).toContain(`«\u00A0${NOM}\u00A0»`);
  });

  it('nombre au-delà de mille : espace fine de `Intl`, puis une seule insécable', () => {
    const texte = i18n.t('cal.poussee.saisie', { nombre: 4, poussee_g: 1650 });
    expect(texte).toMatch(/^4 × 1\u202F650\u00A0g\u00A0: poussée/);
  });

  it('formats à un chiffre après la virgule, pluriels : toujours compris par i18next', () => {
    const texte = i18n.t('cal.temps_vol.tableau', { utilisable_pct: 80, capacite_mah: 1300, courant_moyen_a: 12.345, facteur: 1.5 });
    expect(texte).toContain('80\u00A0% des 1\u202F300\u00A0mAh de la batterie ÷ courant moyen de 12,3\u00A0A (');
    expect(i18n.t('bat.liste.chargee_depuis', { count: 1, jours: 1 })).toContain('1\u00A0jour');
    expect(i18n.t('bat.liste.chargee_depuis', { count: 3, jours: 3 })).toContain('3\u00A0jours');
  });

  it('aucun texte de l’appli ne garde une espace simple devant un signe ou après « « »', () => {
    const lire = (valeur: unknown): string[] => (typeof valeur === 'string' ? [valeur] : Object.values(valeur as object).flatMap(lire));
    const textes = lire(i18n.getResourceBundle('fr', 'translation'));
    expect(textes.length).toBe(lire(fr).length);
    expect(textes.filter((texte) => / [?!;:»%€]|« |QR code/.test(texte))).toEqual([]);
  });
});
