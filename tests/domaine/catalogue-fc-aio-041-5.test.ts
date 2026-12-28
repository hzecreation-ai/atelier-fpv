/** Lot 041-5 : FC et cartes tout-en-un comparés au relevé des pages du 2026-12-28, puis essayés dans des builds. */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { poidsTotal } from '@/domaine/calcul/poids';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';

const { pieceParId } = chargerCatalogue();

function piece(id: string) {
  const trouvee = pieceParId(id);
  if (!trouvee) {
    throw new Error(`Pièce absente du catalogue : ${id}`);
  }
  return trouvee;
}

function monter(...ids: string[]): BuildResolu {
  // La catégorie de la pièce est son rôle ; TypeScript ne relie pas les deux unions.
  const lignes = ids.map((id) => {
    const p = piece(id);
    return { role: p.categorie, quantite: p.categorie === 'moteur' || p.categorie === 'helice' ? 4 : 1, piece: p } as LigneBuild;
  });
  return { id: 'lot', nom: '041-5', lignes };
}

const controler = (...ids: string[]) =>
  Object.fromEntries(controlerCompatibilite(monter(...ids)).map((r) => [r.controle, { niveau: r.niveau, cle: r.message.cle }]));

const carres = (entraxes: number[]) => entraxes.map((e) => [e, e]);

// Identifiant, poids, S minimum et maximum, entraxes (le premier annoncé d'abord), rôles intégrés.
const FC: [string, number, number, number, number[], string[]][] = [
  ['fc-geprc-gep-f405-hd-v2', 7.7, 3, 6, [30.5], []],
  ['fc-foxeer-h7-mpu6000', 7.8, 4, 8, [30.5], []],
  ['fc-foxeer-f722-v4-mpu6000-8s', 7.7, 4, 8, [30.5], []],
  ['fc-iflight-borg-h7', 17, 4, 12, [30.5], []],
  ['fc-skystars-f7-hd-wifi', 6.9, 3, 6, [30.5], []],
  ['fc-matek-h743-slim-v4', 7, 2, 8, [30.5], []],
  ['fc-matek-f405-hdte', 7, 3, 12, [30.5], []],
  ['fc-rush-blade-f722-v2-digital', 11, 3, 6, [30.5], []],
  ['fc-micoair-h743-v2', 9, 2, 6, [30.5], []],
  ['fc-pilotix-f405-v3', 9.6, 3, 6, [30.5], []],
  ['fc-flywoo-goku-f7-pro-v2', 9.9, 2, 6, [30.5], []],
  ['fc-flyingrc-h7d-pro', 9.3, 3, 6, [30.5], []],
  ['fc-newbeedrone-hummingbird-305-f7-elrs', 10, 3, 8, [30.5], ['recepteur']],
  ['fc-fettec-fc-g4-n-v1-7', 5.37, 2, 6, [20, 30.5], []],
  ['fc-foxeer-h7-mini-mpu6000', 5.6, 4, 8, [20], []],
  ['fc-foxeer-f722-mini-v4-icm42688', 4, 2, 6, [20], []],
  ['fc-foxeer-f722-v4-mini-8s-double-bec', 5.6, 4, 8, [20], []],
  ['fc-skystars-f7-rs', 4.9, 3, 6, [20], []],
  ['fc-skystars-f405-mini-hd-v2', 4, 3, 6, [20], []],
  ['fc-rush-blade-f722-mini-analog', 5, 3, 6, [20], []],
  ['fc-hglrc-specter-f722-lite-elrs', 4, 2, 6, [20], ['recepteur']],
];

