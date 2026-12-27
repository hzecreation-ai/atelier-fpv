/** Batteries 4S et 6S du catalogue (041-7), sauf la longue distance (041-16) : jamais une décharge maximale prise pour un taux continu. */
import { chargerCatalogue } from '@/catalogue/chargeur';
import type { PieceCatalogueDe } from '@/catalogue/schema';
import { controlerDecharge } from '@/domaine/compatibilite/electrique';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';

const BATTERIES = chargerCatalogue().pieces.flatMap((p) =>
  p.categorie === 'batterie' && !p.classes.includes('7po') && [4, 6].includes(Number(p.caracteristiques.s)) ? [p as PieceCatalogueDe<'batterie'>] : [],
);

function piece(id: string) {
  const trouvee = chargerCatalogue().pieceParId(id);
  if (!trouvee) throw new Error(`Pièce absente du catalogue : ${id}`);
  return trouvee;
}

function decharge(batterie: PieceCatalogueDe<'batterie'>) {
  const pieces = [piece('moteur-iflight-xing2-2207-1855kv'), piece('helice-gemfan-hurricane-51433-3'), batterie];
  const lignes = pieces.map((p) => ({ role: p.categorie, quantite: 1, piece: p }) as LigneBuild);
  return controlerDecharge({ id: 'batterie', nom: '5 pouces', lignes } as BuildResolu);
}

it('taux continu non publié : décharge jamais « ok », orange si même le maximum ne suffit pas (065), donnée nommée', () => {
  const sansTaux = BATTERIES.filter((p) => p.caracteristiques.c === undefined);
  // GEPRC Storm et Storm2.0 (maximum), SMC et TheFPV V3 (rien de fiable sur la page) ; les autres : taux douteux (064).
  expect(new Set(sansTaux.map((p) => p.marque))).toEqual(new Set(['GEPRC', 'SMC', 'TheFPV', 'Tattu', 'BosLipo', 'iFlight', 'Auline', 'CNHL']));
  for (const batterie of sansTaux) {
    const { niveau, manquants } = decharge(batterie);
    // XING2 2207 : 35,08 A à l'essai, 140,32 A en tout ; orange sous 80 %.
    const { capacite_mah, c_max } = batterie.caracteristiques;
    const insuffisant = c_max !== undefined && (Number(capacite_mah) / 1000) * c_max < 0.8 * 140.32;
    expect([batterie.id, niveau]).toEqual([batterie.id, insuffisant ? 'orange' : 'non_verifie']);
    expect(JSON.stringify(manquants)).toContain('"c"');
  }
});

it('explique chaque taux absent, et pose « decharge_max » quand la page n’annonce qu’un maximum', () => {
  for (const { id, caracteristiques, source } of BATTERIES) {
    expect([id, /^(.* )?Taux de décharge non/.test(source.remarque ?? '')]).toEqual([id, caracteristiques.c === undefined]);
    expect([id, source.reserves?.includes('decharge_max') ?? false]).toEqual([id, source.remarque?.includes('comme un maximum') ?? false]);
  }
});

// Un S, une capacité ou un poids lu sur la ligne voisine sort de cette plage. Les deux plus hautes
// (GEPRC LiHV 60C, 178 et 179 Wh/kg) sont des batteries à faible taux de décharge.
it('a, pour chaque batterie, une énergie plausible pour son poids : 95 à 185 Wh/kg', () => {
  const horsPlage = BATTERIES.flatMap((p) => {
    const { s, capacite_mah } = p.caracteristiques;
    const wh_par_kg = (Number(s) * 3.7 * Number(capacite_mah)) / Number(p.poids_g);
    return wh_par_kg >= 95 && wh_par_kg <= 185 ? [] : [`${p.id} : ${wh_par_kg.toFixed(0)} Wh/kg`];
  });
  expect(horsPlage).toEqual([]);
});

// LiHV : chargée à 4,35 V par élément. Le nom doit le dire, et seulement quand la page le dit.
it('écrit LiHV ou HV dans le nom des seules batteries du lot vendues comme telles', () => {
  const lot = BATTERIES.filter((p) => ['BETAFPV', 'BosLipo', 'CNHL', 'Flywoo', 'GNB', 'Zeee', 'TheFPV', 'SLS', 'SMC'].includes(String(p.marque)));
  expect(lot.filter((p) => /HV/.test(p.nom)).map((p) => p.id).sort()).toEqual([
    'batterie-betafpv-lava-4s-lihv-550-75c',
    'batterie-cnhl-lightning-4s-lihv-750-120c',
    'batterie-cnhl-ministar-4s-lihv-450-70c',
    'batterie-cnhl-ministar-4s-lihv-550-150c',
    'batterie-cnhl-ministar-4s-lihv-550-70c',
    'batterie-flywoo-explorer-4s-hv-900-80c',
    'batterie-gnb-4s-lihv-650-120c',
    'batterie-gnb-4s-lihv-720-100c',
    'batterie-gnb-4s-lihv-850-120c',
    'batterie-gnb-6s-lihv-1300-120c',
    'batterie-gnb-6s-lihv-1500-120c',
  ]);
});
