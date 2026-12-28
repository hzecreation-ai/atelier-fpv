/**
 * Contrôles 4, 5, 6 et 8 comparés à des règles réécrites à part, d'après les fiches des tickets 004 et 038
 * (S de la batterie inconnu : règle 3 ; hélice incomplète : règle 4 ; essai au S illisible : règle 7)
 * et des BUG-008, BUG-007, BUG-023, BUG-039, BUG-022 et des tickets 055 et 071, sans reprendre le code, sur des builds tirés au hasard (graine fixe). Tout est
 * en centièmes d'ampère, de volt et de pouce, en entiers sauf le courant prudent. Un écart signale une erreur ici ou dans le moteur : relire la fiche.
 */
import { controlerDecharge, controlerElements, controlerEsc, controlerKv } from '@/domaine/compatibilite/electrique';
import type { BuildResolu } from '@/domaine/modele/build';

const TIRAGES = 50000;
/** Les 4 contrôles comparés, appelés seuls : le résultat des 4 autres était jeté (BUG-010). */
const COMPARES = Object.entries({ esc: controlerEsc, elements: controlerElements, kv: controlerKv, decharge: controlerDecharge });

/** Générateur mulberry32. */
let graine = 20261225;
function hasard(): number {
  graine = (graine + 0x6d2b79f5) | 0;
  let t = Math.imul(graine ^ (graine >>> 15), 1 | graine);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const un = <T>(liste: readonly T[]): T => liste[Math.floor(hasard() * liste.length)];
const centieme = (valeur: number | undefined) => (valeur === undefined ? undefined : valeur / 100);

type Niveau = 'rouge' | 'orange' | 'non_verifie' | 'ok';
/** `a` ou `s` absent : illisible. */
/** Hélice de l'essai : la même, un autre pas, le pas effacé, ou un autre diamètre avec le pas effacé. */
type HeliceEssai = 'moins_de_pales' | 'plus_petite' | 'plus_grande' | 'meme' | 'autre_pas' | 'sans_pas' | 'autre_diametre_sans_pas';
interface Essai { s?: number; helice: HeliceEssai; points: { gaz: number; a?: number }[] }
interface Plage { sMin?: number; sMax?: number; vMin?: number; vMax?: number }
interface Tirage {
  s?: number; quantite: unknown; secondeLigne: boolean; mah: number; c: number;
  esc_a: number; fiche_a?: number; essais: Essai[]; helice: number; pasConnu: boolean; kv: number;
  /** Tailles annoncées ; absentes : pièce du pilote. Diamètre de l'hélice inconnu : seulement sans aucun essai. */
  tailles?: string[]; taillesHelice?: string[]; diametreConnu: boolean;
  plages: Record<'esc' | 'fc' | 'vtx' | 'moteur', Plage>;
}

function tirer(): Tirage {
  const essai = (): Essai => ({
    s: un([undefined, 3, 4, 4, 6, 6, 6, 8]), helice: un<HeliceEssai>(['meme', 'meme', 'meme', 'autre_pas', 'autre_pas', 'moins_de_pales', 'plus_petite', 'plus_grande', 'sans_pas', 'autre_diametre_sans_pas']),
    points: Array.from({ length: un([0, 1, 2, 2]) }, () => ({ gaz: un([50, 90, 100, 100]), a: un([undefined, 2500, 3000, 3500, 4000, 5000, 8000]) })),
  });
  const plage = (): Plage => {
    const [sMin, sMax] = [un([undefined, 1, 3, 4, 6]), un([undefined, 4, 6, 6, 8])];
    const [vMin, vMax] = [un([undefined, 700, 1110, 2100, 2110, 2230]), un([undefined, 2210, 2220, 2520, 2610])];
    const volts = hasard() < 0.3 && !(vMin && vMax && vMin > vMax) ? { vMin, vMax } : {}; // plage inversée : illisible
    return sMin && sMax && sMin > sMax ? volts : { sMin, sMax, ...volts };
  };
  const essais = Array.from({ length: un([0, 1, 2, 3]) }, essai);
  const tailles = () => un([undefined, ['5po'], ['3.5po'], ['2po', '3po'], ['3.5po', '3po'], ['75mm', '65mm'], ['75mm']]);
  return {
    tailles: tailles(), taillesHelice: tailles(), diametreConnu: essais.length > 0 || hasard() < 0.7,
    s: un([undefined, 3, 4, 4, 6, 6, 6]), quantite: un<unknown>([1, 1, 1, 1, 2, 0, 1.5, Number.NaN, null]), secondeLigne: hasard() < 0.1,
    mah: un([850, 1000, 1300, 1600]), c: un([75, 100, 120, 130, 200]), esc_a: un([3000, 3500, 3599, 3600, 4200, 4800, 5000, 6000, 9599, 9600]),
    fiche_a: un([undefined, 3000, 3500, 4000, 5000]), essais,
    helice: un([510, 350, 400, 150]), pasConnu: hasard() < 0.9, kv: un([1855, 2101, 2601, 2701, 3401, 4001]),
    plages: { esc: plage(), fc: plage(), vtx: plage(), moteur: plage() },
  };
}

/** Dimensions de l'hélice d'un essai ; celle du build est toujours « meme », au pas près. */
function dimensions(t: Tirage, helice: HeliceEssai): { diametre: number; pas?: number; pales: number } {
  const hel = { diametre: t.helice, pas: 360, pales: 3 };
  return {
    meme: hel, autre_pas: { ...hel, pas: 240 }, moins_de_pales: { ...hel, pales: 2 }, plus_petite: { ...hel, diametre: t.helice - 20 },
    plus_grande: { diametre: t.helice + 10, pas: 400, pales: 4 }, sans_pas: { ...hel, pas: undefined }, autre_diametre_sans_pas: { ...hel, diametre: 700, pas: undefined },
  }[helice];
}

function versBuild(t: Tirage): BuildResolu {
  const piece = (role: string, caracteristiques: object, quantite: unknown = 1, classes?: string[]) => ({
    role, quantite, piece: { id: role, categorie: role, nom: role, caracteristiques, classes },
  });
  const plage = ({ sMin, sMax, vMin, vMax }: Plage) => ({ s_min: sMin, s_max: sMax, tension_min_v: centieme(vMin), tension_max_v: centieme(vMax) });
  const hel = { diametre_po: t.diametreConnu ? t.helice / 100 : undefined, pas_po: 3.6, pales: 3 };
  const poussee = t.essais.map((e) => ({
    helice: { diametre_po: dimensions(t, e.helice).diametre / 100, pas_po: centieme(dimensions(t, e.helice).pas), pales: dimensions(t, e.helice).pales }, s: e.s,
    points: e.points.map(({ gaz, a }) => ({ gaz_pct: gaz, poussee_g: 900, courant_a: a === undefined ? Number.NaN : a / 100 })),
  }));
  const batterie = { s: t.s, capacite_mah: t.mah, c: t.c };
  const lignes = [
    piece('esc', { ...plage(t.plages.esc), courant_continu_a: t.esc_a / 100 }), piece('fc', plage(t.plages.fc)), piece('vtx', plage(t.plages.vtx)),
    // Taille connue : son absence est testée au BUG-019.
    piece('moteur', { ...plage(t.plages.moteur), taille: '2207', kv: t.kv, courant_max_a: centieme(t.fiche_a), poussee }, 1, t.tailles),
    piece('helice', t.pasConnu ? hel : { ...hel, pas_po: undefined }, 1, t.taillesHelice), piece('batterie', batterie, t.quantite),
    ...(t.secondeLigne ? [piece('batterie', batterie)] : []),
  ];
  return { id: 'tirage', nom: 'tirage', lignes: lignes as unknown as BuildResolu['lignes'] };
}

/** Même hélice, autre hélice, ou impossible à savoir (ticket 038, règle 4). */
function comparer(t: Tirage, { helice }: Essai): 'meme' | 'autre' | 'inconnue' {
  if (['autre_diametre_sans_pas', 'moins_de_pales', 'plus_petite', 'plus_grande'].includes(helice)) return 'autre';
  if (!t.pasConnu || helice === 'sans_pas') return 'inconnue';
  return helice === 'meme' ? 'meme' : 'autre';
}

/** Courant retenu, sa source, et s'il peut justifier un « ok » (004, règle générale ; 038, règles 3, 4 et 7). */
function courantAttendu(t: Tirage): { a: number; source: 'tableau' | 'fiche' | 'partielle'; sur: boolean } | undefined {
  let exact = 0;
  let fiche = t.fiche_a ?? 0;
  let mesure = 0;
  let douteuse = 0;
  let douteuseProche = 0;
  let incomparable = 0;
  for (const essai of t.essais) {
    const { s, points } = essai;
    const hel = comparer(t, essai);
    for (const { a = 0, gaz } of points) {
      if (!s || !t.s) {
        douteuse = Math.max(douteuse, a);
        if (hel !== 'autre') douteuseProche = Math.max(douteuseProche, a);
      } else if (s <= t.s && hel === 'meme') {
        mesure = Math.max(mesure, a);
        const pleinGazLisible = points.every((p) => p.gaz !== 100 || p.a !== undefined);
        if (s === t.s && gaz === 100 && pleinGazLisible) exact = Math.max(exact, a);
      } else if (s <= t.s && hel === 'inconnue') {
        incomparable = Math.max(incomparable, a);
      } else if (s <= t.s && t.fiche_a) {
        fiche = Math.max(fiche, a);
      }
    }
  }
  if (exact) {
    return mesure > exact ? { a: mesure, source: 'partielle', sur: false } : { a: exact, source: 'tableau', sur: douteuse <= exact && incomparable <= exact };
  }
  if (!fiche) {
    return mesure ? { a: mesure, source: 'partielle', sur: false } : undefined;
  }
  const atteinte = Math.max(incomparable, douteuseProche) >= fiche;
  fiche = Math.max(fiche, incomparable);
  const { sMax } = t.plages.moteur;
  // BUG-008 : essais avec cette hélice ou une hélice incomparable, sinon tous ; le plus haut S décide.
  const sLePlusHaut = (essais: Essai[]) => Math.max(0, ...essais.map((e) => e.s ?? 0));
  const sEssaye = sLePlusHaut(t.essais.filter((e) => comparer(t, e) !== 'autre')) || sLePlusHaut(t.essais);
  const tropDeS = t.s !== undefined && ((sMax !== undefined && t.s > sMax) || (sEssaye > 0 && sEssaye < t.s));
  if (mesure >= fiche || tropDeS) {
    return { a: Math.max(mesure, fiche), source: 'partielle', sur: false };
  }
  // BUG-007 : un essai sans aucun courant lisible interdit un « ok » sur la fiche.
  const essaisLisibles = t.essais.every((e) => e.points.some((p) => p.a));
  return { a: fiche, source: 'fiche', sur: t.s !== undefined && essaisLisibles && !atteinte && douteuse <= fiche };
}

/** Diamètre maximal de chaque taille, en centièmes (BUG-023) ; recopié de la fiche. */
const MAXIMUMS: Record<string, number> = { '65mm': 140, '75mm': 180, '2po': 210, '3po': 310, '3.5po': 370, '5po': 530, '7po': 740 };

/** Plus grande hélice, en centièmes de pouce, qui garde un « ok » sans essai (071) ; recopié de la fiche. */
const WHOOP_SANS_ESSAI: Record<string, number> = { '65mm': 122.1, '75mm': 160 };

/**
 * Sans essai utilisable : l'hélice du build face à la plus grande taille du moteur (BUG-023), puis, pour un whoop, à la
 * plus petite (071), où un diamètre inconnu ne suffit plus.
 */
function tailleAttendue(t: Tirage): 'sans_taille' | 'grande' | 'incomparable' | 'helice' | 'convient' {
  if (!t.tailles) return 'sans_taille';
  const max = Math.max(...t.tailles.map((c) => MAXIMUMS[c]!));
  if (!t.diametreConnu && !t.taillesHelice) return 'incomparable';
  const plusPetite = t.diametreConnu ? t.helice : Math.min(...t.taillesHelice!.map((c) => MAXIMUMS[c]!));
  if (plusPetite > max) return 'grande';
  const whoop = Math.min(...t.tailles.map((c) => WHOOP_SANS_ESSAI[c] ?? Infinity));
  if (whoop === Infinity) return 'convient';
  if (!t.diametreConnu) return 'incomparable';
  return t.helice > whoop ? 'helice' : 'convient';
}

/** Courant à accepter en plus de la fiche (BUG-007), ou la raison de ne pas s'y fier. */
function prudentAttendu(t: Tirage, fiche: number, marge: boolean): number | 'incomparable' | 'grande' | 'grande avec essai' | 'helice' | 'sans_taille' {
  const retenus = t.essais.flatMap((e) => {
    const a = Math.max(0, ...e.points.map((p) => p.a ?? 0));
    return e.s && t.s && e.s >= t.s && a ? [{ ...dimensions(t, e.helice), a: (a * t.s) / e.s }] : [];
  });
  if (!retenus.length) {
    const taille = tailleAttendue(t);
    return taille === 'convient' ? fiche : taille; // 3 pales : la fiche suffit
  }
  // BUG-022 : sous 2 pouces, à l'ESC seulement, le pas inconnu compte pour le pire cas, et aucun essai ne couvre l'hélice.
  if (!t.pasConnu && (!marge || t.helice >= 200)) return 'incomparable';
  // BUG-039 : au-dessus de la plus grande taille du moteur et du plus grand essai retenu, jamais de « ok ».
  if (t.tailles && t.helice > Math.max(...t.tailles.map((c) => MAXIMUMS[c]!), ...retenus.map((e) => e.diametre))) return 'grande avec essai';
  if (t.pasConnu && retenus.some((e) => e.diametre >= t.helice && (e.pas ?? 0) >= 360 && e.pales >= 3)) return fiche;
  const plusFort = Math.max(...retenus.map((e) => e.a));
  return Math.max(fiche, ...retenus.filter((e) => plusFort - e.a < 1e-3).map((e) => {
    if (!e.pas) return Infinity;
    const pas = !t.pasConnu ? 1.25 : t.helice < 200 ? Math.min(1.25, 360 / e.pas) : 360 / e.pas;
    return e.a * (e.pales === 2 ? 1.2 : 1) * Math.max(1, (t.helice / e.diametre) ** 3) * Math.max(1, pas);
  }));
}

/** Niveau de chaque borne de chaque pièce ; `seule` faux : une tension trop basse ne prouve rien. */
function elementsAttendus({ s, plages }: Tirage, seule: boolean): Niveau {
  if (!s) return 'non_verifie';
  const avis = Object.entries(plages).flatMap(([role, { sMin, sMax, vMin, vMax }]): Niveau[] => {
    const trop: Niveau = role === 'vtx' ? 'orange' : 'rouge';
    const pasAssez: Niveau = role === 'vtx' || role === 'moteur' ? 'orange' : 'rouge';
    let haut: Niveau = sMin === s ? 'ok' : 'non_verifie';
    if (sMax) haut = s > sMax ? trop : 'ok';
    else if (vMax) haut = s * 370 > vMax ? trop : s * 420 > vMax ? 'orange' : 'ok';
    let bas: Niveau = role === 'moteur' || sMax === s ? 'ok' : 'non_verifie';
    if (sMin) bas = s < sMin ? pasAssez : 'ok';
    else if (vMin) bas = s * 370 < vMin ? pasAssez : s * 350 < vMin ? 'orange' : 'ok';
    return [haut, seule || bas === 'non_verifie' ? bas : 'ok'];
  });
  return (['rouge', 'orange', 'non_verifie', 'ok'] as const).find((n) => avis.includes(n)) ?? 'ok';
}

const REPERES: Record<string, [orange: number, rouge: number]> = { '510-4': [2700, 3400], '510-6': [2100, 2600], '350-4': [4000, 5000], '350-6': [3000, 3800], '150-3': [11000, 13800] };

/** « ok » dus à un essai plus grand que la taille annoncée du moteur (BUG-039). */
let essaiPlusGrand = 0;
/** « Non vérifié » d'une hélice trop grande malgré un essai retenu : même texte que sans essai, compté à part. */
let grandeAvecEssai = 0;
/** Refus et « ok » d'un moteur de whoop sans essai (071), comptés à part. */
const whoopSansEssai = { refus: 0, ok: 0 };

/** Niveau, puis source du courant et rappel « plusieurs batteries » quand ils sont dus. */
function attendu(t: Tirage): Record<string, string> {
  const seule = t.quantite === 1 && !t.secondeLigne;
  const courant = courantAttendu(t);
  const rendre = (niveau: Niveau, source?: string) => {
    const alerte = niveau === 'rouge' || niveau === 'orange';
    if (!seule) return alerte ? [niveau, source, 'alerte'].filter(Boolean).join(' ') : 'non_verifie';
    return [niveau, ...(source && niveau !== 'non_verifie' ? [source] : [])].join(' ');
  };
  const selonCourant = (juger: (a: number) => Niveau, marge: boolean) => {
    if (!courant) return 'non_verifie';
    const niveau = juger(courant.a);
    if (niveau !== 'ok') return rendre(niveau, courant.source === 'tableau' ? undefined : courant.source);
    if (!courant.sur || !seule) return 'non_verifie';
    if (courant.source === 'tableau') return 'ok';
    const prudent = prudentAttendu(t, courant.a, marge);
    if (prudent === 'sans_taille') return 'ok sans_taille';
    if (prudent === 'helice') whoopSansEssai.refus += 1;
    if (!t.essais.length && t.tailles?.some((c) => WHOOP_SANS_ESSAI[c]) && typeof prudent === 'number') whoopSansEssai.ok += 1;
    if (prudent === 'grande avec essai') {
      grandeAvecEssai += 1;
      return 'non_verifie grande';
    }
    if (typeof prudent === 'string') return `non_verifie ${prudent}`;
    if (t.tailles && t.helice > Math.max(...t.tailles.map((c) => MAXIMUMS[c]!))) essaiPlusGrand += juger(prudent - 1e-3) === 'ok' ? 1 : 0;
    return juger(prudent - 1e-3) === 'ok' ? 'ok fiche' : 'non_verifie helice';
  };
  // Ticket 062 : de 80 à 100 %, « non vérifié » si 80 % suffisent à tout ce qu'un « ok » demande, hélice de 2 pouces ou plus.
  const decharge = () => {
    const avec = (pourcent: number) => selonCourant((a) => (10 * t.mah * t.c >= 4 * pourcent * a ? 'ok' : 'orange'), false);
    const [plein, proche] = [avec(100), avec(80)];
    const palier = plein.startsWith('orange') && proche.startsWith('ok') && t.diametreConnu && t.helice >= 200;
    return palier ? proche.replace('ok', 'non_verifie proche') : plein;
  };
  // Ticket 055 : sous 0,6 × le diamètre maximal de la plus petite taille du moteur, une remarque, quel que soit le niveau.
  const petite = t.diametreConnu && t.tailles && 10 * t.helice < 6 * Math.min(...t.tailles.map((c) => MAXIMUMS[c]!));
  const repere = t.diametreConnu && REPERES[`${t.helice}-${t.s}`];
  return {
    esc: selonCourant((a) => (t.esc_a < a ? 'rouge' : 10 * t.esc_a < 12 * a ? 'orange' : 'ok'), true),
    elements: rendre(elementsAttendus(t, seule)),
    kv: rendre(!repere ? 'non_verifie' : t.kv > repere[1] ? 'rouge' : t.kv > repere[0] ? 'orange' : 'ok') + (petite ? ' petite' : ''),
    decharge: seule ? decharge() : 'non_verifie',
  };
}

const RAPPELS: Record<string, string> = {
  'cal.esc.non_verifie_helice': 'helice', 'cal.decharge.non_verifie_helice': 'helice', 'cal.helice.non_comparable': 'incomparable',
  'cal.esc.non_verifie_helice_grande': 'grande', 'cal.decharge.non_verifie_helice_grande': 'grande', 'cal.esc.source_fiche_sans_taille': 'sans_taille',
  'cal.decharge.proche': 'proche', 'cal.esc.source_fiche': 'fiche', 'cal.esc.source_partielle': 'partielle', 'cal.batteries.alerte': 'alerte', 'cal.kv.helice_petite': 'petite' };

it(`${TIRAGES} builds au hasard : mêmes niveaux et mêmes sources que les règles de la fiche`, () => {
  const vus = new Map<string, number>();
  for (let n = 0; n < TIRAGES; n++) {
    const tirage = tirer();
    const build = versBuild(tirage);
    const obtenu = Object.fromEntries(
      COMPARES.map(([controle, controler]) => {
        const { niveau, message, complements = [] } = controler(build);
        return [controle, [niveau, ...[message, ...complements].flatMap((c) => RAPPELS[c.cle] ?? [])].join(' ')];
      }),
    );
    const voulu = attendu(tirage);
    if (Object.keys(voulu).some((controle) => voulu[controle] !== obtenu[controle])) {
      expect({ tirage, ...obtenu }).toEqual({ tirage, ...voulu });
    }
    Object.entries(voulu).forEach(([controle, cas]) => vus.set(`${controle} ${cas}`, (vus.get(`${controle} ${cas}`) ?? 0) + 1));
  }
  // Le tirage doit atteindre tous les cas, sinon l'accord ne prouve rien.
  const manquantes = ['rouge', 'orange'].flatMap((n) => ['', ' fiche', ' partielle', ' alerte', ' fiche alerte', ' partielle alerte'].map((c) => `esc ${n}${c}`))
    .concat('esc ok', 'esc ok fiche', 'decharge ok', 'decharge ok fiche', 'esc ok sans_taille', 'decharge ok sans_taille', 'esc non_verifie grande', 'decharge non_verifie grande', 'esc non_verifie helice', 'esc non_verifie incomparable', 'decharge non_verifie helice', 'decharge non_verifie incomparable', 'decharge orange partielle', 'decharge orange fiche', 'decharge non_verifie proche', 'decharge non_verifie proche fiche', 'decharge non_verifie proche sans_taille', 'elements ok', 'elements orange', 'elements rouge alerte', 'elements orange alerte', 'kv ok', 'kv ok petite', 'kv non_verifie petite', 'kv rouge alerte', 'kv orange alerte')
    .filter((cas) => (vus.get(cas) ?? 0) < 50);
  expect(manquantes).toEqual([]);
  expect(Math.min(essaiPlusGrand, grandeAvecEssai, whoopSansEssai.refus, whoopSansEssai.ok)).toBeGreaterThan(50);
});
