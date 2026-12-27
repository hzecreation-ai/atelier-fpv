/**
 * @jest-environment node
 *
 * Taux maximal publié d'une batterie (065) : il ne sert qu'à alerter, jamais à rassurer. La règle est réécrite ici à
 * part, sans `controlerDecharge`, puis comparée sur chaque batterie concernée et chaque moteur du catalogue.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import type { PieceCatalogueDe } from '@/catalogue/schema';
import { courantMaxMoteur } from '@/domaine/calcul/courant-max';
import { courantPrudent } from '@/domaine/calcul/courant-prudent';
import { controlerDecharge } from '@/domaine/compatibilite/electrique';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';

import { avecBatteries, buildCompatible, NOMBRES_ILLISIBLES } from '../jeux/compatibilite';

type Batterie = PieceCatalogueDe<'batterie'>;
const { pieces, pieceParId } = chargerCatalogue();
const BATTERIES = pieces.filter((p): p is Batterie => p.categorie === 'batterie');
const AVEC_MAX = BATTERIES.filter((p) => p.caracteristiques.c_max !== undefined);
const monter = (...liste: object[]) =>
  ({ id: 'b', nom: 'b', lignes: liste.map((piece) => ({ role: (piece as { categorie: string }).categorie, quantite: 1, piece }) as LigneBuild) }) as BuildResolu;
const reponse = (build: BuildResolu) => {
  const { niveau, message, complements = [], manquants = [] } = controlerDecharge(build);
  return { niveau, cle: message.cle, complements: complements.map((c) => c.cle), manquants: manquants.map((m) => `${m.role} ${m.donnee}`) };
};
const NON_VERIFIE = { niveau: 'non_verifie', cle: 'cal.decharge.non_verifie', complements: [], manquants: ['batterie c'] };

describe('moteur à 40 A, soit 160 A en tout, batterie de 1 000 mAh', () => {
  /** Courant de l'essai : aucune remarque sur sa source. */
  const avec = (batterie: object, modifs: object = {}) => buildCompatible({ ...modifs, batterie: { capacite_mah: 1000, c: undefined, ...batterie } });
  const orange = (cle: string, ...suite: string[]) => ({ niveau: 'orange', cle, complements: ['cal.decharge.taux_max', ...suite], manquants: ['batterie c'] });

  it.each([1, 127, 127.9])('lipo, %sC au plus : orange, avec la remarque', (c_max) => {
    expect(reponse(avec({ c_max }))).toEqual(orange('cal.decharge.insuffisante'));
  });

  it.each([128, 159, 160, 250, 1e6])('lipo, %sC au plus : « non vérifié », texte d’aujourd’hui, taux demandé', (c_max) => {
    expect(reponse(avec({ c_max }))).toEqual(NON_VERIFIE);
    expect(controlerDecharge(avec({ c_max }))).toEqual(controlerDecharge(avec({})));
  });

  it('Li-ion : orange à 159C, « non vérifié » à 160C', () => {
    expect(reponse(avec({ c_max: 159, chimie: 'li_ion' }))).toEqual(orange('cal.decharge.insuffisante_li_ion'));
    expect(reponse(avec({ c_max: 160, chimie: 'li_ion' }))).toEqual(NON_VERIFIE);
  });

  it('hélice de moins de 2 pouces : orange à 159C, remarque avant celle sur le courant', () => {
    const petite = { helice: { diametre_po: 1.99 }, moteur: { courant_max_a: 40, poussee: undefined } };
    expect(reponse(avec({ c_max: 159 }, petite))).toEqual(orange('cal.decharge.insuffisante', 'cal.esc.source_fiche'));
    expect(reponse(avec({ c_max: 160 }, petite))).toEqual(NON_VERIFIE);
  });

  it('hélice plus gourmande que l’essai : le « non vérifié » dit seulement que le taux manque', () => {
    const gourmande = { moteur: { courant_max_a: 40 }, helice: { pales: 4 } };
    expect(reponse(avec({ c: 170 }, gourmande)).cle).toBe('cal.decharge.non_verifie_helice');
    expect(reponse(avec({ c_max: 170 }, gourmande))).toEqual(NON_VERIFIE);
  });

  it.each([60, 127, 150, 200])('taux continu connu, %sC : le maximum est ignoré, qu’il soit plus haut ou plus bas', (c) => {
    for (const c_max of [1, 250]) expect(controlerDecharge(avec({ c, c_max }))).toEqual(controlerDecharge(avec({ c })));
  });

  it('plusieurs batteries, capacité ou courant absents : comme sans maximum', () => {
    const sans = { capacite_mah: 1000, c: undefined };
    const builds = (batterie: object) => [
      avecBatteries(2, { batterie }), buildCompatible({ batterie: { ...batterie, capacite_mah: undefined } }),
      buildCompatible({ batterie, moteur: { courant_max_a: undefined, poussee: undefined } }), buildCompatible({ batterie, moteur: null }),
    ];
    expect(builds({ ...sans, c_max: 50 }).map(controlerDecharge)).toEqual(builds(sans).map(controlerDecharge));
  });

  it.each(NOMBRES_ILLISIBLES)('maximum %s : comme sans maximum', (_cas, c_max) => {
    expect(controlerDecharge(avec({ c_max }))).toEqual(controlerDecharge(avec({})));
  });
});

