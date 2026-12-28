import { avecBatteries, buildCompatible, NOMBRES_ILLISIBLES } from '../../../tests/jeux/compatibilite';
import { REPERES_KV } from '../parametres';

import { controlerDecharge, controlerElements, controlerEsc, controlerKv } from './electrique';

const SOURCE_FICHE = [{ cle: 'cal.esc.source_fiche', parametres: {} }];

describe('contrôle 4 : courant de l’ESC', () => {
  // 40 A par moteur à plein gaz : rouge sous 40, ok à partir de 48.
  it.each([
    [39.99, 'rouge'],
    [40, 'orange'],
    [47.99, 'orange'],
    [48, 'ok'],
    [60, 'ok'],
  ])('ESC %s A pour 40 A : %s', (courant_continu_a, niveau) => {
    expect(controlerEsc(buildCompatible({ esc: { courant_continu_a } }))).toEqual({
      niveau, message: { cle: `cal.esc.${niveau}`, parametres: { esc: courant_continu_a, moteur: 40 } }, complements: [],
    });
  });

  it('marge exacte malgré le bruit des décimales (35,1 × 1,2 = 42,12)', () => {
    const moteur = { poussee: undefined, courant_max_a: 35.1 };
    expect(controlerEsc(buildCompatible({ esc: { courant_continu_a: 42.12 }, moteur })).niveau).toBe('ok');
    expect(controlerEsc(buildCompatible({ esc: { courant_continu_a: 42.11 }, moteur })).niveau).toBe('orange');
  });

  it('sans tableau pour cette hélice : courant de la fiche (45 A), et le message le précise', () => {
    expect(controlerEsc(buildCompatible({ helice: { pas_po: 3.5 }, esc: { courant_continu_a: 50 } }))).toEqual({
      niveau: 'orange', message: { cle: 'cal.esc.orange', parametres: { esc: 50, moteur: 45 } }, complements: SOURCE_FICHE,
    });
  });

  it.each(NOMBRES_ILLISIBLES)('donnée %s : non vérifié', (_cas, valeur) => {
    expect(controlerEsc(buildCompatible({ esc: { courant_continu_a: valeur } }))).toMatchObject({
      niveau: 'non_verifie', message: { cle: 'cal.esc.non_verifie' }, manquants: [{ role: 'esc', donnee: 'courant_continu_a' }],
    });
    expect(controlerEsc(buildCompatible({ moteur: { poussee: undefined, courant_max_a: valeur } }))).toMatchObject({
      niveau: 'non_verifie', manquants: [{ role: 'moteur', donnee: 'courant_max_a' }],
    });
  });

  it('ESC intégré au FC : son courant compte ; un ESC posé à part l’emporte, même sans courant connu', () => {
    const fc = { roles_integres: ['esc'], courant_continu_a: 30 };
    expect(controlerEsc(buildCompatible({ esc: null, fc })).niveau).toBe('rouge');
    expect(controlerEsc(buildCompatible({ fc })).niveau).toBe('ok');
    expect(controlerEsc(buildCompatible({ esc: { courant_continu_a: undefined }, fc })).niveau).toBe('non_verifie');
  });

  it('pièces absentes : non vérifié', () => {
    expect(controlerEsc(buildCompatible({ esc: null, moteur: null })).manquants).toEqual([
      { role: 'esc', donnee: 'piece' }, { role: 'moteur', donnee: 'piece' },
    ]);
  });
});

