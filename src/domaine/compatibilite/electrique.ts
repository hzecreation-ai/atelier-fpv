/** Contrôles 4, 5, 6 et 8 de CAL-5 : courants, nombre d'éléments et KV. */
import { courantMaxMoteur, type CourantMaxMoteur } from '../calcul/courant-max';
import { estPositif, sansBruit } from '../calcul/nombres';
import { type BuildResolu, pieceDuRole, pieceQuiAssure, rolesCouverts } from '../modele/build';
import type { Explication } from '../modele/estimation';
import type { PlageS, PlageTension } from '../modele/piece';
import {
  DIAMETRE_MAX_WHOOP_MM,
  MARGE_ESC,
  NIVEAUX_COMPATIBILITE,
  NOMBRE_MOTEURS,
  REPERES_KV,
  TENSIONS_ELEMENT_LIPO_V,
} from '../parametres';

import {
  caracteristiquesDe,
  type DonneeControle,
  estAbsente,
  estNombreElements,
  manquant,
  message,
  type MessageControle,
  type NiveauAlerte,
  resumer,
  type Verdict,
} from './resultat';

const MM_PAR_POUCE = 25.4;

/** Prévient quand le courant du moteur ne vient pas d'une mesure avec l'hélice du build (H3). */
const sourceCourant = ({ source }: CourantMaxMoteur): MessageControle[] =>
  source === 'fiche' ? [message('cal.esc.source_fiche')] : [];

/** Contrôle 4 : courant continu de l'ESC, posé à part ou intégré au FC, et courant d'un moteur. */
export function controlerEsc(build: BuildResolu): Verdict {
  const esc = pieceQuiAssure(build, 'esc');
  const esc_a = esc?.caracteristiques?.courant_continu_a;
  const courant = courantMaxMoteur(build);

  if (!estPositif(esc_a) || !courant) {
    return {
      niveau: 'non_verifie',
      message: message('cal.esc.non_verifie'),
      manquants: [
        ...(estPositif(esc_a) ? [] : [manquant('esc', esc, 'courant_continu_a')]),
        ...(courant ? [] : [manquant('moteur', pieceDuRole(build, 'moteur'), 'courant_max_a')]),
      ],
    };
  }
  const moteur_a = courant.courant_a;
  const niveau = esc_a < moteur_a ? 'rouge' : esc_a < sansBruit(moteur_a * (1 + MARGE_ESC)) ? 'orange' : 'ok';
  return {
    niveau,
    message: message(`cal.esc.${niveau}`, { esc: esc_a, moteur: moteur_a }),
    complements: sourceCourant(courant),
  };
}

type Borne = number | 'absente' | 'illisible';

/** Bornes d'une plage ; une plage inversée se contredit : elle est illisible. */
function lirePlage(min: unknown, max: unknown, estValide: (valeur: number) => boolean): { min: Borne; max: Borne } {
  const lire = (valeur: unknown): Borne => {
    if (estAbsente(valeur)) {
      return 'absente';
    }
    return typeof valeur === 'number' && estValide(valeur) ? valeur : 'illisible';
  };
  const plage = { min: lire(min), max: lire(max) };
  const inversee = typeof plage.min === 'number' && typeof plage.max === 'number' && plage.min > plage.max;
  return inversee ? { min: 'illisible', max: 'illisible' } : plage;
}

function textePlage(unite: 's' | 'v', { min, max }: { min: Borne; max: Borne }): Explication {
  if (typeof min === 'number' && typeof max === 'number') {
    return min === max
      ? { cle: `cal.plage.${unite}_seule`, parametres: { valeur: min } }
      : { cle: `cal.plage.${unite}`, parametres: { min, max } };
  }
  return typeof min === 'number'
    ? { cle: `cal.plage.${unite}_min`, parametres: { min } }
    : { cle: `cal.plage.${unite}_max`, parametres: { max } };
}

type AvisPlage = 'ok' | 'inconnu' | { cas: 'trop' | 'pas_assez' | 'limite'; plage: Explication };

