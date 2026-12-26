/**
 * Ticket 038 : exemples du PO, calculés à la main, sur le temps de vol au-delà du tableau (règle 1),
 * les résultats non calculables (règle 2), les contrôles 4 et 8 quand une donnée manque (règles 3 et 4)
 * et le repli des whoops (règle 5).
 */
import { tempsVol } from '@/domaine/calcul/temps-vol';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { Controle } from '@/domaine/compatibilite/resultat';
import type { BuildResolu } from '@/domaine/modele/build';
import type { CategoriePiece } from '@/domaine/modele/piece';

import { buildAvecPiece, buildComplet, helice, moteur } from '../jeux/builds';
import { buildCompatible } from '../jeux/compatibilite';

/** Build d'exemple au poids total voulu (410 g sans le châssis) ; tableau : 600 g à 9 A, 1 650 g à 40 A. */
function pesant(poids_g: number, saisie_g?: number, sansTableau = false): BuildResolu {
  const { lignes } = buildAvecPiece('chassis', { poids_g: poids_g - 410 });
  const allege = sansTableau ? lignes.map((l) => (l.role === 'moteur' ? { ...l, piece: moteur() } : l)) : lignes;
  return buildComplet({ lignes: allege, poussee_saisie_g: saisie_g });
}

const SANS_CHIFFRE = { valeur: undefined, fourchette_min: undefined, qualite: 'manquante', manquants: [] };

describe('règle 1 : quad plus lourd que la poussée du tableau', () => {
  it('6 100 g, saisie 3 000 g : par le tableau', () => {
    // 1 525 g ; 9 + 925 ÷ 1 050 × 31 = 36,30952 A ; 1,04 ÷ (× 8) × 60
    const temps = tempsVol(pesant(6100, 3000), 'freestyle');
    expect(temps.valeur).toBeCloseTo(0.21482, 4);
    // Haut : repli, 23,088 Wh ÷ (500 W/kg × 6,1 kg) × 60 (ticket 040)
    expect(temps).toMatchObject({ qualite: 'tres_approximative', explication: { cle: 'cal.temps_vol.tableau_incertain' } });
    expect(temps.fourchette_min?.haute).toBeCloseTo(0.45419, 4);
  });

  it('poids ÷ 4 égal à la dernière mesure : par le tableau ; juste au-dessus : aucun chiffre', () => {
    // 40 A ; 1,04 ÷ 320 × 60
    expect(tempsVol(pesant(6600, 3000), 'freestyle').valeur).toBeCloseTo(0.195, 6);
    for (const poids_g of [6600.01, 6700]) {
      const temps = tempsVol(pesant(poids_g, 3000), 'freestyle');
      expect({ valeur: undefined, fourchette_min: undefined, ...temps }).toMatchObject({
        ...SANS_CHIFFRE, explication: { cle: 'cal.temps_vol.au_dela_tableau', parametres: { poussee_g: poids_g / 4, dernier_g: 1650 } },
      });
      expect(temps.alerte).toBeUndefined();
    }
  });

  it('« ne vole pas » passe avant, sans saisie ou avec une saisie trop faible', () => {
    expect(tempsVol(pesant(6700), 'freestyle')).toMatchObject({ alerte: 'ne_vole_pas', explication: { cle: 'cal.courant.ne_vole_pas' } });
    expect(tempsVol(pesant(6700, 1670), 'freestyle')).toMatchObject({ alerte: 'ne_vole_pas' });
  });

  it('sans tableau, ou tableau d’une seule mesure ou contradictoire : repli, inchangé', () => {
    // 23,088 Wh ÷ (500 W/kg × 6,7 kg) × 60
    const attendu = { qualite: 'tres_approximative', valeur: expect.closeTo(0.41352, 4) };
    expect(tempsVol(pesant(6700, 3000, true), 'freestyle')).toMatchObject(attendu);
    for (const points of [[[100, 1650, 40]], [[50, 600, 40], [100, 1650, 9]]]) {
      const abime = moteur([{ helice: { diametre_po: 5.1, pas_po: 3.6, pales: 3 }, s: 6, points: points.map(([gaz_pct, poussee_g, courant_a]) => ({ gaz_pct, poussee_g, courant_a })) }]);
      const build = pesant(6700, 3000);
      const lignes = build.lignes.map((l) => (l.role === 'moteur' ? { ...l, piece: abime } : l));
      expect(tempsVol({ ...build, lignes }, 'freestyle')).toMatchObject(attendu);
    }
  });

  it('le temps ne remonte jamais quand le poids augmente', () => {
    let precedent = Infinity;
    let sansChiffre = 0;
    for (let poids_g = 420; poids_g <= 13000; poids_g += 10) {
      const { valeur } = tempsVol(pesant(poids_g, 3000), 'freestyle');
      sansChiffre += valeur === undefined ? 1 : 0;
      expect(valeur ?? 0).toBeLessThanOrEqual(precedent);
      precedent = valeur ?? 0;
    }
    expect(sansChiffre).toBe(640); // de 6 610 à 13 000 g
  });
});

