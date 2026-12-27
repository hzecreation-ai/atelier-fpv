/**
 * @jest-environment node
 *
 * Batteries longue distance (041-16) : valeurs publiées, énergie plausible pour le type, et aucun « ok » de trop,
 * surtout en Li-ion, dont le courant continu n'est presque jamais publié pour le pack.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import type { PieceCatalogueDe } from '@/catalogue/schema';
import { pousseeMaxDuBuild } from '@/domaine/calcul/poussee';
import { rapportPousseePoids } from '@/domaine/calcul/rapport';
import { tempsVol } from '@/domaine/calcul/temps-vol';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';

import { tableau } from '../jeux/builds';
import { buildCompatible } from '../jeux/compatibilite';

type Batterie = PieceCatalogueDe<'batterie'>;
const { pieces } = chargerCatalogue();
const LOT = pieces.filter((p): p is Batterie => p.categorie === 'batterie' && p.classes.includes('7po'));
const LI_ION = LOT.filter((p) => p.caracteristiques.chimie === 'li_ion');

// Relues sur les pages : poids, éléments, capacité, taux continu (absent : non publié comme tel), type, taux maximal (065).
const VALEURS = [
  ['tattu-r-line-v5-6s-2200', 346, 6, 2200, undefined, 'lipo', 150],
  ['tattu-r-line-6s-2200-95c', 321, 6, 2200, 95, 'lipo'],
  ['tattu-r-line-v5-5s-2200', 295, 5, 2200, undefined, 'lipo', 150],
  ['tattu-r-line-5s-2200-95c', 282, 5, 2200, 95, 'lipo'],
  ['geprc-storm2-0-6s-2200', 350, 6, 2200, undefined, 'lipo', 150],
  ['geprc-storm-6s-3300', 445, 6, 3300, undefined, 'lipo', 95],
  ['geprc-storm-6s-li-ion-4000', 446.3, 6, 4000, undefined, 'li_ion', 15],
  ['geprc-storm-6s-li-ion-8000', 886.5, 6, 8000, undefined, 'li_ion', 15],
  ['cnhl-black-6s-2000-100c', 346, 6, 2000, 100, 'lipo'],
  ['cnhl-black-6s-2200-40c', 372, 6, 2200, 40, 'lipo'],
  ['cnhl-g-plus-6s-2200-70c', 349, 6, 2200, 70, 'lipo'],
  ['cnhl-pizza-6s-2200', 315, 6, 2200, undefined, 'lipo', 120],
  ['cnhl-g-plus-6s-3000-70c', 461, 6, 3000, 70, 'lipo'],
  ['cnhl-lightning-6s-lihv-3200-120c', 390, 6, 3200, 120, 'lihv'],
  ['cnhl-long-range-6s-li-ion-5000', 432, 6, 5000, undefined, 'li_ion'],
  ['cnhl-long-range-6s-li-ion-6350', 477.5, 6, 6350, undefined, 'li_ion'],
  ['dogcom-6s-li-ion-4000-10c', 490, 6, 4000, 10, 'li_ion'],
  ['dogcom-6s-li-ion-8000', 870, 6, 8000, undefined, 'li_ion'],
  ['dogcom-6s-li-ion-10000', 910, 6, 10000, undefined, 'li_ion'],
  ['iflight-fullsend-6s-3300', 442, 6, 3300, undefined, 'lipo', 95],
  ['iflight-fullsend-6s-li-ion-4000', 430, 6, 4000, undefined, 'li_ion', 17.5],
  ['iflight-fullsend-6s-li-ion-5000', 436, 6, 5000, undefined, 'li_ion', 25],
  ['iflight-fullsend-6s-li-ion-8000', 840, 6, 8000, undefined, 'li_ion', 17.5],
  ['auline-vtc6-6s-li-ion-3000', 297, 6, 3000, undefined, 'li_ion', 10],
  ['flywoo-explorer-6s-li-ion-3000', 295.7, 6, 3000, undefined, 'li_ion'],
  ['thefpv-the-battery-v3-6s-3000', 530, 6, 3000, undefined, 'lipo'],
  ['smc-hcl-hv2-6s-lihv-2400-90c', 316, 6, 2400, 90, 'lihv'],
  ['smc-hcl-hv2-6s-lihv-2900-90c', 377, 6, 2900, 90, 'lihv'],
] as const;

/** Taille écrite sur la page. Les autres nomment leur voisine. */
const TAILLE_ECRITE = `
  tattu-r-line-v5-6s-2200 tattu-r-line-6s-2200-95c tattu-r-line-v5-5s-2200 tattu-r-line-5s-2200-95c
  geprc-storm-6s-3300 geprc-storm-6s-li-ion-4000 geprc-storm-6s-li-ion-8000 cnhl-black-6s-2000-100c
  cnhl-black-6s-2200-40c cnhl-g-plus-6s-2200-70c dogcom-6s-li-ion-8000 dogcom-6s-li-ion-10000 auline-vtc6-6s-li-ion-3000
`.trim().split(/\s+/).map((id) => `batterie-${id}`);

