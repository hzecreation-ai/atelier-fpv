/**
 * @jest-environment node
 *
 * Textes des contrôles de compatibilité : ceux du product-owner sont repris mot pour mot de
 * `docs/besoins.md`, et chaque message rendu par le moteur s'affiche sans trou.
 */
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import { i18n } from '@/i18n';
import fr from '@/i18n/fr.json';
import { traduireMessage } from '@/i18n/messages';
import { decouperMessage, parlePieceChoisie, PHRASES_VISIBLES, preparerCompatibilite } from '@/ui/builds/compatibilite';

import { buildComplet, tableau } from '../jeux/builds';
import { enEspacesSimples } from '../jeux/textes';
import { avecBatteries, avecTailles, buildCompatible } from '../jeux/compatibilite';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { readFileSync } = require('fs') as { readFileSync(chemin: string, format: 'utf8'): string };

/** Espaces insécables des nombres ramenées à des espaces simples. */
const lisible = (texte: string) => texte.replace(/\s/g, ' ');

const BUILDS = {
  compatible: buildCompatible(),
  vide: buildComplet({ lignes: [] }),
  sansCaracteristiques: buildComplet(),
  rouge: buildCompatible({
    helice: { diametre_po: 5.5 },
    moteur: { entraxe_mm: [12, 12], s_max: 4, kv: 3000 },
    fc: { entraxe_mm: [25.5, 25.5], s_min: 8, s_max: undefined },
    vtx: { entraxe_mm: [16, 16], s_min: 4, s_max: 4 },
    esc: { courant_continu_a: 30, s_min: undefined, s_max: 4 },
    camera: { format: 'standard' },
    batterie: { s: 6, c: 45 },
  }),
  orange: buildCompatible({
    helice: { diametre_po: 5.2 },
    moteur: { kv: 2200, poussee: undefined },
    esc: { courant_continu_a: 50 },
    vtx: { s_min: undefined, s_max: undefined, tension_min_v: 7, tension_max_v: 25 },
    camera: { format: 'mini' },
  }),
  proches: buildCompatible({
    fc: { entraxe_mm: [20, 20] },
    moteur: { entraxe_mm: [16.5, 16.5], s_min: 7, s_max: 8 },
    esc: { s_max: undefined, tension_max_v: 25.2 },
  }),
  plusieursBatteries: avecBatteries(2, { esc: { courant_continu_a: 30 } }),
  mesurePartielle: buildCompatible({
    moteur: { poussee: [tableau(5.1, 3.6, 3, 6, null)], courant_max_a: undefined }, esc: { courant_continu_a: 8 },
  }),
  helicePlusGourmande: buildCompatible({ helice: { pales: 4 }, moteur: { courant_max_a: 40 }, esc: { courant_continu_a: 50 }, batterie: { c: 130 } }),
  heliceTropGrande: avecTailles(buildCompatible({ moteur: { courant_max_a: 40, poussee: undefined } }), { moteur: ['3po', '3.5po'] }),
  helicePetite: avecTailles(buildCompatible({ helice: { diametre_po: 1.57 } }), { moteur: ['5po'] }),
  moteurSansTaille: buildCompatible({ moteur: { courant_max_a: 40, poussee: undefined } }),
  sansHelice: buildCompatible({ helice: null }),
  helicePasInconnu: buildCompatible({ helice: { diametre_po: 5, pas_po: undefined } }),
  helice3d: buildCompatible({ helice: { profil_3d: true } }),
  dechargeProche: buildCompatible({ batterie: { c: 110 } }),
  dechargeLiIon: buildCompatible({ batterie: { c: 45, chimie: 'li_ion' } }),
  dechargeTauxMax: buildCompatible({ batterie: { c: undefined, c_max: 45 } }),
  escAnnonceRouge: buildCompatible({ esc: { courant_continu_a: undefined, courant_annonce_a: 35 } }),
  escAnnonceOrange: buildCompatible({ esc: { courant_continu_a: undefined, courant_annonce_a: 45 } }),
  sansS: buildCompatible({ batterie: { s: undefined } }),
  conseilleeRouge: buildCompatible({ chassis: { helice_max_po: undefined, helice_conseillee_po: 4 }, camera: { format: 'nano' }, moteur: { kv: 3000 } }),
  conseilleeOrange: buildCompatible({ chassis: { helice_max_po: undefined, helice_conseillee_po: 4.8 } }),
  conseilleeNonVerifiee: buildCompatible({ chassis: { helice_max_po: undefined, helice_conseillee_po: 5 }, batterie: { s: 5 } }),
  whoop: buildCompatible({
    helice: { diametre_po: 1.22 },
    batterie: { s: 1 },
    vtx: { s_min: undefined, s_max: undefined, tension_min_v: 5, tension_max_v: 5 },
    esc: { s_min: undefined, s_max: undefined, tension_min_v: 7 },
    fc: { s_min: undefined, s_max: undefined, tension_max_v: 3 },
  }),
  // Messages KV du BUG-018, dans l'ordre du ticket.
  kv35: buildCompatible({ helice: { diametre_po: 1.4 }, batterie: { s: 1 }, moteur: { kv: 25000 } }),
  kv45: buildCompatible({ helice: { diametre_po: 1.8 }, batterie: { s: 1 }, moteur: { kv: 21000 } }),
  kv45Orange: buildCompatible({ helice: { diametre_po: 1.8 }, batterie: { s: 1 }, moteur: { kv: 27000 } }),
  kv45Rouge: buildCompatible({ helice: { diametre_po: 1.8 }, batterie: { s: 1 }, moteur: { kv: 36000 } }),
  kv35En2S: buildCompatible({ helice: { diametre_po: 1.4 }, batterie: { s: 2 }, moteur: { kv: 27000 } }),
  kvPetitMoteur: buildCompatible({ helice: { diametre_po: 1.6 }, batterie: { s: 1 }, moteur: { kv: 23000, taille: '0702' } }),
  kvSansTailleMoteur: buildCompatible({ helice: { diametre_po: 1.6 }, batterie: { s: 1 }, moteur: { kv: 23000, taille: undefined } }),
};

