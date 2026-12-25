import { creerBaseSql, DELAI_INACTIVITE_MS, ErreurTransactionBloquee, type BaseSql } from '@/donnees/base';

import { compterLignes, creerBaseVide, creerMoteurSqlJs } from '../baseSqlJs';

describe('BaseSql : transactions et file d’attente', () => {
  let base: BaseSql;

  const inserer = (cible: BaseSql, valeur: number) => cible.executer('INSERT INTO t VALUES (?)', [valeur]);
  const valeurs = async () => (await base.lire<{ v: number }>('SELECT v FROM t ORDER BY v')).map((l) => l.v);

  beforeEach(async () => {
    base = await creerBaseVide();
    await base.executerScript('CREATE TABLE t (v INTEGER PRIMARY KEY)');
  });

  it('valide une transaction réussie et rend son résultat', async () => {
    const resultat = await base.transaction(async (tx) => {
      await inserer(tx, 1);
      await inserer(tx, 2);
      return 'fait';
    });
    expect(resultat).toBe('fait');
    expect(await valeurs()).toEqual([1, 2]);
  });

  it('annule tout quand une instruction SQL échoue au milieu, puis reste utilisable', async () => {
    await inserer(base, 1);
    await expect(
      base.transaction(async (tx) => {
        await inserer(tx, 2);
        await inserer(tx, 1); // doublon : échec
        await inserer(tx, 3);
      }),
    ).rejects.toThrow(/UNIQUE/);
    expect(await valeurs()).toEqual([1]);

    await base.transaction((tx) => inserer(tx, 4));
    expect(await valeurs()).toEqual([1, 4]);
  });

  it('annule aussi quand c’est le code, et non le SQL, qui échoue', async () => {
    await expect(
      base.transaction(async (tx) => {
        await inserer(tx, 1);
        throw new Error('panne');
      }),
    ).rejects.toThrow('panne');
    expect(await valeurs()).toEqual([]);
  });

  it('n’annule que la transaction intérieure si son erreur est rattrapée', async () => {
    await base.transaction(async (tx) => {
      await inserer(tx, 1);
      await tx
        .transaction(async (interieure) => {
          await inserer(interieure, 2);
          throw new Error('panne');
        })
        .catch(() => undefined);
      await tx.transaction((interieure) => inserer(interieure, 3));
    });
    expect(await valeurs()).toEqual([1, 3]);
  });

  it('annule les transactions intérieures réussies si l’extérieure échoue', async () => {
    await expect(
      base.transaction(async (tx) => {
        await tx.transaction((interieure) => inserer(interieure, 1));
        throw new Error('panne');
      }),
    ).rejects.toThrow('panne');
    expect(await valeurs()).toEqual([]);
  });

  it('garde une écriture concurrente hors d’une transaction annulée', async () => {
    const annulee = base.transaction(async (tx) => {
      await inserer(tx, 1);
      await inserer(tx, 2);
      throw new Error('panne');
    });
    const concurrente = inserer(base, 10);
    await expect(annulee).rejects.toThrow('panne');
    await concurrente;
    expect(await valeurs()).toEqual([10]);
  });

  it('accepte des transactions lancées en même temps', async () => {
    await Promise.all([1, 2, 3].map((v) => base.transaction((tx) => inserer(tx, v))));
    expect(await compterLignes(base, 't')).toBe(3);
  });

  it('refuse une opération lancée après la fin de sa transaction', async () => {
    let fuite: BaseSql | undefined;
    await base.transaction(async (tx) => {
      fuite = tx;
    });
    await expect(inserer(fuite as BaseSql, 1)).rejects.toThrow('Transaction déjà terminée');
    expect(await valeurs()).toEqual([]);
  });
});

describe('BaseSql : transaction bloquée', () => {
  /** Durée de chaque opération du moteur. */
  let lenteur_ms: number;
  let base: BaseSql;

  const inserer = (cible: BaseSql, valeur: number) => cible.executer('INSERT INTO t VALUES (?)', [valeur]);

  beforeEach(async () => {
    lenteur_ms = 0;
    const moteur = await creerMoteurSqlJs();
    base = creerBaseSql({
      ...moteur,
      async executer(sql, parametres) {
        if (lenteur_ms > 0) await new Promise((suite) => setTimeout(suite, lenteur_ms));
        return moteur.executer(sql, parametres);
      },
    });
    await base.executerScript('CREATE TABLE t (v INTEGER PRIMARY KEY)');
    jest.useFakeTimers();
  });
  afterEach(() => jest.useRealTimers());

  it.each([
    ['directement', (tx: BaseSql) => inserer(base, 2).then(() => inserer(tx, 3))],
    ['depuis une transaction intérieure', (tx: BaseSql) => tx.transaction(() => inserer(base, 2))],
  ])('attendre la base extérieure (%s) : erreur claire, retour arrière, base utilisable', async (_, fautive) => {
    const bloquee = base.transaction(async (tx) => {
      await inserer(tx, 1);
      await fautive(tx);
    });
    const verdict = expect(bloquee).rejects.toThrow(ErreurTransactionBloquee);
    await jest.advanceTimersByTimeAsync(DELAI_INACTIVITE_MS);
    await verdict;

    await base.transaction((tx) => inserer(tx, 4));
    // 1 et 3 annulés ; 2, demandé hors de la transaction, s'exécute ensuite seul.
    expect(await base.lire('SELECT v FROM t ORDER BY v')).toEqual([{ v: 2 }, { v: 4 }]);
    expect(jest.getTimerCount()).toBe(0);
  });

  it('ne coupe pas un long import, ni une opération plus longue que le délai', async () => {
    lenteur_ms = DELAI_INACTIVITE_MS * 3;
    const debut = Date.now();
    const importation = base.transaction(async (tx) => {
      for (let v = 1; v <= 20; v++) await tx.transaction((interieure) => inserer(interieure, v));
    });
    await jest.advanceTimersByTimeAsync(lenteur_ms * 20);
    await importation;
    expect(Date.now() - debut).toBeGreaterThanOrEqual(DELAI_INACTIVITE_MS * 60);
    expect(await compterLignes(base, 't')).toBe(20);
    expect(jest.getTimerCount()).toBe(0);
  });
});
