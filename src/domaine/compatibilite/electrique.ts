/** Contrôles 4, 5, 6 et 8 de CAL-5 : courants, nombre d'éléments et KV. */
import { chimieDuBuild, tensionsElement } from '../calcul/chimie';
import { courantMaxMoteur, type CourantMaxMoteur } from '../calcul/courant-max';
import { courantPrudent, diametresPrevus } from '../calcul/courant-prudent';
import { estPositif, sansBruit } from '../calcul/nombres';
import { nombreUnites } from '../calcul/poids';
import { type BuildResolu, lireLignes, pieceDuRole, pieceQuiAssure, rolesCouverts } from '../modele/build';
import type { ChimieBatterie } from '../modele/batterie';
import type { Explication } from '../modele/estimation';
import type { PlageS, PlageTension } from '../modele/piece';
import {
  DIAMETRE_MAX_WHOOP_MM,
  MARGE_ESC,
  NIVEAUX_COMPATIBILITE,
  NOMBRE_MOTEURS,
  PALIER_DECHARGE,
  PART_HELICE_PETITE,
  PETIT_MOTEUR_KV,
  type RepereKv,
  REPERES_KV,
  TENSION_PLEINE_LIHV_V,
  TENSION_TROP_HAUTE_V,
} from '../parametres';

import {
  caracteristiquesDe,
  type DonneeControle,
  estAbsente,
  estNombreElements,
  manquant,
  message,
  type MessageControle,
  type Niveau,
  type NiveauAlerte,
  nommer,
  resumer,
  type Verdict,
} from './resultat';
import { enMm, enPouces, tailleHelice_mm } from './taille-helice';

/**
 * Prévient quand le courant du moteur ne vient pas d'une mesure avec l'hélice du build (H3). Un « ok », ou
 * le palier de la décharge (062), dit aussi que la taille d'hélice prévue pour le moteur est inconnue (PO, BUG-023).
 */
function sourceCourant(build: BuildResolu, { source, courant_a }: CourantMaxMoteur, niveau: Niveau): MessageControle[] {
  if (source === 'tableau') {
    return [];
  }
  if (source === 'fiche' && (niveau === 'ok' || niveau === 'non_verifie') && courantPrudent(build, courant_a).moteurSansTaille) {
    return [message('cal.esc.source_fiche_sans_taille')];
  }
  return [message(source === 'fiche' ? 'cal.esc.source_fiche' : 'cal.esc.source_partielle')];
}

/** Quantité de batteries différente de 1 ou illisible, ou plusieurs lignes de batterie. */
function aPlusieursBatteries(build: BuildResolu): boolean {
  const lignes = lireLignes(build).lignes.filter((l) => l.role === 'batterie');
  return lignes.length > 1 || lignes.some((l) => nombreUnites(l) !== 1);
}

/**
 * Plusieurs batteries (PO, 2026-12-25) : en série la tension monte, en parallèle c'est la capacité,
 * et le modèle ne dit pas lequel. Une alerte vraie dans les deux cas reste, tout le reste devient
 * « non vérifié ». Le contrôle ne doit rendre ici que des alertes vraies dans les deux cas.
 */
function selonBatteries(build: BuildResolu, verdict: Verdict): Verdict {
  if (!aPlusieursBatteries(build)) {
    return verdict;
  }
  return verdict.niveau === 'rouge' || verdict.niveau === 'orange'
    ? { ...verdict, complements: [...(verdict.complements ?? []), message('cal.batteries.alerte')] }
    : { niveau: 'non_verifie', message: message('cal.batteries.non_verifie'), manquants: verdict.manquants ?? [] };
}

/** Contrôle 4 : courant continu de l'ESC, posé à part ou intégré au FC, et courant d'un moteur. */
export function controlerEsc(build: BuildResolu): Verdict {
  // En série, le courant ne peut que monter : une alerte avec une seule batterie reste vraie.
  return selonBatteries(build, comparerEsc(build));
}

