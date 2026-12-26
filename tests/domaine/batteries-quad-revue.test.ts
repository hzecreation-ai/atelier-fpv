/**
 * Revue du 029 : le contrôle du nombre d'éléments d'une vraie batterie, comparé à une règle réécrite à part
 * (besoins, CAL-5 n° 5) et à celui d'un build, sur les pièces du catalogue ; puis l'ordre et l'abrégé. Graine fixe.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { abregerBatteries, controlerBatterie, rangerBatteries } from '@/domaine/batteries/quad';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { ChimieBatterie, EtatBatterie } from '@/domaine/modele/batterie';
import type { BuildResolu } from '@/domaine/modele/build';

const { pieces } = chargerCatalogue();
const ROLES = ['esc', 'fc', 'vtx', 'moteur'] as const;
type RoleControle = (typeof ROLES)[number];
interface Plage {
  s_min?: number;
  s_max?: number;
  tension_min_v?: number;
  tension_max_v?: number;
  roles_integres?: readonly string[];
}
type Montees = Partial<Record<RoleControle, { id: string; caracteristiques: Plage }>>;

let graine = 29;
const hasard = () => {
  graine = (graine * 48_271) % 2_147_483_647;
  return graine / 2_147_483_647;
};
const parmi = <T,>(choix: readonly T[]): T => choix[Math.floor(hasard() * choix.length)]!;

const PAR_ROLE = Object.fromEntries(ROLES.map((role) => [role, pieces.filter(({ categorie }) => categorie === role)])) as unknown as Record<RoleControle, NonNullable<Montees[RoleControle]>[]>;
const tirer = (): Montees => Object.fromEntries(ROLES.flatMap((role) => (hasard() < 0.12 ? [] : [[role, parmi(PAR_ROLE[role])]])));
const monter = (montees: Montees, batterie?: object) =>
  ({
    id: 'q',
    nom: 'Hibou',
    lignes: [
      ...Object.entries(montees).map(([role, piece]) => ({ role, quantite: role === 'moteur' ? 4 : 1, piece })),
      ...(batterie ? [{ role: 'batterie', quantite: 1, piece: { id: 'b', categorie: 'batterie', nom: 'b', caracteristiques: batterie } }] : []),
    ],
  }) as unknown as BuildResolu;
const avec = (numero: string, s: number, chimie: ChimieBatterie | null = 'lipo', etat: EtatBatterie = 'bonne') => ({ numero, s, chimie, etat, capacite_mah: 1300 });
const dixieme = (n: number) => Math.round(n * 1000);

/** Règle réécrite : rouge, orange, non vérifié ou ok, et les pièces concernées par la remarque LiHV. */
function attendu(montees: Montees, s: number, chimie: ChimieBatterie | null) {
  const integres = new Set(Object.values(montees).flatMap((p) => p.caracteristiques.roles_integres ?? []));
  const [nominale, finDeVol] = chimie === 'li_ion' ? [3.6, 3] : [3.7, 3.5];
  const avis: string[] = [];
  let remarques = 0;
  for (const role of ROLES) {
    const piece = montees[role];
    if (!piece) {
      if (!integres.has(role)) avis.push('non_verifie');
      continue;
    }
    const { s_min, s_max, tension_min_v: vMin, tension_max_v: vMax } = piece.caracteristiques;
    const horsPlage = role === 'vtx' ? 'orange' : 'rouge';
    if (s_max !== undefined) {
      if (s > s_max) avis.push(horsPlage);
    } else if (vMax !== undefined) {
      if (dixieme(3.7 * s) > dixieme(vMax)) avis.push(horsPlage);
      else if (dixieme(4.2 * s) > dixieme(vMax)) avis.push('orange');
      else if (chimie !== 'lipo' && chimie !== 'li_ion' && dixieme(4.35 * s) > dixieme(vMax)) remarques += 1;
    } else if (s_min !== s) avis.push('non_verifie');
    if (s_min !== undefined) {
      if (s < s_min) avis.push(role === 'moteur' ? 'orange' : horsPlage);
    } else if (vMin !== undefined) {
      if (dixieme(nominale * s) < dixieme(vMin)) avis.push(role === 'moteur' ? 'orange' : horsPlage);
      else if (dixieme(finDeVol * s) < dixieme(vMin)) avis.push('orange');
    } else if (s_max !== s && role !== 'moteur') avis.push('non_verifie');
  }
  return { niveau: ['rouge', 'orange', 'non_verifie'].find((n) => avis.includes(n)) ?? 'ok', remarques };
}

