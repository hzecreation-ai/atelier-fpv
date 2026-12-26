/** Revue du 046 : poussée jamais tenue pour sûre à tort, écritures simultanées, anciennes données. Vraie base, sql.js. */
import { chargerCatalogue, creerCatalogue } from '@/catalogue/chargeur';
import { fichierFictif, moteurFictif, pieceMinimale } from '@/catalogue/pieces-de-test';
import type { ChangementsBuild } from '@/donnees/depots/builds';
import type { RefType, Role } from '@/donnees/types';
import {
  ajouterPiece,
  corrigerPiece,
  garderPoussee,
  lireBuildPret,
  retirerPieceAjoutee,
  retirerPoussee,
  saisirPoussee,
} from '@/pieces';
import { empreintePoussee, estPousseeAVerifier } from '@/pieces/poussee';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { creerDepotsDeTest } from '../baseSqlJs';
import referenceV1 from '../sauvegarde/reference-v1.json';

const piecesFictives = (moteurRetire: boolean) => [
  moteurFictif({ id: 'm1', ...(moteurRetire && { retiree: true }) }),
  moteurFictif({ id: 'm2' }),
  pieceMinimale('helice', { id: 'h1' }),
  pieceMinimale('batterie', { id: 'b6', caracteristiques: { capacite_mah: 1300, c: 150, s: 6 } }),
  pieceMinimale('batterie', { id: 'b4', caracteristiques: { capacite_mah: 1300, c: 150, s: 4 } }),
];
const catalogue = creerCatalogue([fichierFictif(piecesFictives(false))]);
const COMPLET = 'catalogue:m1|catalogue:h1|6';

let atelier: Awaited<ReturnType<typeof creerDepotsDeTest>>;
let id: string;
const depots = () => atelier.depots;
const poser = (role: Role, ref_id: string, ref_type: RefType = 'catalogue') =>
  depots().builds.poserPiece(id, { role, ref_type, ref_id, quantite: 1 });
const avis = async (dans = catalogue) => (await lireBuildPret(depots(), id, dans))!.pousseeAVerifier;
const enBase = async () => {
  const { poussee_saisie_g, poussee_saisie_pour } = (await depots().builds.lire(id))!;
  return [poussee_saisie_g, poussee_saisie_pour];
};
const saisir = (poussee_g = 1650) => saisirPoussee(depots(), id, poussee_g, catalogue);

beforeEach(async () => {
  atelier = await creerDepotsDeTest();
  ({ id } = await depots().builds.creer({ nom: 'B' }));
  await poser('moteur', 'm1');
  await poser('helice', 'h1');
  await poser('batterie', 'b6');
});

describe('écritures simultanées', () => {
  it('saisie puis moteur changé, sans attendre : avis', async () => {
    await Promise.all([saisir(), poser('moteur', 'm2')]);
    expect(await enBase()).toEqual([1650, COMPLET]);
    expect(await avis()).toBe(true);
  });

  it('moteur changé puis saisie, sans attendre : la saisie vaut pour le nouveau', async () => {
    await Promise.all([poser('moteur', 'm2'), saisir()]);
    expect(await enBase()).toEqual([1650, 'catalogue:m2|catalogue:h1|6']);
    expect(await avis()).toBe(false);
  });

  it('« Garder » puis moteur changé, sans attendre : avis', async () => {
    await saisir();
    await Promise.all([garderPoussee(depots(), id, catalogue), poser('moteur', 'm2')]);
    expect(await avis()).toBe(true);
  });

  it('retirée puis « Garder », sans attendre : rien ne revient', async () => {
    await saisir();
    await Promise.all([retirerPoussee(depots(), id), garderPoussee(depots(), id, catalogue)]);
    expect(await enBase()).toEqual([null, null]);
  });

  it('dix saisies d’un coup : la dernière, avec ses pièces', async () => {
    await Promise.all(Array.from({ length: 10 }, (_, i) => saisir(1000 + i)));
    expect(await enBase()).toEqual([1009, COMPLET]);
  });

  it('S corrigé pendant la saisie : l’empreinte suit l’ordre des écritures', async () => {
    await Promise.all([saisir(), corrigerPiece(depots(), 'b6', { caracteristiques: { s: 4 } }, catalogue)]);
    expect(await avis()).toBe(true);
  });
});