/**
 * Raison de refuser le « ok » d'un contrôle de courant, `undefined` si rien ne s'y oppose. À n'appeler que
 * si le contrôle dirait « ok ». Dans l'ordre (PO, BUG-007) :
 * 1. S de la batterie inconnu : rien ne dit que le courant du moteur vaut pour ce build (ticket 038, règle 3) ;
 * 2. aucune hélice choisie : le courant des moteurs dépend d'elle ;
 * 3. courant du moteur pas assez sûr ;
 * 4. courant pris sur la fiche, et hélice de vol 3D sans essai 3D (ticket 048) ;
 * 5. courant pris sur la fiche, et hélice plus grande que celles prévues pour le moteur et que celles de ses essais
 *    (BUG-023, BUG-039) ;
 * 6. courant pris sur la fiche, et hélice peut-être plus gourmande que celles des essais ; ou moteur de whoop sans
 *    essai, et hélice au-dessus de sa plus petite taille annoncée (071). Même texte : cette hélice peut être d'une
 *    taille annoncée, « plus grande que celles prévues » serait faux.
 * Plusieurs batteries : `selonBatteries` refuse déjà, avec sa propre explication ; 2, 4, 5 et 6 n'y ajoutent rien.
 * `convient` : la pièce supporte-t-elle ce courant, pour un moteur ? `accepterPasSuppose` : le contrôle garde
 * une marge, qui permet un « ok » sur un pas supposé ; sinon, le pas de l'hélice est demandé (PO, BUG-022).
 * `pourPalier` : l'appel ne sert qu'au palier de la décharge (062). Un whoop y reste « non vérifié » : le 071 retire
 * des « ok », il n'ajoute aucune alerte.
 */
function refuserOk(
  build: BuildResolu,
  courant: CourantMaxMoteur,
  { convient, accepterPasSuppose, pourPalier = false }: {
    convient: (moteur_a: number) => boolean;
    accepterPasSuppose: boolean;
    pourPalier?: boolean;
  },
  textes: { courantIncertain: MessageControle; helice: MessageControle; heliceGrande: MessageControle },
): Verdict | undefined {
  const refus = (texte: MessageControle, manquants: readonly DonneeControle[] = []): Verdict =>
    ({ niveau: 'non_verifie', message: texte, manquants });
  const batterie = pieceDuRole(build, 'batterie');
  const helice = pieceDuRole(build, 'helice');
  const uneBatterie = !aPlusieursBatteries(build);

  if (!estNombreElements(caracteristiquesDe(batterie).s)) {
    return refus(message('cal.esc.non_verifie_s'), [manquant('batterie', batterie, 's')]);
  }
  if (uneBatterie && !helice) {
    return refus(message('cal.helice.a_choisir'), [manquant('helice', helice, 'piece')]);
  }
  if (!courant.okPossible) {
    return refus(textes.courantIncertain, [manquant('moteur', pieceDuRole(build, 'moteur'), 'courant_max_a')]);
  }
  if (!uneBatterie || courant.source !== 'fiche') {
    return undefined;
  }
  const { courant_a, dimensionsManquantes, sansEssai3d, heliceTropGrande, whoopPlusGrande, pasSuppose } =
    courantPrudent(build, courant.courant_a);
  if (sansEssai3d) {
    return refus(message('cal.helice.non_comparable_3d'));
  }
  const aDemander = pasSuppose && !accepterPasSuppose ? (['pas_po'] as const) : dimensionsManquantes;
  if (aDemander.length > 0) {
    return refus(message('cal.helice.non_comparable'), aDemander.map((donnee) => manquant('helice', helice, donnee)));
  }
  if (heliceTropGrande) {
    return refus(textes.heliceGrande);
  }
  return convient(courant_a) && (pourPalier || !whoopPlusGrande) ? undefined : refus(textes.helice);
}