/**
 * Compare le nombre d'éléments à la plage d'une pièce. Pour chaque borne, le S annoncé par le
 * fabricant l'emporte sur les volts. Une seule borne de S publiée et égale au S de la batterie
 * suffit : la plage la contient forcément. Sinon, une borne inconnue empêche de dire « ok ».
 */
function comparerPlage(s: number, pieces: PlageS & PlageTension): AvisPlage {
  const plageS = lirePlage(pieces.s_min, pieces.s_max, estNombreElements);
  const plageV = lirePlage(pieces.tension_min_v, pieces.tension_max_v, estPositif);
  const volts = (parElement: number) => sansBruit(s * parElement);
  const { fin_de_vol, nominale, pleine } = TENSIONS_ELEMENT_LIPO_V;

  const evaluer = (cote: 'min' | 'max'): AvisPlage => {
    const autre = cote === 'min' ? 'max' : 'min';
    const cas = cote === 'min' ? 'pas_assez' : 'trop';
    const depasse = (valeur: number, borne: number) => (cote === 'min' ? valeur < borne : valeur > borne);
    const borneS = plageS[cote];
    const borneV = plageV[cote];
    if (typeof borneS === 'number') {
      return depasse(s, borneS) ? { cas, plage: textePlage('s', plageS) } : 'ok';
    }
    if (borneS === 'illisible' || borneV === 'illisible') {
      return 'inconnu';
    }
    if (borneV === 'absente') {
      return plageS[autre] === s ? 'ok' : 'inconnu';
    }
    const plage = textePlage('v', plageV);
    if (depasse(volts(nominale), borneV)) {
      return { cas, plage };
    }
    return depasse(volts(cote === 'min' ? fin_de_vol : pleine), borneV) ? { cas: 'limite', plage } : 'ok';
  };

  const avis = [evaluer('max'), evaluer('min')];
  const alertes = avis.filter((a) => typeof a === 'object');
  return alertes.find((a) => a.cas !== 'limite') ?? alertes[0] ?? (avis.includes('inconnu') ? 'inconnu' : 'ok');
}

/**
 * Contrôle 5 : nombre d'éléments accepté par l'ESC, le FC, le VTX et le moteur. Porte sur les
 * pièces physiques (ADR 0011) : la plage d'une carte vaut pour les rôles qu'elle intègre.
 */
export function controlerElements(build: BuildResolu): Verdict {
  const batterie = pieceDuRole(build, 'batterie');
  const { s } = caracteristiquesDe(batterie);
  const couverts = rolesCouverts(build);
  const alertes: { niveau: NiveauAlerte; message: MessageControle }[] = [];
  const manquants: DonneeControle[] = estNombreElements(s) ? [] : [manquant('batterie', batterie, 's')];
  let vtxEnCause = false;

  for (const role of ['esc', 'fc', 'vtx', 'moteur'] as const) {
    const piece = pieceDuRole(build, role);
    if (!piece) {
      if (!couverts.has(role)) {
        manquants.push(manquant(role, undefined, 'piece'));
      }
      continue;
    }
    if (!estNombreElements(s)) {
      continue;
    }
    const avis = comparerPlage(s, piece.caracteristiques ?? {});
    if (avis === 'inconnu') {
      manquants.push(manquant(role, piece, 'plage_s'));
    } else if (avis !== 'ok') {
      vtxEnCause ||= role === 'vtx';
      alertes.push({
        niveau: avis.cas === 'limite' ? NIVEAUX_COMPATIBILITE.elements_limite : NIVEAUX_COMPATIBILITE.elements_hors_plage,
        message: message(`cal.elements.${avis.cas}`, { s, piece: piece.nom }, { plage: [avis.plage] }),
      });
    }
  }
  const verdict = resumer(
    alertes,
    manquants,
    message('cal.elements.non_verifie'),
    message('cal.elements.ok', estNombreElements(s) ? { s } : {}),
  );
  return vtxEnCause
    ? { ...verdict, complements: [...(verdict.complements ?? []), message('cal.elements.vtx_regule')] }
    : verdict;
}