it('R-Line V5 4S 850 pour 160 A demandés : orange, avec 127,5 A et 150C', () => {
  const build = buildCompatible({ moteur: { courant_max_a: 40, poussee: undefined } });
  const lignes = build.lignes.map((l) => (l.role === 'batterie' ? { ...l, piece: pieceParId('batterie-tattu-r-line-v5-4s-850-150c') } : l));
  expect(controlerDecharge({ ...build, lignes } as BuildResolu)).toMatchObject({
    niveau: 'orange', message: { cle: 'cal.decharge.insuffisante', parametres: { batterie_a: 127.5, moteurs_a: 160, capacite_mah: 850, c: 150 } },
  });
});

/** Le tableau « Résultat » de la fiche, réécrit : orange, ou « non vérifié » pour tout le reste. */
function attendu(build: BuildResolu, { capacite_mah, chimie }: Batterie['caracteristiques'], c: number, diametre_po = 0): 'orange' | 'non_verifie' {
  const moteur = courantMaxMoteur(build);
  if (!moteur || !capacite_mah) return 'non_verifie';
  const milliemes = (a: number) => Math.round(a * 1e6);
  const annonce = milliemes((capacite_mah * c) / 1000);
  const demande = 4 * moteur.courant_a;
  if (annonce >= milliemes(demande)) return 'non_verifie';
  if (annonce < milliemes(0.8 * demande) || chimie === 'li_ion' || diametre_po < 2 || !moteur.okPossible) return 'orange';
  if (moteur.source !== 'fiche') return 'non_verifie';
  // Hélice que l'appli ne sait pas comparer aux essais (courant infini), ou trop gourmande pour les 80 %.
  const { courant_a, pasSuppose } = courantPrudent(build, moteur.courant_a);
  return pasSuppose || annonce < milliemes(0.8 * 4 * courant_a) ? 'orange' : 'non_verifie';
}