/**
 * Sans courant continu par moteur prouvé, le courant annoncé ne sert qu'à alerter (ticket 066) : pris au plus favorable,
 * s'il ne suffit pas, le vrai non plus. Tout autre résultat reste « non vérifié », et le courant continu est toujours demandé.
 */
function comparerEsc(build: BuildResolu): Verdict {
  const esc = pieceQuiAssure(build, 'esc');
  const { courant_continu_a, courant_annonce_a } = esc?.caracteristiques ?? {};
  if (!estPositif(courant_continu_a) && estPositif(courant_annonce_a)) {
    const auMieux = comparerCourantEsc(build, courant_annonce_a);
    if (auMieux.niveau === 'rouge' || auMieux.niveau === 'orange') {
      return {
        ...auMieux,
        message: message(`cal.esc.${auMieux.niveau}_annonce`, auMieux.message.parametres),
        manquants: [manquant('esc', esc, 'courant_continu_a')],
      };
    }
  }
  return comparerCourantEsc(build, courant_continu_a);
}

function comparerCourantEsc(build: BuildResolu, esc_a: number | undefined): Verdict {
  const esc = pieceQuiAssure(build, 'esc');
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
  const avecMarge = (courant_a: number) => esc_a >= sansBruit(courant_a * (1 + MARGE_ESC));
  const niveau = esc_a < moteur_a ? 'rouge' : avecMarge(moteur_a) ? 'ok' : 'orange';
  const refus = niveau === 'ok'
    ? refuserOk(build, courant, { convient: avecMarge, accepterPasSuppose: true }, {
        courantIncertain: message('cal.esc.non_verifie'),
        helice: message('cal.esc.non_verifie_helice', { esc: esc_a, moteur: moteur_a }),
        heliceGrande: message('cal.esc.non_verifie_helice_grande', { esc: esc_a, moteur: moteur_a }),
      })
    : undefined;
  return refus ?? {
    niveau,
    message: message(`cal.esc.${niveau}`, { esc: esc_a, moteur: moteur_a }),
    complements: sourceCourant(build, courant, niveau),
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

interface ComparaisonPlage {
  avis: AvisPlage;
  /** Plage en volts qui convient à une lipo pleine, mais pas à une LiHV pleine. */
  depasseeParLihv?: Explication;
}

/**
 * Compare le nombre d'éléments à la plage d'une pièce. Pour chaque borne, le S annoncé par le
 * fabricant l'emporte sur les volts. Une seule borne de S publiée et égale au S de la batterie
 * suffit : la plage la contient forcément. Sinon, une borne inconnue empêche de dire « ok »,
 * sauf le minimum d'un moteur (`minFacultatif`) : il n'a pas de minimum de fonctionnement.
 * `tropBasIncertain` : plusieurs batteries, peut-être en série ; « trop bas » n'est plus une alerte.
 * `chimie` : type de la batterie ; la remarque LiHV reste s'il est inconnu (ticket 041-14b).
 */
function comparerPlage(
  s: number,
  piece: PlageS & PlageTension,
  { minFacultatif, tropBasIncertain, chimie }: { minFacultatif: boolean; tropBasIncertain: boolean; chimie?: ChimieBatterie },
): ComparaisonPlage {
  const plageS = lirePlage(piece.s_min, piece.s_max, estNombreElements);
  const plageV = lirePlage(piece.tension_min_v, piece.tension_max_v, estPositif);
  const volts = (parElement: number) => sansBruit(s * parElement);
  const { nominale, pleine, fin_de_vol_plage } = tensionsElement(chimie);
  const peutEtreLihv = chimie === undefined || chimie === 'lihv';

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
      return plageS[autre] === s || (cote === 'min' && minFacultatif) ? 'ok' : 'inconnu';
    }
    const plage = textePlage('v', plageV);
    if (depasse(volts(cote === 'min' ? nominale : TENSION_TROP_HAUTE_V), borneV)) {
      return { cas, plage };
    }
    return depasse(volts(cote === 'min' ? fin_de_vol_plage : pleine), borneV) ? { cas: 'limite', plage } : 'ok';
  };

  const avisMin = evaluer('min');
  const avis = [evaluer('max'), tropBasIncertain && typeof avisMin === 'object' ? 'ok' : avisMin];
  const alertes = avis.filter((a) => typeof a === 'object');
  const lihv =
    peutEtreLihv &&
    plageS.max === 'absente' && typeof plageV.max === 'number' && volts(pleine) <= plageV.max && volts(TENSION_PLEINE_LIHV_V) > plageV.max;
  return {
    avis: alertes.find((a) => a.cas !== 'limite') ?? alertes[0] ?? (avis.includes('inconnu') ? 'inconnu' : 'ok'),
    depasseeParLihv: lihv ? textePlage('v', plageV) : undefined,
  };
}

