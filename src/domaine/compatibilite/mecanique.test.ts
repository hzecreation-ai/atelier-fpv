import { i18n } from '@/i18n';
import { traduireMessage } from '@/i18n/messages';

import { buildCompatible, NOMBRES_ILLISIBLES } from '../../../tests/jeux/compatibilite';
import { enEspacesSimples } from '../../../tests/jeux/textes';

import { controlerCamera, controlerEntraxeMoteur, controlerEntraxePile, controlerHelice } from './mecanique';
import { enPouces } from './taille-helice';

const formats = (...noms: string[]) => noms.map((nom) => ({ cle: `cal.format_camera.${nom}`, parametres: {} }));
const entraxe = (largeur_mm: number, longueur_mm: number) => ({ cle: 'cal.entraxe', parametres: { largeur_mm, longueur_mm } });

/** Entraxes qui ne sont pas une donnée. */
const ENTRAXES_ILLISIBLES: [string, unknown][] = [
  ['absent', undefined],
  ['null', null],
  ['un seul côté', [16]],
  ['trois côtés', [16, 16, 16]],
  ['NaN', [16, Number.NaN]],
  ['négatif', [-16, -16]],
  ['en texte', '16x16'],
  ['textes', ['16', '16']],
  ['nombre seul', 16],
];

