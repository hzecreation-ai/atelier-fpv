/**
 * Ce que les écrans montrent des contrôles de compatibilité (ticket 017). Aucune règle ici : niveaux, ordre et
 * textes viennent de `src/domaine` ; ce fichier choisit où les placer et quelle partie rester visible.
 */
import type { TFunction } from 'i18next';

import { estPositif } from '@/domaine/calcul/nombres';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { Controle, DonneeControle, MessageControle, Niveau, ResultatControle } from '@/domaine/compatibilite/resultat';
import { pieceDuRole } from '@/domaine/modele/build';
import { traduireMessage } from '@/i18n/messages';
import type { BuildPret } from '@/pieces';

/** `introuvable` : une pièce a bien été choisie, mais elle n'existe plus ou est illisible. */
export type ManqueControle = DonneeControle & { introuvable?: boolean };
export type ControleAffiche = Omit<ResultatControle, 'manquants'> & { manquants: readonly ManqueControle[] };

export type NiveauRappel = 'rouge' | 'orange' | 'non_verifie';

export interface Compatibilite {
  /** Une ligne chacun, dans l'ordre du moteur : rouge, orange, puis non vérifiés. */
  lignes: readonly ControleAffiche[];
  /** Non vérifiés à qui il ne manque que des pièces pas encore choisies : une seule ligne grise. */
  enAttente: readonly ControleAffiche[];
  ok: readonly ControleAffiche[];
  /** Le plus grave. Absent : rien à signaler, ce qui ne se dit jamais en vert. */
  rappel?: { niveau: NiveauRappel; nombre: number };
  /** KV à écrire dans le sujet du contrôle. */
  kv?: number;
}

/** Il manque quelque chose, et rien d'autre que des pièces à choisir. Sans manque cité, le contrôle garde sa ligne. */
const attendDesPieces = ({ niveau, manquants }: ControleAffiche) =>
  niveau === 'non_verifie' &&
  manquants.length > 0 &&
  manquants.every(({ donnee, introuvable }) => donnee === 'piece' && !introuvable);

export function preparerCompatibilite({ build, introuvables }: Pick<BuildPret, 'build' | 'introuvables'>): Compatibilite {
  const controles = controlerCompatibilite(build).map((resultat): ControleAffiche => ({
    ...resultat,
    manquants: resultat.manquants.map((m) =>
      m.donnee === 'piece' && introuvables.includes(m.role) ? { ...m, introuvable: true } : m,
    ),
  }));
  const ok = controles.filter(({ niveau }) => niveau === 'ok');
  const enAttente = controles.filter(attendDesPieces);
  const lignes = controles.filter((c) => c.niveau !== 'ok' && !attendDesPieces(c));
  const compter = (niveau: NiveauRappel) => ({ niveau, nombre: lignes.filter((l) => l.niveau === niveau).length });
  const { kv } = pieceDuRole(build, 'moteur')?.caracteristiques ?? {};
  return {
    lignes,
    enAttente,
    ok,
    rappel: (['rouge', 'orange', 'non_verifie'] as const).map(compter).find(({ nombre }) => nombre > 0),
    kv: estPositif(kv) ? kv : undefined,
  };
}

/** Texte montré en entier : il tient en un constat, ou son conseil touche à la sécurité. */
const ENTIER = Infinity;

/**
 * Nombre de phrases toujours visibles, jusqu'au risque compris ; le reste, le conseil, est au dépliage
 * (`identite.md` §8, `maquettes-016-018.md` §4). Une clé absente d'ici reste entière et visible, et fait
 * échouer un test : chaque texte du moteur doit avoir été regardé.
 */