it('catalogue : jamais « ok », orange si et seulement si le même taux, continu, donnerait orange', () => {
  const moteurs = pieces.filter((p) => p.categorie === 'moteur');
  const helices = pieces.filter((p): p is PieceCatalogueDe<'helice'> => p.categorie === 'helice');
  const vol3d = helices.find((h) => h.caracteristiques.profil_3d)!;
  const petites = helices.filter((h) => Number(h.caracteristiques.diametre_po) < 2);
  const comptes: Record<string, number> = {};
  const faux: string[] = [];
  AVEC_MAX.forEach((batterie, i) => {
    const { c_max, ...reste } = batterie.caracteristiques;
    const enContinu = { ...batterie, caracteristiques: { ...reste, c: c_max } };
    moteurs.forEach((moteur, j) => {
      // Une hélice de la taille du moteur, une petite, une au hasard du rang ; toutes passent au fil des montages.
      const siennes = helices.filter((h) => h.classes.some((k) => moteur.classes.includes(k)));
      const choisies = [siennes[(i + j) % siennes.length], petites[(i + j) % petites.length], helices[(7 * i + j) % helices.length], ...(j % 10 === 0 ? [vol3d] : [])];
      for (const helice of choisies) {
        const build = monter(moteur, helice, batterie);
        const { niveau, cle, complements, manquants } = reponse(build);
        const continu = controlerDecharge(monter(moteur, helice, enContinu)).niveau;
        comptes[`${continu} > ${niveau}`] = (comptes[`${continu} > ${niveau}`] ?? 0) + 1;
        const juste =
          niveau === attendu(build, reste, c_max!, helice.caracteristiques.diametre_po) &&
          (niveau === 'orange') === (continu === 'orange') &&
          manquants.includes('batterie c') &&
          (niveau === 'orange' ? complements[0] === 'cal.decharge.taux_max' : cle === 'cal.decharge.non_verifie' && complements.length === 0);
        if (!juste) faux.push(`${batterie.id} ${moteur.id} ${helice.id} : ${niveau}`);
      }
    });
  });
  expect(faux).toEqual([]);
  // Les trois cas sont vraiment rencontrés, et aucun autre n'existe : un « ok » ne sort jamais.
  expect(Object.keys(comptes).sort()).toEqual(['non_verifie > non_verifie', 'ok > non_verifie', 'orange > orange']);
  for (const nombre of Object.values(comptes)) expect(nombre).toBeGreaterThan(1000);
});

describe('données', () => {
  it('62 batteries avec un maximum : 23 « decharge_max », 39 « decharge_non_confirmee »', () => {
    const avecReserve = (code: 'decharge_max' | 'decharge_non_confirmee') => BATTERIES.filter((p) => p.source.reserves?.includes(code));
    expect(AVEC_MAX).toHaveLength(62);
    expect([avecReserve('decharge_max').length, avecReserve('decharge_non_confirmee').length]).toEqual([23, 39]);
    expect(avecReserve('decharge_max').every((p) => p.source.remarque?.includes('comme un maximum'))).toBe(true);
  });

  it('le maximum est celui de la remarque ; deux chiffres : le plus haut', () => {
    const DEUX_CHIFFRES: Record<string, string[]> = {
      'batterie-iflight-fullsend-6s-li-ion-4000': ['17,5', '10'], 'batterie-thefpv-the-battery-v3-6s-2000': ['100', '120'],
      // 100C sur la page, 120C dans son adresse : le plus haut (chef de projet, 2026-12-27).
      'batterie-thefpv-the-battery-v3-6s-1100': ['100', '120'],
    };
    for (const { id, caracteristiques, source } of AVEC_MAX) {
      const taux = (source.remarque ?? '').replace(/^.*?(?=Taux de décharge)/, '');
      const lus = id === 'batterie-auline-vtc6-6s-li-ion-3000'
        ? [/C maximal calculé : 30 A ÷ 3 Ah = (\d+)\.$/.exec(taux)?.[1]]
        : [...taux.matchAll(/(\d+(?:,\d+)?)C\b/g)].map(([, c]) => c);
      expect([id, lus]).toEqual([id, DEUX_CHIFFRES[id] ?? [lus[0]]]);
      const plusHaut = Math.max(...lus.map((c) => Number(c?.replace(',', '.'))));
      expect([id, caracteristiques.c_max]).toEqual([id, plusHaut]);
      // Un taux plus haut dans l'adresse de la page serait oublié.
      const adresse = [...(source.url ?? '').matchAll(/(\d+)c(?![a-z0-9])/gi)].map(([, c]) => Number(c));
      expect([id, Math.max(plusHaut, ...adresse)]).toEqual([id, plusHaut]);
    }
  });

  it('sept batteries sans aucun taux : rien de publié pour le pack', () => {
    const sans = BATTERIES.filter(({ caracteristiques: { c, c_max } }) => c === undefined && c_max === undefined);
    expect(sans.map((p) => p.id).sort()).toEqual([
      'batterie-cnhl-long-range-6s-li-ion-5000', 'batterie-cnhl-long-range-6s-li-ion-6350', 'batterie-dogcom-6s-li-ion-10000',
      'batterie-dogcom-6s-li-ion-8000', 'batterie-flywoo-explorer-6s-li-ion-3000', 'batterie-smc-hcl-rs-6s-1400', 'batterie-thefpv-the-battery-v3-6s-3000',
    ]);
  });
});