/** Niveau et texte selon la pièce : un VTX séparé ou un moteur ne risque pas la même chose qu'une carte. */
function alerteElements(
  role: 'esc' | 'fc' | 'vtx' | 'moteur',
  cas: 'trop' | 'pas_assez' | 'limite',
): { niveau: NiveauAlerte; cle: string } {
  if (cas === 'limite') {
    return { niveau: NIVEAUX_COMPATIBILITE.elements_limite, cle: 'cal.elements.limite' };
  }
  if (role === 'vtx') {
    return { niveau: NIVEAUX_COMPATIBILITE.elements_vtx, cle: `cal.elements.vtx_${cas}` };
  }
  if (role === 'moteur' && cas === 'pas_assez') {
    return { niveau: NIVEAUX_COMPATIBILITE.elements_moteur_pas_assez, cle: 'cal.elements.moteur_pas_assez' };
  }
  return { niveau: NIVEAUX_COMPATIBILITE.elements_hors_plage, cle: `cal.elements.${cas}` };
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
  const remarques: MessageControle[] = [];
  const tropBasIncertain = aPlusieursBatteries(build);
  const chimie = chimieDuBuild(build);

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
    const { parametres, textes } = nommer(role, piece);
    const { avis, depasseeParLihv } = comparerPlage(s, piece.caracteristiques ?? {}, {
      minFacultatif: role === 'moteur',
      tropBasIncertain,
      chimie,
    });
    if (avis === 'inconnu') {
      manquants.push(manquant(role, piece, 'plage_s'));
    } else if (avis !== 'ok') {
      const { niveau, cle } = alerteElements(role, avis.cas);
      alertes.push({ niveau, message: message(cle, { s, ...parametres }, { plage: [avis.plage], ...textes }) });
      if (role === 'vtx' && avis.cas === 'limite') {
        remarques.push(message('cal.elements.vtx_regule'));
      }
    }
    if (depasseeParLihv) {
      remarques.push(message('cal.elements.lihv', parametres, { plage: [depasseeParLihv], ...textes }));
    }
  }
  const verdict = resumer(
    alertes,
    manquants,
    message('cal.elements.non_verifie'),
    message('cal.elements.ok', estNombreElements(s) ? { s } : {}),
    remarques,
  );
  return selonBatteries(build, verdict);
}

/** Contrôle 6 : KV trop élevé pour la tension et la taille d'hélice (besoins §7 bis). */
export function controlerKv(build: BuildResolu): Verdict {
  const verdict = selonBatteries(build, comparerKv(build));
  // Après `selonBatteries` : la remarque ne dépend pas de la batterie, elle reste vraie avec plusieurs.
  return heliceTropPetite(build)
    ? { ...verdict, complements: [...(verdict.complements ?? []), message('cal.kv.helice_petite')] }
    : verdict;
}

/** Hélice nettement plus petite que celles prévues pour le moteur (PO, ticket 055) ; jamais sans diamètre ni taille. */
function heliceTropPetite(build: BuildResolu): boolean {
  const { diametre_po } = caracteristiquesDe(pieceDuRole(build, 'helice'));
  const prevus = diametresPrevus(pieceDuRole(build, 'moteur')?.classes);
  return estPositif(diametre_po) && prevus.length > 0 && sansBruit(diametre_po) < sansBruit(PART_HELICE_PETITE * Math.min(...prevus));
}

