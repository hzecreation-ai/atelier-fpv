/** Revue du ticket 049 : suites de gestes au hasard comparées à un modèle écrit à part, pannes, totaux après correction. */
import { poidsTotal } from '@/domaine/calcul/poids';
import { prixTotal } from '@/domaine/calcul/prix';
import { creerBaseSql, type BaseSql } from '@/donnees/base';
import { creerDepots } from '@/donnees/depots';
import { type AnnulationChangement, ErreurAnnulationRefusee, type NouvellePieceQuad } from '@/donnees/depots/quads';
import { appliquerMigrations } from '@/donnees/migrations';
import type { Role } from '@/donnees/types';
import { quadResolu } from '@/quads';

import { creerMoteurSqlJs } from '../baseSqlJs';

const JOUR_MS = 86_400_000;
type Brute = Record<string, unknown> & { id: string };

async function creerBanc() {
  const moteur = await creerMoteurSqlJs();
  const panne = { dans: Number.POSITIVE_INFINITY };
  const base = creerBaseSql({
    ...moteur,
    async executer(sql, parametres) {
      panne.dans -= 1;
      if (panne.dans === 0) throw new Error('disque plein');
      return moteur.executer(sql, parametres);
    },
  });
  await base.executerScript('PRAGMA foreign_keys = ON');
  await appliquerMigrations(base);
  const horloge = { ms: Date.UTC(2026, 5, 1) };
  let ids = 0;
  const depots = creerDepots({ base, nouvelId: () => `id-${++ids}`, maintenant: () => new Date(horloge.ms).toISOString() });
  return { base, depots, horloge, panne };
}

const piece = (role: Role, nom: string, plus: Partial<NouvellePieceQuad> = {}): NouvellePieceQuad => ({
  role, ref_type: 'catalogue', ref_id: `cat-${nom}`, quantite: 1, instantane: { categorie: role, nom, poids_g: 10, prix_centimes: 1000 }, ...plus,
});
const divers = (nom: string): NouvellePieceQuad => ({ role: 'divers', quantite: 2, instantane: { nom, poids_g: 3 } });
const brutes = (base: BaseSql, table: string, quadId: string) =>
  base.lire<Brute>(`SELECT * FROM ${table} WHERE quad_id = ? ORDER BY rowid`, [quadId]);

/** Hasard rejouable. */
const hasardDe = (graine: number) => {
  let etat = graine;
  return (n: number) => {
    etat = (Math.imul(etat, 1_103_515_245) + 12_345) >>> 0;
    return (etat >>> 8) % n;
  };
};

/** Ce que le pilote attend d'un quad : seul l'ordre des gestes compte, jamais l'heure. */
interface Modele {
  id: string;
  pieces: Brute[];
  changements: { id: string; role: Role; rang: number; brute: Brute }[];
  /** Rang de la dernière pesée ; `null` : pas de poids. */
  pesee: number | null;
}
interface Attente {
  modele: Modele;
  annulation: AnnulationChangement;
  ordreAvant: string[];
  retiree: Brute | undefined;
}