describe('règle 2 : résultat non calculable, avec le tableau comme avec le repli', () => {
  it.each<[string, CategoriePiece, object]>([
    ['capacité démesurée', 'batterie', { caracteristiques: { s: 6, capacite_mah: 1e305 } }],
    ['capacité infime, arrondie à zéro', 'batterie', { caracteristiques: { s: 6, capacite_mah: 1e-6 } }],
    ['poids démesuré', 'chassis', { poids_g: 1e305 }],
  ])('%s', (_cas, role, modifs) => {
    const build = buildAvecPiece(role, modifs);
    const sansTableau = { ...build, lignes: build.lignes.map((l) => (l.role === 'moteur' ? { ...l, piece: moteur() } : l)) };
    for (const b of [build, sansTableau]) {
      expect({ valeur: undefined, fourchette_min: undefined, ...tempsVol(b, 'freestyle') }).toEqual({
        ...SANS_CHIFFRE, explication: { cle: 'cal.temps_vol.non_calculable', parametres: {} },
      });
    }
  });

  it('seule la borne basse arrondie à zéro : aucun chiffre non plus', () => {
    // Facteur de correction qui place la valeur à 0,0000006 min : arrondie à 0,000001, et le bas à 0.
    const { valeur = NaN } = tempsVol(buildComplet(), 'freestyle');
    expect(tempsVol(buildComplet(), 'freestyle', 6e-7 / valeur).explication.cle).toBe('cal.temps_vol.non_calculable');
  });
});

describe('règle 6 : courant inconnu dans le haut du tableau', () => {
  /** Tableau de la revue ; `milieu_a` : courant à 1 200 g. */
  function build(poids_g: number, saisie_g?: number, milieu_a = 25): BuildResolu {
    const points = [[50, 600, 9], [75, 1200, milieu_a], [100, 1650, NaN]].map(([gaz_pct, poussee_g, courant_a]) => ({ gaz_pct, poussee_g, courant_a }));
    const piece = moteur([{ helice: { diametre_po: 5.1, pas_po: 3.6, pales: 3 }, s: 6, points }]);
    const pese = pesant(poids_g, saisie_g);
    return { ...pese, lignes: pese.lignes.map((l) => (l.role === 'moteur' ? { ...l, piece } : l)) };
  }

  it.each([[4000, 0.397], [4800, 0.312]])('%s g : par le tableau, %s min', (poids_g, minutes) => {
    expect(tempsVol(build(poids_g), 'freestyle').valeur).toBeCloseTo(minutes, 3);
  });

  it.each([[4801, undefined], [4810, undefined], [4810, 3000], [6600, undefined], [6600, 3000]])('%s g, saisie %s : aucun chiffre, courant cité', (poids_g, saisie_g) => {
    expect({ valeur: undefined, fourchette_min: undefined, ...tempsVol(build(poids_g, saisie_g), 'freestyle') }).toMatchObject({
      ...SANS_CHIFFRE, manquants: [{ role: 'moteur', donnee: 'courant_a', nom: 'Moteur 2207' }],
      explication: { cle: 'cal.temps_vol.courant_inconnu', parametres: { poussee_g: poids_g / 4, dernier_g: 1200 } },
    });
  });

  it('6 610 g : « ne vole pas » d’abord, puis « au-delà du tableau » avec une saisie', () => {
    expect(tempsVol(build(6610), 'freestyle').alerte).toBe('ne_vole_pas');
    expect(tempsVol(build(6610, 3000), 'freestyle').explication.cle).toBe('cal.temps_vol.au_dela_tableau');
  });

  it('une seule mesure complète : repli, inchangé', () => {
    expect(tempsVol(build(4810, undefined, NaN), 'freestyle')).toMatchObject({ qualite: 'tres_approximative', valeur: expect.closeTo(0.576, 3) });
  });
});

