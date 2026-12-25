/**
 * Ticket 040 (décision du PO, 2026-12-25) : sous 2 pouces, temps par le repli même avec un tableau ;
 * à partir de 2 pouces, le haut du tableau monte jusqu'à la valeur centrale du repli.
 * Vols publiés : chiffres déjà notés dans docs/sources.md, à relire par une personne.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { courantStationnaire } from '@/domaine/calcul/courant';
import { tempsVol } from '@/domaine/calcul/temps-vol';
import type { BuildResolu } from '@/domaine/modele/build';
import type { CaracteristiquesHelice, PieceMoteur, TableauPoussee } from '@/domaine/modele/piece';
import { FACTEURS_STYLE_VOL, HELICE_WHOOP_SOUS_PO, type StyleVol } from '@/domaine/parametres';
import { i18n } from '@/i18n';

import { helice, moteur } from '../jeux/builds';

const STYLES = Object.keys(FACTEURS_STYLE_VOL) as StyleVol[];

/** Quad d'un poids total donné : tout est dans le châssis, sauf 0,1 g par pièce ou par lot de quatre. */
function quad(poids_g: number, s: number, capacite_mah: number, dimensions: CaracteristiquesHelice, poussee?: readonly TableauPoussee[]): BuildResolu {
  return {
    id: 'q', nom: 'Quad',
    lignes: [
      { role: 'chassis', quantite: 1, piece: { id: 'c', categorie: 'chassis', nom: 'Châssis', poids_g: poids_g - 0.4, caracteristiques: {} } },
      { role: 'fc', quantite: 1, piece: { id: 'f', categorie: 'fc', nom: 'AIO', poids_g: 0.1, caracteristiques: {} } },
      { role: 'moteur', quantite: 4, piece: { ...moteur(poussee), poids_g: 0.025 } },
      { role: 'helice', quantite: 4, piece: { ...helice(), poids_g: 0.025, caracteristiques: dimensions } },
      { role: 'batterie', quantite: 1, piece: { id: 'b', categorie: 'batterie', nom: 'Lipo', poids_g: 0.1, caracteristiques: { s, capacite_mah } } },
    ],
  };
}

const MOTEURS = chargerCatalogue().pieces.flatMap((p): PieceMoteur[] => (p.categorie === 'moteur' ? [p] : []));
const TABLEAUX = MOTEURS.flatMap((m) => (m.caracteristiques.poussee ?? []).map((t) => ({ nom: `${m.id}, ${t.s}S, ${t.helice.diametre_po} × ${t.helice.pas_po} × ${t.helice.pales}`, t })));
function essai(id: string, diametre_po: number, pas_po: number): TableauPoussee {
  const t = MOTEURS.find((m) => m.id === id)?.caracteristiques.poussee?.find((p) => p.helice.diametre_po === diametre_po && p.helice.pas_po === pas_po);
  if (!t) throw new Error(`Essai absent du catalogue : ${id}`);
  return t;
}
const T0702 = essai('moteur-betafpv-0702-ii-30000kv', 1.2, 1.9);
const J40 = essai('moteur-axisflying-af2207-5-1960kv', 5.1, 4);
// Mesures publiées pour le XING2 2207 Black 2050KV, retirées du catalogue (041-8) : elles servent ici d'exemple de calcul.
const XING2: TableauPoussee = {
  helice: { diametre_po: 5.1, pas_po: 3.6, pales: 3 }, s: 6, tension_v: 23.51,
  points: [
    { gaz_pct: 50, poussee_g: 977, courant_a: 9.96 }, { gaz_pct: 60, poussee_g: 1338, courant_a: 17.02 },
    { gaz_pct: 70, poussee_g: 1481, courant_a: 24.86 }, { gaz_pct: 80, poussee_g: 1783, courant_a: 34.58 },
    { gaz_pct: 90, poussee_g: 1928, courant_a: 41.28 }, { gaz_pct: 100, poussee_g: 2108, courant_a: 49.48 },
  ],
};

const arrondi = (n: number | undefined) => Math.round((n ?? NaN) * 100) / 100;
const chiffres = ({ valeur, fourchette_min }: ReturnType<typeof tempsVol>) => [valeur, fourchette_min?.basse, fourchette_min?.haute].map(arrondi);

