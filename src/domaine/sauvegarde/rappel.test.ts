/** Rappel de sauvegarde (ticket 032) : échéance, suite des rappels et mention de l'onglet Plus, à dates fixes. */
import { fuseauFrance } from '../../../tests/jeux/fuseaux';
import { RAPPELS_SAUVEGARDE_PLANIFIES } from '../parametres';
import { joursDesRappels, lireRappelSauvegarde, momentDuRappel, type DonneesRappelSauvegarde, type RappelEnPlace } from './rappel';

const lire = (donnees: Partial<DonneesRappelSauvegarde>, maintenant: string) =>
  lireRappelSauvegarde({ reglage: null, derniere: null, creations: ['2026-01-01T12:00:00Z'], ...donnees }, new Date(maintenant), fuseauFrance);
const moments = (donnees: Partial<DonneesRappelSauvegarde>, maintenant: string, enPlace: RappelEnPlace[] = []) =>
  joursDesRappels(lire(donnees, maintenant), enPlace, new Date(maintenant), fuseauFrance).map((jour) =>
    momentDuRappel(jour, fuseauFrance).toISOString().slice(0, 16),
  );

describe('échéance', () => {
  it('sauvegarde le 3 décembre : 2 janvier à 18 h, puis tous les 30 jours', () => {
    const prevus = moments({ derniere: '2026-12-03T20:15:00Z' }, '2026-12-05T10:00:00Z');
    expect(prevus.slice(0, 4)).toEqual(['2027-01-02T17:00', '2027-02-01T17:00', '2027-03-03T17:00', '2027-04-02T16:00']);
    expect(prevus).toHaveLength(RAPPELS_SAUVEGARDE_PLANIFIES);
  });

  it.each([
    ['été', '2027-03-10T12:00:00Z', '2027-04-09T16:00'],
    ['hiver', '2026-10-10T12:00:00Z', '2026-11-09T17:00'],
  ])('passage à l’heure d’%s entre les deux : toujours 18 h affichées', (_, derniere, attendu) => {
    expect(moments({ derniere }, derniere)[0]).toBe(attendu);
  });

  it('jour du téléphone, pas jour UTC : 23 h 30 UTC le 3, déjà le 4 en France', () => {
    expect(moments({ derniere: '2026-12-03T23:30:00Z' }, '2026-12-05T10:00:00Z')[0]).toBe('2027-01-03T17:00');
  });

  it.each([
    ['aucune', null],
    ['illisible', 'abîmée'],
    ['dans le futur', '2999-01-01T12:00:00Z'],
  ])('sauvegarde %s : 30 jours après la donnée la plus ancienne', (_, derniere) => {
    const creations = ['2026-12-20T10:00:00Z', '2026-12-10T10:00:00Z', 'abîmée', '2999-01-01T12:00:00Z'];
    expect(moments({ derniere, creations }, '2026-12-26T10:00:00Z')[0]).toBe('2027-01-09T17:00');
    expect(lire({ derniere, creations }, '2026-12-26T10:00:00Z').derniere).toBeNull();
    expect(lire({ derniere, creations }, '2027-01-09T17:00:00Z').repere).toBe('a_faire');
  });

  it('échéance passée : le jour même avant 18 h, sinon le lendemain', () => {
    const derniere = '2026-10-01T10:00:00Z';
    expect(moments({ derniere }, '2026-12-26T16:59:59Z').slice(0, 2)).toEqual(['2026-12-26T17:00', '2027-01-25T17:00']);
    expect(moments({ derniere }, '2026-12-26T17:00:00Z')[0]).toBe('2026-12-27T17:00');
  });

  it('aucune date sûre : dans 30 jours, sans mention', () => {
    const donnees = { creations: ['abîmée'] };
    expect(moments(donnees, '2026-12-26T10:00:00Z')[0]).toBe('2027-01-25T17:00');
    expect(lire(donnees, '2026-12-26T10:00:00Z')).toMatchObject({ actif: true, repere: null });
  });
});

describe('sans relance entre deux', () => {
  const derniere = '2026-12-03T20:15:00Z';
  const enPlace = (maintenant: string, dernier = derniere): RappelEnPlace[] => {
    const rappel = lire({ derniere: dernier }, maintenant);
    return joursDesRappels(rappel, [], new Date(maintenant), fuseauFrance).map((jour) => ({ reference: rappel.reference, jour }));
  };

  it('rouverte après le rappel : le suivant reste à sa date', () => {
    const poses = enPlace('2026-12-05T10:00:00Z');
    for (const jour of ['2027-01-02T17:00:01Z', '2027-01-05T10:00:00Z', '2027-02-01T16:00:00Z'])
      expect(moments({ derniere }, jour, poses)[0]).toBe('2027-02-01T17:00');
    expect(moments({ derniere }, '2027-02-01T18:00:00Z', poses)[0]).toBe('2027-03-03T17:00');
  });

  it('les rappels d’une autre sauvegarde, ou posés trop loin avec une heure fausse, ne comptent pas', () => {
    expect(moments({ derniere }, '2027-01-05T10:00:00Z', enPlace('2026-12-05T10:00:00Z', '2026-12-04T10:00:00Z'))[0]).toBe('2027-01-05T17:00');
    const { reference, jour } = lire({ derniere }, '2027-01-05T10:00:00Z');
    // Le 5 janvier : 33 jours après l'échéance, c'est le 4 février, dans 30 jours.
    expect(moments({ derniere }, '2027-01-05T10:00:00Z', [{ reference, jour: jour! + 33 }])[0]).toBe('2027-02-04T17:00');
    expect(moments({ derniere }, '2027-01-05T10:00:00Z', [{ reference, jour: jour! + 34 }])[0]).toBe('2027-01-05T17:00');
  });
});

describe('mention de l’onglet Plus', () => {
  it('« À refaire » à l’échéance, pas avant', () => {
    const derniere = '2026-12-03T20:15:00Z';
    expect(lire({ derniere }, '2027-01-02T16:59:59Z').repere).toBeNull();
    expect(lire({ derniere }, '2027-01-02T17:00:00Z').repere).toBe('a_refaire');
  });

  it.each([
    ['« Jamais »', { reglage: 'jamais' }],
    ['rien à sauvegarder', { creations: [], derniere: '2026-01-01T12:00:00Z' }],
  ])('%s : ni rappel ni mention', (_, donnees) => {
    expect(lire(donnees, '2026-12-26T10:00:00Z')).toMatchObject({ actif: false, repere: null });
    expect(moments(donnees, '2026-12-26T10:00:00Z')).toEqual([]);
  });

  it.each([[null], ['mensuel'], ['abîmé'], ['']])('réglage %j : tous les mois', (reglage) => {
    expect(lire({ reglage }, '2026-12-26T10:00:00Z')).toMatchObject({ choix: 'mensuel', actif: true, repere: 'a_faire' });
  });
});