type Modifs = NonNullable<Parameters<typeof buildCompatible>[0]>;
function controler(controle: Controle, modifs: Modifs) {
  const resultat = controlerCompatibilite(buildCompatible(modifs)).find((r) => r.controle === controle);
  if (!resultat) {
    throw new Error(`Contrôle absent : ${controle}`);
  }
  return resultat;
}
const FICHE = [{ cle: 'cal.esc.source_fiche' }];
/** « ok » d'un moteur sans essai utilisable ni taille annoncée (BUG-023). */
const SANS_TAILLE = 'cal.esc.source_fiche_sans_taille';

describe('règle 3 : S de la batterie inconnu', () => {
  const fiche = (courant_max_a: number, esc_a: number, batterie: object | null, s_max = 6): Modifs => ({
    moteur: { courant_max_a, s_max, poussee: undefined }, esc: { courant_continu_a: esc_a }, batterie,
  });

  it.each([undefined, null, NaN, 0, 4.5, '6'])('contrôle 4, S « %s »', (s) => {
    expect(controler('esc', fiche(40, 35, { s }))).toMatchObject({ niveau: 'rouge', complements: FICHE });
    expect(controler('esc', fiche(40, 45, { s }))).toMatchObject({ niveau: 'orange', complements: FICHE });
    expect(controler('esc', fiche(40, 60, { s }, 4))).toEqual({
      controle: 'esc', niveau: 'non_verifie', message: { cle: 'cal.esc.non_verifie_s', parametres: {} }, complements: [],
      manquants: [{ role: 'batterie', donnee: 's', nom: 'Lipo 6S' }],
    });
  });

  it('contrôle 4, sans batterie : la pièce est citée ; avec une 4S : ok, inchangé', () => {
    expect(controler('esc', fiche(40, 60, null, 4))).toMatchObject({
      niveau: 'non_verifie', message: { cle: 'cal.esc.non_verifie_s' }, manquants: [{ role: 'batterie', donnee: 'piece' }],
    });
    expect(controler('esc', fiche(40, 60, { s: 4 }, 4))).toMatchObject({ niveau: 'ok', complements: [{ cle: SANS_TAILLE }] });
  });

  it('contrôle 8, fiche 30 A', () => {
    const decharge = (capacite_mah: number) => controler('decharge', fiche(30, 60, { s: undefined, capacite_mah, c: 100 }));
    expect(decharge(1000)).toMatchObject({ niveau: 'orange', complements: FICHE, message: { parametres: { batterie_a: 100, moteurs_a: 120 } } });
    expect(decharge(1300)).toMatchObject({ niveau: 'non_verifie', message: { cle: 'cal.esc.non_verifie_s' }, manquants: [{ role: 'batterie', donnee: 's' }] });
    expect(controler('decharge', fiche(30, 60, null))).toMatchObject({ niveau: 'non_verifie', message: { cle: 'cal.decharge.non_verifie' } });
  });

  it('courant de l’ESC ou du moteur manquant : le texte actuel passe d’abord', () => {
    for (const modifs of [{ ...fiche(40, 60, { s: undefined }), esc: { courant_continu_a: undefined } }, { ...fiche(40, 60, { s: undefined }), moteur: { courant_max_a: undefined, poussee: undefined } }]) {
      expect(controler('esc', modifs)).toMatchObject({ niveau: 'non_verifie', message: { cle: 'cal.esc.non_verifie' } });
    }
  });
});