describe('exemples du PO, freestyle', () => {
  it.each([
    ['Air65', 25, 300, [3.55, 1.78, 5.33]],
    ['Mobula6 HDZero', 31.5, 300, [2.82, 1.41, 4.23]],
    ['Mobula6', 27.2, 300, [3.26, 1.63, 4.9]],
    ['Air75', 33.5, 450, [3.98, 1.99, 5.96]],
    ['Mobula6 2024', 25.4, 300, [3.5, 1.75, 5.24]],
  ])('%s : même temps avec ou sans tableau', (_nom, poids_g, capacite_mah, attendu) => {
    const avec = tempsVol(quad(poids_g, 1, capacite_mah, T0702.helice, [T0702]), 'freestyle');
    expect(courantStationnaire(quad(poids_g, 1, capacite_mah, T0702.helice, [T0702])).lecture).toBe('dans_tableau');
    expect(avec).toMatchObject({ qualite: 'tres_approximative', manquants: [], explication: { cle: 'cal.temps_vol.petite_helice', parametres: { diametre_po: 2, puissance_w_kg: 600 } } });
    // Au plus 0,006 d'écart : le PO arrondit à deux décimales.
    chiffres(avec).forEach((n, i) => expect(Math.abs(n - attendu[i])).toBeLessThan(0.006));
    expect(tempsVol(quad(poids_g, 1, capacite_mah, T0702.helice), 'freestyle')).toEqual(avec);
  });

  // Vols publiés, en minutes : la fourchette les contient, à 0,04 min près pour les 6 min de l'Air75.
  it.each([
    ['Mobula6 HDZero', 31.5, 300, 2.75, 2.75], ['Air65', 25, 300, 4, 4.5], ['Mobula6', 27.2, 300, 4.5, 4.5], ['Air75', 33.5, 450, 5.5, 6],
    ['Mobula6 2024 (fabricant)', 25.4, 300, 2, 2.5], ['Mobula6 Race HD (fabricant)', 27, 300, 2.5, 3],
  ])('%s : vol publié dans la fourchette', (_nom, poids_g, capacite_mah, court, long) => {
    const { fourchette_min } = tempsVol(quad(poids_g, 1, capacite_mah, T0702.helice, [T0702]), 'freestyle');
    expect(fourchette_min?.basse).toBeLessThanOrEqual(court);
    expect((fourchette_min?.haute ?? 0) + 0.05).toBeGreaterThanOrEqual(long);
  });

  it.each([
    ['AF2207.5, J40, 6S 1600', 718.1, 1600, J40, [2.16, 1.62, 4.75], 'tableau_incertain', 'tres_approximative'],
    ['AF2207.5, J40, 6S 1100', 698, 1100, J40, [1.53, 1.15, 3.36], 'tableau_incertain', 'tres_approximative'],
    ['XING2 Black 2050KV, 6S 1100', 685, 1100, XING2, [3.78, 2.84, 4.91], 'tableau', 'approchee'],
  ] as const)('%s', (_nom, poids_g, capacite_mah, t, attendu, texte, qualite) => {
    const temps = tempsVol(quad(poids_g, 6, capacite_mah, t.helice, [t]), 'freestyle');
    expect(chiffres(temps)).toEqual(attendu);
    expect(temps).toMatchObject({ qualite, manquants: [], explication: { cle: `cal.temps_vol.${texte}` } });
  });
});