describe('pièces illisibles', () => {
  it('« Garder » : échoue sans rien écrire', async () => {
    await saisir();
    await poser('moteur', 'm2');
    const avant = await depots().builds.lire(id);
    await atelier.base.executerScript('ALTER TABLE piece_perso RENAME TO perdue');
    await expect(garderPoussee(depots(), id, catalogue)).rejects.toThrow();
    expect(await depots().builds.lire(id)).toEqual(avant);
  });

  it('écriture refusée au dernier moment : l’ancienne valeur garde ses pièces', async () => {
    await saisir();
    await poser('moteur', 'm2');
    await atelier.base.executerScript("CREATE TRIGGER refus BEFORE UPDATE ON build BEGIN SELECT RAISE(ABORT, 'refus'); END");
    await expect(saisir(1800)).rejects.toThrow('refus');
    expect(await enBase()).toEqual([1650, COMPLET]);
    expect(await avis()).toBe(true);
  });
});

describe('pièces retirées ou modifiées', () => {
  it('moteur retiré du choix par une mise à jour : pas d’avis ; disparu du catalogue : introuvable, pas d’avis', async () => {
    await saisir();
    expect(await avis(creerCatalogue([fichierFictif(piecesFictives(true))]))).toBe(false);
    const sans = creerCatalogue([fichierFictif(piecesFictives(false).filter((piece) => piece.id !== 'm1'))]);
    expect(await lireBuildPret(depots(), id, sans)).toMatchObject({ introuvables: ['moteur'], pousseeAVerifier: false });
  });

  it('S changé par une mise à jour du catalogue : avis', async () => {
    await saisir();
    const pieces = piecesFictives(false).map((piece) =>
      piece.id === 'b6' ? pieceMinimale('batterie', { id: 'b6', caracteristiques: { capacite_mah: 1300, c: 150, s: 5 } }) : piece,
    );
    expect(await avis(creerCatalogue([fichierFictif(pieces)]))).toBe(true);
  });

  it('pièce du pilote retirée de ses pièces : toujours reconnue', async () => {
    const perso = await ajouterPiece(depots(), {
      categorie: 'moteur', nom: 'À moi', marque: null, poids_g: 30, prix_centimes: null, caracteristiques: {},
    });
    await poser('moteur', perso, 'perso');
    await saisir();
    await retirerPieceAjoutee(depots(), perso);
    expect(await avis()).toBe(false);
  });
});

it('chaque moteur, hélice et batterie livrés : reconnu juste après la saisie, jamais pris pour un autre', () => {
  const vraies = chargerCatalogue().pieces;
  const ligneDe = (role: Role, piece: (typeof vraies)[number]) =>
    ({ ligne: { role }, prete: { piece, reference: { ref_type: 'catalogue', ref_id: piece.id } } }) as never;
  for (const role of ['moteur', 'helice', 'batterie'] as const) {
    const empreintes = vraies.filter(({ categorie }) => categorie === role).map((piece) => empreintePoussee([ligneDe(role, piece)]));
    for (const poussee_saisie_pour of empreintes) {
      expect(estPousseeAVerifier({ poussee_saisie_g: 1, poussee_saisie_pour }, poussee_saisie_pour)).toBe(false);
    }
    if (role !== 'batterie') expect(new Set(empreintes).size).toBe(empreintes.length);
  }
});

it('sauvegarde v1 importée : une poussée connue est à vérifier dès qu’elle existe', async () => {
  const analyse = analyserSauvegarde(JSON.stringify(referenceV1));
  if (!analyse.valide) throw new Error(analyse.refus);
  atelier = await creerDepotsDeTest();
  await importerSauvegarde(depots(), analyse, { cheminsPhotos: new Map(Object.keys(analyse.sauvegarde.photos).map((quad) => [quad, 'photo.jpg'])), maintenant: '2026-12-26T08:00:00.000Z' });
  const avec = (await depots().builds.lister()).filter(({ poussee_saisie_g }) => poussee_saisie_g !== null);
  expect(avec.length).toBeGreaterThan(0);
  for (const build of avec) expect((await lireBuildPret(depots(), build.id, catalogue))!.pousseeAVerifier).toBe(true);
});

it('le dépôt refuse une poussée sans ses pièces (contrôle de TypeScript)', () => {
  // @ts-expect-error l'ancienne empreinte ferait croire la nouvelle valeur vérifiée
  const seule: ChangementsBuild = { poussee_saisie_g: 1500 };
  // @ts-expect-error retirer la valeur retire aussi ses pièces
  const videe: ChangementsBuild = { nom: 'B', poussee_saisie_g: null };
  const ensemble: ChangementsBuild = { poussee_saisie_g: 1500, poussee_saisie_pour: COMPLET };
  expect([seule, videe, ensemble]).toHaveLength(3);
});