describe('contrôle 1 : hélice et châssis', () => {
  const controler = (helice_max_po: unknown, helice_conseillee_po: unknown, diametre_po: unknown) =>
    controlerHelice(buildCompatible({ chassis: { helice_max_po, helice_conseillee_po }, helice: { diametre_po } }));

  // Exemples du PO (ticket 005), puis limites exactes des deux côtés.
  it.each([
    [5.1, undefined, 5.1, 'ok', 'ok'],
    [5.1, undefined, 5.2, 'orange', 'orange_max'],
    [5, undefined, 5.1, 'orange', 'orange_max'],
    [5.1, undefined, 5.5, 'rouge', 'rouge_max'],
    [1.22, undefined, 1.26, 'rouge', 'rouge_max'],
    [undefined, 5, 5, 'ok', 'ok'],
    [undefined, 5, 5.1, 'non_verifie', 'non_verifie_conseillee'],
    [undefined, 5, 5.15, 'non_verifie', 'non_verifie_conseillee'],
    [undefined, 5, 5.5, 'orange', 'orange_conseillee'],
    [undefined, 5, 6, 'rouge', 'rouge_conseillee'],
    [undefined, 3.5, 3.6, 'non_verifie', 'non_verifie_conseillee'],
    [undefined, 3.5, 4, 'rouge', 'rouge_conseillee'],
    [5.1, 5, 5.1, 'ok', 'ok'],
    [undefined, undefined, 5.1, 'non_verifie', 'non_verifie'],
    [5.1, undefined, 3, 'ok', 'ok'],
    [5, undefined, 5.01, 'orange', 'orange_max'],
    [5, undefined, 5.15, 'orange', 'orange_max'],
    [5, undefined, 5.151, 'rouge', 'rouge_max'],
    [undefined, 5, 5.01, 'non_verifie', 'non_verifie_conseillee'],
    [undefined, 5, 5.151, 'orange', 'orange_conseillee'],
    [undefined, 5, 5.501, 'rouge', 'rouge_conseillee'],
  ])('max %s, conseillée %s, hélice %s : %s (%s)', (max, conseillee, helice, niveau, cle) => {
    const verdict = controler(max, conseillee, helice);
    expect(verdict).toMatchObject({ niveau, message: { cle: `cal.helice.${cle}` } });
    if (cle !== 'non_verifie' && helice !== 1.26) {
      expect(verdict.message.textes).toEqual({ helice: [enPouces(helice)], chassis: [enPouces((max ?? conseillee) as number)] });
    }
  });

  // Cas limites du PO (BUG-017) : hélice, châssis, tailles écrites, résultat avec un maximum, puis avec une taille conseillée.
  it.each([
    [1.6, 1.57, '40 mm', '40 mm', 'ok', 'ok'],
    [1.42, 1.38, '36 mm', '35 mm', 'orange', 'non_verifie'],
    [1.61, 1.57, '41 mm', '40 mm', 'orange', 'non_verifie'],
    [1.61, 1.6, '41 mm', '40 mm', 'orange', 'non_verifie'],
    [1.81, 1.77, '46 mm', '45 mm', 'orange', 'non_verifie'],
    [1.81, 1.8, '46 mm', '45 mm', 'orange', 'non_verifie'],
    [1.26, 1.22, '32 mm', '31 mm', 'rouge', 'orange'],
    [1.77, 1.57, '45 mm', '40 mm', 'rouge', 'rouge'],
    [2, 1.77, '51 mm', '45 mm', 'rouge', 'rouge'],
    [1.22, 5, '1,22 pouces', '5 pouces', 'ok', 'ok'],
    // Châssis juste au-dessus de 45 mm : en pouces, comme avant.
    [1.8, 1.81, '1,8 pouces', '1,81 pouces', 'ok', 'ok'],
    [1.82, 1.81, '1,82 pouces', '1,81 pouces', 'orange', 'non_verifie'],
    // Même taille lue (BUG-019) : à partir de 1 mm d'écart réel, tailles réelles comparées et écrites au dixième.
    [1.4, 1.38, '35 mm', '35 mm', 'ok', 'ok'],
    [1.25, 1.19, '31,8 mm', '30,2 mm', 'rouge', 'orange'],
    [1.24, 1.2, '31,5 mm', '30,5 mm', 'rouge', 'orange'],
    [1.6, 1.55, '40,6 mm', '39,4 mm', 'rouge', 'orange'],
    [1.4, 1.36, '35,6 mm', '34,5 mm', 'orange', 'non_verifie'],
    [1.8, 1.76, '45,7 mm', '44,7 mm', 'orange', 'non_verifie'],
    [1.19, 1.25, '31 mm', '31 mm', 'ok', 'ok'],
  ])('hélice %s, châssis %s : %s et %s, %s ou %s', (helice, chassis, helice_ecrite, chassis_ecrit, avec_max, conseillee) => {
    const resultats = [controler(chassis, undefined, helice), controler(undefined, chassis, helice)];
    expect(resultats.map((r) => r.niveau)).toEqual([avec_max, conseillee]);
    for (const { niveau, message } of resultats) {
      const texte = enEspacesSimples(traduireMessage(i18n.t, message));
      expect(texte.startsWith(message.cle === 'cal.helice.non_verifie_conseillee'
        ? `Le fabricant du châssis annonce une taille de ${chassis_ecrit}, sans maximum précis, et tes hélices mesurent ${helice_ecrite}.`
        : `Tes hélices (${helice_ecrite}) `)).toBe(true);
      expect(texte).toContain(chassis_ecrit);
      expect(texte.includes(' mm') && texte.includes('pouces')).toBe(false);
      expect(texte.includes('ne dépassent pas')).toBe(niveau === 'ok');
    }
  });

  it('BUG-017 : une hélice 1 mm trop grande n’est jamais « ok », la même taille l’est toujours (20 à 60 mm)', () => {
    // Pouces au centième, comme au catalogue.
    const enPo = (mm: number) => Math.round((mm / 25.4) * 100) / 100;
    for (let mm = 20; mm <= 60; mm += 1) {
      for (const [max, conseillee] of [[enPo(mm), undefined], [undefined, enPo(mm)]]) {
        expect([mm, controler(max, conseillee, enPo(mm)).niveau]).toEqual([mm, 'ok']);
        expect([mm, controler(max, conseillee, enPo(mm + 1)).niveau]).not.toEqual([mm, 'ok']);
      }
    }
  });

  it('BUG-019 : au centième de pouce, de 0,8 à 1,8, jamais « ok » si l’hélice dépasse de 1 mm ou plus', () => {
    const fautes: string[] = [];
    for (let chassis = 80; chassis <= 180; chassis += 1) {
      for (let helice = chassis; helice <= 180; helice += 1) {
        for (const verdict of [controler(chassis / 100, undefined, helice / 100), controler(undefined, chassis / 100, helice / 100)]) {
          // 1 mm = 3,94 centièmes de pouce : dès 4 centièmes.
          if (helice - chassis >= 4 && verdict.niveau === 'ok') fautes.push(`${chassis} / ${helice}`);
        }
      }
    }
    expect(fautes).toEqual([]);
  });

  it('BUG-019 : exactement 1 mm n’est plus « ok », juste en dessous si', () => {
    const niveau = (ecart_mm: number) => controler(39.4 / 25.4, undefined, (39.4 + ecart_mm) / 25.4).niveau;
    expect([0, 0.99, 1].map(niveau)).toEqual(['ok', 'ok', 'orange']);
  });

  it.each(NOMBRES_ILLISIBLES)('donnée %s : non vérifié, donnée citée', (_cas, valeur) => {
    expect(controler(5.1, 5, valeur)).toMatchObject({
      niveau: 'non_verifie', message: { cle: 'cal.helice.non_verifie' }, manquants: [{ role: 'helice', donnee: 'diametre_po' }],
    });
    expect(controler(valeur, undefined, 5.1)).toMatchObject({ niveau: 'non_verifie', manquants: [{ role: 'chassis', donnee: 'taille_helice' }] });
    expect(controler(undefined, valeur, 5.1).niveau).toBe('non_verifie');
  });

  it('maximum illisible : la taille conseillée ne le remplace pas ; maximum absent ou null : si', () => {
    expect(controler(Number.NaN, 5, 5)).toMatchObject({ niveau: 'non_verifie', message: { cle: 'cal.helice.non_verifie' } });
    expect(controler(null, 5, 5).niveau).toBe('ok');
  });

  it('pièces absentes : non vérifié', () => {
    expect(controlerHelice(buildCompatible({ chassis: null, helice: null })).manquants).toEqual([
      { role: 'chassis', donnee: 'piece' }, { role: 'helice', donnee: 'piece' },
    ]);
  });
});