describe('limites', () => {
  it('1,99 pouce : repli ; 2,00 pouces : tableau', () => {
    expect(HELICE_WHOOP_SOUS_PO).toBe(2);
    const cle = (diametre_po: number) => {
      const dimensions = { diametre_po, pas_po: 1.9, pales: 3 };
      return tempsVol(quad(25, 1, 300, dimensions, [{ ...T0702, helice: dimensions }]), 'freestyle').explication.cle;
    };
    expect(cle(1.99)).toBe('cal.temps_vol.petite_helice');
    expect(cle(2)).toBe('cal.temps_vol.tableau_incertain');
  });

  it('repli égal au haut du tableau : « tableau » ; à peine au-dessus : « incertain »', () => {
    // 888 g, soit 222 g par moteur, 6S 1000 mAh : repli 17,76 Wh ÷ (500 × 0,888) × 60 = 2,4 min.
    // Tableau à 2,875 A : 0,8 Ah ÷ (8 × 2,875) × 60 × 1,15 = 2,4 min aussi.
    const temps = (courant_a: number) => {
      const points = [[20, 222, courant_a], [100, 1500, 40]].map(([gaz_pct, poussee_g, a]) => ({ gaz_pct, poussee_g, courant_a: a }));
      return tempsVol(quad(888, 6, 1000, J40.helice, [{ helice: J40.helice, s: 6, points }]), 'freestyle');
    };
    expect(temps(2.875)).toMatchObject({ qualite: 'exacte', fourchette_min: { haute: 2.4 }, explication: { cle: 'cal.temps_vol.tableau' } });
    expect(temps(2.8751)).toMatchObject({ qualite: 'tres_approximative', fourchette_min: { haute: 2.4 }, explication: { cle: 'cal.temps_vol.tableau_incertain' } });
  });

  it.each([undefined, null, NaN, Infinity, 0, -1.2, '1.2', '', {}])('diamètre « %s » : repli annoncé et diamètre cité, tableau ou non', (diametre_po) => {
    const dimensions = { diametre_po, pas_po: 1.9, pales: 3 } as CaracteristiquesHelice;
    const temps = tempsVol(quad(25, 1, 300, dimensions, [T0702]), 'freestyle');
    expect(temps).toMatchObject({ qualite: 'tres_approximative', manquants: [{ role: 'helice', donnee: 'diametre_po' }], explication: { cle: 'cal.temps_vol.repli', parametres: { puissance_w_kg: 600 } } });
    expect(chiffres(temps)).toEqual([3.55, 1.78, 5.33]);
  });

  it('haut élargi, pas de l’hélice inconnu : la donnée manquante reste citée', () => {
    const temps = tempsVol(quad(718.1, 6, 1600, { diametre_po: 5.1, pales: 3 }, [J40]), 'freestyle');
    expect(temps).toMatchObject({ manquants: [{ role: 'helice', donnee: 'pas_po' }], explication: { cle: 'cal.temps_vol.tableau_incertain' } });
  });

  it('whoop trop lourd pour son tableau, ou courant inconnu : bloqué, jamais de repli', () => {
    const max_g = Math.max(...T0702.points.map((p) => p.poussee_g));
    const lourd = quad(max_g * 4 + 1, 1, 300, T0702.helice, [T0702]);
    expect(tempsVol(lourd, 'freestyle')).toMatchObject({ alerte: 'ne_vole_pas', qualite: 'manquante' });
    const saisie = tempsVol({ ...lourd, poussee_saisie_g: max_g * 2 }, 'freestyle');
    expect(saisie).toMatchObject({ qualite: 'manquante', explication: { cle: 'cal.temps_vol.au_dela_tableau' } });
    const sansCourantEnHaut = { ...T0702, points: T0702.points.map((p) => (p.gaz_pct === 100 ? { ...p, courant_a: NaN } : p)) };
    const inconnu = tempsVol(quad(max_g * 4 - 0.1, 1, 300, T0702.helice, [sansCourantEnHaut]), 'freestyle');
    expect(inconnu).toMatchObject({ qualite: 'manquante', explication: { cle: 'cal.temps_vol.courant_inconnu' } });
    for (const temps of [saisie, inconnu]) {
      expect(temps.valeur).toBeUndefined();
      expect(temps.fourchette_min).toBeUndefined();
    }
  });
});

