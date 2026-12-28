/** Import et état des batteries (ticket 031b) : une batterie « Gonflée » ne redevient jamais « Bonne ». */
import { ETATS_BATTERIE, type EtatBatterie } from '@/domaine/modele/batterie';
import { comparerSauvegarde } from '@/sauvegarde/comparaison';

import {
  type Analyse, creerTelephone, type Donnees, importer, lireFichier, MAINTENANT, renommerBatterie, retirerBatterie, type Telephone, vider,
} from '../jeux/sauvegardes';
import reference from './reference-v1.json';

/** B a un historique complet ; AUTRE est la seconde batterie du fichier. */
const [B, AUTRE] = reference.donnees.batteries;
const ID_ICI = 'ancien-id';

/** Tableau de la fiche 031 : état ici, puis états après l'import pour Bonne, À surveiller, Gonflée, Retirée dans le fichier. */
const TABLEAU: Record<EtatBatterie, readonly EtatBatterie[]> = {
  bonne: ['bonne', 'a_surveiller', 'gonflee', 'retiree'],
  a_surveiller: ['a_surveiller', 'a_surveiller', 'gonflee', 'retiree'],
  gonflee: ['gonflee', 'gonflee', 'gonflee', 'gonflee'],
  retiree: ['retiree', 'retiree', 'gonflee', 'retiree'],
};
const CAS = ETATS_BATTERIE.flatMap((ici) => ETATS_BATTERIE.map((fichier, i) => ({ ici, fichier, apres: TABLEAU[ici][i] })));

const avecEtat = (etat: string, autre: (d: Donnees) => void = () => {}) =>
  lireFichier((d) => {
    d.batteries[0].etat = etat;
    autre(d);
  });

/** Force une valeur que la base refuserait. */
async function abimerEtat({ base }: Telephone, id: string) {
  await base.executerScript('PRAGMA ignore_check_constraints = ON');
  expect(await base.executer("UPDATE batterie SET etat = 'Gonflée' WHERE id = ?", [id])).toBe(1);
  await base.executerScript('PRAGMA ignore_check_constraints = OFF');
}

/** Même import sur un téléphone vide : ce que donne le fichier seul. */
const fichierSeul = async (analyse: Analyse) => vider((await creerTelephone(analyse)).base);

/** Compare puis importe : les deux doivent annoncer la même chose. */
async function comparerPuisImporter(telephone: Telephone, analyse: Analyse) {
  const comparaison = comparerSauvegarde(await telephone.depots.sauvegarde.lireTout(), analyse);
  if (comparaison.situation === 'base_illisible') throw new Error('base illisible');
  const { etats } = await importer(telephone, analyse);
  expect(etats).toEqual(comparaison.etats);
  return { ...comparaison, etats: comparaison.etats, apres: await vider(telephone.base) };
}