describe('contrôle 5 : nombre d’éléments', () => {
  const plageS = (cle: string, parametres: object) => ({ plage: [{ cle: `cal.plage.${cle}`, parametres }] });

  type Attendu = [niveau: string, cle: string];
  const ROUGE_TROP: Attendu = ['rouge', 'trop'];
  const ROUGE_PAS_ASSEZ: Attendu = ['rouge', 'pas_assez'];
  const TROP: Record<string, Attendu> = { esc: ROUGE_TROP, fc: ROUGE_TROP, vtx: ['orange', 'vtx_trop'], moteur: ROUGE_TROP };
  const PAS_ASSEZ: Record<string, Attendu> = { esc: ROUGE_PAS_ASSEZ, fc: ROUGE_PAS_ASSEZ, vtx: ['orange', 'vtx_pas_assez'], moteur: ['orange', 'moteur_pas_assez'] };

  describe.each(['esc', 'fc', 'vtx', 'moteur'] as const)('plage de « %s »', (role) => {
    it.each<[number | undefined, number | undefined, ...Attendu]>([
      [3, 5, ...TROP[role]],
      [3, 6, 'ok', 'ok'],
      [6, 8, 'ok', 'ok'],
      [7, 8, ...PAS_ASSEZ[role]],
      // Une seule borne publiée : suffit si elle est égale au S de la batterie ou dépassée.
      [undefined, 6, 'ok', 'ok'],
      [6, undefined, 'ok', 'ok'],
      [undefined, 5, ...TROP[role]],
      [7, undefined, ...PAS_ASSEZ[role]],
      // Un moteur n'a pas de minimum de fonctionnement.
      [undefined, 8, ...((role === 'moteur' ? ['ok', 'ok'] : ['non_verifie', 'non_verifie']) as Attendu)],
      [3, undefined, 'non_verifie', 'non_verifie'],
      [undefined, undefined, 'non_verifie', 'non_verifie'],
      // Bornes qui se contredisent : aucune conclusion.
      [8, 4, 'non_verifie', 'non_verifie'],
    ])('S de %s à %s avec 6S : %s', (s_min, s_max, niveau, cle) => {
      const verdict = controlerElements(buildCompatible({ [role]: { s_min, s_max } }));
      expect(verdict).toMatchObject({ niveau, message: { cle: `cal.elements.${cle}` } });
      if (niveau === 'non_verifie') {
        expect(verdict.manquants).toMatchObject([{ role, donnee: 'plage_s' }]);
      }
    });

    it.each(NOMBRES_ILLISIBLES)('borne %s : jamais « ok » ni alerte, sauf minimum absent d’un moteur', (_cas, valeur) => {
      expect(controlerElements(buildCompatible({ [role]: { s_min: 3, s_max: valeur } })).niveau).toBe('non_verifie');
      expect(controlerElements(buildCompatible({ [role]: { s_min: valeur, s_max: 8 } })).niveau).toBe(
        role === 'moteur' && (valeur === undefined || valeur === null) ? 'ok' : 'non_verifie',
      );
    });

    it('pièce absente : non vérifié', () => {
      expect(controlerElements(buildCompatible({ [role]: null }))).toMatchObject({
        niveau: 'non_verifie', manquants: [{ role, donnee: 'piece' }],
      });
    });
  });

  it('ESC et FC de 4 à 12S avec une 6S : ok', () => {
    const plage = { s_min: 4, s_max: 12 };
    expect(controlerElements(buildCompatible({ esc: plage, fc: plage })).niveau).toBe('ok');
  });

  // 6S : 21 V en fin de vol, 22,2 V nominal, 25,2 V pleine.
  it.each([
    [7, 25.2, 'ok', 'ok'],
    [7, 25.1, 'orange', 'limite'],
    [7, 22.2, 'orange', 'limite'],
    [7, 22.1, 'rouge', 'trop'],
    [21, 28, 'ok', 'ok'],
    [21.1, 28, 'orange', 'limite'],
    [22.2, 28, 'orange', 'limite'],
    [22.3, 28, 'rouge', 'pas_assez'],
    [21.1, 25.1, 'orange', 'limite'],
    [undefined, 28, 'non_verifie', 'non_verifie'],
    [7, undefined, 'non_verifie', 'non_verifie'],
    [undefined, 22, 'rouge', 'trop'],
    [Number.NaN, 28, 'non_verifie', 'non_verifie'],
    [7, '28', 'non_verifie', 'non_verifie'],
    [28, 7, 'non_verifie', 'non_verifie'],
  ])('plage de %s à %s V avec 6S : ESC %s ; un VTX n’est jamais rouge', (tension_min_v, tension_max_v, niveau, cle) => {
    const volts = { s_min: undefined, s_max: undefined, tension_min_v, tension_max_v };
    expect(controlerElements(buildCompatible({ esc: volts }))).toMatchObject({ niveau, message: { cle: `cal.elements.${cle}` } });
    const verdict = controlerElements(buildCompatible({ vtx: volts }));
    expect(verdict).toMatchObject(
      niveau === 'rouge' ? { niveau: 'orange', message: { cle: `cal.elements.vtx_${cle}` } } : { niveau, message: { cle: `cal.elements.${cle}` } },
    );
    expect((verdict.complements ?? []).some((c) => c.cle === 'cal.elements.vtx_regule')).toBe(cle === 'limite');
  });

  // 6S : 25,2 V pour une lipo pleine, 26,1 V pour une LiHV pleine.
  it.each([
    [25.19, 'orange', []],
    [25.2, 'ok', ['cal.elements.lihv']],
    [26.09, 'ok', ['cal.elements.lihv']],
    [26.1, 'ok', []],
  ])('remarque LiHV, maximum %s V : %s %j', (tension_max_v, niveau, cles) => {
    const esc = { s_min: 3, s_max: undefined, tension_max_v };
    const verdict = controlerElements(buildCompatible({ esc }));
    expect([verdict.niveau, (verdict.complements ?? []).map((c) => c.cle)]).toEqual([niveau, cles]);
    // Le S annoncé l'emporte sur les volts : pas de remarque.
    expect(controlerElements(buildCompatible({ esc: { ...esc, s_max: 6 } }))).toMatchObject({ niveau: 'ok', complements: [] });
  });

  it('le S annoncé l’emporte sur les volts, borne par borne', () => {
    // TX Ultra : « 7-28V (6S) », sans minimum en S.
    const vtx = { s_min: undefined, s_max: 6, tension_min_v: 7, tension_max_v: 25 };
    expect(controlerElements(buildCompatible({ vtx })).niveau).toBe('ok');
    const { niveau, message } = controlerElements(
      buildCompatible({ batterie: { s: 1 }, vtx, esc: { s_min: 1 }, fc: { s_min: 1 }, moteur: { s_min: 1 } }),
    );
    expect(niveau).toBe('orange');
    expect(message).toEqual({
      cle: 'cal.elements.vtx_pas_assez', parametres: { s: 1, piece: 'VTX' }, textes: plageS('v', { min: 7, max: 25 }),
    });
    // S illisible : les volts ne le remplacent pas.
    expect(controlerElements(buildCompatible({ vtx: { ...vtx, s_max: Number.NaN } })).niveau).toBe('non_verifie');
  });

  it.each([
    [{ s_min: 2, s_max: 4 }, plageS('s', { min: 2, max: 4 })],
    [{ s_min: 4, s_max: 4 }, plageS('s_seule', { valeur: 4 })],
    [{ s_min: undefined, s_max: 4 }, plageS('s_max', { max: 4 })],
    [{ s_min: 8, s_max: undefined }, plageS('s_min', { min: 8 })],
  ])('cite la plage annoncée %j', (esc, textes) => {
    expect(controlerElements(buildCompatible({ esc })).message.textes).toEqual(textes);
  });

  it('plusieurs pièces en cause : la plus grave d’abord ; le VTX rappelle la sortie régulée', () => {
    const verdict = controlerElements(
      buildCompatible({
        moteur: { s_max: 4 }, fc: { s_max: undefined }, vtx: { s_min: undefined, s_max: undefined, tension_min_v: 7, tension_max_v: 25 },
      }),
    );
    expect(verdict).toMatchObject({
      niveau: 'rouge',
      message: { cle: 'cal.elements.trop', parametres: { s: 6, piece: 'Moteur 2207' } },
      complements: [{ cle: 'cal.elements.limite', parametres: { piece: 'VTX' } }, { cle: 'cal.elements.vtx_regule' }],
      manquants: [{ role: 'fc', donnee: 'plage_s' }],
    });
  });

  it('carte tout-en-un : contrôlée une fois, rôles intégrés non signalés', () => {
    const aio = { esc: null, vtx: null };
    const roles_integres = ['esc', 'vtx'];
    expect(controlerElements(buildCompatible({ ...aio, fc: { roles_integres } })).niveau).toBe('ok');
    const { niveau, complements } = controlerElements(buildCompatible({ ...aio, fc: { roles_integres, s_max: 4 } }));
    expect([niveau, complements]).toEqual(['rouge', []]);
  });

  it.each([...NOMBRES_ILLISIBLES, ['non entière', 5.5]])('S de batterie %s : non vérifié', (_cas, s) => {
    expect(controlerElements(buildCompatible({ batterie: { s } }))).toMatchObject({
      niveau: 'non_verifie', message: { cle: 'cal.elements.non_verifie' }, manquants: [{ role: 'batterie', donnee: 's' }],
    });
  });
});

