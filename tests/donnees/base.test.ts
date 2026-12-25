import type { BaseSql } from '@/donnees/base';

import { compterLignes, creerBaseVide } from '../baseSqlJs';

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