describe.each([
  ['même identifiant, code différent', (d: Donnees) => void (d.batteries[0].code = 'HJKLMNP2')],
  ['même code de QR, identifiant différent', (d: Donnees) => renommerBatterie(d, B.id, ID_ICI)],
])('%s', (_lien, surLeTelephone) => {
  it.each(CAS)('ici « $ici », fichier « $fichier » : « $apres »', async ({ ici, fichier, apres }) => {
    const telephone = await creerTelephone(avecEtat(ici, surLeTelephone));
    const analyse = avecEtat(fichier);
    const attendu = await fichierSeul(analyse);
    const { etats, pertes, apres: obtenu } = await comparerPuisImporter(telephone, analyse);
    expect(obtenu.batteries[0].etat).toBe(apres);
    expect(pertes.batteries).toEqual([]);
    expect([etats.illisibles, etats.gonfleesDisparues, etats.illisiblesDisparues]).toEqual([[], [], []]);
    // Gonflée dans le fichier et pas ici : annoncée.
    expect(etats.gonfleesDuFichier).toEqual(
      fichier === 'gonflee' && ici !== 'gonflee' ? [{ id: B.id, nom: B.numero, nomIci: B.numero, ici }] : [],
    );
    const dates = (d: Donnees) => d.reglages.filter((r) => r.cle === 'derniere_sauvegarde').map((r) => r.valeur);
    expect(dates(attendu)).toEqual([reference.exporteLe]);
    // Gonflée ici : l'état gardé, ou sa trace (BUG-020), n'est pas dans le fichier.
    expect(dates(obtenu)).toEqual(apres === fichier && ici !== 'gonflee' ? [reference.exporteLe] : []);

    if (apres === fichier) {
      // État du fichier : rien d'ajouté ni de modifié, sauf la trace d'un gonflement.
      expect(etats.gardes).toEqual([]);
      const autres = (d: Donnees) => ({ ...d, reglages: [], evenementsBatteries: d.evenementsBatteries.filter((e) => e.valeur !== 'gonflee') });
      expect(autres(obtenu)).toEqual(autres(attendu));
      const traces = obtenu.evenementsBatteries.filter((e) => e.batterie_id === B.id && e.valeur === 'gonflee');
      expect(traces).toHaveLength(ici === 'gonflee' || fichier === 'gonflee' ? 1 : 0);
      return;
    }
    expect(etats.gardes).toEqual([{ id: B.id, nom: B.numero, nomIci: B.numero, ici, fichier }]);
    // Tout vient du fichier, sauf l'état, sa date, un seul événement, et la date de sauvegarde effacée.
    const [batterie, ...autres] = attendu.batteries;
    const evenement = { id: expect.stringMatching(/^neuf-/), batterie_id: B.id, date: MAINTENANT, type: 'etat', valeur: ici };
    expect(obtenu).toEqual({
      ...attendu,
      batteries: [{ ...batterie, etat: ici, modifie_le: MAINTENANT }, ...autres],
      evenementsBatteries: [...attendu.evenementsBatteries, evenement],
      reglages: attendu.reglages.filter((r) => r.cle !== 'derniere_sauvegarde'),
    });
  });
});

it('même numéro seulement : deux batteries différentes, aucun état repris', async () => {
  const telephone = await creerTelephone(avecEtat('gonflee', (d) => {
    renommerBatterie(d, B.id, ID_ICI);
    d.batteries[0].code = 'HJKLMNP2';
  }));
  const { etats, apres } = await comparerPuisImporter(telephone, avecEtat('bonne'));
  expect(apres.batteries[0]).toMatchObject({ numero: B.numero, etat: 'bonne' });
  expect(etats.gardes).toEqual([]);
  expect(etats.gonfleesDisparues).toEqual([{ id: ID_ICI, nom: B.numero }]);
});