/**
 * Raison de refuser le « ok » du KV à cause du moteur, avec une hélice de 36 à 40 mm : moteur 06xx ou 07xx (PO,
 * BUG-018), ou taille absente ou illisible, jamais devinée d'après le nom (PO, BUG-019).
 */
function refuserMoteur(taille: unknown, diametre_mm: number): 'petit_moteur' | 'taille_moteur' | undefined {
  const { stators_mm, helice_min_mm, helice_max_mm } = PETIT_MOTEUR_KV;
  if (diametre_mm < helice_min_mm || diametre_mm > helice_max_mm) {
    return undefined;
  }
  const stator = typeof taille === 'string' ? /^(\d\d)\d\d(\.\d+)?$/.exec(taille)?.[1] : undefined;
  if (stator === undefined) {
    return 'taille_moteur';
  }
  return stators_mm.some((stator_mm) => stator_mm === Number(stator)) ? 'petit_moteur' : undefined;
}

function comparerKv(build: BuildResolu): Verdict {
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

  const diametre_mm = tailleHelice_mm(diametre_po);
  const diametres = { mm: diametre_mm, po: sansBruit(diametre_po) };
  const taille = diametre_mm <= DIAMETRE_MAX_WHOOP_MM ? enMm(diametre_mm) : enPouces(diametre_po);
  const categorie = REPERES_KV.find(
    ({ unite, diametre_min, diametre_max }) => diametres[unite] >= diametre_min && diametres[unite] <= diametre_max,
  );
  const repere = categorie?.reperes.find((r) => r.s === s);
  const rendre = (niveau: Verdict['niveau'], cas: string, { kv_min, kv_max }: RepereKv, voisine_mm?: number): Verdict => ({
    niveau,
    message: message(
      `cal.kv.${cas}`,
      { s, min: kv_min, max: kv_max },
      { taille: [taille], ...(voisine_mm ? { voisine: [enMm(voisine_mm)] } : {}) },
    ),
  });
  // Taille de whoop publiée juste au-dessus : 31 mm avant 31, 40 mm de 31 à 39, aucune ensuite.
  const plusGrande = REPERES_KV.find(({ taille_publiee_mm = 0 }) => taille_publiee_mm > diametre_mm);
  const repereAuDessus = plusGrande?.reperes.find((r) => r.s === s);

  if (!repere) {
    // 31 à 35 mm en 2S et 3S : au-delà du rouge des 40 mm, une hélice plus petite ne compense plus (PO, BUG-018).
    return repereAuDessus && kv > repereAuDessus.kv_rouge
      ? rendre('orange', 'orange_sans_repere', repereAuDessus, plusGrande?.taille_publiee_mm)
      : { niveau: 'non_verifie', message: message('cal.kv.non_verifie', { s }, { taille: [taille] }) };
  }

  const niveau = kv > repere.kv_rouge ? 'rouge' : kv > repere.kv_max ? 'orange' : 'ok';
  const publiee_mm = categorie?.taille_publiee_mm;

  // Hélice plus grande que celle du repère : une alerte reste vraie, un « ok » non (PO, BUG-018).
  if (publiee_mm && diametre_mm > publiee_mm) {
    if (niveau !== 'ok') {
      return rendre(niveau, `${niveau}_plus_petite`, repere, publiee_mm);
    }
    return repereAuDessus && kv <= repereAuDessus.kv_max
      ? rendre('ok', 'ok_plus_grande', repereAuDessus, plusGrande?.taille_publiee_mm)
      : rendre('non_verifie', 'non_verifie_plus_petite', repere, publiee_mm);
  }
  const refus = niveau === 'ok' ? refuserMoteur(caracteristiquesDe(moteur).taille, diametre_mm) : undefined;
  if (!refus) {
    return rendre(niveau, niveau, repere);
  }
  const verdict = rendre('non_verifie', `non_verifie_${refus}`, repere);
  return refus === 'taille_moteur' ? { ...verdict, manquants: [manquant('moteur', moteur, 'taille')] } : verdict;
}

