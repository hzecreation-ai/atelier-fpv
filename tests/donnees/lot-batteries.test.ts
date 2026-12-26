/** Marquage d'un lot en base et son annulation (ticket 027c) : tout ou rien, et rien de perdu. */
import { ErreurLotPerime } from '@/donnees/depots/batteries';
import type { EtatBatterie } from '@/domaine/modele/batterie';

import { creerDepotsDeTest } from '../baseSqlJs';

let donnees: Awaited<ReturnType<typeof creerDepotsDeTest>>;
let creees = 0;
const creer = async (etat?: EtatBatterie, chargee = false) => {
  creees += 1;
  const { batteries } = donnees.depots;
  const { id } = await batteries.creer({ numero: `B-${creees}`, code: `C${String(creees).padStart(7, '0')}`, s: 6, capacite_mah: 1300 });
  if (chargee) await batteries.marquerChargee(id);
  if (etat) await batteries.changerEtat(id, etat);
  return id;
};
const charge = async (id: string) => (await donnees.depots.batteries.lire(id))!.chargee_depuis;
const etat = async () => ({
  batteries: await donnees.base.lire('SELECT id, etat, chargee_depuis FROM batterie ORDER BY rowid'),
  evenements: await donnees.base.lire('SELECT * FROM evenement_batterie ORDER BY rowid'),
});
beforeEach(async () => void (donnees = await creerDepotsDeTest()));

it.each([
  ['charger', 'gonflee', false], ['charger', 'retiree', false], ['charger', undefined, true],
  ['stocker', 'gonflee', true], ['stocker', 'retiree', true], ['stocker', undefined, false],
] as const)('%s avec une %s (chargée : %s) : refus du lot entier', async (sens, autre, chargee) => {
  const bonne = await creer(undefined, sens === 'stocker');
  const ids = [bonne, await creer(autre, chargee)];
  const avant = await etat();
  await expect(donnees.depots.batteries.marquerLot(ids, sens)).rejects.toThrow(ErreurLotPerime);
  await expect(donnees.depots.batteries.marquerLot([bonne, 'disparue'], sens)).rejects.toThrow(ErreurLotPerime);
  expect(await etat()).toEqual(avant);
});

it('annuler deux fois, ou une batterie supprimée depuis : sans effet et sans erreur', async () => {
  const { batteries } = donnees.depots;
  const [a, b] = [await creer(), await creer()];
  const avant = await etat();
  const marquages = await batteries.marquerLot([a, b], 'charger');
  await batteries.annulerLot(marquages);
  expect(await etat()).toEqual(avant);
  await batteries.marquerChargee(a);
  const apres = await etat();
  await batteries.annulerLot(marquages);
  expect(await etat()).toEqual(apres);
  const [autre] = await batteries.marquerLot([b], 'charger');
  await batteries.supprimer(b);
  await batteries.annulerLot([autre]);
  expect(await etat()).toEqual({ ...apres, batteries: apres.batteries.slice(0, 1) });
});

it('annulation en panne : rien n’est défait', async () => {
  const { batteries } = donnees.depots;
  const marquages = await batteries.marquerLot([await creer(), await creer()], 'charger');
  const avant = await etat();
  await donnees.base.executerScript(
    "CREATE TRIGGER panne BEFORE DELETE ON evenement_batterie WHEN (SELECT COUNT(*) FROM evenement_batterie) = 1 BEGIN SELECT RAISE(ABORT, 'disque plein'); END",
  );
  await expect(batteries.annulerLot(marquages)).rejects.toThrow('disque plein');
  expect(await etat()).toEqual(avant);
});

it('un vol ou une charge notés depuis gardent leur effet ; l’état aussi', async () => {
  const { batteries, cycles } = donnees.depots;
  const [vol, volRetire, recharge, gonflee] = [await creer(undefined, true), await creer(undefined, true), await creer(undefined, true), await creer(undefined, true)];
  const depart = await charge(volRetire);
  const marquages = await batteries.marquerLot([vol, volRetire, recharge, gonflee], 'stocker');
  await cycles.ajouter(vol);
  await cycles.ajouter(volRetire);
  await cycles.annulerDernier(volRetire);
  await batteries.marquerChargee(recharge);
  const nouvelle = await charge(recharge);
  await batteries.changerEtat(gonflee, 'gonflee');
  await batteries.annulerLot(marquages);
  expect(await charge(vol)).toBeNull();
  expect(await charge(volRetire)).toBe(depart);
  expect(await charge(recharge)).toBe(nouvelle);
  // Encore chargée : son rappel de gonflée revient.
  expect(await batteries.lire(gonflee)).toMatchObject({ etat: 'gonflee', chargee_depuis: expect.any(String) });
});

it('charge connue sans son marquage (batterie importée) : « Annuler » la rend telle quelle', async () => {
  const id = await creer();
  await donnees.base.executer("UPDATE batterie SET chargee_depuis = '2026-01-02T10:00:00.000Z' WHERE id = ?", [id]);
  const marquages = await donnees.depots.batteries.marquerLot([id], 'stocker');
  expect(await charge(id)).toBeNull();
  await donnees.depots.batteries.annulerLot(marquages);
  expect(await charge(id)).toBe('2026-01-02T10:00:00.000Z');
  // Un vol noté puis retiré ne compte pas.
  const autres = await donnees.depots.batteries.marquerLot([id], 'stocker');
  await donnees.depots.cycles.ajouter(id);
  await donnees.depots.cycles.annulerDernier(id);
  await donnees.depots.batteries.annulerLot(autres);
  expect(await charge(id)).toBe('2026-01-02T10:00:00.000Z');
});