export const PHRASES_VISIBLES: Readonly<Record<string, number>> = {
  'cal.helice.ok': ENTIER,
  'cal.helice.orange_max': ENTIER,
  'cal.helice.rouge_max': 2,
  'cal.helice.rouge_conseillee': 2,
  'cal.helice.orange_conseillee': 1,
  'cal.helice.non_verifie_conseillee': 2, // « vérifie qu'elles ne touchent rien » reste visible
  'cal.helice.non_verifie': 1,
  'cal.helice.a_choisir': 1,
  'cal.helice.non_comparable': 2, // la seconde dit la raison du doute, pas un conseil
  'cal.helice.non_comparable_3d': ENTIER,
  'cal.entraxe_moteur.ok': ENTIER,
  'cal.entraxe_moteur.proche': ENTIER,
  'cal.entraxe_moteur.different': 2,
  'cal.entraxe_moteur.non_verifie': 1,
  'cal.entraxe_pile.ok': ENTIER,
  'cal.entraxe_pile.different': 2,
  'cal.entraxe_pile.cartes_differentes': 2,
  'cal.entraxe_pile.vtx_different': ENTIER,
  'cal.entraxe_pile.non_verifie': 1,
  'cal.esc.ok': ENTIER,
  'cal.esc.orange': ENTIER,
  'cal.esc.rouge': 2,
  'cal.esc.orange_annonce': ENTIER,
  'cal.esc.rouge_annonce': 3, // constat, comparaison, risque (066)
  'cal.esc.source_fiche': ENTIER,
  'cal.esc.source_fiche_sans_taille': ENTIER,
  'cal.esc.source_partielle': ENTIER,
  'cal.esc.non_verifie': 1,
  'cal.esc.non_verifie_s': 1,
  'cal.esc.non_verifie_helice': 1,
  'cal.esc.non_verifie_helice_grande': 2, // « le moteur peut aussi trop chauffer » reste visible
  'cal.batteries.alerte': ENTIER,
  'cal.batteries.non_verifie': 1,
  'cal.elements.ok': ENTIER,
  'cal.elements.trop': 2,
  'cal.elements.pas_assez': 2,
  'cal.elements.limite': 2,
  'cal.elements.vtx_trop': 2,
  'cal.elements.vtx_pas_assez': 2,
  'cal.elements.moteur_pas_assez': 2,
  'cal.elements.vtx_regule': ENTIER,
  'cal.elements.lihv': ENTIER,
  'cal.elements.non_verifie': 1,
  'cal.kv.ok': ENTIER,
  'cal.kv.ok_plus_grande': ENTIER,
  'cal.kv.orange': 2,
  'cal.kv.orange_plus_petite': 2,
  'cal.kv.orange_sans_repere': 4,
  'cal.kv.rouge': 2,
  'cal.kv.rouge_plus_petite': 2,
  'cal.kv.non_verifie': ENTIER,
  'cal.kv.non_verifie_plus_petite': 2,
  'cal.kv.non_verifie_petit_moteur': 1,
  'cal.kv.non_verifie_taille_moteur': 2, // « peut surchauffer avec ces hélices » reste visible
  'cal.kv.donnee_manquante': 1,
  'cal.kv.helice_petite': ENTIER,
  'cal.camera.ok': ENTIER,
  'cal.camera.adaptateur': 1,
  'cal.camera.serree': ENTIER, // risque et conseil dans la même phrase
  'cal.camera.trop_large': 1,
  'cal.camera.non_verifie': 1,
  'cal.camera.non_verifie_camera': 1,
  'cal.decharge.ok': ENTIER,
  'cal.decharge.proche': ENTIER, // sécurité de la batterie : jamais repliée (062)
  'cal.decharge.insuffisante': ENTIER, // sécurité de la batterie : jamais repliée
  'cal.decharge.insuffisante_li_ion': ENTIER, // idem (041-14b)
  'cal.decharge.taux_max': ENTIER, // idem : dit que l'écart est peut-être plus grand (065)
  'cal.decharge.non_verifie': 1,
  'cal.decharge.non_verifie_helice': 1,
  'cal.decharge.non_verifie_helice_grande': 2, // sécurité de la batterie : le risque reste visible
};

/** Fin d'une phrase : point et espace, insécable ou non. */
const FIN_DE_PHRASE = /(?<=[.!?])\s+/gu;

/** Caractères d'usage privé, absents de tout texte : ils tiennent la place d'un nom pendant le découpage. */
const [DEBUT_NOM, FIN_NOM] = ['\uE000', '\uE001'];

/**
 * Partie visible et partie repliée d'un message ; mises bout à bout, une espace entre elles, elles redonnent son
 * texte exact. Un nom de pièce est mis de côté avant de compter les phrases : « Moteur n. 2 » en ajouterait une.
 */