/** Contrôle 8 : courant que la batterie annonce (capacité × C) et courant maximal des moteurs. */
export function controlerDecharge(build: BuildResolu): Verdict {
  const verdict = comparerDecharge(build);
  // Plusieurs batteries : même « insuffisante » peut être faux (en parallèle, les courants s'ajoutent).
  return aPlusieursBatteries(build) ? selonBatteries(build, { ...verdict, niveau: 'non_verifie' }) : verdict;
}

/**
 * Sans taux continu, le plus haut annoncé (`c_max`) ne sert qu'à alerter (ticket 065) : s'il ne suffit pas, le vrai
 * taux ne suffit pas non plus. Tout autre résultat reste « non vérifié », et `c` est toujours demandé.
 */
function comparerDecharge(build: BuildResolu): Verdict {
  const batterie = pieceDuRole(build, 'batterie');
  const { c, c_max } = caracteristiquesDe(batterie);
  if (!estPositif(c) && estPositif(c_max)) {
    const auMieux = comparerTaux(build, c_max);
    if (auMieux.niveau === 'orange') {
      return {
        ...auMieux,
        complements: [message('cal.decharge.taux_max'), ...(auMieux.complements ?? [])],
        manquants: [manquant('batterie', batterie, 'c')],
      };
    }
  }
  return comparerTaux(build, c);
}

function comparerTaux(build: BuildResolu, c: number | undefined): Verdict {
  const batterie = pieceDuRole(build, 'batterie');
  const { capacite_mah } = caracteristiquesDe(batterie);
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
  /** La batterie annonce-t-elle au moins cette part du courant de tous les moteurs ? */
  const annonce = (part: number) => (moteur_a: number) => batterie_a >= sansBruit(part * NOMBRE_MOTEURS * moteur_a);
  const refuser = (part: number, pourPalier = false) =>
    refuserOk(build, courant, { convient: annonce(part), accepterPasSuppose: false, pourPalier }, {
      courantIncertain: message('cal.decharge.non_verifie'),
      helice: message('cal.decharge.non_verifie_helice', { batterie_a, moteurs_a, nombre: NOMBRE_MOTEURS }),
      heliceGrande: message('cal.decharge.non_verifie_helice_grande', { batterie_a, moteurs_a, nombre: NOMBRE_MOTEURS }),
    });
  const rendre = (niveau: Niveau, cle: string): Verdict => ({
    niveau,
    message: message(`cal.decharge.${cle}`, { batterie_a, moteurs_a, capacite_mah, c, nombre: NOMBRE_MOTEURS }),
    complements: sourceCourant(build, courant, niveau),
  });

  if (annonce(1)(courant.courant_a)) {
    return refuser(1) ?? rendre('ok', 'ok');
  }
  // Petit écart (ticket 062) : tout ce qu'un « ok » demande, sauf la règle du 071, avec `part_min` ; sinon l'orange reste.
  const { part_min, helice_min_po } = PALIER_DECHARGE;
  const liIon = chimieDuBuild(build) === 'li_ion';
  const diametre_po = pieceDuRole(build, 'helice')?.caracteristiques?.diametre_po;
  const heliceAdmise = estPositif(diametre_po) && sansBruit(diametre_po) >= helice_min_po;
  if (!liIon && heliceAdmise && annonce(part_min)(courant.courant_a) && !refuser(part_min, true)) {
    return rendre('non_verifie', 'proche');
  }
  return rendre(NIVEAUX_COMPATIBILITE.decharge, liIon ? 'insuffisante_li_ion' : 'insuffisante');
}
