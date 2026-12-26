/**
 * @jest-environment node
 *
 * Planche de QR codes (ticket 025) : chaque code imprimé est relu par un vrai décodeur, à sa taille d'impression.
 */
import { ALPHABET_CODE, genererCode } from '@/domaine/batteries/code';
import { batteriesAProposer, ETIQUETTES_PAR_PAGE, placeEtiquette } from '@/domaine/batteries/planche';
import type { EtatBatterie } from '@/domaine/modele/batterie';
import { PLANCHE_QR } from '@/domaine/parametres';
import { lireContenuQr } from '@/qr/contenu';
import { creerPlanche, dessinerQr, echapperHtml, MODULES_QR } from '@/qr/planche';

import { lirePlanche } from './lirePlanche';

const TEXTES = { titre: 'Titre', decoupe: 'Découpe', trait: 'Trait' };

/** Codes tous différents et toujours les mêmes d'un essai à l'autre. */
function codes(nombre: number): string[] {
  let graine = 7;
  const octets = (n: number) => Uint8Array.from({ length: n }, () => (graine = (graine * 1103515245 + 12345) % 2 ** 31) >>> 16);
  const tires = new Set<string>();
  while (tires.size < nombre) tires.add(genererCode(octets, tires));
  return [...tires];
}
const etiquettes = (nombre: number) => codes(nombre).map((code, i) => ({ code, numero: `B-${String(i + 1).padStart(2, '0')}` }));

it.each([1, 10, 90, 91, 181])('%i batteries : chaque code relu redonne sa batterie, son numéro dessous', (nombre) => {
  const demandees = etiquettes(nombre);
  const pages = lirePlanche(creerPlanche(demandees, TEXTES));
  expect(pages).toHaveLength(Math.ceil(nombre / 90));
  expect(pages.slice(0, -1).every((page) => page.length === 90)).toBe(true);
  expect(pages.flat().map(({ contenu, numero }) => ({ code: lireContenuQr(contenu ?? ''), numero }))).toEqual(demandees);
  for (const { version, code, numeroPlace } of pages.flat()) {
    expect(version).toBe(1);
    expect(code).toEqual({ x_mm: expect.closeTo(3), y_mm: expect.closeTo(3), cote_mm: expect.closeTo(15) });
    // Quatre modules blancs sous le code, puis le numéro.
    expect(numeroPlace.y_mm - 18).toBeGreaterThanOrEqual((4 * 15) / 21);
    expect(numeroPlace.x_mm).toBeCloseTo(1);
  }
});

it.each([...ALPHABET_CODE].map((signe) => signe.repeat(8)).concat(codes(200)))('%s : 21 modules', (code) => {
  const trace = dessinerQr(code);
  const [xs, ys] = [/M(\d+)/g, /M\d+ (\d+)/g].map((forme) => [...trace.matchAll(forme)].map(([, n]) => Number(n)));
  const droites = [...trace.matchAll(/M(\d+) \d+h(\d+)/g)].map(([, x, l]) => Number(x) + Number(l));
  // Les trois repères touchent les bords : ils donnent la taille exacte.
  expect([Math.min(...xs), Math.max(...droites), Math.min(...ys), Math.max(...ys) + 1]).toEqual([0, MODULES_QR, 0, MODULES_QR]);
  expect(MODULES_QR).toBe(21);
});

it('code mal formé : aucune étiquette, plutôt qu’une étiquette illisible à vie', () => {
  expect(() => creerPlanche([{ code: 'COURT', numero: 'B-01' }], TEXTES)).toThrow(/invalide/);
});

it('deux batteries au même numéro : deux étiquettes, deux codes', () => {
  const [a, b] = codes(2);
  const [page] = lirePlanche(creerPlanche([{ code: a, numero: 'B-01' }, { code: b, numero: 'B-01' }], TEXTES));
  expect(page.map(({ contenu, numero }) => [lireContenuQr(contenu!), numero])).toEqual([[a, 'B-01'], [b, 'B-01']]);
});