const poser = (build: BuildResolu, role: string, piece: object): BuildResolu => ({
  ...build, lignes: build.lignes.map((l) => (l.role === role ? ({ ...l, piece } as LigneBuild) : l)),
});
const avecChimie = (b: Batterie, chimie?: 'lipo') => ({ ...b, caracteristiques: { ...b.caracteristiques, chimie } });
/** Sans taux continu : « non vérifié », ou orange si un taux maximal est connu. */
const sansOk = (b: Batterie, niveau?: string) => niveau === 'non_verifie' || (niveau === 'orange' && b.caracteristiques.c_max !== undefined);
const niveaux = (build: BuildResolu) => Object.fromEntries(controlerCompatibilite(build).map((c) => [c.controle, c.niveau]));

it.each(VALEURS)('%s : valeurs publiées', (...ligne) => {
  const [id, poids_g, s, capacite_mah, c, chimie, c_max] = ligne as readonly [string, number, number, number, number | undefined, string, number?];
  const piece = LOT.find((p) => p.id === `batterie-${id}`);
  expect(piece?.poids_g).toBe(poids_g);
  expect(piece?.caracteristiques).toEqual({ s, capacite_mah, ...(c && { c }), chimie, ...(c_max && { c_max }) });
});

it('28 batteries, dont 12 Li-ion ; 5 pouces en plus seulement quand la page l’écrit', () => {
  expect(LOT.map((p) => p.id).sort()).toEqual(VALEURS.map(([id]) => `batterie-${id}`).sort());
  expect(LI_ION).toHaveLength(12);
  expect(LOT.filter((p) => p.classes.length > 1).map((p) => [p.id, p.classes])).toEqual([
    ['batterie-cnhl-black-6s-2000-100c', ['7po', '5po']],
    ['batterie-cnhl-g-plus-6s-2200-70c', ['7po', '5po']],
  ]);
});

it('le nom et le type disent la même chose : LiHV, Li-ion ou ni l’un ni l’autre', () => {
  for (const { id, nom, caracteristiques } of LOT) {
    const attendu = /LiHV/.test(nom) ? 'lihv' : /Li-ion/.test(nom) ? 'li_ion' : 'lipo';
    expect([id, caracteristiques.chimie]).toEqual([id, attendu]);
  }
});

it('sans taille écrite, la voisine est nommée, et sa propre page écrit 7 pouces', () => {
  const voisines = LOT.flatMap(({ id, source }) => {
    const [, nom] = /Aucune taille annoncée ; classée comme la (.*?)\. ?/.exec(source.remarque ?? '') ?? [];
    expect([id, nom === undefined]).toEqual([id, TAILLE_ECRITE.includes(id)]);
    return nom === undefined ? [] : [nom];
  });
  const connues = LOT.filter((p) => TAILLE_ECRITE.includes(p.id)).map((p) => `${p.marque} ${p.nom}`);
  for (const nom of voisines) expect(connues.filter((n) => n.startsWith(nom))).not.toEqual([]);
});

it('taux continu absent : expliqué ; maximum seul : « decharge_max »', () => {
  for (const { id, caracteristiques, source } of LOT) {
    expect([id, /Taux de décharge non saisi/.test(source.remarque ?? '')]).toEqual([id, caracteristiques.c === undefined]);
    expect([id, source.reserves?.includes('decharge_max') ?? false]).toEqual([id, source.remarque?.includes('comme un maximum') ?? false]);
  }
});

// Une cellule Li-ion dépasse 180 Wh/kg, pack compris ; une lipo de quad, non. Un type ou un poids faux sort de sa plage.
it('énergie plausible pour le type : 95 à 190 Wh/kg en lipo et LiHV, 170 à 300 en Li-ion', () => {
  const NOMINALE = { lipo: 3.7, lihv: 3.8, li_ion: 3.6 };
  const PLAGE = { lipo: [95, 190], lihv: [95, 190], li_ion: [170, 300] };
  const horsPlage = LOT.filter(({ poids_g, caracteristiques: { s, capacite_mah, chimie } }) => {
    const wh_par_kg = (Number(s) * NOMINALE[chimie!] * Number(capacite_mah)) / poids_g;
    return !(wh_par_kg >= PLAGE[chimie!][0]! && wh_par_kg <= PLAGE[chimie!][1]!);
  });
  expect(horsPlage.map((p) => p.id)).toEqual([]);
});