it('8 000 quads du catalogue : même niveau et mêmes remarques LiHV que la règle réécrite, même réponse qu’un build', () => {
  const vus: Record<string, number> = { rouge: 0, orange: 0, non_verifie: 0, ok: 0, lihv: 0 };
  for (let n = 0; n < 8000; n += 1) {
    const montees = tirer();
    const [s, chimie] = [parmi([1, 2, 3, 4, 5, 6, 7, 8, 12]), parmi(['lipo', 'lihv', 'li_ion', null] as const)];
    // La batterie prévue, d'un autre S, ne doit rien changer.
    const verdict = controlerBatterie(monter(montees, { s: parmi([1, 4, 6]), chimie: 'lihv' }), avec('B-01', s, chimie));
    const lihv = (verdict.complements ?? []).filter(({ cle }) => cle === 'cal.elements.lihv').length;
    const regle = attendu(montees, s, chimie);
    const cas = JSON.stringify({ s, chimie, montees: Object.values(montees).map(({ id }) => id) });
    expect({ cas, niveau: verdict.niveau, remarques: lihv }).toEqual({ cas, ...regle });
    const build = controlerCompatibilite(monter(montees, { s, chimie: chimie ?? undefined, capacite_mah: 1300 })).find(({ controle }) => controle === 'elements');
    expect({ controle: 'elements', complements: [], manquants: [], ...verdict }).toEqual(build);
    vus[verdict.niveau]! += 1;
    vus.lihv! += lihv;
  }
  for (const nombre of Object.values(vus)) expect(nombre).toBeGreaterThan(20);
});

it('600 listes au hasard : tout ce qui est dangereux est montré, les gonflées en tête, et rien n’est perdu', () => {
  for (let n = 0; n < 600; n += 1) {
    const quad = monter(tirer(), hasard() < 0.5 ? { s: 6 } : undefined);
    // Une liste sur cinq a beaucoup de gonflées : au-delà de 5, aucune ne doit être cachée.
    const etats = hasard() < 0.2 ? (['gonflee', 'gonflee', 'bonne'] as const) : (['bonne', 'bonne', 'bonne', 'a_surveiller', 'gonflee', 'retiree'] as const);
    const lignes = Array.from({ length: Math.floor(hasard() * 16) }, (_, i) =>
      avec(`B-${i}`, parmi([4, 6, 6, 6, 8]), 'lipo', parmi(etats)),
    );
    const illisibles = Array.from({ length: Math.floor(hasard() * 3) }, (_, i) => ({ numero: `I-${i}` }));
    const rangees = rangerBatteries(quad, { lignes, illisibles });
    const visibles = abregerBatteries(rangees);
    expect(rangees).toHaveLength(lignes.length + illisibles.length);
    const gonflees = lignes.filter(({ etat }) => etat === 'gonflee').length;
    visibles.forEach((ligne, i) => expect('batterie' in ligne && ligne.batterie.etat === 'gonflee').toBe(i < gonflees));
    for (const cachee of rangees.filter((ligne) => !visibles.includes(ligne))) {
      if ('illisible' in cachee) throw new Error('état illisible caché');
      expect(cachee.batterie.etat).not.toBe('gonflee');
      expect(['ok', 'non_verifie']).toContain(cachee.controle.niveau);
    }
    if (rangees.length <= 6) expect(visibles).toHaveLength(rangees.length);
    else expect(visibles.length).toBeGreaterThanOrEqual(5);
  }
});