it.each(Array.from({ length: 30 }, (_, i) => i + 1))('60 gestes au hasard sur trois quads, heure déréglée (graine %d)', async (graine) => {
  const { base, depots, horloge } = await creerBanc();
  const hasard = hasardDe(graine);
  const perso = await depots.piecesPerso.creer({ categorie: 'esc', nom: 'P', poids_g: 5, caracteristiques: {} });
  const build = await depots.builds.creer({ nom: 'B' });
  await depots.builds.poserPiece(build.id, { role: 'esc', ref_type: 'perso', ref_id: perso.id, quantite: 1 });
  const ailleurs = async () => [await base.lire('SELECT * FROM build_piece'), await base.lire('SELECT * FROM build'), await base.lire('SELECT * FROM piece_perso')];
  const ailleursAvant = await ailleurs();

  const modeles: Modele[] = [];
  for (const nom of ['Q1', 'Q2', 'Q3']) {
    const { id } = await depots.quads.creer({ nom }, [piece('esc', nom), divers('Sangle'), piece('batterie', nom)]);
    modeles.push({ id, pieces: await brutes(base, 'quad_piece', id), changements: [], pesee: null });
  }
  const attentes: Attente[] = [];
  const vus = { annules: 0, refuses: 0, avis: 0 };

  for (let rang = 1; rang <= 60; rang += 1) {
    horloge.ms += [0, 0, 1, 1000, JOUR_MS, -1, -JOUR_MS, -400 * JOUR_MS][hasard(8)];
    const modele = modeles[hasard(3)];
    const role = (['esc', 'vtx', 'batterie', 'divers'] as const)[hasard(4)];
    const nouvelle = (r: Role) =>
      r === 'divers' ? divers(`d${rang}`) : r === 'esc' && hasard(2) ? piece(r, `n${rang}`, { ref_type: 'perso', ref_id: perso.id }) : piece(r, `n${rang}`);
    const cible = modele.pieces[hasard(Math.max(1, modele.pieces.length))];
    const geste = hasard(8);

    if (geste <= 2) {
      const ordreAvant = modele.pieces.map(({ id }) => id);
      const retiree = geste === 0 ? undefined : cible;
      if (geste > 0 && !retiree) continue;
      if (geste === 0 && role !== 'divers' && modele.pieces.some((p) => p.role === role)) {
        // Rôle déjà pris : refus de la base, et la comparaison du tour suivant vérifie que rien n'a bougé.
        await expect(depots.quads.ajouterPiece(modele.id, nouvelle(role))).rejects.toThrow('UNIQUE');
        continue;
      }
      const { annulation, piece: posee } =
        geste === 0 ? await depots.quads.ajouterPiece(modele.id, nouvelle(role))
        : geste === 1 ? await depots.quads.remplacerPiece(cible.id, nouvelle(cible.role as Role), 'note')
        : await depots.quads.retirerPiece(cible.id);
      modele.pieces = modele.pieces.filter(({ id }) => id !== retiree?.id);
      if (posee) modele.pieces.push((await base.lire<Brute>('SELECT * FROM quad_piece WHERE id = ?', [posee.id]))[0]);
      const [brute] = await base.lire<Brute>('SELECT * FROM quad_historique WHERE id = ?', [annulation!.historiqueId]);
      modele.changements.push({ id: brute.id, role: brute.role as Role, rang, brute });
      attentes.push({ modele, annulation: annulation!, ordreAvant, retiree });
    } else if (geste === 3) {
      await depots.quads.peser(modele.id, 500 + rang);
      modele.pesee = rang;
    } else if (geste === 4) {
      if (hasard(3) > 0) continue;
      await depots.quads.retirerPesee(modele.id);
      modele.pesee = null;
    } else if (geste === 5 && cible) {
      await depots.quads.corrigerPiece(cible.id, { poids_g: rang, prix_centimes: hasard(2) ? rang : null });
      const instantane = JSON.parse(cible.instantane as string) as Record<string, unknown>;
      const [relue] = await base.lire<Brute>('SELECT * FROM quad_piece WHERE id = ?', [cible.id]);
      const { prix_centimes: _prix, ...reste }: Record<string, unknown> = { ...instantane, poids_g: rang };
      expect(JSON.parse(relue.instantane as string)).toMatchObject(reste);
      modele.pieces = modele.pieces.map((p) => (p.id === cible.id ? { ...p, instantane: relue.instantane } : p));
    } else if (attentes.length > 0) {
      // Souvent la dernière, parfois une ancienne ou une déjà annulée.
      const attente = attentes[hasard(3) ? attentes.length - 1 : hasard(attentes.length)];
      const m = attente.modele;
      const dernier = m.changements.at(-1);
      const permis =
        dernier?.id === attente.annulation.historiqueId && (dernier.role === 'batterie' || m.pesee === null || m.pesee < dernier.rang);
      const essai = depots.quads.annulerChangement(attente.annulation);
      if (permis) {
        await essai;
        vus.annules += 1;
        m.changements.pop();
        const connues = new Map([...m.pieces, ...(attente.retiree ? [attente.retiree] : [])].map((p) => [p.id, p]));
        m.pieces = attente.ordreAvant.map((id) => connues.get(id)!);
      } else {
        await expect(essai).rejects.toThrow(ErreurAnnulationRefusee);
        vus.refuses += 1;
      }
    }

    const avis = await depots.quads.listerPeseesAVerifier();
    for (const m of modeles) {
      expect(await brutes(base, 'quad_piece', m.id)).toEqual(m.pieces);
      expect(await brutes(base, 'quad_historique', m.id)).toEqual(m.changements.map(({ brute }) => brute));
      const attendu = m.pesee !== null && m.changements.some((c) => c.role !== 'batterie' && c.rang > m.pesee!);
      expect([m.id, avis.has(m.id)]).toEqual([m.id, attendu]);
      vus.avis += Number(attendu);
    }
  }
  expect(await ailleurs()).toEqual(ailleursAvant);
  // Le tirage a bien exercé les trois cas.
  expect(Math.min(vus.annules, vus.refuses, vus.avis)).toBeGreaterThan(0);
});