// Les mêmes, puis le courant : continu et par moteur écrits sur la page, ou seulement annoncé.
const TOUT_EN_UN: [string, number, number, number, number[], string[], 'courant_continu_a' | 'courant_annonce_a', number][] = [
  ['fc-betafpv-matrix-1s-3in1', 3.8, 1, 1, [25.5], ['esc', 'recepteur'], 'courant_annonce_a', 12],
  ['fc-betafpv-air-g4-4in1', 2.9, 1, 1, [26], ['esc', 'vtx'], 'courant_annonce_a', 5],
  ['fc-betafpv-matrix-1s-p1-hd', 4.6, 1, 1, [25.5], ['esc', 'vtx', 'recepteur'], 'courant_annonce_a', 12],
  ['fc-happymodel-crazyf405hd-elrs', 4.8, 1, 2, [25.5], ['esc', 'recepteur'], 'courant_annonce_a', 12],
  ['fc-happymodel-x14-elrs', 8.3, 1, 2, [25.5], ['esc', 'vtx', 'recepteur'], 'courant_annonce_a', 12],
  ['fc-tbs-lucid-aio-1-2s', 4, 1, 2, [25.5], ['esc', 'recepteur'], 'courant_annonce_a', 7],
  ['fc-flywoo-goku-f405-hd-1-2s-12a-v2', 4.9, 1, 2, [25.5], ['esc', 'recepteur'], 'courant_continu_a', 12],
  ['fc-geprc-taker-f411-12a-e', 4.2, 1, 2, [25.5], ['esc', 'recepteur'], 'courant_annonce_a', 12],
  ['fc-darwinfpv-f435-15a-elrs', 4.9, 1, 3, [25.5], ['esc', 'recepteur'], 'courant_continu_a', 15],
  ['fc-hdzero-aio15', 7.2, 2, 3, [25.5], ['esc', 'vtx', 'recepteur'], 'courant_continu_a', 15],
  ['fc-betafpv-f4-2-3s-20a-v1', 5.58, 2, 3, [26], ['esc', 'recepteur'], 'courant_annonce_a', 20],
  ['fc-axisflying-argus-h743-25a', 6.2, 2, 3, [25.5], ['esc', 'recepteur'], 'courant_annonce_a', 25],
  ['fc-geprc-taker-f411-8bit-12a', 7, 2, 4, [25.5], ['esc'], 'courant_annonce_a', 12],
  ['fc-iflight-blitz-whoop-f411', 7.5, 2, 4, [25.5], ['esc'], 'courant_annonce_a', 20],
  ['fc-deepspace-talos-f405-20a-elrs', 8.5, 2, 4, [25.5], ['esc', 'recepteur'], 'courant_annonce_a', 20],
  ['fc-flywoo-goku-f405-hd-3-4s-20a-elrs', 5.2, 3, 4, [25.5], ['esc', 'recepteur'], 'courant_annonce_a', 20],
  ['fc-geprc-taker-g4-35a', 7.7, 2, 4, [25.5, 26.5], ['esc'], 'courant_annonce_a', 35],
  ['fc-geprc-gep-f411-35a', 8.8, 2, 6, [25.5], ['esc'], 'courant_annonce_a', 35],
  ['fc-foxeer-reaper-aio-f745-45a', 8.6, 2, 6, [25.5], ['esc'], 'courant_continu_a', 45],
  ['fc-skystars-f405-aio-40a', 12.6, 3, 6, [25.5], ['esc'], 'courant_annonce_a', 40],
  ['fc-hdzero-gamma-45a', 8.4, 3, 6, [25.5], ['esc', 'recepteur'], 'courant_continu_a', 45],
  ['fc-rush-blade-f7-aio-45a', 9, 3, 6, [25.5, 26.5], ['esc'], 'courant_annonce_a', 45],
  ['fc-deepspace-talos-h7-40a', 8.5, 3, 6, [25.5], ['esc'], 'courant_continu_a', 40],
  ['fc-flywoo-goku-gn745-45a-v3', 9.4, 2, 6, [25.5], ['esc'], 'courant_annonce_a', 45],
  ['fc-oddityrc-f7-40a', 8.8, 4, 6, [25.5, 26.5], ['esc'], 'courant_annonce_a', 40],
];

const LOT: typeof FC = [...FC, ...TOUT_EN_UN.map(([id, poids_g, min, max, entraxes, roles]): (typeof FC)[number] => [id, poids_g, min, max, entraxes, roles])];

