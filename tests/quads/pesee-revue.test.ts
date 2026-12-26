/** Revue du 021 : écart et avertissement recalculés à part ; « À vérifier » selon un historique au hasard ; export et import. */
import { ecartPesee, semblePeseAvecBatterie } from '@/domaine/calcul/pesee';
import type { PoidsTotal } from '@/domaine/calcul/poids';
import type { AnnulationChangement } from '@/donnees/depots/quads';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';
import { formaterDixieme } from '@/ui/nombres';

import { creerDepotsDeTest } from '../baseSqlJs';
import { pieceQuad, piecesFreestyle } from '../jeux/quad-freestyle';

let graine = 2021;
const tirer = (n: number) => (graine = (graine * 48271) % 2147483647) % n;
/** Dixièmes de gramme lus à l'écran. */
const lus = (valeur: number) => Number(formaterDixieme(valeur).replace(/[\s\u202f\u00a0]/g, '').replace(',', '')) * (formaterDixieme(valeur).includes(',') ? 1 : 10);

it('écart : exactement la soustraction des deux nombres affichés', () => {
  for (let i = 0; i < 5000; i++) {
    const [pese_g, calcule_g] = [tirer(300_000) / 100, tirer(300_000) / 100];
    expect([pese_g, calcule_g, Math.round(ecartPesee(pese_g, calcule_g) * 10) + 0]).toEqual([pese_g, calcule_g, lus(pese_g) - lus(calcule_g)]);
  }
});

it('avertissement : même réponse qu’un calcul en centièmes entiers, bornes comprises', () => {
  const compte = { oui: 0, non: 0 };
  for (let i = 0; i < 5000; i++) {
    const sans = 1 + tirer(100_000);
    const batterie = [4999, 5000, 5001, tirer(30_000)][tirer(4)];
    const avec = sans + batterie;
    // Autour des bornes : à une demi-batterie, à un centième près.
    const saisie = Math.max(1, avec + (tirer(2) ? 1 : -1) * (Math.floor(batterie / 2) + tirer(3) - 1));
    const attendu = batterie >= 5000 && 2 * Math.abs(saisie - avec) < batterie;
    const poids = { sansBatterie: { valeur: sans / 100 }, avecBatterie: { valeur: avec / 100 } } as PoidsTotal;
    expect([saisie, sans, batterie, semblePeseAvecBatterie(saisie / 100, poids)]).toEqual([saisie, sans, batterie, attendu]);
    compte[attendu ? 'oui' : 'non'] += 1;
  }
  expect(Math.min(compte.oui, compte.non)).toBeGreaterThan(500);
});

it('« À vérifier » : 60 quads, gestes au hasard, comparés à un modèle ; identique après export et import', async () => {
  const { depots } = await creerDepotsDeTest();
  const attendus = new Set<string>();
  for (let n = 0; n < 60; n++) {
    const { id } = await depots.quads.creer({ nom: `Q ${n}` }, piecesFreestyle());
    let pese = false;
    /** Changements hors batterie depuis la pesée ; tout l'historique si le poids n'a jamais été noté. */
    let changements: boolean[] = [];
    let annulation: AnnulationChangement | null = null;
    for (let i = 0; i < 12; i++) {
      const geste = tirer(6);
      if (geste === 0) {
        await depots.quads.peser(id, 500 + tirer(100));
        [pese, changements, annulation] = [true, [], null];
      } else if (geste === 1 && tirer(3) === 0) {
        await depots.quads.retirerPesee(id);
        pese = false;
      } else if (geste === 2 && annulation) {
        await depots.quads.annulerChangement(annulation);
        changements.pop();
        annulation = null;
      } else {
        const { lignes } = await depots.quads.listerPieces(id);
        const batterie = lignes.find(({ role }) => role === 'batterie');
        const cible = tirer(2) && batterie ? batterie : lignes[tirer(lignes.length)];
        const fait =
          tirer(3) === 0
            ? await depots.quads.ajouterPiece(id, pieceQuad('divers', `D ${i}`, 5))
            : await depots.quads.remplacerPiece(cible.id, pieceQuad(cible.role, `N ${i}`, 9));
        changements.push((fait.piece?.role ?? cible.role) !== 'batterie');
        annulation = fait.annulation;
      }
    }
    if (pese && changements.includes(true)) attendus.add(id);
  }
  expect(attendus.size).toBeGreaterThan(10);
  expect(attendus.size).toBeLessThan(50);
  expect([...(await depots.quads.listerPeseesAVerifier())].sort()).toEqual([...attendus].sort());

  const { contenu } = await exporterSauvegarde(depots, {
    versionAppli: '0.1.0', versionCatalogue: '2026.12.1', exporteLe: '2026-12-26T08:00:00.000Z',
    momentLocal: { jour: 20813, heure_ms: 0 }, photos: new Map(),
  });
  const analyse = analyserSauvegarde(contenu);
  if (!analyse.valide) throw new Error(analyse.refus);
  const cible = await creerDepotsDeTest();
  await importerSauvegarde(cible.depots, analyse, { cheminsPhotos: new Map(), maintenant: '2026-12-26T09:00:00.000Z' });
  expect([...(await cible.depots.quads.listerPeseesAVerifier())].sort()).toEqual([...attendus].sort());
  const poids = async (d: typeof depots) => (await d.quads.lister()).map((q) => [q.id, q.poids_pese_g, q.poids_pese_le]);
  expect(await poids(cible.depots)).toEqual(await poids(depots));
});
