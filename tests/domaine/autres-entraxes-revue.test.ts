/**
 * Revue du ticket 045 : les contrôles 2 et 3 comparés à une règle réécrite à part, sur des tirages à graine
 * fixe. Une valeur illisible peut valoir n'importe quoi : « ok » demande une preuve parmi les valeurs lues,
 * une alerte doit rester vraie quelle que soit la valeur cachée d'une carte ou du châssis.
 */
import { controlerEntraxeMoteur, controlerEntraxePile } from '@/domaine/compatibilite/mecanique';

import { buildCompatible } from '../jeux/compatibilite';

type E = readonly [number, number];
type Liste = readonly (E | null)[];

const ENTRAXES: readonly E[] = [[16, 16], [19, 19], [16, 19], [20, 20], [20.5, 20.5], [21, 21], [25.5, 25.5], [26, 26], [30, 30], [30.5, 30.5]];
const ILLISIBLES: readonly unknown[] = [null, '20 x 20', [20], [20, -1], [0, 20], [Number.NaN, 20], {}];

const ecart = ([a, b]: E, [c, d]: E) =>
  Math.max(Math.abs(Math.min(a, b) - Math.min(c, d)), Math.abs(Math.max(a, b) - Math.max(c, d)));
const proches = (a: E, b: E) => ecart(a, b) <= 0.5;
const lues = (liste: Liste) => liste.filter((e) => e !== null);

/** Tirage reproductible (mulberry32). */
function tirage(graine: number) {
  let etat = graine;
  const hasard = () => {
    etat = (etat + 0x6d2b79f5) | 0;
    let t = Math.imul(etat ^ (etat >>> 15), 1 | etat);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const choisir = <T>(choix: readonly T[]) => choix[Math.floor(hasard() * choix.length)];
  const liste = (): Liste => Array.from({ length: 1 + Math.floor(hasard() * 3) }, () => (hasard() < 0.2 ? null : choisir(ENTRAXES)));
  return { liste, brute: (l: Liste) => l.map((e) => e ?? choisir(ILLISIBLES)) };
}
const fixation = ([entraxe_mm, ...autres]: unknown[]) => ({ entraxe_mm, ...(autres.length > 0 && { autres_entraxes_mm: autres }) });

function attenduPile(chassis: Liste, fc: Liste, esc: Liste): string {
  const paires = (a: Liste, b: Liste) => lues(a).flatMap((x) => lues(b).filter((y) => proches(x, y)).map((y) => [x, y] as const));
  const accepte = (e: E) => lues(chassis).some((c) => proches(c, e));
  // Une preuve : un entraxe de chaque carte, proches l'un de l'autre, tous deux acceptés par le châssis.
  if (paires(fc, esc).some(([x, y]) => accepte(x) && accepte(y))) return 'ok';
  const complet = (l: Liste) => !l.includes(null);
  if (complet(chassis) && [fc, esc].some((carte) => complet(carte) && !lues(carte).some(accepte))) return 'rouge';
  if (complet(fc) && complet(esc) && (complet(chassis) || paires(fc, esc).length === 0)) return 'orange';
  return 'non_verifie';
}

function attenduMoteur(chassis: Liste, moteur: Liste): string {
  if (lues(moteur).some((m) => lues(chassis).some((c) => ecart(m, c) === 0))) return 'ok';
  if (chassis.includes(null) || moteur.includes(null)) return 'non_verifie';
  const carre = (mm: number) => lues(chassis).some((c) => ecart(c, [mm, mm]) === 0);
  return lues(moteur).some((m) => lues(chassis).some((c) => proches(m, c)) || m.every(carre)) ? 'orange' : 'rouge';
}

it('contrôle 3 : même avis que la règle, sur 20 000 piles', () => {
  const { liste, brute } = tirage(45);
  const vus: Record<string, number> = {};
  for (let i = 0; i < 20_000; i += 1) {
    const [chassis, fc, esc] = [liste(), liste(), liste()];
    const build = buildCompatible({ chassis: { entraxes_pile_mm: brute(chassis) }, fc: fixation(brute(fc)), esc: fixation(brute(esc)) });
    const { niveau, manquants = [] } = controlerEntraxePile(build);
    const attendu = attenduPile(chassis, fc, esc);
    const cas = JSON.stringify({ chassis, fc, esc });
    if (niveau !== attendu) throw new Error(`${cas} : ${niveau} au lieu de ${attendu}`);
    if (niveau === 'non_verifie' && manquants.length === 0) throw new Error(`${cas} : aucune donnée citée`);
    // Une donnée n'est dite manquante que si elle l'est.
    const listes = { chassis, fc, esc } as Record<string, Liste>;
    for (const { role } of manquants) if (!listes[role].includes(null)) throw new Error(`${cas} : ${role} citée à tort`);
    vus[niveau] = (vus[niveau] ?? 0) + 1;
  }
  expect(Math.min(...['ok', 'rouge', 'orange', 'non_verifie'].map((niveau) => vus[niveau] ?? 0))).toBeGreaterThan(200);
});

it('contrôle 2 : même avis que la règle, sur 20 000 couples', () => {
  const { liste, brute } = tirage(46);
  const vus: Record<string, number> = {};
  for (let i = 0; i < 20_000; i += 1) {
    const [chassis, moteur] = [liste(), liste()];
    const [entraxe_moteur_mm, ...autres_entraxes_moteur_mm] = brute(chassis);
    const { niveau } = controlerEntraxeMoteur(
      buildCompatible({ chassis: { entraxe_moteur_mm, autres_entraxes_moteur_mm }, moteur: fixation(brute(moteur)) }),
    );
    const attendu = attenduMoteur(chassis, moteur);
    if (niveau !== attendu) throw new Error(`${JSON.stringify({ chassis, moteur })} : ${niveau} au lieu de ${attendu}`);
    vus[niveau] = (vus[niveau] ?? 0) + 1;
  }
  expect(Math.min(...['ok', 'rouge', 'orange', 'non_verifie'].map((niveau) => vus[niveau] ?? 0))).toBeGreaterThan(200);
});

it('châssis en partie illisible, entraxe commun aux cartes absent des valeurs lues : non vérifié, châssis cité', () => {
  const pile = (...chassis: unknown[]) =>
    controlerEntraxePile(
      buildCompatible({
        chassis: { entraxes_pile_mm: chassis },
        fc: fixation([[20, 20], [25.5, 25.5]]),
        esc: fixation([[30.5, 30.5], [25.5, 25.5]]),
      }),
    );
  expect(pile([20, 20], [30.5, 30.5], null)).toMatchObject({ niveau: 'non_verifie', manquants: [{ role: 'chassis', donnee: 'entraxes_pile_mm' }] });
  // La valeur cachée décide : aucun des deux autres avis ne serait sûr.
  expect(pile([20, 20], [30.5, 30.5], [25.5, 25.5]).niveau).toBe('ok');
  expect(pile([20, 20], [30.5, 30.5], [16, 16]).niveau).toBe('orange');
});