describe('contrôle 6 : KV', () => {
  // Sans précision, un moteur ni petit ni sans taille : elle ne sert qu'avec une hélice de 36 à 40 mm.
  const controler = (diametre_po: unknown, s: unknown, kv: unknown, taille: unknown = '0802') =>
    controlerKv(buildCompatible({ helice: { diametre_po }, batterie: { s }, moteur: { kv, taille } }));

  // Tableau des besoins §7 bis, recopié : hélice, S, bas, haut (orange au-dessus), rouge au-dessus.
  const TABLEAU: [number, number, number, number, number][] = [
    [1.22, 1, 23000, 30000, 37500],
    [1.57, 1, 20000, 25000, 31300],
    [1.57, 2, 12000, 14000, 17500],
    [1.57, 3, 8000, 11000, 13800],
    [2, 4, 5000, 6000, 7500],
    [2.5, 4, 4500, 5000, 6300],
    [3, 4, 3000, 4200, 5300],
    [3, 6, 2500, 3000, 3800],
    [3.5, 4, 2500, 4000, 5000],
    [3.5, 6, 1800, 3000, 3800],
    [5, 4, 2300, 2700, 3400],
    [5, 6, 1700, 2100, 2600],
    [7, 6, 980, 1500, 1800],
  ];

  it.each(TABLEAU)('hélice %s pouces en %sS : plage %s–%s, rouge au-dessus de %s', (diametre, s, min, max, rouge) => {
    // KV sous la plage : pas d'alerte.
    expect([min / 2, min, max, max + 1, rouge, rouge + 1].map((kv) => controler(diametre, s, kv).niveau)).toEqual([
      'ok', 'ok', 'ok', 'orange', 'orange', 'rouge',
    ]);
    expect(controler(diametre, s, max + 1).message).toMatchObject({ cle: 'cal.kv.orange', parametres: { s, min, max } });
  });

  it('les paramètres ne contiennent que ce tableau, et le rouge vaut le haut + 25 % à la centaine, sauf en 7 pouces', () => {
    const reperes = REPERES_KV.flatMap((categorie) => categorie.reperes);
    expect(reperes.map((r) => [r.s, r.kv_min, r.kv_max, r.kv_rouge])).toEqual(TABLEAU.map(([, ...reste]) => reste));
    // 7 pouces en 6S : rouge à 1 800, plus sévère que les 1 900 de la règle (D38).
    const horsRegle = reperes.filter(({ kv_max, kv_rouge }) => kv_rouge !== Math.round((kv_max * 1.25) / 100) * 100);
    expect(horsRegle).toEqual([{ s: 6, kv_min: 980, kv_max: 1500, kv_rouge: 1800 }]);
  });

  // Bornes des catégories, des deux côtés. 1,42 pouce = 36 mm ; 1,81 = 46 mm.
  // De 32 à 35 et de 41 à 45 mm : voir le BUG-018, plus bas.
  it.each([
    [1.22, 1, 23000], [1.42, 1, 20000], [1.6, 1, 20000], [1.81, 1, null],
    [1.89, 4, null], [1.9, 4, 5000], [2.2, 4, 5000], [2.21, 4, null], [2.29, 4, null], [2.3, 4, 4500], [2.7, 4, 4500], [2.71, 4, null],
    [2, 2, null], [2, 3, null], [2, 6, null], [2.5, 3, null], [2.5, 6, null],
    [2.79, 4, null], [2.8, 4, 3000], [3.2, 4, 3000], [3.25, 4, null],
    [3.3, 4, 2500], [3.7, 4, 2500], [3.71, 4, null],
    [4.79, 6, null], [4.8, 6, 1700], [5.2, 6, 1700], [5.21, 6, null],
    [6.7, 6, null], [6.79, 6, null], [6.8, 6, 980], [7.2, 6, 980], [7.21, 6, null], [7.3, 6, null], [7, 4, null], [7, 5, null], [7, 8, null],
    [5, 3, null], [5, 5, null], [1.22, 2, null], [4, 4, null], [6, 6, null],
  ])('hélice %s pouces en %sS : bas de plage %s', (diametre, s, min) => {
    const { niveau, message } = controler(diametre, s, 1000);
    expect(niveau).toBe(min === null ? 'non_verifie' : 'ok');
    expect(message.cle).toBe(min === null ? 'cal.kv.non_verifie' : 'cal.kv.ok');
    expect(message.parametres.min).toBe(min ?? undefined);
  });

  it('écrit la taille d’un whoop en mm, les autres en pouces', () => {
    expect(controler(1.22, 2, 10000).message.textes).toEqual({ taille: [{ cle: 'cal.taille_helice.mm', parametres: { taille: 31 } }] });
    expect(controler(5.1, 6, 1950).message.textes).toEqual({ taille: [{ cle: 'cal.taille_helice.po', parametres: { taille: 5.1 } }] });
  });

  // Les fabricants arrondissent les pouces (BUG-016) : « 1,4 pouce » donne 35,56 mm, « 1,8 pouce » 45,72 mm.
  it.each([
    [1.2, 31], [1.22, 31], [1.38, 35], [1.4, 35], [1.57, 40], [1.6, 40], [1.77, 45], [1.8, 45], [1.42, 36],
  ])('hélice de %s pouce : lue %s mm', (diametre, taille) => {
    // Écrite en 1S comme sans repère (5S).
    for (const s of [1, 5]) {
      expect(controler(diametre, s, 20000).message.textes).toMatchObject({ taille: [{ cle: 'cal.taille_helice.mm', parametres: { taille } }] });
    }
  });

  it('0,8 mm d’écart au plus autour de chaque taille vendue ; au-delà, le mm entier', () => {
    const lue = (mm: number) => controler(mm / 25.4, 1, 20000).message.textes?.taille[0].parametres.taille;
    for (const taille of [31, 35, 40, 45]) {
      expect([-0.8, 0.8].map((ecart) => lue(taille + ecart))).toEqual([taille, taille]);
    }
    expect([30.19, 31.81, 34.19, 35.81, 39.19, 40.81, 44.19].map(lue)).toEqual([30, 32, 34, 36, 39, 41, 44]);
    expect(controler(45.81 / 25.4, 1, 20000).niveau).toBe('non_verifie');
  });

  it('1,8 pouce suit la ligne des 40 mm en 1S, 2S et 3S ; 1,4 pouce celle des 31 mm en 1S', () => {
    expect([1, 2, 3, 4].map((s) => controler(1.8, s, 1000).message.parametres.min)).toEqual([20000, 12000, 8000, undefined]);
    expect(controler(1.4, 1, 30000).message.parametres.min).toBe(23000);
  });

  // BUG-018 : le repère d'une hélice plus petite ne permet jamais « ok ». Bornes de 32 à 35 et de 41 à 45 mm comprises.
  it.each([
    [[1.26, 1.38, 1.4], 1, [
      [1000, 'ok', 'ok_plus_grande', 40, 20000, 25000], [25000, 'ok', 'ok_plus_grande', 40, 20000, 25000],
      [25001, 'non_verifie', 'non_verifie_plus_petite', 31, 23000, 30000], [30000, 'non_verifie', 'non_verifie_plus_petite', 31, 23000, 30000],
      [30001, 'orange', 'orange_plus_petite', 31, 23000, 30000], [37500, 'orange', 'orange_plus_petite', 31, 23000, 30000],
      [37501, 'rouge', 'rouge_plus_petite', 31, 23000, 30000],
    ]],
    [[1.61, 1.77, 1.8], 1, [
      [1000, 'non_verifie', 'non_verifie_plus_petite', 40, 20000, 25000], [25000, 'non_verifie', 'non_verifie_plus_petite', 40, 20000, 25000],
      [25001, 'orange', 'orange_plus_petite', 40, 20000, 25000], [31300, 'orange', 'orange_plus_petite', 40, 20000, 25000],
      [31301, 'rouge', 'rouge_plus_petite', 40, 20000, 25000],
    ]],
    [[1.61, 1.77, 1.8], 2, [
      [14000, 'non_verifie', 'non_verifie_plus_petite', 40, 12000, 14000], [14001, 'orange', 'orange_plus_petite', 40, 12000, 14000],
      [17501, 'rouge', 'rouge_plus_petite', 40, 12000, 14000],
    ]],
    [[1.61, 1.77, 1.8], 3, [
      [11000, 'non_verifie', 'non_verifie_plus_petite', 40, 8000, 11000], [11001, 'orange', 'orange_plus_petite', 40, 8000, 11000],
      [13801, 'rouge', 'rouge_plus_petite', 40, 8000, 11000],
    ]],
  ] as const)('BUG-018, hélices de %j pouces en %sS', (diametres, s, cas) => {
    for (const diametre of diametres) {
      for (const [kv, niveau, cle, voisine, min, max] of cas) {
        const verdict = controler(diametre, s, kv);
        expect([kv, verdict.niveau, verdict.message.cle, verdict.message.parametres]).toEqual([kv, niveau, `cal.kv.${cle}`, { s, min, max }]);
        expect(verdict.message.textes?.voisine).toEqual([{ cle: 'cal.taille_helice.mm', parametres: { taille: voisine } }]);
      }
    }
  });

  it('BUG-018, 31 à 35 mm en 2S et 3S : orange au-delà du rouge des 40 mm, sinon non vérifié ; jamais « ok » ni rouge', () => {
    for (const diametre of [1.2, 1.22, 1.26, 1.38, 1.4]) {
      for (const [s, seuil, min, max] of [[2, 17500, 12000, 14000], [3, 13800, 8000, 11000]]) {
        expect([1000, max, seuil].map((kv) => controler(diametre, s, kv).message.cle)).toEqual(Array(3).fill('cal.kv.non_verifie'));
        for (const kv of [seuil + 1, 36000, 90000]) {
          expect(controler(diametre, s, kv)).toMatchObject({
            niveau: 'orange',
            message: {
              cle: 'cal.kv.orange_sans_repere', parametres: { s, min, max },
              textes: { voisine: [{ cle: 'cal.taille_helice.mm', parametres: { taille: 40 } }] },
            },
          });
        }
      }
      // À partir de 4S, aucune hélice de whoop n'a de repère.
      expect([4, 5, 6].map((s) => controler(diametre, s, 90000).niveau)).toEqual(Array(3).fill('non_verifie'));
    }
    // Sous 31 mm : la décision ne s'applique pas.
    expect(controler(1.18, 2, 90000).message.cle).toBe('cal.kv.non_verifie');
  });

  it('BUG-018, moteur 06xx ou 07xx avec une hélice de 36 à 40 mm : jamais « ok », alertes gardées', () => {
    for (const diametre of [1.42, 1.57, 1.6]) {
      for (const taille of ['0603', '0702', '0702.5']) {
        expect([25000, 25001, 31301].map((kv) => controler(diametre, 1, kv, taille).niveau)).toEqual(['non_verifie', 'orange', 'rouge']);
        expect([controler(diametre, 2, 14000, taille), controler(diametre, 3, 11000, taille)].map((v) => v.message.cle)).toEqual(
          Array(2).fill('cal.kv.non_verifie_petit_moteur'),
        );
      }
      for (const taille of ['0802', '1102', '2207', '2207.5']) {
        expect([taille, controler(diametre, 1, 25000, taille).niveau]).toEqual([taille, 'ok']);
      }
    }
    // 31 et 35 mm : ces moteurs y sont à leur place.
    expect([1.22, 1.38].map((diametre) => controler(diametre, 1, 25000, '0702').niveau)).toEqual(['ok', 'ok']);
  });

  // `null` pour une taille absente : `undefined` prendrait la valeur par défaut.
  it.each([null, '', '702', '07022', 'M0702', '0702 II', 702, Number.NaN])('BUG-019, taille de moteur %j : jamais « ok » de 36 à 40 mm', (taille) => {
    for (const diametre of [1.42, 1.57, 1.6]) {
      for (const [s, max, rouge] of [[1, 25000, 31300], [2, 14000, 17500], [3, 11000, 13800]]) {
        const verdict = controler(diametre, s, max, taille);
        expect(verdict).toMatchObject({
          niveau: 'non_verifie', message: { cle: 'cal.kv.non_verifie_taille_moteur', parametres: { s } },
          manquants: [{ role: 'moteur', donnee: 'taille', nom: 'Moteur 2207' }],
        });
        expect([max + 1, rouge + 1].map((kv) => controler(diametre, s, kv, taille))).toEqual(
          [max + 1, rouge + 1].map((kv) => controler(diametre, s, kv, '0802')),
        );
      }
    }
    // Autres hélices : la taille du moteur n'y sert pas.
    for (const [diametre, s, kv] of [[1.22, 1, 25000], [1.38, 1, 25000], [1.4, 1, 30000], [1.8, 1, 21000], [2, 4, 5500], [5, 6, 1950]]) {
      expect(controler(diametre, s, kv, taille)).toEqual(controler(diametre, s, kv, '0802'));
    }
    // KV, hélice ou batterie absents : le message d'avant.
    for (const [diametre, s, kv] of [[1.6, 1, null], [null, 1, 23000], [1.6, null, 23000]]) {
      expect(controler(diametre, s, kv, taille).message.cle).toBe('cal.kv.donnee_manquante');
    }
  });

  it.each(NOMBRES_ILLISIBLES)('donnée %s : non vérifié, donnée citée', (_cas, valeur) => {
    const message = { cle: 'cal.kv.donnee_manquante' };
    expect(controler(valeur, 6, 9000)).toMatchObject({ niveau: 'non_verifie', message, manquants: [{ role: 'helice', donnee: 'diametre_po' }] });
    expect(controler(5, valeur, 9000)).toMatchObject({ niveau: 'non_verifie', message, manquants: [{ role: 'batterie', donnee: 's' }] });
    expect(controler(5, 6, valeur)).toMatchObject({ niveau: 'non_verifie', message, manquants: [{ role: 'moteur', donnee: 'kv' }] });
  });
});

