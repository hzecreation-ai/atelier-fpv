/**
 * @jest-environment node
 *
 * Palier « non vérifié » de la décharge (ticket 062) : de 80 à moins de 100 % du courant des moteurs, sans jamais un
 * « ok » de plus. Moteur à 40 A, soit 160 A en tout ; batterie de 1 000 mAh, donc C = ampères.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import type { PieceCatalogueDe } from '@/catalogue/schema';
import { controlerDecharge } from '@/domaine/compatibilite/electrique';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';
import type { BuildPret } from '@/pieces';
import { compterControles } from '@/ui/builds/comparaison';
import { preparerCompatibilite } from '@/ui/builds/compatibilite';
import { compterNiveaux } from '@/ui/quads/controles';

import { avecBatteries, avecTailles, buildCompatible } from '../jeux/compatibilite';

type Modifs = NonNullable<Parameters<typeof buildCompatible>[0]>;
const avec = (a: number, { batterie, ...modifs }: Modifs = {}) =>
  buildCompatible({ ...modifs, batterie: { capacite_mah: 1000, c: a, ...batterie } });
const reponse = (build: BuildResolu) => {
  const { niveau, message } = controlerDecharge(build);
  return `${niveau} ${message.cle.replace('cal.decharge.', '')}`;
};
const PROCHE = 'non_verifie proche';
const ORANGE = 'orange insuffisante';
/** Courant de la fiche, 40 A, au lieu de l'essai. */
const FICHE = { courant_max_a: 40, poussee: undefined };

describe('bornes', () => {
  it.each([[160, 'ok ok'], [159.999, PROCHE], [159, PROCHE], [128, PROCHE], [127.999, ORANGE], [127, ORANGE]])('%s A pour 160 A : %s', (a, attendu) => {
    expect(reponse(avec(a))).toBe(attendu);
  });

  it('exactes malgré le bruit des décimales, pour tous les courants au centième', () => {
    const faux: unknown[] = [];
    let compares = 0;
    for (let centiemes = 1; centiemes <= 6000; centiemes += 7) {
      const moteur = { ...FICHE, courant_max_a: centiemes / 100 };
      // 4 × 80 % × centièmes, en millièmes d'ampère ; capacité et C inversés pour varier le bruit.
      for (const [part, sous, dessus] of [[32, ORANGE, PROCHE], [40, PROCHE, 'ok ok']] as const) {
        for (const [ecart, attendu] of [[0, dessus], [-1, sous]] as const) {
          const milliemes = part * centiemes + ecart;
          const obtenu = reponse(buildCompatible({ moteur, batterie: { capacite_mah: milliemes, c: 1 } }));
          compares += 1;
          if (obtenu !== attendu) faux.push([centiemes, part, ecart, obtenu]);
        }
      }
    }
    expect(faux).toEqual([]);
    expect(compares).toBeGreaterThan(3000);
  });

  it('le message a les chiffres du montage, sans donnée manquante', () => {
    expect(controlerDecharge(avec(150))).toEqual({
      niveau: 'non_verifie', complements: [],
      message: { cle: 'cal.decharge.proche', parametres: { batterie_a: 150, moteurs_a: 160, capacite_mah: 1000, c: 150, nombre: 4 } },
    });
  });
});

describe('type de batterie, taille d’hélice', () => {
  it.each([['lihv', PROCHE], [undefined, PROCHE], ['inconnue', PROCHE], ['li_ion', 'orange insuffisante_li_ion']])('%s à 159 A : %s', (chimie, attendu) => {
    expect(reponse(avec(159, { batterie: { chimie } }))).toBe(attendu);
  });

  it.each([[2, PROCHE], [1.99, ORANGE], [1.6, ORANGE], [undefined, ORANGE], [Number.NaN, ORANGE]])('hélice de %s pouces à 159 A : %s', (diametre_po, attendu) => {
    expect(reponse(avec(159, { helice: { diametre_po }, moteur: FICHE }))).toBe(attendu);
  });
});

describe('courant trop peu sûr pour un « ok » : l’orange reste à 159 A', () => {
  const taille = (a: number, moteur: string[]) => avecTailles(avec(a, { moteur: FICHE }), { moteur });

  it('témoin : même courant de fiche, sans autre doute', () => {
    expect([reponse(avec(159, { moteur: FICHE })), reponse(taille(159, ['5po']))]).toEqual([PROCHE, PROCHE]);
  });

  it.each<[string, (a: number) => BuildResolu]>([
    ['simple minimum', (a) => avec(a, { moteur: { ...FICHE, s_max: 4 } })],
    ['S inconnu', (a) => avec(a, { moteur: FICHE, batterie: { s: undefined } })],
    ['hélice absente', (a) => avec(a, { moteur: FICHE, helice: null })],
    ['hélice trop grande', (a) => taille(a, ['3po'])],
    ['hélice impossible à comparer', (a) => avec(a, { moteur: { courant_max_a: 40 }, helice: { diametre_po: 5, pas_po: undefined } })],
    ['nombre de pales inconnu', (a) => avec(a, { moteur: FICHE, helice: { pales: undefined } })],
    ['hélice de vol 3D', (a) => avec(a, { moteur: { courant_max_a: 40 }, helice: { profil_3d: true } })],
    ['essai illisible', (a) => avec(a, { moteur: { courant_max_a: 40, poussee: [{}] } })],
  ])('%s', (_nom, build) => {
    expect(reponse(build(159))).toBe(ORANGE);
    // Le même doute refuse le « ok » : c'est bien lui qui écarte le palier.
    expect(controlerDecharge(build(160)).niveau).toBe('non_verifie');
  });

  it('courant prudent de l’hélice (BUG-007) : le palier commence à 80 % de ce courant', () => {
    // Une pale de plus que l'essai : 40 × 1,2 = 48 A, donc 192 A, dont 80 % = 153,6 A.
    const pales = (a: number, n: number) => reponse(avec(a, { moteur: { courant_max_a: 40 }, helice: { pales: n } }));
    expect([pales(159, 4), pales(153.6, 4), pales(153.5, 4)]).toEqual([PROCHE, PROCHE, ORANGE]);
    expect(pales(159, 5)).toBe(ORANGE); // 57,6 A : 184,3 A demandés
  });
});