describe('deux batteries d’ici pour une seule du fichier', () => {
  /** Sur le téléphone, B a un autre code ; ID_ICI a le code de B. */
  const deux = (parId: string, parCode: string) =>
    creerTelephone(avecEtat(parId, (d) => {
      d.batteries.push({ ...d.batteries[0], id: ID_ICI, etat: parCode, numero: 'B-900' });
      d.batteries[0].code = 'HJKLMNP2';
    }));

  it.each([
    ['a_surveiller', 'gonflee', 'gonflee', 'B-900'],
    ['gonflee', 'a_surveiller', 'gonflee', B.numero],
    ['bonne', 'a_surveiller', 'a_surveiller', 'B-900'],
    // « Gonflée » l'emporte : elle demande encore de ne pas recharger.
    ['retiree', 'gonflee', 'gonflee', 'B-900'],
    ['gonflee', 'retiree', 'gonflee', B.numero],
  ])('« %s » par l’identifiant, « %s » par le code : « %s »', async (parId, parCode, attendu, nomIci) => {
    const { etats, pertes, apres } = await comparerPuisImporter(await deux(parId, parCode), avecEtat('bonne'));
    expect(apres.batteries[0].etat).toBe(attendu);
    expect(etats.gardes).toEqual([{ id: B.id, nom: B.numero, nomIci, ici: attendu, fichier: 'bonne' }]);
    expect([etats.gonfleesDisparues, pertes.batteries]).toEqual([[], []]);
  });

  it.each([['retiree', 'gonflee', 'B-900'], ['gonflee', 'retiree', B.numero]])(
    'BUG-041 : « %s » par l’identifiant, « %s » par le code, « Retirée » dans le fichier : « Gonflée »', async (parId, parCode, nomIci) => {
      const { etats, apres } = await comparerPuisImporter(await deux(parId, parCode), avecEtat('retiree'));
      expect(apres.batteries[0].etat).toBe('gonflee');
      expect(etats.gardes).toEqual([{ id: B.id, nom: B.numero, nomIci, ici: 'gonflee', fichier: 'retiree' }]);
    },
  );

  it.each([[B.id, 'bonne', 'gonflee'], [ID_ICI, 'gonflee', 'bonne']])(
    'une illisible (%s), l’autre « Gonflée » : « Gonflée »', async (illisible, parId, parCode) => {
      const telephone = await deux(parId, parCode);
      await abimerEtat(telephone, illisible);
      const { etats, apres } = await comparerPuisImporter(telephone, avecEtat('bonne'));
      expect(apres.batteries[0].etat).toBe('gonflee');
      expect(etats).toMatchObject({ gardes: [{ id: B.id, ici: 'gonflee' }], illisibles: [] });
    },
  );
});

it.each<[string, string, unknown[]]>([
  ['bonne', 'gonflee', []],
  ['gonflee', 'bonne', []],
  ['bonne', 'retiree', [{ id: B.id, nom: B.numero, nomIci: 'B-900', ici: 'retiree' }]],
])('gonflée dans le fichier, « %s » et « %s » ici : annoncée sauf si l’une l’est déjà', async (parId, parCode, attendu) => {
  const telephone = await creerTelephone(avecEtat(parId, (d) => {
    d.batteries.push({ ...d.batteries[0], id: ID_ICI, etat: parCode, numero: 'B-900' });
    d.batteries[0].code = 'HJKLMNP2';
  }));
  const { etats } = await comparerPuisImporter(telephone, avecEtat('gonflee'));
  expect(etats.gonfleesDuFichier).toEqual(attendu);
});

it('illisible ici, gonflée dans le fichier : annoncée gonflée, jamais « à vérifier »', async () => {
  const telephone = await creerTelephone(avecEtat('bonne'));
  await abimerEtat(telephone, B.id);
  const { etats, apres } = await comparerPuisImporter(telephone, avecEtat('gonflee'));
  expect(etats.gonfleesDuFichier).toEqual([{ id: B.id, nom: B.numero, nomIci: B.numero, ici: null }]);
  expect(etats.illisibles).toEqual([]);
  expect(apres.batteries[0].etat).toBe('gonflee');
});

it('illisible ici et absente du fichier : dans sa liste, avant et après, une seule fois', async () => {
  const telephone = await creerTelephone(avecEtat('bonne'));
  await abimerEtat(telephone, B.id);
  const { situation, etats, pertes } = await comparerPuisImporter(telephone, lireFichier((d) => retirerBatterie(d, B.id)));
  expect(situation).toBe('pertes');
  expect(etats).toMatchObject({ illisiblesDisparues: [{ id: B.id, nom: B.numero }], illisibles: [], gonfleesDisparues: [] });
  // Son historique est annoncé avec elle.
  expect(pertes).toEqual({ batteries: [], quads: [], photos: [], builds: [], pieces: [], cycles: 0, autres: false });
});

it('une batterie d’ici pour deux du fichier : les deux gardent son état', async () => {
  const telephone = await creerTelephone(avecEtat('gonflee', (d) => {
    retirerBatterie(d, AUTRE.id);
    d.batteries[0].code = AUTRE.code;
  }));
  const { apres } = await comparerPuisImporter(telephone, avecEtat('bonne', (d) => void (d.batteries[1].etat = 'bonne')));
  expect(apres.batteries.map((b) => b.etat)).toEqual(['gonflee', 'gonflee']);
});