describe('contrôle 8 : décharge de la batterie', () => {
  // 4 × 40 A = 160 A ; 1 600 mAh × 100 C = 160 A.
  it.each([
    [1600, 100, 160, 'ok', 'ok'],
    [1601, 100, 160.1, 'ok', 'ok'],
    [1599, 100, 159.9, 'non_verifie', 'proche'], // palier du ticket 062 : tests/domaine/decharge-palier.test.ts
    [1280, 100, 128, 'non_verifie', 'proche'],
    [1279, 100, 127.9, 'orange', 'insuffisante'],
    [1300, 45, 58.5, 'orange', 'insuffisante'],
  ])('%s mAh × %s C : %s A, %s', (capacite_mah, c, batterie_a, niveau, cle) => {
    expect(controlerDecharge(buildCompatible({ batterie: { capacite_mah, c } }))).toEqual({
      niveau,
      message: { cle: `cal.decharge.${cle}`, parametres: { batterie_a, moteurs_a: 160, capacite_mah, c, nombre: 4 } },
      complements: [],
    });
  });

  it('courant pris sur la fiche du moteur : 4 × 45 = 180 A, et c’est précisé', () => {
    const verdict = controlerDecharge(buildCompatible({ moteur: { poussee: undefined }, batterie: { c: 100 } }));
    expect(verdict).toMatchObject({ niveau: 'orange', message: { parametres: { batterie_a: 130, moteurs_a: 180 } }, complements: SOURCE_FICHE });
  });

  it.each(NOMBRES_ILLISIBLES)('donnée %s : non vérifié, donnée citée', (_cas, valeur) => {
    for (const donnee of ['capacite_mah', 'c']) {
      expect(controlerDecharge(buildCompatible({ batterie: { [donnee]: valeur } }))).toMatchObject({
        niveau: 'non_verifie', message: { cle: 'cal.decharge.non_verifie' }, manquants: [{ role: 'batterie', donnee }],
      });
    }
    expect(controlerDecharge(buildCompatible({ moteur: { poussee: undefined, courant_max_a: valeur } }))).toMatchObject({
      niveau: 'non_verifie', manquants: [{ role: 'moteur', donnee: 'courant_max_a' }],
    });
  });

  it('pièces absentes : chacune citée une fois', () => {
    expect(controlerDecharge(buildCompatible({ batterie: null, moteur: null })).manquants).toEqual([
      { role: 'batterie', donnee: 'piece' }, { role: 'moteur', donnee: 'piece' },
    ]);
  });
});