describe('contrôle 2 : entraxe du moteur', () => {
  const controler = (chassis: object, moteur: unknown) =>
    controlerEntraxeMoteur(buildCompatible({ chassis, moteur: { entraxe_mm: moteur } }));

  it.each([
    ['même entraxe', [16, 16], undefined, [16, 16], 'ok'],
    ['autre entraxe accepté', [16, 16], [[19, 19]], [19, 19], 'ok'],
    ['côtés inversés', [16, 19], undefined, [19, 16], 'ok'],
    ['différent', [16, 16], undefined, [19, 19], 'rouge'],
    ['différent de tous', [16, 16], [[19, 19]], [12, 12], 'rouge'],
    ['un seul côté différent', [16, 16], undefined, [16, 19], 'rouge'],
    // Tolérance de 0,5 mm par dimension, limite comprise.
    ['0,5 mm de plus', [16, 16], undefined, [16.5, 16.5], 'orange'],
    ['0,5 mm de moins', [16, 16], undefined, [15.5, 15.5], 'orange'],
    // En virgule flottante, 16,1 − 15,6 vaut un peu plus que 0,5.
    ['limite avec décimales', [15.6, 15.6], undefined, [16.1, 16.1], 'orange'],
    ['0,51 mm de plus', [16, 16], undefined, [16.51, 16.51], 'rouge'],
    ['0,51 mm de moins', [16, 16], undefined, [15.49, 15.49], 'rouge'],
    ['une seule dimension hors tolérance', [16, 16], undefined, [16, 16.6], 'rouge'],
    ['proche d’un autre entraxe', [16, 16], [[19, 19]], [19.3, 19.3], 'orange'],
    // Dimensions prises sur des entraxes carrés du châssis, exactement.
    ['16 × 19 sur 16 et 19 carrés', [16, 16], [[19, 19]], [19, 16], 'orange'],
    ['16 × 19 sur 16 et 19,1 carrés', [16, 16], [[19.1, 19.1]], [16, 19], 'rouge'],
    ['12 × 16 sur 16 × 19 et 12 carré', [16, 19], [[12, 12]], [12, 16], 'rouge'],
  ])('%s : %s + %s, moteur %s → %s', (_cas, entraxe_moteur_mm, autres_entraxes_moteur_mm, moteur, niveau) => {
    expect(controler({ entraxe_moteur_mm, autres_entraxes_moteur_mm }, moteur).niveau).toBe(niveau);
  });

  it('cite les entraxes du moteur et du châssis', () => {
    expect(controler({ autres_entraxes_moteur_mm: [[19, 19]] }, [12, 12]).message).toEqual({
      cle: 'cal.entraxe_moteur.different', parametres: {},
      textes: { moteur: [entraxe(12, 12)], chassis: [entraxe(16, 16), entraxe(19, 19)] },
    });
  });

  it.each(ENTRAXES_ILLISIBLES)('entraxe %s : non vérifié', (_cas, valeur) => {
    expect(controler({}, valeur)).toMatchObject({ niveau: 'non_verifie', manquants: [{ role: 'moteur', donnee: 'entraxe_mm' }] });
    expect(controler({ entraxe_moteur_mm: valeur }, [16, 16])).toMatchObject({
      niveau: 'non_verifie', manquants: [{ role: 'chassis', donnee: 'entraxe_moteur_mm' }],
    });
  });

  it('liste du châssis en partie illisible : ok si un entraxe lisible convient, sinon non vérifié', () => {
    const chassis = { autres_entraxes_moteur_mm: [[19, Number.NaN]] };
    expect(controler(chassis, [16, 16]).niveau).toBe('ok');
    expect(controler(chassis, [19, 19]).niveau).toBe('non_verifie');
    expect(controler({ autres_entraxes_moteur_mm: '19x19' }, [19, 19]).niveau).toBe('non_verifie');
    expect(controler({ autres_entraxes_moteur_mm: null }, [19, 19]).niveau).toBe('rouge');
    expect(controler({ entraxe_moteur_mm: undefined, autres_entraxes_moteur_mm: [[19, 19]] }, [16, 16]).niveau).toBe('non_verifie');
  });

  it('pièces absentes : non vérifié', () => {
    expect(controlerEntraxeMoteur(buildCompatible({ chassis: null, moteur: null }))).toMatchObject({
      niveau: 'non_verifie', manquants: [{ role: 'chassis', donnee: 'piece' }, { role: 'moteur', donnee: 'piece' }],
    });
  });
});