describe('tout le catalogue : effet du poids', () => {
  const minutes = (t: TableauPoussee, poids_g: number, style: StyleVol) => {
    const temps = tempsVol({ ...quad(poids_g, t.s, 1000, t.helice, [t]), poussee_saisie_g: 1e6 }, style);
    return { cle: temps.explication.cle, n: [temps.valeur, temps.fourchette_min?.basse, temps.fourchette_min?.haute].map((x) => x ?? 0) };
  };
  const PAS = 1.01;
  const premier = (t: TableauPoussee) => 4 * Math.min(...t.points.map((p) => p.poussee_g));
  const dernier = (t: TableauPoussee) => 4 * Math.max(...t.points.map((p) => p.poussee_g));

  it('a des tableaux des deux côtés de 2 pouces', () => {
    const whoops = TABLEAUX.filter(({ t }) => t.helice.diametre_po < 2).length;
    expect(whoops).toBeGreaterThan(20);
    expect(TABLEAUX.length - whoops).toBeGreaterThan(20);
  });

  it.each(TABLEAUX)('$nom : ni remontée, ni saut', ({ t }) => {
    for (const style of STYLES) {
      const depart_g = Math.max(1, premier(t) / 10);
      let avant = minutes(t, depart_g, style);
      expect(avant.n[0]).toBeGreaterThan(0);
      for (let poids_g = depart_g * PAS; poids_g < dernier(t) * 1.1; poids_g *= PAS) {
        const apres = minutes(t, poids_g, style);
        if (apres.n.some((n, i) => n > avant.n[i])) {
          throw new Error(`Le temps remonte vers ${poids_g} g, ${style} : ${avant.n} puis ${apres.n}`);
        }
        if (apres.cle !== avant.cle && apres.n[0] > 0) {
          sansSaut(t, style, poids_g / PAS, poids_g, avant.cle);
        }
        avant = apres;
      }
      expect(avant.n).toEqual([0, 0, 0]); // au-delà du tableau : bloqué
      for (const { poussee_g } of t.points.filter((p) => p.poussee_g * 4 < dernier(t))) {
        const [sous, sur] = [1 - 1e-7, 1 + 1e-7].map((k) => minutes(t, poussee_g * 4 * k, style).n);
        // Le haut passe de + 30 à + 15 % à la première mesure (ticket 003) : il descend, jamais plus.
        const marche = poussee_g * 4 === premier(t) ? 1.3 / 1.15 : 1;
        [1, 1, marche].forEach((max, i) => {
          expect(sous[i] / sur[i]).toBeGreaterThan(1 - 1e-4);
          expect(sous[i] / sur[i]).toBeLessThan(max + 1e-4);
        });
      }
    }
  });

  /** Cherche par moitiés le poids où le texte change, puis compare les minutes juste avant et juste après. */
  function sansSaut(t: TableauPoussee, style: StyleVol, leger_g: number, lourd_g: number, cle: string) {
    let [a, b] = [leger_g, lourd_g];
    while (b / a - 1 > 1e-9) {
      const milieu = (a + b) / 2;
      if (minutes(t, milieu, style).cle === cle) a = milieu;
      else b = milieu;
    }
    if (Math.abs(a / premier(t) - 1) < 1e-6) return; // première mesure : vérifiée à part
    const [sous, sur] = [a, b].map((g) => minutes(t, g, style).n);
    sous.forEach((n, i) => expect(n / sur[i]).toBeCloseTo(1, 4));
  }
});

// Textes du PO, mot pour mot.
it('textes affichés', () => {
  const texte = ({ explication: { cle, parametres } }: ReturnType<typeof tempsVol>) => String(i18n.t(cle as never, parametres as never)).replace(/[\u00a0\u202f]/g, ' ');
  expect(texte(tempsVol(quad(25, 1, 300, T0702.helice, [T0702]), 'freestyle'))).toBe(
    `Estimation très approximative : avec une hélice de moins de 2 pouces, l'appli n'utilise pas le tableau de poussée du moteur, car il peut donner un temps très éloigné des vols réels. Elle compte 80 % des 300 mAh de la batterie et une puissance moyenne de 600 W par kilo, selon le style de vol. À poids et batterie égaux, changer de moteur ne change donc pas ce temps. Le vrai temps de vol peut être très différent.`,
  );
  expect(texte(tempsVol(quad(718.1, 6, 1600, J40.helice, [J40]), 'freestyle'))).toBe(
    `Estimation très approximative : deux calculs donnent des temps éloignés. Le premier part du tableau de poussée du moteur : 80 % des 1 600 mAh de la batterie ÷ courant moyen de 35,5 A (courant en vol stationnaire × 2 pour ce style de vol). Le second part du poids du quad et donne 4,7 min : c'est le haut de la fourchette. Rien ne dit lequel est le plus juste : prévois plutôt le bas. Le vent, la température, l'âge de la batterie, la vidéo et ton pilotage changent aussi le résultat.`,
  );
});
