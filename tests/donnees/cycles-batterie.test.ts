/** « +1 », « -1 » et « Annuler » sur une vraie base (026) : le bon cycle, la charge, et ce que l'écran doit dire. */
import { noterCycle, retirerCycle } from '@/batteries/cycles';
import { identifierScan } from '@/batteries/scan';
import { construireContenuQr } from '@/qr/contenu';

import { creerDepotsDeTest } from '../baseSqlJs';

let test: Awaited<ReturnType<typeof creerDepotsDeTest>>;
let id: string;
const affichee = async () => (await test.depots.batteries.lister()).lignes[0];
const rendreIllisible = async () => {
  await test.base.executerScript('PRAGMA ignore_check_constraints = ON');
  await test.base.executer("UPDATE batterie SET etat = 'neuve' WHERE id = ?", [id]);
};
beforeEach(async () => {
  test = await creerDepotsDeTest();
  ({ id } = await test.depots.batteries.creer({ numero: 'B-03', code: 'ABCD2345', s: 6, capacite_mah: 1300 }));
});

it('chargée : le cycle la retire, « Annuler » la remet avec sa date', async () => {
  await test.depots.batteries.marquerChargee(id);
  const { chargee_depuis } = await affichee();
  const cycle = await noterCycle(test.depots, await affichee());
  expect(cycle).toMatchObject({ n: 1, dechargee: true });
  expect(await affichee()).toMatchObject({ nombre_cycles: 1, chargee_depuis: null });
  expect((await affichee()).dernier_cycle_le).not.toBeNull();
  expect(await retirerCycle(test.depots, id, cycle!.id)).toBe(true);
  expect(await affichee()).toMatchObject({ nombre_cycles: 0, chargee_depuis, dernier_cycle_le: null });
});

it('« Annuler » vise son cycle, pas le dernier ; une deuxième fois, rien', async () => {
  const premier = await noterCycle(test.depots, await affichee());
  const second = await noterCycle(test.depots, await affichee());
  await retirerCycle(test.depots, id, premier!.id);
  await retirerCycle(test.depots, id, premier!.id);
  expect((await test.depots.cycles.lister(id)).filter((c) => c.annule === 0).map((c) => c.id)).toEqual([second!.id]);
});

it('rechargée après le cycle, puis « -1 » : elle l’était déjà', async () => {
  await noterCycle(test.depots, await affichee());
  await test.depots.batteries.marquerChargee(id);
  expect(await retirerCycle(test.depots, id)).toBe(false);
});

it('devenue gonflée, illisible ou supprimée depuis l’affichage : aucun cycle', async () => {
  const avant = await affichee();
  await test.depots.batteries.changerEtat(id, 'gonflee');
  expect(await noterCycle(test.depots, avant)).toBeNull();
  await rendreIllisible();
  expect(await noterCycle(test.depots, avant)).toBeNull();
  expect(await test.depots.cycles.lister(id)).toEqual([]);
  await test.depots.batteries.supprimer(id);
  expect(await noterCycle(test.depots, avant)).toBeNull();
});

it('comptage en panne après l’écriture : le cycle est annoncé noté', async () => {
  const depots = { ...test.depots, cycles: { ...test.depots.cycles, compter: () => Promise.reject(new Error('panne')) } };
  expect(await noterCycle(depots, await affichee())).toMatchObject({ n: 1 });
});

describe('scan', () => {
  const scanner = (contenu: string) => identifierScan(contenu, async () => test.depots);

  it('trouvée, inconnue, illisible', async () => {
    expect(await scanner(construireContenuQr('ABCD2345'))).toEqual({ type: 'trouvee', id });
    expect(await scanner(construireContenuQr('ZZZZ2345'))).toEqual({ type: 'inconnue', code: 'ZZZZ2345' });
    await rendreIllisible();
    expect(await scanner(construireContenuQr('ABCD2345'))).toEqual({ type: 'illisible', id });
  });

  it.each(['https://example.com', 'AFPV:B:ABCD', 'ABCD2345', ''])('« %s » : étranger, sans ouvrir la base', async (contenu) => {
    const ouvrir = jest.fn();
    expect(await identifierScan(contenu, ouvrir)).toEqual({ type: 'etranger' });
    expect(ouvrir).not.toHaveBeenCalled();
  });

  it('panne de la base : jamais « inconnue »', async () => {
    await expect(identifierScan(construireContenuQr('ABCD2345'), () => Promise.reject(new Error('panne')))).rejects.toThrow('panne');
  });
});