describe('contrôle 3 : entraxe de la pile', () => {
  const PILE = 'cal.entraxe_pile';

  it.each([
    ['tout correspond', {}, 'ok', 'ok'],
    ['ESC différent', { esc: { entraxe_mm: [25.5, 25.5] } }, 'rouge', 'different'],
    ['FC différent', { fc: { entraxe_mm: [25.5, 25.5] } }, 'rouge', 'different'],
    ['FC 0,5 mm plus grand', { fc: { entraxe_mm: [31, 31] } }, 'ok', 'ok'],
    ['FC 0,5 mm plus petit', { fc: { entraxe_mm: [30, 30] } }, 'ok', 'ok'],
    ['FC 0,51 mm plus grand', { fc: { entraxe_mm: [31.01, 31.01] } }, 'rouge', 'different'],
    ['FC 0,51 mm plus petit', { fc: { entraxe_mm: [29.99, 29.99] } }, 'rouge', 'different'],
    // Chacune à 0,5 mm du châssis, mais à 1 mm l'une de l'autre.
    ['FC 31, ESC 30', { fc: { entraxe_mm: [31, 31] }, esc: { entraxe_mm: [30, 30] } }, 'orange', 'cartes_differentes'],
    ['FC 20, ESC 30,5', { fc: { entraxe_mm: [20, 20] } }, 'orange', 'cartes_differentes'],
    ['pas de VTX', { vtx: null }, 'ok', 'ok'],
    ['ESC absent', { esc: null }, 'non_verifie', 'non_verifie'],
    ['ESC intégré au FC', { esc: null, fc: { roles_integres: ['esc'] } }, 'ok', 'ok'],
    ['AIO différente', { esc: null, vtx: null, fc: { entraxe_mm: [25.5, 25.5], roles_integres: ['esc', 'vtx'] } }, 'rouge', 'different'],
  ])('%s', (_cas, modifs, niveau, cle) => {
    expect(controlerEntraxePile(buildCompatible(modifs))).toMatchObject({ niveau, message: { cle: `${PILE}.${cle}` } });
  });

  it.each(ENTRAXES_ILLISIBLES)('VTX, entraxe %s : ni remarque ni donnée manquante', (_cas, entraxe_mm) => {
    expect(controlerEntraxePile(buildCompatible({ vtx: { entraxe_mm } }))).toMatchObject({ niveau: 'ok', complements: [], manquants: [] });
  });

  it('VTX différent : remarque au-delà de 0,5 mm, quel que soit le niveau, jamais si le châssis est mal connu', () => {
    const cles = (modifs: Parameters<typeof buildCompatible>[0]) => {
      const { niveau, complements } = controlerEntraxePile(buildCompatible(modifs));
      return [niveau, ...(complements ?? []).map((c) => c.cle)];
    };
    const vtx = { entraxe_mm: [25.5, 25.5] };
    expect(cles({ vtx })).toEqual(['ok', `${PILE}.vtx_different`]);
    expect(cles({ vtx: { entraxe_mm: [20.5, 20.5] } })).toEqual(['ok']);
    expect(cles({ vtx, fc: { entraxe_mm: undefined } })).toEqual(['non_verifie', `${PILE}.vtx_different`]);
    expect(cles({ vtx, fc: { entraxe_mm: [20, 20] } })).toEqual(['orange', `${PILE}.vtx_different`]);
    expect(cles({ vtx, chassis: { entraxes_pile_mm: undefined } })).toEqual(['non_verifie']);
  });

  it('cartes différentes : cite les deux entraxes ; rien si l’une est inconnue ou intégrée', () => {
    const fc = { entraxe_mm: [20, 20] };
    expect(controlerEntraxePile(buildCompatible({ fc })).message).toEqual({
      cle: `${PILE}.cartes_differentes`, parametres: {}, textes: { fc: [entraxe(20, 20)], esc: [entraxe(30.5, 30.5)] },
    });
    expect(controlerEntraxePile(buildCompatible({ fc, esc: { entraxe_mm: undefined } })).niveau).toBe('non_verifie');
    expect(controlerEntraxePile(buildCompatible({ esc: null, fc: { ...fc, roles_integres: ['esc'] } })).niveau).toBe('ok');
  });

  it('plusieurs pièces en cause : la plus grave d’abord, les autres en complément, manquants gardés', () => {
    const verdict = controlerEntraxePile(
      buildCompatible({ esc: { entraxe_mm: [25.5, 25.5] }, fc: { entraxe_mm: undefined }, vtx: { entraxe_mm: [16, 16] } }),
    );
    expect(verdict).toMatchObject({
      niveau: 'rouge',
      message: { cle: `${PILE}.different`, parametres: { piece: 'ESC' }, textes: { entraxe: [entraxe(25.5, 25.5)], chassis: [entraxe(20, 20), entraxe(30.5, 30.5)] } },
      complements: [{ cle: `${PILE}.vtx_different` }],
      manquants: [{ role: 'fc', donnee: 'entraxe_mm', nom: 'FC' }],
    });
  });

  it.each(ENTRAXES_ILLISIBLES)('entraxe %s : non vérifié', (_cas, valeur) => {
    for (const role of ['fc', 'esc'] as const) {
      expect(controlerEntraxePile(buildCompatible({ [role]: { entraxe_mm: valeur } }))).toMatchObject({
        niveau: 'non_verifie', manquants: [{ role, donnee: 'entraxe_mm' }],
      });
    }
    for (const entraxes_pile_mm of [valeur, [valeur], []]) {
      expect(controlerEntraxePile(buildCompatible({ chassis: { entraxes_pile_mm } }))).toMatchObject({
        niveau: 'non_verifie', manquants: [{ role: 'chassis', donnee: 'entraxes_pile_mm' }],
      });
    }
  });

  it('liste du châssis en partie illisible : pas d’alerte inventée', () => {
    const entraxes_pile_mm = [[30.5, 30.5], null];
    const autres = { entraxe_mm: [25.5, 25.5] };
    expect(controlerEntraxePile(buildCompatible({ chassis: { entraxes_pile_mm }, fc: autres, esc: autres })).niveau).toBe('non_verifie');
    expect(controlerEntraxePile(buildCompatible({ chassis: { entraxes_pile_mm }, vtx: autres }))).toMatchObject({ niveau: 'ok', complements: [] });
  });
});