it('état illisible ici : état du fichier, batterie signalée, aucun événement ajouté', async () => {
  const telephone = await creerTelephone(avecEtat('bonne', (d) => void (d.batteries[0].numero = 'B-900')));
  await abimerEtat(telephone, B.id);
  const analyse = avecEtat('bonne');
  const { etats, situation, apres } = await comparerPuisImporter(telephone, analyse);
  expect(etats.illisibles).toEqual([{ id: B.id, nom: B.numero, nomIci: 'B-900', fichier: 'bonne' }]);
  expect(etats.gardes).toEqual([]);
  expect(situation).toBe('pertes');
  expect(apres).toEqual(await fichierSeul(analyse));
});

it.each<[string, (d: Donnees) => void]>([
  ['absente du fichier', (d) => retirerBatterie(d, B.id)],
  ['écartée par le tri', (d) => void (d.batteries[0].capacite_mah = 'x')],
])('gonflée ici, %s : signalée avant et après, jamais ajoutée', async (_cas, modifier) => {
  const analyse = lireFichier(modifier);
  const { etats, pertes, apres } = await comparerPuisImporter(await creerTelephone(avecEtat('gonflee')), analyse);
  expect(etats.gonfleesDisparues).toEqual([{ id: B.id, nom: B.numero }]);
  expect(pertes.batteries).toEqual([]);
  expect(apres).toEqual(await fichierSeul(analyse));
});

it.each(['bonne', 'retiree'])('importer deux fois le même fichier (« %s ») : l’état reste gardé, avec un seul événement', async (fichier) => {
  const telephone = await creerTelephone(avecEtat('gonflee'));
  const analyse = avecEtat(fichier);
  const premier = await importer(telephone, analyse);
  const nombre = (await vider(telephone.base)).evenementsBatteries.length;
  expect(await importer(telephone, analyse)).toEqual(premier);
  const apres = await vider(telephone.base);
  expect(apres.batteries[0].etat).toBe('gonflee');
  expect(apres.evenementsBatteries).toHaveLength(nombre);
});

it('passée « Gonflée » entre la comparaison et l’import : elle le reste, et le résultat le dit', async () => {
  const telephone = await creerTelephone(avecEtat('bonne'));
  const analyse = avecEtat('bonne');
  expect(comparerSauvegarde(await telephone.depots.sauvegarde.lireTout(), analyse)).toMatchObject({ etats: { gardes: [] } });
  // Sans attendre : l'import est demandé alors que le changement d'état est encore en file.
  const changement = telephone.depots.batteries.changerEtat(B.id, 'gonflee');
  const [{ etats }] = await Promise.all([importer(telephone, analyse), changement]);
  expect(etats?.gardes).toMatchObject([{ id: B.id, ici: 'gonflee', fichier: 'bonne' }]);
  expect((await telephone.depots.batteries.lire(B.id))?.etat).toBe('gonflee');
  // Décidé d'après l'état réellement gardé, pas d'après la comparaison.
  expect(await telephone.depots.reglages.lire('derniere_sauvegarde')).toBeNull();
});

describe('tout ou rien', () => {
  it.each([
    ['l’effacement', 'BEFORE DELETE ON batterie'],
    ['l’insertion', 'BEFORE INSERT ON reglage'],
    ['l’écriture de l’état gardé', "BEFORE INSERT ON batterie WHEN NEW.etat = 'gonflee'"],
    ['l’écriture de son événement', `BEFORE INSERT ON evenement_batterie WHEN NEW.date = '${MAINTENANT}'`],
  ])('erreur pendant %s : base identique à avant', async (_etape, quand) => {
    const telephone = await creerTelephone(avecEtat('gonflee'));
    const analyse = avecEtat('bonne', (d) => void (d.batteries[1].etat = 'bonne'));
    const avant = await vider(telephone.base);
    await telephone.base.executerScript(`CREATE TRIGGER panne ${quand} BEGIN SELECT RAISE(ABORT, 'disque plein'); END`);
    await expect(importer(telephone, analyse)).rejects.toThrow('disque plein');
    expect(await vider(telephone.base)).toEqual(avant);
    await telephone.base.executerScript('DROP TRIGGER panne');
    await importer(telephone, analyse);
    expect((await vider(telephone.base)).batteries[0].etat).toBe('gonflee');
  });
});