it('remarque sur le courant : taille inconnue du moteur dite comme pour un « ok », pas en orange', () => {
  const cles = (build: BuildResolu) => controlerDecharge(build).complements?.map((c) => c.cle);
  for (const a of [160, 159]) expect(cles(avec(a, { moteur: FICHE }))).toEqual(['cal.esc.source_fiche_sans_taille']);
  expect(cles(avec(127, { moteur: FICHE }))).toEqual(['cal.esc.source_fiche']);
  expect(cles(avecTailles(avec(159, { moteur: FICHE }), { moteur: ['5po'] }))).toEqual(['cal.esc.source_fiche']);
});

it('plusieurs batteries : inchangé', () => {
  expect(controlerDecharge(avecBatteries(2, { batterie: { capacite_mah: 1000, c: 150 } })).message.cle).toBe('cal.batteries.non_verifie');
});

it('compté non vérifié, jamais OK, dans les résultats, le résumé, la comparaison et la validation en quad', () => {
  const pret = (build: BuildResolu) => ({ build, lignes: build.lignes, introuvables: [], pousseeAVerifier: false }) as unknown as BuildPret;
  const compatibilite = preparerCompatibilite(pret(avec(159)));
  expect(compatibilite.lignes.map((l) => [l.controle, l.niveau])).toEqual([['decharge', 'non_verifie']]);
  expect([compatibilite.enAttente.length, compatibilite.ok.length]).toEqual([0, 7]);
  const UN = [{ niveau: 'non_verifie', nombre: 1 }];
  expect([compatibilite.rappel, compterControles(compatibilite), compterNiveaux(pret(avec(159)))]).toEqual([UN[0], UN, UN]);
  // Témoin : l'orange se compte toujours comme une alerte.
  expect(compterNiveaux(pret(avec(127)))).toEqual([{ niveau: 'orange', nombre: 1 }]);
});

it('catalogue : jamais « ok » sous 100 %, jamais « proche » hors du palier', () => {
  const { pieces } = chargerCatalogue();
  const de = <C extends 'moteur' | 'helice' | 'batterie'>(categorie: C) => pieces.filter((p) => p.categorie === categorie) as PieceCatalogueDe<C>[];
  const helices = de('helice');
  const batteries = [...new Map(de('batterie').map((b) => [JSON.stringify([b.classes, b.caracteristiques]), b])).values()];
  const comptes: Record<string, number> = {};
  const faux: string[] = [];
  for (const moteur of de('moteur')) {
    const memeTaille = (p: { classes: readonly string[] }) => p.classes.some((classe) => (moteur.classes as readonly string[]).includes(classe));
    // Deux hélices par moteur suffisent ici : tout le catalogue a été comparé à l'ancienne règle, voir la fiche.
    const choisies = helices.filter(memeTaille);
    for (const helice of [choisies[0], choisies[choisies.length - 1]]) {
      for (const batterie of batteries.filter(memeTaille)) {
        const lignes = [moteur, helice, batterie].map((piece) => ({ role: piece.categorie, quantite: 1, piece }) as LigneBuild);
        const { niveau, message } = controlerDecharge({ id: 'b', nom: 'b', lignes });
        const { batterie_a, moteurs_a } = message.parametres as Record<string, number>;
        const part = batterie_a / moteurs_a;
        const cas = `${niveau} ${message.cle}`;
        comptes[cas] = (comptes[cas] ?? 0) + 1;
        const petite = !((helice.caracteristiques.diametre_po ?? 0) >= 2);
        const liIon = batterie.caracteristiques.chimie === 'li_ion';
        if (niveau === 'ok' && !(part >= 1)) faux.push(`${cas} ${moteur.id} ${batterie.id}`);
        if (message.cle === 'cal.decharge.proche' && (niveau !== 'non_verifie' || !(part >= 0.8 && part < 1) || petite || liIon)) {
          faux.push(`${cas} ${moteur.id} ${batterie.id}`);
        }
      }
    }
  }
  expect(faux).toEqual([]);
  for (const cas of ['ok cal.decharge.ok', 'non_verifie cal.decharge.proche', 'orange cal.decharge.insuffisante']) {
    expect([cas, comptes[cas] > 100]).toEqual([cas, true]);
  }
});