// Décision du 2026-12-27 : ces 11 Li-ion restent au catalogue sans taux, donc jamais « ok » en décharge ; orange si même le taux maximal ne suffit pas (065).
it('11 Li-ion sur 12 sans taux : décharge jamais « ok », taux demandé, avec chaque moteur du catalogue ; la Dogcom 4000 s’arrête à 40 A', () => {
  const sansTaux = LI_ION.filter((p) => p.caracteristiques.c === undefined);
  expect(LI_ION.filter((p) => !sansTaux.includes(p)).map((p) => p.id)).toEqual(['batterie-dogcom-6s-li-ion-4000-10c']);
  expect(sansTaux).toHaveLength(11);
  const decharge = (batterie: Batterie, moteur: object) => controlerCompatibilite(poser(poser(buildCompatible(), 'moteur', moteur), 'batterie', batterie)).find((c) => c.controle === 'decharge')!;
  // Le premier demande si peu de courant que n'importe quel taux saisi donnerait « ok ».
  const moteurs = [{ ...pieces.find((p) => p.categorie === 'moteur')!, caracteristiques: { courant_max_a: 1 } }, ...pieces.filter((p) => p.categorie === 'moteur')];
  for (const batterie of sansTaux) {
    for (const moteur of moteurs) {
      const { niveau, manquants } = decharge(batterie, moteur);
      expect([batterie.id, moteur.id, sansOk(batterie, niveau), manquants.some((m) => m.role === 'batterie' && m.donnee === 'c')]).toEqual([batterie.id, moteur.id, true, true]);
    }
  }
  const dogcom = LI_ION.find((p) => p.caracteristiques.c === 10)!;
  const niveauA = (courant_max_a: number) => decharge(dogcom, { id: 'm', categorie: 'moteur', nom: 'm', classes: ['7po'], caracteristiques: { courant_max_a } }).niveau;
  expect([niveauA(10), niveauA(10.1)]).toEqual(['ok', 'orange']);
});

/** Quad de 7 pouces inventé : le catalogue n'a pas encore ces pièces. 1 300 KV, 40 A au plus par moteur, ESC 4-12S. */
const sept = (essai: boolean) => buildCompatible({
  chassis: { helice_max_po: 7.1 },
  moteur: { kv: 1300, courant_max_a: 40, s_min: 4, s_max: 6, poussee: essai ? [tableau(7, 3.5, 3, 6, 1900)] : undefined },
  helice: { diametre_po: 7, pas_po: 3.5, pales: 3 },
  esc: { courant_continu_a: 60, s_min: 4, s_max: 12 },
});

describe('quad 7 pouces d’exemple avec chaque Li-ion', () => {
  it.each(LI_ION.map((b) => [b.id, b] as const))('%s : jamais « ok » en décharge, aucun « ok » de plus qu’une lipo', (_id, batterie) => {
    for (const essai of [true, false]) {
      const build = poser(sept(essai), 'batterie', batterie);
      const lipo = niveaux(poser(sept(essai), 'batterie', avecChimie(batterie, 'lipo')));
      const li_ion = niveaux(build);
      // 160 A demandés : aucune Li-ion n'en annonce autant.
      const { c, c_max } = batterie.caracteristiques;
      expect(li_ion.decharge).toBe(c === undefined && c_max === undefined ? 'non_verifie' : 'orange');
      expect(Object.keys(li_ion).filter((k) => li_ion[k] === 'ok' && lipo[k] !== 'ok')).toEqual([]);
      if (essai) expect([pousseeMaxDuBuild(build).qualite, rapportPousseePoids(build).qualite]).not.toContain('exacte');
      const [bas, haut] = [tempsVol(build, 'calme').valeur, tempsVol(poser(sept(essai), 'batterie', avecChimie(batterie, 'lipo')), 'calme').valeur];
      expect(Number(bas)).toBeGreaterThan(0);
      expect(Number(bas)).toBeLessThanOrEqual(Number(haut));
    }
  });
});

it('avec chaque pièce alimentée du catalogue : aucun « ok » de plus en Li-ion que sans type, aucun « ok » en décharge sans taux', () => {
  const base = buildCompatible();
  const alimentees = pieces.filter((p) => ['moteur', 'esc', 'fc', 'vtx', 'camera'].includes(p.categorie));
  const faux: string[] = [];
  for (const batterie of LOT) {
    for (const piece of alimentees) {
      const build = poser(base, piece.categorie, piece);
      const apres = niveaux(poser(build, 'batterie', batterie));
      const avant = niveaux(poser(build, 'batterie', avecChimie(batterie)));
      if (Object.keys(apres).some((k) => apres[k] === 'ok' && avant[k] !== 'ok')) faux.push(`${batterie.id} + ${piece.id} : ok de plus`);
      if (batterie.caracteristiques.c === undefined && !sansOk(batterie, apres.decharge)) faux.push(`${batterie.id} + ${piece.id} : ${apres.decharge}`);
    }
  }
  expect(faux).toEqual([]);
});