/** Contrôle 6 : KV trop élevé pour la tension et la taille d'hélice (besoins §7 bis). */
export function controlerKv(build: BuildResolu): Verdict {
  const moteur = pieceDuRole(build, 'moteur');
  const helice = pieceDuRole(build, 'helice');
  const batterie = pieceDuRole(build, 'batterie');
  const { kv } = caracteristiquesDe(moteur);
  const { diametre_po } = caracteristiquesDe(helice);
  const { s } = caracteristiquesDe(batterie);

  if (!estPositif(kv) || !estPositif(diametre_po) || !estNombreElements(s)) {
    return {
      niveau: 'non_verifie',
      message: message('cal.kv.donnee_manquante'),
      manquants: [
        ...(estPositif(kv) ? [] : [manquant('moteur', moteur, 'kv')]),
        ...(estPositif(diametre_po) ? [] : [manquant('helice', helice, 'diametre_po')]),
        ...(estNombreElements(s) ? [] : [manquant('batterie', batterie, 's')]),
      ],
    };
  }

  // Au mm entier : 35 mm s'écrit 1,38 pouce au catalogue, soit 35,05 mm en retour.
  const diametre_mm = Math.round(diametre_po * MM_PAR_POUCE);
  const diametres = { mm: diametre_mm, po: sansBruit(diametre_po) };
  const repere = REPERES_KV.find(
    ({ unite, diametre_min, diametre_max }) => diametres[unite] >= diametre_min && diametres[unite] <= diametre_max,
  )?.reperes.find((r) => r.s === s);
  const taille: Explication =
    diametre_mm <= DIAMETRE_MAX_WHOOP_MM
      ? { cle: 'cal.taille_helice.mm', parametres: { taille: diametre_mm } }
      : { cle: 'cal.taille_helice.po', parametres: { taille: diametre_po } };

  if (!repere) {
    return { niveau: 'non_verifie', message: message('cal.kv.non_verifie', { s }, { taille: [taille] }) };
  }
  const niveau = kv > repere.kv_rouge ? 'rouge' : kv > repere.kv_max ? 'orange' : 'ok';
  return {
    niveau,
    message: message(`cal.kv.${niveau}`, { s, min: repere.kv_min, max: repere.kv_max }, { taille: [taille] }),
  };
}

/** Contrôle 8 : courant que la batterie annonce (capacité × C) et courant maximal des moteurs. */
export function controlerDecharge(build: BuildResolu): Verdict {
  const batterie = pieceDuRole(build, 'batterie');
  const { capacite_mah, c } = caracteristiquesDe(batterie);
  const courant = courantMaxMoteur(build);

  if (!estPositif(capacite_mah) || !estPositif(c) || !courant) {
    const manquants = [
      ...(estPositif(capacite_mah) ? [] : [manquant('batterie', batterie, 'capacite_mah')]),
      ...(batterie && !estPositif(c) ? [manquant('batterie', batterie, 'c')] : []),
      ...(courant ? [] : [manquant('moteur', pieceDuRole(build, 'moteur'), 'courant_max_a')]),
    ];
    return { niveau: 'non_verifie', message: message('cal.decharge.non_verifie'), manquants };
  }
  const batterie_a = sansBruit((capacite_mah / 1000) * c);
  const moteurs_a = sansBruit(NOMBRE_MOTEURS * courant.courant_a);
  const suffisante = batterie_a >= moteurs_a;
  return {
    niveau: suffisante ? 'ok' : NIVEAUX_COMPATIBILITE.decharge,
    message: message(suffisante ? 'cal.decharge.ok' : 'cal.decharge.insuffisante', {
      batterie_a, moteurs_a, capacite_mah, c, nombre: NOMBRE_MOTEURS,
    }),
    complements: sourceCourant(courant),
  };
}