describe('plusieurs batteries, ou quantité illisible (contrôles 4, 5, 6 et 8)', () => {
  const CONTROLES = { esc: controlerEsc, elements: controlerElements, kv: controlerKv, decharge: controlerDecharge };
  const NON_VERIFIE = { niveau: 'non_verifie', message: { cle: 'cal.batteries.non_verifie', parametres: {} } };

  it.each([...NOMBRES_ILLISIBLES, ['deux', 2], ['une et demie', 1.5], ['en texte « 1 »', '1']])('quantité %s : aucun ok', (_cas, quantite) => {
    for (const controler of Object.values(CONTROLES)) {
      expect(controler(avecBatteries(quantite))).toEqual({ ...NON_VERIFIE, manquants: [] });
    }
  });

  it('deux lignes de batterie : comme deux batteries', () => {
    const build = buildCompatible();
    const lignes = [...build.lignes, ...build.lignes.filter((l) => l.role === 'batterie')];
    for (const controler of Object.values(CONTROLES)) {
      expect(controler({ ...build, lignes })).toMatchObject(NON_VERIFIE);
    }
  });

  it('aucune batterie : pièce manquante, comme avant', () => {
    expect(controlerElements(buildCompatible({ batterie: null }))).toMatchObject({
      message: { cle: 'cal.elements.non_verifie' }, manquants: [{ role: 'batterie', donnee: 'piece' }],
    });
  });

  it('une donnée manque aussi : message des batteries, donnée gardée dans manquants', () => {
    const modifs = { batterie: { s: undefined, c: undefined }, esc: { courant_continu_a: undefined } };
    const manquants = Object.fromEntries(Object.entries(CONTROLES).map(([nom, controler]) => {
      const verdict = controler(avecBatteries(2, modifs));
      expect(verdict).toMatchObject(NON_VERIFIE);
      return [nom, verdict.manquants?.map((m) => m.donnee)];
    }));
    expect(manquants).toEqual({ esc: ['courant_continu_a'], elements: ['s'], kv: ['s'], decharge: ['c'] });
  });

  // 6S : 21 V en fin de vol, 25,2 V pleine. Trop bas n'est plus certain, trop haut le reste.
  it.each([
    [21.1, 28, 'non_verifie', 'cal.batteries.non_verifie'],
    [23, 28, 'non_verifie', 'cal.batteries.non_verifie'],
    [21.1, 25.1, 'orange', 'cal.elements.limite'],
    [23, 22.1, 'non_verifie', 'cal.batteries.non_verifie'], // plage inversée
  ])('ESC de %s à %s V : %s', (tension_min_v, tension_max_v, niveau, cle) => {
    const esc = { s_min: undefined, s_max: undefined, tension_min_v, tension_max_v };
    expect(controlerElements(avecBatteries(2, { esc }))).toMatchObject({ niveau, message: { cle } });
  });

  it('une pièce trop haute et une trop basse : seule la première reste, avec un seul complément', () => {
    const verdict = controlerElements(avecBatteries(2, { esc: { s_max: 4 }, moteur: { s_min: 7, s_max: 8 }, fc: { s_min: undefined } }));
    expect(verdict).toMatchObject({ niveau: 'rouge', message: { cle: 'cal.elements.trop' }, manquants: [] });
    expect(verdict.complements).toEqual([{ cle: 'cal.batteries.alerte', parametres: {} }]);
  });
});
