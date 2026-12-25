/** VTX et unités vidéo du catalogue (041-4) : jamais « ok » sans donnée publiée, poids compté une fois. */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { poidsTotal } from '@/domaine/calcul/poids';
import { controlerElements } from '@/domaine/compatibilite/electrique';
import { controlerCamera } from '@/domaine/compatibilite/mecanique';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';
import type { PieceDe } from '@/domaine/modele/piece';

const SANS_VTX_NI_CAMERA = [
  'chassis-tbs-source-one-v6-5po',
  'moteur-iflight-xing2-2207-1855kv',
  'helice-gemfan-hurricane-51433-3',
  'esc-speedybee-bls-55a-30x30',
  'fc-speedybee-f405-v4-30x30',
  'batterie-tattu-r-line-v6-6s-1300-160c-st',
];
const VTX = chargerCatalogue().pieces.flatMap((p) => (p.categorie === 'vtx' ? [p as PieceDe<'vtx'>] : []));

function build6s(...vtx: PieceDe<'vtx'>[]): BuildResolu {
  const pieces = SANS_VTX_NI_CAMERA.map((id) => {
    const piece = chargerCatalogue().pieceParId(id);
    if (!piece) {
      throw new Error(`Pièce absente du catalogue : ${id}`);
    }
    return piece;
  });
  const lignes = [...pieces, ...vtx].map((piece) => ({ role: piece.categorie, quantite: 1, piece }) as LigneBuild);
  return { id: 'vtx', nom: '5 pouces 6S', lignes };
}

/** Règle réécrite à part : le S annoncé d'abord, sinon les volts d'une 6S, pleine à 25,2 V. */
function attendu({ s_min, s_max, tension_min_v, tension_max_v }: PieceDe<'vtx'>['caracteristiques']) {
  if ((s_max === undefined && tension_max_v === undefined) || (s_min === undefined && tension_min_v === undefined)) {
    return 'inconnu';
  }
  const tropHaut = s_max === undefined ? Number(tension_max_v) < 25.2 : s_max < 6;
  return tropHaut ? 'alerte' : 'ok';
}

it('alimentation en 6S : alerte si la pièce ne la supporte pas, « non vérifié » si elle n’est pas publiée', () => {
  const obtenus = VTX.map((p) => {
    const { niveau } = controlerElements(build6s(p));
    return [p.id, niveau === 'ok' ? 'ok' : niveau === 'non_verifie' ? 'inconnu' : 'alerte'];
  });
  expect(obtenus).toEqual(VTX.map((p) => [p.id, attendu(p.caracteristiques)]));
  expect(new Set(obtenus.map(([, cas]) => cas)).size).toBe(3);
});

describe('unités avec caméra', () => {
  const unites = VTX.filter((p) => p.caracteristiques.roles_integres?.includes('camera'));

  it('format non publié : le contrôle de la caméra n’est jamais « ok »', () => {
    const sansFormat = unites.filter((p) => p.caracteristiques.format === undefined);
    expect(sansFormat.length).toBeGreaterThan(0);
    expect(sansFormat.filter((p) => controlerCamera(build6s(p)).niveau !== 'non_verifie').map((p) => p.id)).toEqual([]);
  });

  it('caméra et VTX comptés une seule fois, sans caméra signalée comme oubliée', () => {
    const sans = poidsTotal(build6s()).sansBatterie;
    for (const unite of unites) {
      const { sansBatterie, rolesNonComptes } = poidsTotal(build6s(unite));
      expect([unite.id, Number(sansBatterie.valeur) - Number(sans.valeur)]).toEqual([unite.id, expect.closeTo(Number(unite.poids_g), 6)]);
      expect(rolesNonComptes).not.toContain('camera');
      expect(rolesNonComptes).not.toContain('vtx');
    }
  });
});
