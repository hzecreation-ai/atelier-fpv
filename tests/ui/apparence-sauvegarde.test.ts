/**
 * Le choix nuit / terrain (ticket 012) et le filtre de taille du catalogue (ticket 013)
 * appartiennent au téléphone : ils ne sont pas dans la sauvegarde, et un import ne les change pas.
 */
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';
import { enregistrerTaille, lireTaille } from '@/ui/catalogue/taille';
import { enregistrerApparence, lireApparence } from '@/ui/theme/stockage';

import { creerDepotsDeTest } from '../baseSqlJs';
import { remplirAtelier } from '../jeux/atelier';

const mockStockage = new Map<string, string>();
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: {
    getItemSync: (cle: string) => mockStockage.get(cle) ?? null,
    setItemSync: (cle: string, valeur: string) => void mockStockage.set(cle, valeur),
  },
}));

const DATE = '2026-12-25T20:15:00.000Z';

it('absent du fichier de sauvegarde, inchangé par un import', async () => {
  const { depots } = await creerDepotsDeTest();
  await remplirAtelier(depots);
  const exporter = async () =>
    (
      await exporterSauvegarde(depots, {
        versionAppli: '0.1.0',
        versionCatalogue: '2026.12.1',
        exporteLe: DATE,
        momentLocal: { jour: 0, heure_ms: 0 },
        photos: new Map(),
      })
    ).contenu;

  enregistrerApparence('nuit');
  enregistrerTaille('toutes');
  const enNuit = await exporter();
  enregistrerApparence('terrain');
  enregistrerTaille('65mm');
  const enTerrain = await exporter();
  expect(enTerrain).toBe(enNuit);

  const analyse = analyserSauvegarde(enNuit);
  if (!analyse.valide) throw new Error(analyse.refus);
  await importerSauvegarde(depots, analyse, { cheminsPhotos: new Map(), maintenant: DATE });
  expect(lireApparence()).toBe('terrain');
  expect(lireTaille()).toBe('65mm');
});