describe('règle 4 : hélice incomplète, build 6S', () => {
  const SANS_PAS = { diametre_po: 5.1, pales: 3 };
  const COMPLETE = { ...SANS_PAS, pas_po: 3.6 };
  const essai = (s: number, dimensions: object, gaz_pct: number, courant_a: number) => ({ s, helice: dimensions, points: [{ gaz_pct, poussee_g: 900, courant_a }] });
  type Cas = [string, object[], number | undefined, object | null, [esc_a: number, niveau: string, source?: boolean][]];

  it.each<Cas>([
    ['fiche 30 A, 45 A sans pas', [essai(6, SANS_PAS, 90, 45)], 30, {}, [[40, 'rouge', true], [50, 'orange', true], [60, 'non_verifie']]],
    ['le même essai en 4S', [essai(4, SANS_PAS, 90, 45)], 30, {}, [[60, 'non_verifie']]],
    ['3,5 pouces sans pas : autre hélice', [essai(6, { diametre_po: 3.5, pales: 3 }, 90, 45)], 30, {}, [[50, 'orange', true], [60, 'non_verifie_helice']]],
    ['fiche 45 A atteinte', [essai(6, SANS_PAS, 90, 45)], 45, {}, [[60, 'non_verifie']]],
    ['fiche 60 A non atteinte', [essai(6, SANS_PAS, 90, 45)], 60, {}, [[65, 'orange', true], [75, 'non_verifie_helice']]],
    ['tableau exact 50 A, second essai 70 A sans pas', [essai(6, COMPLETE, 100, 50), essai(6, SANS_PAS, 100, 70)], undefined, {}, [[60, 'non_verifie']]],
    ['aucune hélice choisie, essai complet 46,57 A', [essai(6, COMPLETE, 100, 46.57)], 45, null, [[50, 'orange', true], [60, 'a_choisir']]],
  ])('contrôle 4, %s', (_cas, poussee, courant_max_a, hel, attendus) => {
    for (const [esc_a, attendu, source] of attendus) {
      const obtenu = controler('esc', { moteur: { poussee, courant_max_a }, helice: hel, esc: { courant_continu_a: esc_a } });
      // « ok » jusqu'au BUG-007 : un essai au pas inconnu ne peut pas couvrir l'hélice du build.
      const niveau = ['non_verifie_helice', 'a_choisir'].includes(attendu) ? 'non_verifie' : attendu;
      expect([esc_a, obtenu.niveau]).toEqual([esc_a, niveau]);
      expect(obtenu.complements.map((c) => c.cle)).toEqual(source ? ['cal.esc.source_fiche'] : []);
      if (attendu === 'non_verifie_helice') {
        expect(obtenu).toMatchObject({ message: { cle: 'cal.esc.non_verifie_helice' }, manquants: [] });
      } else if (attendu === 'a_choisir') {
        expect(obtenu).toMatchObject({ message: { cle: 'cal.helice.a_choisir' }, manquants: [{ role: 'helice', donnee: 'piece' }] });
      } else if (niveau === 'non_verifie') {
        expect(obtenu).toMatchObject({ message: { cle: 'cal.esc.non_verifie' }, manquants: [{ role: 'moteur', donnee: 'courant_max_a' }] });
      }
    }
  });

  it('contrôle 8, fiche 30 A, 45 A sans pas : 180 A', () => {
    const decharge = (c: number) => controler('decharge', { moteur: { poussee: [essai(6, SANS_PAS, 90, 45)], courant_max_a: 30 }, batterie: { capacite_mah: 1000, c } });
    expect(decharge(150)).toMatchObject({ niveau: 'orange', message: { parametres: { moteurs_a: 180 } } });
    expect(decharge(200)).toMatchObject({ niveau: 'non_verifie', manquants: [{ donnee: 'courant_max_a' }] });
  });
});