const resultats = Object.values(BUILDS).flatMap((build) => controlerCompatibilite(build));
const messages = resultats.flatMap((r) => [r.message, ...r.complements]);
const textesDe = (nom: keyof typeof BUILDS) =>
  controlerCompatibilite(BUILDS[nom]).flatMap((r) => [r.message, ...r.complements]).map((m) => lisible(traduireMessage(i18n.t, m)));

/** Blocs de `cal` propres aux contrôles : un par contrôle, et un commun à ceux de la batterie. */
const BLOCS = ['batteries', 'helice', 'entraxe_moteur', 'entraxe_pile', 'esc', 'elements', 'kv', 'camera', 'decharge'] as const;
const clesMessages = BLOCS.flatMap((bloc) => Object.keys(fr.cal[bloc]).map((cle) => `cal.${bloc}.${cle}`));

describe('messages des contrôles', () => {
  it('les builds d’essai couvrent toutes les clés de message, sans clé inconnue ni inutilisée', () => {
    expect([...new Set(messages.map((m) => m.cle))].sort()).toEqual([...clesMessages].sort());
  });

  it('tous les messages s’affichent sans trou', () => {
    for (const message of messages) {
      for (const { cle } of [message, ...Object.values(message.textes ?? {}).flat()]) {
        expect([cle, i18n.exists(cle)]).toEqual([cle, true]);
      }
      expect(traduireMessage(i18n.t, message)).not.toMatch(/\{\{|undefined|NaN|\[object|cal\./);
    }
  });

  it('chaque donnée manquante a son nom', () => {
    for (const { role, donnee } of resultats.flatMap((r) => r.manquants)) {
      expect([role, i18n.exists(`cal.role.${role}`)]).toEqual([role, true]);
      expect([donnee, i18n.exists(`cal.donnee.${donnee}`)]).toEqual([donnee, true]);
    }
  });

  it('écrit les nombres à la française et assemble les listes', () => {
    expect(textesDe('orange')).toEqual(expect.arrayContaining([
      'Tes hélices (5,2 pouces) dépassent un peu le maximum annoncé pour ce châssis (5,1 pouces). Vérifie qu\'elles ne touchent ni le châssis ni les autres hélices.',
      'Caméra mini (21 mm) un peu plus large que ce que prévoit le châssis (micro (19 mm), 20 mm). Elle peut ne pas entrer : vérifie la largeur acceptée sur la fiche du châssis.',
      'Pleine ou en fin de vol, ta batterie 6S sort un peu de ce que « VTX » accepte (7 à 25 V). Cette pièce risque de s\'abîmer ou de s\'éteindre. Vérifie sur la fiche du fabricant qu\'elle est prévue pour une batterie 6S.',
    ]));
    expect(textesDe('orange').find((t) => t.startsWith('KV élevé'))).toContain('hélices de 5,2 pouces en 6S : le repère courant est 1 700–2 100 KV.');
    expect(textesDe('rouge').find((t) => t.startsWith('Les trous de « FC »'))).toContain('(25,5 × 25,5 mm)');
  });

  it('KV des whoops (BUG-018) : seuls les repères publiés, 31 et 40 mm, sont annoncés', () => {
    const debuts = (['kv35', 'kv45', 'kv45Orange', 'kv45Rouge', 'kvPetitMoteur'] as const).map((nom) =>
      textesDe(nom).filter((t) => t.includes('KV') && t.includes(' mm')).map((t) => t.slice(0, t.indexOf(' KV)') + 4)),
    );
    expect(debuts.slice(0, 4)).toEqual([
      ['Le KV de tes moteurs ne dépasse pas le repère courant pour des hélices de 40 mm en 1S (20 000–25 000 KV)'],
      ['Pas de repère KV pour des hélices de 45 mm en 1S. Ton KV ne dépasse pas celui des hélices de 40 mm (20 000–25 000 KV)'],
      ['KV élevé pour des hélices de 45 mm en 1S : il dépasse déjà le repère courant des hélices de 40 mm, plus petites (20 000–25 000 KV)'],
      ['KV très élevé pour des hélices de 45 mm en 1S : il dépasse largement le repère courant des hélices de 40 mm, plus petites (20 000–25 000 KV)'],
    ]);
    expect(textesDe('kv35En2S').find((t) => t.startsWith('KV très élevé pour du 2S.'))).toContain(
      'Il n\'y a pas de repère publié pour des hélices de 35 mm en 2S, mais ton KV dépasse de plus de 25 % celui des hélices de 40 mm (12 000–14 000 KV).',
    );
    expect(textesDe('kvPetitMoteur')).toContain(
      "Ton KV ne dépasse pas le repère courant pour des hélices de 40 mm en 1S, mais ton moteur est très petit pour cette taille. Regarde sur sa fiche s'il est prévu pour ces hélices. Contrôle non vérifié.",
    );
    expect(textesDe('kvSansTailleMoteur')).toContain(
      "Ton KV ne dépasse pas le repère courant pour des hélices de 40 mm en 1S, mais la taille de ton moteur manque. Un moteur trop petit peut surchauffer avec ces hélices. Regarde sur sa fiche s'il est prévu pour cette taille. Contrôle non vérifié.",
    );
    expect(fr.cal.donnee.taille).toBe('taille du moteur (ex. 0802)');
  });

  it('KV en 7 pouces, 6S (D38) : la plage affichée va jusqu’au dernier KV « ok »', () => {
    const texte = (kv: number) => {
      const build = buildCompatible({ helice: { diametre_po: 7 }, batterie: { s: 6 }, moteur: { kv } });
      return lisible(traduireMessage(i18n.t, controlerCompatibilite(build).find((c) => c.controle === 'kv')!.message));
    };
    expect(texte(1500)).toBe('Le KV de tes moteurs ne dépasse pas le repère courant pour des hélices de 7 pouces en 6S (980–1 500 KV).');
    for (const kv of [1501, 1800]) expect(texte(kv)).toContain('KV élevé pour des hélices de 7 pouces en 6S : le repère courant est 980–1 500 KV.');
    expect(texte(1801)).toContain('KV très élevé pour des hélices de 7 pouces en 6S (repère courant : 980–1 500 KV).');
  });

  it('aucune promesse ni point d’exclamation dans les textes ajoutés', () => {
    for (const texte of BLOCS.flatMap((bloc) => Object.values(fr.cal[bloc]))) {
      // « n'est pas sûre » (PO, BUG-007) prévient : seule l'affirmation est interdite.
      expect(texte.replace("n'est pas sûre", '')).not.toMatch(/sans risque|garanti|\bsûre?s?\b|!/i);
    }
  });
});

describe('découpage : visible, puis au dépliage (ticket 017)', () => {
  const parties = new Map(messages.map((m) => [m.cle, decouperMessage(i18n.t, m)]));
  const { visible, replie } = {
    visible: (cle: string) => lisible(parties.get(cle)!.court),
    replie: (cle: string) => lisible(parties.get(cle)!.detail ?? ''),
  };

  it('chaque texte du moteur a un découpage prévu, et aucun n’est prévu pour rien', () => {
    expect(Object.keys(PHRASES_VISIBLES).sort()).toEqual([...clesMessages].sort());
  });

  it('visible + replié = texte exact ; un découpage prévu a toujours lieu', () => {
    for (const message of messages) {
      const { court, detail } = decouperMessage(i18n.t, message);
      expect([court, ...(detail === undefined ? [] : [detail])].join(' ')).toBe(traduireMessage(i18n.t, message));
      expect([message.cle, detail === undefined]).toEqual([message.cle, PHRASES_VISIBLES[message.cle] === Infinity]);
    }
  });

  it('un nouveau texte, sans découpage prévu, reste entier et visible', () => {
    const { court, detail } = decouperMessage(((cle: string) => cle) as never, { cle: 'Une. Deux. Trois.', parametres: {} });
    expect([court, detail]).toEqual(['Une. Deux. Trois.', undefined]);
  });

  it('un nom de pièce avec des points ne décale pas la coupure', () => {
    const [piece, plage] = ['Dr. Quad n. 2. Ultra', { cle: 'cal.plage.s_max', parametres: { max: 4 } }];
    const { court, detail } = decouperMessage(i18n.t, { cle: 'cal.elements.trop', parametres: { s: 6, piece }, textes: { plage: [plage] } });
    expect(lisible(court)).toBe('Ta batterie 6S dépasse ce que « Dr. Quad n. 2. Ultra » accepte (jusqu\'à 4S). Risque de surchauffe ou de casse.');
    expect(lisible(detail!)).toBe("Choisis une batterie avec moins d'éléments ou une autre pièce.");
  });

  it('le risque d’une alerte n’est jamais seulement au dépliage', () => {
    for (const { niveau, message } of resultats) {
      if (niveau === 'ok') continue;
      expect([message.cle, replie(message.cle)]).toEqual([message.cle, expect.not.stringMatching(/risque|surchauff|chauffer|gonfler|casser|toucher|ne pas entrer|ne peut pas dire/i)]);
    }
  });

  it.each([
    ['cal.esc.rouge', /casse de l'ESC\.$/, /^Choisis un ESC/],
    ['cal.esc.rouge_annonce', /^L'ESC annonce .*Même si c'était le cas, .*casse de l'ESC\.$/, /^Choisis un ESC/],
    ['cal.esc.orange_annonce', /^L'ESC annonce .*Un ESC avec plus de marge serait plus prudent\.$/, /^$/],
    ['cal.esc.non_verifie_helice_grande', /Le moteur peut aussi trop chauffer\.$/, /^L'ESC .*avec la tienne\.$/],
    ['cal.decharge.non_verifie_helice_grande', /Ta batterie risque alors de trop chauffer\.$/, /^Elle annonce environ .*avec la tienne\.$/],
    ['cal.esc.source_fiche_sans_taille', /^Courant moteur .*demande plus de courant\.$/, /^$/],
    ['cal.kv.orange', /moteur ou de l'ESC\.$/, /^Vérifie/],
    ['cal.kv.orange_plus_petite', /Risque de surchauffe du moteur ou de l'ESC\.$/, /^Vérifie/],
    ['cal.kv.rouge_plus_petite', /casse du moteur ou de l'ESC\.$/, /^Ce moteur/],
    ['cal.kv.orange_sans_repere', /Risque de surchauffe du moteur ou de l'ESC\.$/, /^Vérifie/],
    ['cal.kv.non_verifie_plus_petite', /forcent plus sur le moteur\.$/, /^Regarde sur la fiche/],
    ['cal.kv.non_verifie_petit_moteur', /très petit pour cette taille\.$/, /^Regarde sur sa fiche/],
    ['cal.kv.non_verifie_taille_moteur', /peut surchauffer avec ces hélices\.$/, /^Regarde sur sa fiche/],
    ['cal.kv.helice_petite', /^Ton hélice paraît petite .*sa fixation peut être différente\.$/, /^$/],
    ['cal.kv.ok_plus_grande', /forcent moins sur le moteur\.$/, /^$/],
    ['cal.helice.non_comparable_3d', /servi à mesurer ton moteur\.$/, /^$/],
    ['cal.helice.non_comparable', /servi à mesurer ton moteur\.$/, /^Cherche cette dimension/],
    ['cal.camera.serree', /Elle peut ne pas entrer : vérifie .*châssis\.$/, /^$/],
    ['cal.helice.non_verifie_conseillee', /vérifie qu'elles ne touchent rien\.$/, /^Contrôle non vérifié\.$/],
    ['cal.decharge.proche', /Si elle gonfle, ne la recharge plus\.$/, /^$/],
    ['cal.decharge.insuffisante', /suis les consignes du fabricant\.$/, /^$/],
    ['cal.decharge.taux_max', /^Ce C est le plus haut annoncé pour cette batterie, .*L'écart réel est peut-être plus grand\.$/, /^$/],
  ])('%s', (cle, fin, debut) => {
    expect(visible(cle)).toMatch(fin);
    expect(replie(cle)).toMatch(debut);
  });
});

it('contrôle en attente : seul `cal.camera.non_verifie` est tu, quelles que soient les pièces retirées', () => {
  const tus = new Set<string>();
  const montres = new Set<string>();
  for (const build of Object.values(BUILDS)) {
    const roles = [...new Set(build.lignes.map(({ role }) => role))];
    for (let retrait = 0; retrait < 2 ** roles.length; retrait += 1) {
      const lignes = build.lignes.filter(({ role }) => !(retrait & (1 << roles.indexOf(role))));
      for (const { complements } of preparerCompatibilite({ build: { ...build, lignes }, introuvables: [] }).enAttente) {
        for (const complement of complements) (parlePieceChoisie(complement) ? montres : tus).add(complement.cle);
      }
    }
  }
  // Un futur complément sans valeur serait caché sans bruit : il doit échouer ici.
  expect([...tus]).toEqual(['cal.camera.non_verifie']);
  expect([...montres]).toEqual(expect.arrayContaining(['cal.entraxe_pile.vtx_different', 'cal.elements.lihv', 'cal.kv.helice_petite']));
});

it('sans valeur, seule la remarque sur l’hélice petite est montrée sous un contrôle en attente (055)', () => {
  expect(Object.keys(PHRASES_VISIBLES).filter((cle) => parlePieceChoisie({ cle, parametres: {} }))).toEqual(['cal.kv.helice_petite']);
});

describe('textes du product-owner (docs/besoins.md)', () => {
  const besoins = readFileSync(`${process.cwd()}/docs/besoins.md`, 'utf8');
  const tableaux = [...besoins.matchAll(/^\| `(cal\.(?:helice|camera|kv)\.\w+)` \| ([^|]*) \|\r?$/gm)];
  const h3 = [...besoins.matchAll(/`(cal\.esc\.\w+)` « (.*?) »/g)];
  const textes = [...tableaux, ...h3].map(([, cle, texte]) => [cle, texte] as const);

  it('les 25 textes fixés sont tous trouvés', () => {
    expect(textes).toHaveLength(25);
  });

  it.each(textes)('%s : repris mot pour mot', (cle, texte) => {
    const [, bloc, nom] = cle.split('.');
    const affiche = (fr.cal as unknown as Record<string, Record<string, string>>)[bloc][nom];
    expect(affiche.replace(/\{\{(\w+)(?:, number)?\}\}/g, '{$1}')).toBe(texte);
  });

  // Réponses du PO du 2026-12-25 : la fiche du ticket porte les textes exacts.
  const fiche = readFileSync(`${process.cwd()}/docs/tickets/004-controles-compatibilite.md`, 'utf8');
  const reponses = [...fiche.slice(fiche.indexOf('#### 9. Textes exacts')).matchAll(/^\| `(cal\.[\w.]+)` \| [^|]* \| (.*?) \|\r?$/gm)];

  it('les 12 textes de la fiche sont repris mot pour mot', () => {
    expect(reponses).toHaveLength(12);
    for (const [, cle, texte] of reponses) {
      const [, bloc, nom] = cle.split('.');
      expect([cle, (fr.cal as unknown as Record<string, Record<string, string>>)[bloc][nom]]).toEqual([cle, texte]);
    }
  });

  it('les 3 textes de la réponse à la revue sont repris mot pour mot', () => {
    const revue = fiche.slice(fiche.indexOf('### Réponses du PO à la revue'));
    const nouveaux = [...revue.matchAll(/^\| `cal\.(\w+)\.(\w+)` \| (.*) \|\r?$/gm)];
    expect(nouveaux).toHaveLength(4);
    // `esc.source_partielle` a été réécrit ensuite, plus bas dans la fiche : le dernier texte compte.
    const derniers = new Map(nouveaux.map(([, bloc, nom, texte]) => [`${bloc}.${nom}`, [bloc, nom, texte]]));
    expect(derniers.size).toBe(3);
    for (const [bloc, nom, texte] of derniers.values()) {
      expect([nom, (fr.cal as unknown as Record<string, Record<string, string>>)[bloc][nom]]).toEqual([nom, texte]);
    }
  });

  it('les 2 textes du courant annoncé (066) sont repris mot pour mot', () => {
    const annonce = readFileSync(`${process.cwd()}/docs/tickets/066-courant-esc-annonce.md`, 'utf8');
    const nouveaux = [...annonce.matchAll(/^\| `cal\.esc\.(\w+_annonce)` \| (.*?) \| /gm)].map(([, nom, texte]) => [nom, texte]);
    expect(nouveaux).toEqual([['rouge_annonce', fr.cal.esc.rouge_annonce], ['orange_annonce', fr.cal.esc.orange_annonce]]);
  });

  it('les 4 textes du BUG-007 sont repris mot pour mot, et chaque dimension de l’hélice a son nom', () => {
    const bug = readFileSync(`${process.cwd()}/docs/tickets/BUG-007-helice-plus-gourmande.md`, 'utf8');
    const nouveaux = [...bug.matchAll(/^\| `cal\.(\w+)\.(\w+)` \| (.*) \|\r?$/gm)];
    expect(nouveaux).toHaveLength(4);
    for (const [, bloc, nom, texte] of nouveaux) {
      expect([nom, (fr.cal as unknown as Record<string, Record<string, string>>)[bloc][nom]]).toEqual([nom, texte]);
    }
    for (const dimension of ['diametre_po', 'pas_po', 'pales'] as const) {
      expect(fr.cal.donnee[dimension]).toBe(fr.cal.manquant[dimension]);
    }
  });

  it('les 3 textes du BUG-023 sont repris mot pour mot', () => {
    const bug = readFileSync(`${process.cwd()}/docs/tickets/BUG-023-helice-trop-grande-sans-essai.md`, 'utf8');
    const nouveaux = [...bug.matchAll(/^\| `cal\.(\w+)\.(\w+)` \| (.*) \|\r?$/gm)];
    expect(nouveaux).toHaveLength(3);
    for (const [, bloc, nom, texte] of nouveaux) {
      expect([nom, (fr.cal as unknown as Record<string, Record<string, string>>)[bloc][nom]]).toEqual([nom, texte]);
    }
  });

  it('les 4 textes du ticket 048 sont repris mot pour mot', () => {
    const fiche = readFileSync(`${process.cwd()}/docs/tickets/048-helices-vol-3d.md`, 'utf8');
    const textes = [...fiche.matchAll(/^\| `((?:cal|cat)\.[\w.]+)` \| (.*) \|\r?$/gm)].map(([, cle, texte]) => [cle, texte]);
    expect(textes).toHaveLength(4);
    expect(textes.map(([cle]) => [cle, enEspacesSimples(i18n.t(cle as never))])).toEqual(textes);
  });

  // Textes « gardés sans changement » par le PO : ceux du premier tableau, sauf les 12 réécrits.
  it('les textes gardés par le PO sont repris mot pour mot, y compris ceux des plages et des données', () => {
    const lire = (cle: string) => cle.split('.').reduce<unknown>((bloc, nom) => (bloc as Record<string, unknown>)[nom], fr);
    const tableau = fiche.slice(fiche.indexOf('### Textes à relire par le PO'), fiche.indexOf('### Réponses du PO (2026-12-25)'));
    // `cal.helice.ok` a été réécrit ensuite (BUG-017) : `docs/besoins.md` fait foi.
    const reecrits = [...reponses.map(([, cle]) => cle), 'cal.helice.ok'];
    const gardes = [...tableau.matchAll(/^\| `(cal\.[\w.]+)(\.\*)?` \| (.*?) \|\r?$/gm)].flatMap(([, cle, groupe, texte]) =>
      groupe ? texte.split(' ; ').map((t) => [`${cle}.${t.split('`')[1]}`, t.split('` ')[1]]) : [[cle, texte]],
    ).filter(([cle]) => !reecrits.includes(cle));
    expect(gardes).toHaveLength(41);
    for (const [cle, texte] of gardes) {
      expect([cle, lire(cle)]).toEqual([cle, texte]);
    }
  });

  it('formats de caméra', () => {
    expect(Object.values(fr.cal.format_camera).join(' / ')).toBe('nano (14 mm) / micro (19 mm) / 20 mm / mini (21 mm) / standard (28 mm)');
    expect(besoins).toContain(`| ${Object.values(fr.cal.format_camera).join(' / ')} |`);
  });
});