describe('contrôle 7 : caméra et châssis', () => {
  // Exemples du PO (ticket 005).
  it.each([
    [['micro'], 'micro', 'ok', 'ok'],
    [['mini'], 'micro', 'orange', 'adaptateur'],
    [['micro'], 'nano', 'orange', 'adaptateur'],
    [['micro'], '20mm', 'orange', 'serree'],
    [['micro', '20mm'], 'mini', 'orange', 'serree'],
    [['micro'], 'mini', 'rouge', 'trop_large'],
    [['micro'], 'standard', 'rouge', 'trop_large'],
    [['nano'], 'micro', 'rouge', 'trop_large'],
    [['nano', 'standard'], 'micro', 'orange', 'adaptateur'],
    [undefined, 'micro', 'non_verifie', 'non_verifie'],
  ])('châssis %s, caméra %s : %s', (formats_camera, format, niveau, cle) => {
    const verdict = controlerCamera(buildCompatible({ chassis: { formats_camera }, camera: { format } }));
    expect(verdict).toMatchObject({ niveau, message: { cle: `cal.camera.${cle}` } });
    if (formats_camera) {
      expect(verdict.message.textes).toEqual({ camera: formats(format), chassis: formats(...formats_camera) });
    }
  });

  it.each([undefined, null, '', 'Micro', 'toString', 19, ['micro']])('format de caméra %j : non vérifié', (format) => {
    expect(controlerCamera(buildCompatible({ camera: { format } }))).toMatchObject({
      niveau: 'non_verifie', message: { cle: 'cal.camera.non_verifie_camera' }, manquants: [{ role: 'camera', donnee: 'format' }],
    });
  });

  it.each([[[]], [null], ['micro'], [['toString']], [['nano', 'inconnu']]])('formats du châssis %j : non vérifié', (formats_camera) => {
    expect(controlerCamera(buildCompatible({ chassis: { formats_camera } }))).toMatchObject({
      niveau: 'non_verifie', message: { cle: 'cal.camera.non_verifie' }, manquants: [{ role: 'chassis', donnee: 'formats_camera' }],
    });
  });

  it('liste en partie illisible mais format trouvé : ok', () => {
    expect(controlerCamera(buildCompatible({ chassis: { formats_camera: ['micro', 'inconnu'] } })).niveau).toBe('ok');
  });

  it('ni caméra ni châssis : les deux messages', () => {
    expect(controlerCamera(buildCompatible({ camera: null, chassis: null }))).toMatchObject({
      message: { cle: 'cal.camera.non_verifie_camera' }, complements: [{ cle: 'cal.camera.non_verifie' }],
      manquants: [{ role: 'camera', donnee: 'piece' }, { role: 'chassis', donnee: 'piece' }],
    });
  });

  it('caméra intégrée au VTX : son format compte ; une caméra posée à part l’emporte', () => {
    const vtx = { roles_integres: ['camera'], format: 'standard' };
    expect(controlerCamera(buildCompatible({ camera: null, vtx })).niveau).toBe('rouge');
    expect(controlerCamera(buildCompatible({ vtx })).niveau).toBe('ok');
    expect(controlerCamera(buildCompatible({ camera: { format: undefined }, vtx })).niveau).toBe('non_verifie');
  });
});