describe('règle 7 : essai au S illisible, build 6S, contrôle 4', () => {
  const HELICE = { diametre_po: 5.1, pas_po: 3.6, pales: 3 };
  const essai = (s: number | undefined, courant_a: number, pas_po = 3.6) => ({ s, helice: { ...HELICE, pas_po }, points: [{ gaz_pct: 100, poussee_g: 900, courant_a }] });

  it.each<[string, object[], number | undefined, number, string, string[]]>([
    ['45 A, même hélice', [essai(undefined, 45)], 45, 60, 'non_verifie', []],
    ['45 A, même hélice', [essai(undefined, 45)], 45, 50, 'orange', ['cal.esc.source_fiche']],
    ['44 A, même hélice', [essai(undefined, 44)], 45, 60, 'ok', [SANS_TAILLE]],
    ['45 A, autre hélice', [essai(undefined, 45, 4)], 45, 60, 'ok', [SANS_TAILLE]],
    ['45 A, tableau exact 45 A', [essai(6, 45), essai(undefined, 45)], undefined, 60, 'ok', []],
  ])('%s, fiche ou tableau, ESC : %#', (_cas, poussee, courant_max_a, courant_continu_a, niveau, complements) => {
    const obtenu = controler('esc', { moteur: { poussee, courant_max_a }, esc: { courant_continu_a } });
    expect([obtenu.niveau, obtenu.complements.map((c) => c.cle)]).toEqual([niveau, complements]);
    expect(obtenu.manquants.map((m) => m.donnee)).toEqual(niveau === 'non_verifie' ? ['courant_max_a'] : []);
  });
});

describe('règle 5 : repli des whoops à 300 W/kg, freestyle, quatre vols publiés', () => {
  // Capacité × 0,8 × 3,7 V ÷ (600 W/kg × poids) × 60
  it.each([
    ['Mobula6 HDZero', 31.5, 300, 1.22, 2.82, 1.41, 4.23],
    ['Air65', 25, 300, 1.22, 3.55, 1.78, 5.33],
    ['Mobula6', 27.2, 300, 1.22, 3.26, 1.63, 4.9],
    ['Air75', 33.5, 450, 1.57, 3.98, 1.99, 5.96],
  ])('%s', (nom, poids_g, capacite_mah, diametre_po, valeur, basse, haute) => {
    const build: BuildResolu = {
      id: 'w', nom,
      lignes: [
        { role: 'chassis', quantite: 1, piece: { id: 'c', categorie: 'chassis', nom: 'Châssis', poids_g: poids_g - 14, caracteristiques: {} } },
        { role: 'fc', quantite: 1, piece: { id: 'f', categorie: 'fc', nom: 'AIO', poids_g: 2, caracteristiques: {} } },
        { role: 'moteur', quantite: 4, piece: { ...moteur(), poids_g: 1 } },
        { role: 'helice', quantite: 4, piece: { ...helice(diametre_po, 0.8, 3), poids_g: 0.25 } },
        { role: 'batterie', quantite: 1, piece: { id: 'b', categorie: 'batterie', nom: 'Lipo 1S', poids_g: 7, caracteristiques: { s: 1, capacite_mah } } },
      ],
    };
    const temps = tempsVol(build, 'freestyle');
    expect(temps.qualite).toBe('tres_approximative');
    expect(Math.abs((temps.valeur ?? NaN) - valeur)).toBeLessThan(0.0051);
    expect(Math.abs((temps.fourchette_min?.basse ?? NaN) - basse)).toBeLessThan(0.0051);
    expect(Math.abs((temps.fourchette_min?.haute ?? NaN) - haute)).toBeLessThan(0.0051);
  });
});