it.each(LOT)('%s : valeurs de la page source', (id, poids_g, s_min, s_max, [premier, ...autres], roles) => {
  const { caracteristiques, ...reste } = piece(id);
  expect(reste).toMatchObject({ categorie: 'fc', poids_g, source: { verifie_le: '2026-12-28' } });
  expect(caracteristiques).toMatchObject({ s_min, s_max, entraxe_mm: [premier, premier] });
  const { autres_entraxes_mm = [], roles_integres = [] } = caracteristiques as { autres_entraxes_mm?: number[][]; roles_integres?: string[] };
  expect([autres_entraxes_mm, roles_integres]).toEqual([carres(autres), roles]);
});

it.each(FC)('%s : aucun courant, la carte n’a pas d’ESC', (id) => {
  expect(piece(id).caracteristiques).not.toHaveProperty('courant_continu_a');
  expect(piece(id).caracteristiques).not.toHaveProperty('courant_annonce_a');
});

it.each(TOUT_EN_UN)('%s : courant du bon côté, réserve seulement s’il n’est qu’annoncé', (id, _p, _min, _max, _e, _r, champ, courant) => {
  const autre = champ === 'courant_continu_a' ? 'courant_annonce_a' : 'courant_continu_a';
  expect(piece(id).caracteristiques).toMatchObject({ [champ]: courant });
  expect(piece(id).caracteristiques).not.toHaveProperty(autre);
  expect((piece(id).source.reserves ?? []).includes('courant_esc_ambigu')).toBe(champ === 'courant_annonce_a');
});

it('46 cartes, et chaque taille du whoop au 7 pouces en reçoit', () => {
  expect(new Set(LOT.map(([id]) => id)).size).toBe(46);
  const tailles = new Set(LOT.flatMap(([id]) => piece(id).classes));
  expect([...tailles].sort()).toEqual(['2.5po', '2po', '3.5po', '3po', '5po', '65mm', '75mm', '7po']);
});

describe('5 pouces 6S, moteur à 35,08 A', () => {
  const BASE = ['chassis-tbs-source-one-v6-5po', 'moteur-iflight-xing2-2207-1855kv', 'helice-gemfan-hurricane-51433-3', 'batterie-tattu-r-line-v6-6s-1300-160c-st', 'vtx-speedybee-tx-ultra'];

  // Continu : 45 A dépasse 35,08 × 1,2 = 42,1 A, 40 A est entre les deux. Annoncé : jamais « ok ».
  it.each([
    ['fc-foxeer-reaper-aio-f745-45a', 'ok', 'cal.esc.ok'],
    ['fc-deepspace-talos-h7-40a', 'orange', 'cal.esc.orange'],
    ['fc-rush-blade-f7-aio-45a', 'non_verifie', 'cal.esc.non_verifie'],
    ['fc-skystars-f405-aio-40a', 'orange', 'cal.esc.orange_annonce'],
    ['fc-geprc-gep-f411-35a', 'rouge', 'cal.esc.rouge_annonce'],
  ])('%s : ESC %s', (id, niveau, cle) => {
    expect(controler(...BASE, id).esc).toEqual({ niveau, cle });
  });

  it('une carte limitée à 4S est signalée', () => {
    expect(controler(...BASE, 'fc-geprc-taker-g4-35a').elements.niveau).toBe('rouge');
    expect(controler(...BASE, 'fc-geprc-gep-f411-35a').elements.niveau).toBe('ok');
  });

  it.each([
    ['fc-matek-h743-slim-v4', 'ok'],
    ['fc-fettec-fc-g4-n-v1-7', 'ok'],
    ['fc-skystars-f7-rs', 'orange'],
  ])('%s sur un ESC de 30,5 mm : pile %s', (id, niveau) => {
    expect(controler(...BASE, id, 'esc-foxeer-reaper-55a-8s-4-en-1').entraxe_pile.niveau).toBe(niveau);
  });
});

it('7 pouces 6S : la GOKU F7 Pro V2 se monte avec un ESC de 60 A (moteur à 45,11 A)', () => {
  const ids = ['chassis-geprc-mark4-7', 'moteur-t-motor-f90-2806-5-1300kv', 'helice-hqprop-durable-7x4x3', 'batterie-tattu-r-line-6s-2200-95c', 'vtx-speedybee-tx-ultra', 'fc-flywoo-goku-f7-pro-v2', 'esc-geprc-taker-h60-bls-60a-4-en-1'];
  expect(controler(...ids)).toMatchObject({ esc: { niveau: 'ok' }, elements: { niveau: 'ok' }, entraxe_pile: { niveau: 'ok' } });
});