it.each(['ajouter', 'retirer', 'annuler un ajout', 'annuler un retrait', 'peser', 'retirer la pesée'])(
  '%s : une panne à chaque écriture ne change rien, puis le même geste réussit',
  async (nom) => {
    const { base, depots, panne } = await creerBanc();
    const { id } = await depots.quads.creer({ nom: 'Q' }, [piece('esc', 'e'), divers('Sangle')]);
    const [esc] = await brutes(base, 'quad_piece', id);
    if (nom === 'retirer la pesée') await depots.quads.peser(id, 500);
    const { annulation } =
      nom === 'annuler un ajout' ? await depots.quads.ajouterPiece(id, piece('vtx', 'v'))
      : nom === 'annuler un retrait' ? await depots.quads.retirerPiece(esc.id)
      : { annulation: null };
    const agir = (): Promise<unknown> =>
      nom === 'ajouter' ? depots.quads.ajouterPiece(id, piece('vtx', 'v'))
      : nom === 'retirer' ? depots.quads.retirerPiece(esc.id)
      : nom === 'peser' ? depots.quads.peser(id, 500)
      : nom === 'retirer la pesée' ? depots.quads.retirerPesee(id)
      : depots.quads.annulerChangement(annulation!);
    const tout = () => Promise.all(['quad', 'quad_piece', 'quad_historique'].map((t) => base.lire(`SELECT rowid AS rang, * FROM ${t} ORDER BY rowid`)));
    const avant = await tout();
    let pannes = 0;
    for (;;) {
      panne.dans = pannes + 1;
      const erreur = await agir().then(() => null, (e: Error) => e);
      panne.dans = Number.POSITIVE_INFINITY;
      if (erreur === null) break;
      expect(erreur.message).toBe('disque plein');
      expect(await tout()).toEqual(avant);
      pannes += 1;
    }
    expect(pannes).toBeGreaterThan(0);
    expect(await tout()).not.toEqual(avant);
  },
);

describe('totaux après « Corriger ici »', () => {
  const preparer = async () => {
    const { base, depots } = await creerBanc();
    const quad = await depots.quads.creer({ nom: 'Q' }, [
      ...(['chassis', 'moteur', 'helice', 'esc', 'fc', 'vtx', 'camera', 'recepteur'] as const).map((role) => piece(role, role)),
      divers('Sangle'),
    ]);
    const totaux = async () => {
      const resolu = quadResolu(quad, await depots.quads.listerPieces(quad.id));
      return { poids: poidsTotal(resolu).sansBatterie, prix: prixTotal(resolu) };
    };
    const idDe = async (role: Role) => (await brutes(base, 'quad_piece', quad.id)).find((p) => p.role === role)!.id;
    return { base, depots, totaux, idDe };
  };

  it('poids et prix vidés : plus de total complet ; remis : totaux du départ', async () => {
    const { depots, totaux, idDe } = await preparer();
    const avant = await totaux();
    expect(avant).toMatchObject({ poids: { qualite: 'exacte' }, prix: { incomplet: false } });
    await depots.quads.corrigerPiece(await idDe('esc'), { poids_g: null, prix_centimes: null });
    const vides = await totaux();
    expect(vides.poids.qualite).not.toBe('exacte');
    expect(vides.poids.manquants).toEqual([expect.objectContaining({ role: 'esc', donnee: 'poids_g' })]);
    expect(vides.prix).toMatchObject({ incomplet: true, manquants: [{ role: 'esc', donnee: 'prix_centimes' }] });
    await depots.quads.corrigerPiece(await idDe('esc'), { poids_g: 10, prix_centimes: 1000 });
    expect(await totaux()).toEqual(avant);
  });

  it.each(['"4,50"', '-1', '[450]'])('prix d’un divers abîmé en base (%s) : total dit incomplet, jamais ignoré', async (prix) => {
    const { base, totaux, idDe } = await preparer();
    const { valeur } = (await totaux()).prix;
    await base.executer('UPDATE quad_piece SET instantane = ? WHERE id = ?', [`{"nom":"S","poids_g":3,"prix_centimes":${prix}}`, await idDe('divers')]);
    expect((await totaux()).prix).toMatchObject({ valeur, incomplet: true, diversNonComptes: 0 });
  });
});
