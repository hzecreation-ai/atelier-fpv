/** Après un import, une batterie qui a été gonflée ne redevient pas « Bonne » sans la question du 024b (BUG-020). */
import { confirmationEtat } from '@/domaine/batteries/etats';
import type { EtatBatterie } from '@/domaine/modele/batterie';

import { creerTelephone, importer, lireFichier } from '../jeux/sauvegardes';
import reference from './reference-v1.json';

const [B] = reference.donnees.batteries;

/** Fichier où B est dans cet état, sans trace d'un gonflement. */
const fichier = (etat: EtatBatterie) =>
  lireFichier((d) => {
    d.batteries[0].etat = etat;
    d.evenementsBatteries = d.evenementsBatteries.filter(({ type }) => type !== 'etat');
  });

/** États choisis sur le téléphone, import, états choisis ensuite : la question posée pour « Bonne ». */
async function questionApres(avant: EtatBatterie[], importe: EtatBatterie, ensuite: EtatBatterie[] = []) {
  const telephone = await creerTelephone(fichier('bonne'));
  const { batteries } = telephone.depots;
  for (const etat of avant) await batteries.changerEtat(B.id, etat);
  await importer(telephone, fichier(importe));
  for (const etat of ensuite) await batteries.changerEtat(B.id, etat);
  const { etat } = (await batteries.lire(B.id))!;
  expect(etat).toBe('retiree');
  return confirmationEtat(etat, 'bonne', await batteries.listerEvenements(B.id));
}

it('gonflée ici, « Bonne » dans le fichier, puis retirée : question', async () => {
  expect(await questionApres(['gonflee'], 'bonne', ['retiree'])).toBe('bat.etat.a_ete_gonflee');
});

it('jamais gonflée : aucune question', async () => {
  expect(await questionApres(['retiree'], 'bonne')).toBeNull();
});

it.failing.each<[string, EtatBatterie[], EtatBatterie, EtatBatterie[]]>([
  ['gonflée puis retirée ici, vieux fichier où elle est bonne', ['gonflee', 'retiree'], 'bonne', []],
  ['gonflée puis retirée ici, retirée dans le fichier', ['gonflee', 'retiree'], 'retiree', []],
  ['gonflée ici, retirée dans le fichier', ['gonflee'], 'retiree', []],
  ['gonflée dans le fichier sans son historique, puis retirée', [], 'gonflee', ['retiree']],
])('BUG-020 : %s : question', async (_cas, avant, importe, ensuite) => {
  expect(await questionApres(avant, importe, ensuite)).toBe('bat.etat.a_ete_gonflee');
});