export function decouperMessage(t: TFunction, message: MessageControle): { court: string; detail?: string } {
  const noms: string[] = [];
  const parametres = Object.fromEntries(
    Object.entries(message.parametres).map(([nom, valeur]) =>
      typeof valeur === 'string' ? [nom, `${DEBUT_NOM}${noms.push(valeur) - 1}${FIN_NOM}`] : [nom, valeur],
    ),
  );
  const remettre = (texte: string) =>
    texte.replace(new RegExp(`${DEBUT_NOM}(\\d+)${FIN_NOM}`, 'g'), (_, rang: string) => noms[Number(rang)]);
  const texte = traduireMessage(t, { ...message, parametres });
  const coupure = [...texte.matchAll(FIN_DE_PHRASE)][(PHRASES_VISIBLES[message.cle] ?? ENTIER) - 1];
  return coupure
    ? { court: remettre(texte.slice(0, coupure.index)), detail: remettre(texte.slice(coupure.index + coupure[0].length)) }
    : { court: remettre(texte) };
}

/**
 * Textes visibles d'une ligne, et conseil au dépliage. Un complément reste entier : son conseil parle d'une autre
 * pièce. Seul un conseil identique à celui de l'alerte n'est pas répété (PO, 2026-12-26).
 */
export function textesControle(t: TFunction, { message, complements }: ControleAffiche): { visibles: readonly string[]; conseil?: string } {
  const { court, detail: conseil } = decouperMessage(t, message);
  const suite = complements.map((complement) => {
    const { court: constat, detail } = decouperMessage(t, complement);
    return detail !== undefined && detail === conseil ? constat : traduireMessage(t, complement);
  });
  // Deux pièces du même nom peuvent donner deux fois le même texte.
  return { visibles: [...new Set([court, ...suite])], conseil };
}

/** « ESC et moteurs », « KV des moteurs (1 855 KV) ». */
export function texteSujet(t: TFunction, controle: Controle, kv: number | undefined): string {
  if (controle !== 'kv') return t(`cal.sujet.${controle}`);
  return kv === undefined ? t('cal.sujet.kv_inconnu') : t('cal.sujet.kv', { kv });
}

/** « batterie « Storm2.0 » : taux de décharge (C) », « hélices : pièce non choisie ». */
export function texteManqueControle(t: TFunction, { role, donnee, nom, introuvable }: ManqueControle): string {
  const textes = {
    role: t(`cal.role.${role}`),
    donnee: introuvable ? t('cal.manquant.piece_introuvable') : t(`cal.donnee.${donnee}`),
  };
  return nom ? t('cal.manquant.ligne_nom', { ...textes, nom }) : t('cal.manquant.ligne', textes);
}

/**
 * Données absentes, sans doublon. Sous une alerte, « Il manque : » les annonce ; le texte d'un « non vérifié » dit déjà
 * qu'une donnée manque.
 */
export function textesManques(t: TFunction, niveau: Niveau, manquants: readonly ManqueControle[]): readonly string[] {
  const manques = [...new Set(manquants.map((manque) => texteManqueControle(t, manque)))];
  const alerte = niveau === 'rouge' || niveau === 'orange';
  return alerte && manques.length > 0 ? [t('cal.manquant.titre'), ...manques] : manques;
}

/**
 * Sans aucune valeur, le complément d'un contrôle en attente ne dit que ce qui manque, déjà dans la liste des
 * pièces à choisir. Avec une valeur, il parle d'une pièce choisie : il doit se lire (PO, 2026-12-26). La remarque
 * sur l'hélice petite (055) n'a pas de valeur, mais parle du moteur et de l'hélice choisis.
 */
export const parlePieceChoisie = ({ cle, parametres, textes }: MessageControle) =>
  cle === 'cal.kv.helice_petite' || Object.keys(parametres).length > 0 || Object.keys(textes ?? {}).length > 0;

/**
 * Remarques des contrôles OK, ou de ceux qui attendent une pièce, chacune avec ses sujets ; deux textes
 * identiques n'en font qu'une.
 */
export function reunirRemarques(
  t: TFunction,
  { ok, enAttente, kv }: Compatibilite,
  groupe: 'ok' | 'enAttente',
): readonly { titre: string; texte: string }[] {
  const sujets = new Map<string, string[]>();
  for (const { controle, complements } of groupe === 'ok' ? ok : enAttente) {
    for (const complement of complements) {
      if (groupe === 'enAttente' && !parlePieceChoisie(complement)) continue;
      const texte = traduireMessage(t, complement);
      sujets.set(texte, [...(sujets.get(texte) ?? []), texteSujet(t, controle, kv)]);
    }
  }
  return [...sujets].map(([texte, liste]) => ({
    titre: t('cal.alertes.remarque', { sujets: [...new Set(liste)].join(', ') }),
    texte,
  }));
}