describe('lecture des états impossible', () => {
  it('échec par défaut, base inchangée', async () => {
    const telephone = await creerTelephone(avecEtat('gonflee'));
    const avant = await vider(telephone.base);
    telephone.enPanne(/FROM batterie/);
    await expect(importer(telephone, avecEtat('bonne'))).rejects.toThrow('base illisible');
    await expect(importer(telephone, avecEtat('bonne'), { piloteAvertiBaseIllisible: false })).rejects.toThrow('base illisible');
    telephone.enPanne(null);
    expect(await vider(telephone.base)).toEqual(avant);
  });

  it('pilote averti : import réussi, et le résultat dit que rien n’a été comparé', async () => {
    const telephone = await creerTelephone(avecEtat('gonflee'));
    const analyse = avecEtat('bonne');
    telephone.enPanne(/FROM batterie/);
    expect(await importer(telephone, analyse, { piloteAvertiBaseIllisible: true })).toEqual({
      etats: null,
      infosGardees: true,
      chargesGardees: [],
    });
    telephone.enPanne(null);
    // L'historique d'ici, lui, se lisait : le gonflement reste dit.
    const seul = await fichierSeul(analyse);
    const apres = await vider(telephone.base);
    const trace = { batterie_id: B.id, type: 'etat', valeur: 'gonflee' };
    expect(apres.evenementsBatteries).toEqual([...seul.evenementsBatteries, expect.objectContaining(trace)]);
    expect(apres.batteries).toEqual(seul.batteries);
  });

  it('historique illisible : échec par défaut ; pilote averti, l’état « Gonflée » est gardé', async () => {
    const telephone = await creerTelephone(avecEtat('gonflee'));
    const avant = await vider(telephone.base);
    telephone.enPanne(/FROM evenement_batterie/);
    await expect(importer(telephone, avecEtat('bonne'))).rejects.toThrow('base illisible');
    telephone.enPanne(null);
    expect(await vider(telephone.base)).toEqual(avant);
    telephone.enPanne(/FROM evenement_batterie/);
    const { etats } = await importer(telephone, avecEtat('bonne'), { piloteAvertiBaseIllisible: true });
    expect(etats?.gardes).toHaveLength(1);
    telephone.enPanne(null);
    expect((await vider(telephone.base)).batteries[0].etat).toBe('gonflee');
  });

  it('pilote averti, mais base finalement lisible : la règle s’applique quand même', async () => {
    const telephone = await creerTelephone(avecEtat('gonflee'));
    const { etats } = await importer(telephone, avecEtat('bonne'), { piloteAvertiBaseIllisible: true });
    expect(etats?.gardes).toHaveLength(1);
    expect((await vider(telephone.base)).batteries[0].etat).toBe('gonflee');
  });
});

it('limite connue : gonflée perdue au premier import, puis « Bonne » dans un second fichier, sans annonce', async () => {
  const telephone = await creerTelephone(avecEtat('gonflee'));
  const premier = await comparerPuisImporter(telephone, lireFichier((d) => retirerBatterie(d, B.id)));
  expect(premier.etats.gonfleesDisparues).toEqual([{ id: B.id, nom: B.numero }]);
  const second = await comparerPuisImporter(telephone, avecEtat('bonne'));
  expect(second.apres.batteries.find(({ id }) => id === B.id)).toMatchObject({ etat: 'bonne' });
  for (const liste of Object.values(second.etats)) expect(liste.map(({ id }: { id: string }) => id)).not.toContain(B.id);
});