it.each(['<b>&"\'</b>', '</div><b>', '<script>', '&amp;', '<!--', '"><svg>', 'É-01 🔋'])(
  'numéro %s : imprimé tel quel, la page reste entière',
  (numero) => {
    const [a, b] = codes(2);
    const html = creerPlanche([{ code: a, numero }, { code: b, numero: 'B-02' }], TEXTES);
    const [page] = lirePlanche(html);
    expect(page.map((e) => e.numero)).toEqual([numero, 'B-02']);
    expect(page.map((e) => lireContenuQr(e.contenu!))).toEqual([a, b]);
    expect(html).not.toMatch(/<(script|b>|!--)|"><svg>/);
    expect(html.match(/<\/section>/g)).toHaveLength(1);
  },
);

it('échappe les cinq signes du HTML', () => {
  expect(echapperHtml(`a&b<c>d"e'f`)).toBe('a&amp;b&lt;c&gt;d&quot;e&#39;f');
});

it('cotes de la maquette : 90 étiquettes centrées dans la page, trait de contrôle de 50 mm sur chaque page', () => {
  const { page, etiquette, marge_gauche_mm } = PLANCHE_QR;
  expect(ETIQUETTES_PAR_PAGE).toBe(90);
  expect(placeEtiquette(0)).toEqual({ x_mm: 10.5, y_mm: 24 });
  const { x_mm, y_mm } = placeEtiquette(89);
  expect(page.largeur_mm - (x_mm + etiquette.largeur_mm)).toBeCloseTo(marge_gauche_mm);
  expect(y_mm + etiquette.hauteur_mm).toBeLessThan(290);
  const html = creerPlanche(etiquettes(91), TEXTES);
  const traits = [...html.matchAll(/<path d="M(\S+) 10h0\.3v2h(\S+?)v-2h0\.3v2\.3H(\S+?)z"/g)];
  expect(traits).toHaveLength(2);
  for (const [, gauche, milieu, retour] of traits) {
    expect(Number(milieu) + 0.6).toBeCloseTo(50);
    expect(retour).toBe(gauche);
  }
  expect(html.match(/<p class="tete">Titre<br>Découpe<\/p>/g)).toHaveLength(2);
  expect(html.match(/<p class="trait">Trait<\/p>/g)).toHaveLength(2);
});

it('noir sur blanc, et rien à télécharger', () => {
  const html = creerPlanche(etiquettes(3), TEXTES);
  expect(html).toContain('background:#fff;color:#000');
  expect(html).not.toMatch(/https?:|url\(|<img|<link|@import/);
});

it('propose les bonnes et celles à surveiller, par numéro ; compte les autres', () => {
  const batterie = (numero: string, etat: EtatBatterie) => ({ numero, etat });
  const parc = [batterie('B-10', 'bonne'), batterie('B-3', 'gonflee'), batterie('B-9', 'a_surveiller'), batterie('B-1', 'retiree')];
  const { proposees, masquees } = batteriesAProposer(parc);
  expect(proposees.map(({ numero }) => numero)).toEqual(['B-9', 'B-10']);
  expect(masquees).toBe(2);
  expect(parc[0].numero).toBe('B-10');
});

it('B-1, B-2, B-9, B-10 ; même numéro : la plus ancienne d’abord, quel que soit l’ordre reçu des autres', () => {
  const parc = ['B-10', 'B-2', 'B-9', 'B-1', 'B-2'].map((numero, id) => ({ id, numero, etat: 'bonne' as const }));
  expect(batteriesAProposer(parc).proposees.map(({ id, numero }) => [numero, id])).toEqual([['B-1', 3], ['B-2', 1], ['B-2', 4], ['B-9', 2], ['B-10', 0]]);
});

it('numéros longs qui se ressemblent : chaque code redonne sa batterie, la fin de son numéro dessous', () => {
  const demandees = codes(20).map((code, i) => ({ code, numero: `CNHL MiniStar ${String(i + 1).padStart(2, '0')}` }));
  const [page] = lirePlanche(creerPlanche(demandees, TEXTES));
  expect(page.map(({ contenu }) => lireContenuQr(contenu!))).toEqual(demandees.map(({ code }) => code));
  page.forEach(({ numero }, i) => expect(numero).toMatch(new RegExp(`^CN.*….*${demandees[i].numero.slice(-2)}$`)));
});

it('police du téléphone plus large que prévu : la fin du numéro ne rétrécit jamais', () => {
  const html = creerPlanche([{ code: codes(1)[0], numero: 'CNHL MiniStar 08' }], TEXTES);
  expect(html).toMatch(/<span>CN.*<\/span><span class="fin">.*08<\/span><\/div>/);
  expect(html).toContain('.numero .fin{flex:none}');
});