// Règle relue dans la citation de la page, sans passer par le relevé ci-dessus.
it('courant continu : la citation écrit « continuous », « par moteur » et le même chiffre, jamais « up to »', () => {
  const continus = TOUT_EN_UN.map(([id]) => piece(id)).filter((p) => 'courant_continu_a' in p.caracteristiques);
  expect(continus).toHaveLength(6);
  for (const { id, caracteristiques, source } of continus) {
    const citation = /Courant de l’ESC : « ([^»]+) »/.exec(source.remarque ?? '')?.[1] ?? '';
    const { courant_continu_a } = caracteristiques as { courant_continu_a?: number };
    expect([id, /continuous/i.test(citation), /per channel|each motor|A ?x ?4/i.test(citation), /up to/i.test(citation)]).toEqual([id, true, true, false]);
    expect([id, Number(/(\d+) ?A/.exec(citation)?.[1])]).toEqual([id, courant_continu_a]);
  }
});

it.each(LOT)('%s : remplit le rôle FC, et le rôle ESC seulement si elle en contient un', (id, _p, _min, _max, _e, roles) => {
  const { rolesNonComptes } = poidsTotal(monter('chassis-tbs-source-one-v6-5po', id));
  expect([rolesNonComptes.includes('fc'), rolesNonComptes.includes('esc')]).toEqual([false, !roles.includes('esc')]);
});

describe('whoops', () => {
  const W65 = ['chassis-betafpv-meteor65-air', 'moteur-betafpv-0702-ii-30000kv', 'helice-gemfan-1219s-3', 'batterie-betafpv-lava-1s-260-80c'];
  const W75 = ['chassis-betafpv-air75-ii', 'moteur-rcinpower-gts-v3-1003-10000kv', 'helice-gemfan-1608-3', 'batterie-gnb-hv-2s-350-70c'];

  // 5,15 A : 5 A annoncés alertent, 12 A annoncés ne rassurent pas.
  it.each([
    ['fc-betafpv-air-g4-4in1', 'rouge'],
    ['fc-betafpv-matrix-1s-3in1', 'non_verifie'],
  ])('65 mm 1S, %s : ESC %s', (id, niveau) => {
    expect(controler(...W65, id).esc.niveau).toBe(niveau);
  });

  // 5,7 A : 12 A continus par moteur suffisent ; 7 A annoncés dépassent 6,84 A sans rien prouver.
  it.each([
    ['fc-flywoo-goku-f405-hd-1-2s-12a-v2', 'ok'],
    ['fc-tbs-lucid-aio-1-2s', 'non_verifie'],
  ])('75 mm 2S, %s : ESC %s', (id, niveau) => {
    expect(controler(...W75, id).esc.niveau).toBe(niveau);
  });

  it('une carte 1S sur une batterie 2S est signalée, une carte 1-2S avec VTX convient', () => {
    expect(controler(...W75, 'fc-happymodel-x14-elrs').elements.niveau).toBe('ok');
    expect(controler(...W75, 'fc-betafpv-matrix-1s-3in1').elements.niveau).toBe('rouge');
  });

  it('seuls les rôles prouvés sont couverts : sans récepteur certain, il reste demandé', () => {
    expect(poidsTotal(monter(...W75, 'fc-happymodel-x14-elrs')).rolesNonComptes).not.toContain('recepteur');
    for (const id of ['fc-geprc-taker-f411-8bit-12a', 'fc-betafpv-air-g4-4in1']) {
      expect(poidsTotal(monter(...W75, id)).rolesNonComptes).toContain('recepteur');
    }
  });

  it('poids du 65 mm calculé à la main', () => {
    // 2,67 + 4 × moteur + 4 × hélice + 3,8 + 7,11
    const attendu = 2.67 + 4 * piece(W65[1]).poids_g + 4 * piece(W65[2]).poids_g + 3.8 + 7.11;
    expect(poidsTotal(monter(...W65, 'fc-betafpv-matrix-1s-3in1')).avecBatterie.valeur).toBeCloseTo(attendu, 2);
  });
});
