/** Contrôles de compatibilité sur un build complet de vraies pièces du catalogue embarqué. */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';

const PIECES = [
  'chassis-tbs-source-one-v6-5po',
  'moteur-iflight-xing2-2207-1855kv',
  'helice-gemfan-hurricane-51433-3',
  'esc-speedybee-bls-55a-30x30',
  'fc-speedybee-f405-v4-30x30',
  'batterie-tattu-r-line-v6-6s-1300-160c-st',
  'camera-foxeer-micro-razer',
  'vtx-speedybee-tx-ultra',
  'recepteur-geprc-elrs-nano',
];

function buildReel(...ids: string[]): BuildResolu {
  const lignes = ids.map((id) => {
    const piece = chargerCatalogue().pieceParId(id);
    if (!piece) {
      throw new Error(`Pièce absente du catalogue : ${id}`);
    }
    // La catégorie de la pièce est son rôle ; TypeScript ne relie pas les deux unions.
    return { role: piece.categorie, quantite: 1, piece } as LigneBuild;
  });
  return { id: 'reel', nom: '5 pouces 6S', lignes };
}

const parControle = (build: BuildResolu) => Object.fromEntries(controlerCompatibilite(build).map((r) => [r.controle, r]));

it('5 pouces 6S du catalogue : les 8 contrôles sont ok', () => {
  const resultats = parControle(buildReel(...PIECES));
  expect(Object.values(resultats).map((r) => [r.controle, r.niveau])).toEqual([
    ['helice', 'ok'], ['entraxe_moteur', 'ok'], ['entraxe_pile', 'ok'], ['esc', 'ok'],
    ['elements', 'ok'], ['kv', 'ok'], ['camera', 'ok'], ['decharge', 'ok'],
  ]);
  // Pas de 3,5 pouces : absent du tableau du moteur (3,6), donc courant de la fiche, 35,08 A.
  expect(resultats.esc).toMatchObject({ message: { parametres: { esc: 55, moteur: 35.08 } }, complements: [{ cle: 'cal.esc.source_fiche' }] });
  // 1,3 Ah × 160 C = 208 A ; 4 × 35,08 = 140,32 A.
  expect(resultats.decharge.message.parametres).toMatchObject({ batterie_a: 208, moteurs_a: 140.32 });
});

it('même build avec une hélice de whoop : pas de repère KV en 6S, le reste inchangé', () => {
  const ids = PIECES.map((id) => (id.startsWith('helice-') ? 'helice-hqprop-ultralight-whoop-31mm-3' : id));
  const [premier, ...autres] = controlerCompatibilite(buildReel(...ids));
  expect(premier).toMatchObject({ controle: 'kv', niveau: 'non_verifie', message: { cle: 'cal.kv.non_verifie' } });
  expect(autres.every((r) => r.niveau === 'ok')).toBe(true);
});

it('build commencé (châssis, moteurs, hélices) : le mécanique est vérifié, le reste ne l’est pas', () => {
  const resultats = parControle(buildReel(...PIECES.slice(0, 3)));
  const ok = Object.values(resultats).filter((r) => r.niveau === 'ok').map((r) => r.controle);
  expect(ok).toEqual(['helice', 'entraxe_moteur']);
  expect(Object.values(resultats).filter((r) => r.niveau === 'non_verifie')).toHaveLength(6);
});

// Sa page écrit « 4-8S LiPo /12S » : maximum ambigu, donc absent, même depuis que 12S est accepté (045).
it('FC H743 Pro : maximum de S ambigu, tension jamais « ok »', () => {
  const ids = PIECES.map((id) => (id.startsWith('fc-') ? 'fc-axisflying-h743-pro' : id));
  expect(parControle(buildReel(...ids)).elements).toMatchObject({
    niveau: 'non_verifie', manquants: [{ role: 'fc', donnee: 'plage_s' }],
  });
});
