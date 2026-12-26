/** Contrôles 1, 2, 3 et 7 de CAL-5 : ce qui doit tenir ou se visser sur le châssis. */
import { estPositif, sansBruit } from '../calcul/nombres';
import { type BuildResolu, pieceDuRole, pieceQuiAssure, rolesCouverts } from '../modele/build';
import type { Explication } from '../modele/estimation';
import type { Entraxe_mm, FormatCamera } from '../modele/piece';
import {
  DEPASSEMENT_CAMERA_ORANGE_MM,
  DEPASSEMENT_REEL_WHOOP_MM,
  DIAMETRE_MAX_WHOOP_MM,
  ECART_HELICE_CHASSIS,
  LARGEURS_CAMERA_MM,
  NIVEAUX_COMPATIBILITE,
  TOLERANCE_ENTRAXE_MM,
} from '../parametres';

import {
  caracteristiquesDe,
  type DonneeControle,
  estAbsente,
  manquant,
  message,
  type MessageControle,
  type NiveauAlerte,
  nommer,
  resumer,
  type Verdict,
} from './resultat';
import { auDixieme, enMm, enPouces, tailleHelice_mm, tailleReelle_mm } from './taille-helice';

/**
 * Tailles de l'hélice et du châssis, dans l'unité du châssis seul (PO, BUG-017) : châssis de whoop, tailles
 * vendues en mm ; sinon, pouces publiés. Deux whoops lus à la même taille, mais l'hélice dépasse de 1 mm ou plus :
 * tailles réelles, car l'arrondi des pouces n'explique plus l'écart (PO, BUG-019).
 */
function taillesAComparer(
  diametre_po: number,
  taille_po: number,
): { diametre: number; taille: number; ecrire: (taille: number) => Explication } {
  const chassis_mm = tailleHelice_mm(taille_po);
  if (chassis_mm > DIAMETRE_MAX_WHOOP_MM) {
    return { diametre: diametre_po, taille: taille_po, ecrire: enPouces };
  }
  const helice_mm = tailleHelice_mm(diametre_po);
  const [diametre, taille] = [tailleReelle_mm(diametre_po), tailleReelle_mm(taille_po)];
  return helice_mm === chassis_mm && sansBruit(diametre - taille) >= DEPASSEMENT_REEL_WHOOP_MM
    ? { diametre, taille, ecrire: (mm) => enMm(auDixieme(mm)) }
    : { diametre: helice_mm, taille: chassis_mm, ecrire: enMm };
}

/** Contrôle 1 : hélices plus grandes que ce que le châssis accepte. */
export function controlerHelice(build: BuildResolu): Verdict {
  const chassis = pieceDuRole(build, 'chassis');
  const helice = pieceDuRole(build, 'helice');
  const { helice_max_po, helice_conseillee_po } = caracteristiquesDe(chassis);
  const { diametre_po } = caracteristiquesDe(helice);
  // Un maximum présent mais illisible n'est pas remplacé par la taille conseillée, moins stricte.
  const surMaximum = !estAbsente(helice_max_po);
  const taille_po = surMaximum ? helice_max_po : helice_conseillee_po;

  if (!estPositif(diametre_po) || !estPositif(taille_po)) {
    return {
      niveau: 'non_verifie',
      message: message('cal.helice.non_verifie'),
      manquants: [
        ...(estPositif(taille_po) ? [] : [manquant('chassis', chassis, 'taille_helice')]),
        ...(estPositif(diametre_po) ? [] : [manquant('helice', helice, 'diametre_po')]),
      ],
    };
  }

  const { diametre, taille, ecrire } = taillesAComparer(diametre_po, taille_po);
  const ecart = sansBruit((diametre - taille) / taille);
  const rendre = (niveau: Verdict['niveau'], cle: string): Verdict => ({
    niveau,
    message: message(cle, {}, { helice: [ecrire(diametre)], chassis: [ecrire(taille)] }),
  });
  if (ecart <= 0) {
    return rendre('ok', 'cal.helice.ok');
  }
  if (surMaximum) {
    return ecart <= ECART_HELICE_CHASSIS.max_orange_jusqua
      ? rendre('orange', 'cal.helice.orange_max')
      : rendre('rouge', 'cal.helice.rouge_max');
  }
  if (ecart <= ECART_HELICE_CHASSIS.conseillee_non_verifie_jusqua) {
    return rendre('non_verifie', 'cal.helice.non_verifie_conseillee');
  }
  return ecart <= ECART_HELICE_CHASSIS.conseillee_orange_jusqua
    ? rendre('orange', 'cal.helice.orange_conseillee')
    : rendre('rouge', 'cal.helice.rouge_conseillee');
}

function estEntraxe(valeur: unknown): valeur is Entraxe_mm {
  return Array.isArray(valeur) && valeur.length === 2 && valeur.every(estPositif);
}

/** Plus grand écart entre deux perçages ; 16 × 19 et 19 × 16 désignent le même. */
function ecartEntraxes_mm(a: Entraxe_mm, b: Entraxe_mm): number {
  const [a1, a2] = [...a].sort((x, y) => x - y);
  const [b1, b2] = [...b].sort((x, y) => x - y);
  return sansBruit(Math.max(Math.abs(a1 - b1), Math.abs(a2 - b2)));
}

const sontProches = (a: Entraxe_mm, b: Entraxe_mm) => ecartEntraxes_mm(a, b) <= TOLERANCE_ENTRAXE_MM;

/**
 * Moteur 16 × 19 sur un châssis 16 × 16 et 19 × 19 : chaque dimension existe sur le châssis, le
 * montage est probable sans être annoncé.
 */
function dimensionsPresentes(moteur: Entraxe_mm, chassis: readonly Entraxe_mm[]): boolean {
  return moteur.every((dimension) => chassis.some((e) => ecartEntraxes_mm(e, [dimension, dimension]) === 0));
}

const texteEntraxe = ([largeur_mm, longueur_mm]: Entraxe_mm): Explication => ({
  cle: 'cal.entraxe',
  parametres: { largeur_mm, longueur_mm },
});

/**
 * Cherche une valeur dans une liste du châssis. « inconnu » : liste absente ou vide, ou valeur non
 * trouvée alors qu'une partie de la liste est illisible (la bonne valeur s'y trouve peut-être).
 */
function chercher<T>(
  liste: unknown,
  estValide: (valeur: unknown) => valeur is T,
  convient: (valeur: T) => boolean,
): { resultat: 'trouve' | 'absent' | 'inconnu'; valides: readonly T[] } {
  const valeurs: readonly unknown[] = Array.isArray(liste) ? liste : [];
  const valides = valeurs.filter(estValide);
  if (valides.some(convient)) {
    return { resultat: 'trouve', valides };
  }
  return { resultat: valides.length > 0 && valides.length === valeurs.length ? 'absent' : 'inconnu', valides };
}

interface EntraxesLus {
  valides: readonly Entraxe_mm[];
  /** Faux si une valeur est absente ou illisible : la bonne s'y trouve peut-être, rien n'est alors incompatible. */
  complets: boolean;
}

const lireListe = (liste: readonly unknown[]): EntraxesLus => {
  const valides = liste.filter(estEntraxe);
  return { valides, complets: valides.length > 0 && valides.length === liste.length };
};

/** Premier entraxe annoncé, puis les autres. Une valeur illisible reste comptée. */
function lireEntraxes(premier: unknown, autres: unknown): EntraxesLus {
  return lireListe([premier, ...(Array.isArray(autres) ? autres : estAbsente(autres) ? [] : [autres])]);
}

/** Contrôle 2 : entraxe des trous du moteur et des bras du châssis ; le meilleur avis parmi les entraxes du moteur. */
export function controlerEntraxeMoteur(build: BuildResolu): Verdict {
  const chassis = pieceDuRole(build, 'chassis');
  const moteur = pieceDuRole(build, 'moteur');
  const { entraxe_moteur_mm, autres_entraxes_moteur_mm } = caracteristiquesDe(chassis);
  const { entraxe_mm, autres_entraxes_mm } = caracteristiquesDe(moteur);
  const duChassis = lireEntraxes(entraxe_moteur_mm, autres_entraxes_moteur_mm);
  const duMoteur = lireEntraxes(entraxe_mm, autres_entraxes_mm);

  const identique = duMoteur.valides.find((m) => duChassis.valides.some((e) => ecartEntraxes_mm(e, m) === 0));
  if (identique) {
    return { niveau: 'ok', message: message('cal.entraxe_moteur.ok', {}, { moteur: [texteEntraxe(identique)] }) };
  }
  if (!duMoteur.complets || !duChassis.complets) {
    return {
      niveau: 'non_verifie',
      message: message('cal.entraxe_moteur.non_verifie'),
      manquants: [
        ...(duChassis.complets ? [] : [manquant('chassis', chassis, 'entraxe_moteur_mm')]),
        ...(duMoteur.complets ? [] : [manquant('moteur', moteur, 'entraxe_mm')]),
      ],
    };
  }
  const textes = { moteur: duMoteur.valides.map(texteEntraxe), chassis: duChassis.valides.map(texteEntraxe) };
  const proche = duMoteur.valides.some(
    (m) => duChassis.valides.some((e) => sontProches(e, m)) || dimensionsPresentes(m, duChassis.valides),
  );
  return proche
    ? { niveau: NIVEAUX_COMPATIBILITE.entraxe_moteur_proche, message: message('cal.entraxe_moteur.proche', {}, textes) }
    : { niveau: NIVEAUX_COMPATIBILITE.entraxe_moteur, message: message('cal.entraxe_moteur.different', {}, textes) };
}

const ontPaireProche = (a: readonly Entraxe_mm[], b: readonly Entraxe_mm[]) => a.some((x) => b.some((y) => sontProches(x, y)));

/**
 * Contrôle 3 : entraxe du FC et de l'ESC. Porte sur les pièces physiques (ADR 0011) : un rôle
 * intégré est déjà contrôlé avec sa carte. Un VTX se fixe souvent ailleurs : s'il diffère, simple
 * remarque, et son entraxe n'est jamais réclamé.
 *
 * Une carte à plusieurs entraxes convient dès qu'un seul convient (ticket 045).
 */
export function controlerEntraxePile(build: BuildResolu): Verdict {
  const chassis = pieceDuRole(build, 'chassis');
  const { entraxes_pile_mm } = caracteristiquesDe(chassis);
  const duChassis = lireListe(Array.isArray(entraxes_pile_mm) ? entraxes_pile_mm : []);
  const accepte = (entraxe: Entraxe_mm) => duChassis.valides.some((e) => sontProches(e, entraxe));
  const couverts = rolesCouverts(build);
  const alertes: { niveau: NiveauAlerte; message: MessageControle }[] = [];
  const different = (cle: string, { parametres, textes }: ReturnType<typeof nommer>, valides: readonly Entraxe_mm[]) =>
    message(cle, parametres, { ...textes, entraxe: valides.map(texteEntraxe), chassis: duChassis.valides.map(texteEntraxe) });
  let chassisInconnu = duChassis.valides.length === 0;

  const cartes = (['fc', 'esc'] as const).map((role) => {
    const piece = pieceDuRole(build, role);
    const lus = lireEntraxes(piece?.caracteristiques?.entraxe_mm, piece?.caracteristiques?.autres_entraxes_mm);
    if (!piece) {
      return { role, piece, ...lus, aSignaler: !couverts.has(role) };
    }
    const convient = lus.valides.some(accepte);
    if (!convient && lus.valides.length > 0 && !duChassis.complets) {
      chassisInconnu = true;
    }
    if (!convient && lus.complets && duChassis.complets) {
      alertes.push({
        niveau: NIVEAUX_COMPATIBILITE.entraxe_pile,
        message: different('cal.entraxe_pile.different', nommer(role, piece), lus.valides),
      });
    }
    return { role, piece, ...lus, aSignaler: !convient && !lus.complets };
  });

  // Deux cartes séparées sans entraxe commun ne s'empilent pas, même si le châssis accepte chacune.
  const [fc, esc] = cartes;
  if (alertes.length === 0 && fc.valides.length > 0 && esc.valides.length > 0) {
    const acceptes = cartes.map(({ valides }) => valides.filter(accepte));
    // Châssis mal connu : il accepte peut-être aussi les autres entraxes des cartes.
    const [fc_mm, esc_mm] = duChassis.complets ? acceptes : [fc.valides, esc.valides];
    if (ontPaireProche(fc_mm, esc_mm)) {
      chassisInconnu ||= !ontPaireProche(acceptes[0], acceptes[1]);
    } else if (fc.complets && esc.complets) {
      alertes.push({
        niveau: NIVEAUX_COMPATIBILITE.cartes_differentes,
        message: message('cal.entraxe_pile.cartes_differentes', {}, { fc: fc_mm.map(texteEntraxe), esc: esc_mm.map(texteEntraxe) }),
      });
    } else {
      // L'entraxe commun est peut-être celui qui est illisible.
      for (const carte of cartes) carte.aSignaler ||= !carte.complets;
    }
  }
  const manquants: DonneeControle[] = [
    ...(chassisInconnu ? [manquant('chassis', chassis, 'entraxes_pile_mm')] : []),
    ...cartes.filter(({ aSignaler }) => aSignaler).map(({ role, piece }) => manquant(role, piece, 'entraxe_mm')),
  ];

  const vtx = pieceDuRole(build, 'vtx');
  const duVtx = lireEntraxes(vtx?.caracteristiques?.entraxe_mm, vtx?.caracteristiques?.autres_entraxes_mm);
  const vtxDifferent = duVtx.complets && duChassis.complets && !duVtx.valides.some(accepte);
  const remarques = vtx && vtxDifferent ? [different('cal.entraxe_pile.vtx_different', nommer('vtx', vtx), duVtx.valides)] : [];
  return resumer(alertes, manquants, message('cal.entraxe_pile.non_verifie'), message('cal.entraxe_pile.ok'), remarques);
}

function estFormat(valeur: unknown): valeur is FormatCamera {
  return typeof valeur === 'string' && Object.keys(LARGEURS_CAMERA_MM).includes(valeur);
}

const texteFormat = (format: FormatCamera): Explication => ({ cle: `cal.format_camera.${format}`, parametres: {} });

/** Contrôle 7 : taille de la caméra, posée à part ou intégrée au VTX. */
export function controlerCamera(build: BuildResolu): Verdict {
  const chassis = pieceDuRole(build, 'chassis');
  const camera = pieceQuiAssure(build, 'camera');
  const format = camera?.caracteristiques?.format;
  const { resultat, valides } = chercher(caracteristiquesDe(chassis).formats_camera, estFormat, (f) => f === format);
  const sansChassis = resultat === 'inconnu';

  if (!estFormat(format) || sansChassis) {
    const messages = [
      ...(estFormat(format) ? [] : [message('cal.camera.non_verifie_camera')]),
      ...(sansChassis ? [message('cal.camera.non_verifie')] : []),
    ];
    return {
      niveau: 'non_verifie',
      message: messages[0],
      complements: messages.slice(1),
      manquants: [
        ...(estFormat(format) ? [] : [manquant('camera', camera, 'format')]),
        ...(sansChassis ? [manquant('chassis', chassis, 'formats_camera')] : []),
      ],
    };
  }
  const rendre = (niveau: Verdict['niveau'], cle: string): Verdict => ({
    niveau,
    message: message(cle, {}, { camera: [texteFormat(format)], chassis: valides.map(texteFormat) }),
  });
  if (resultat === 'trouve') {
    return rendre('ok', 'cal.camera.ok');
  }
  const depassement_mm = LARGEURS_CAMERA_MM[format] - Math.max(...valides.map((f) => LARGEURS_CAMERA_MM[f]));
  if (depassement_mm < 0) {
    return rendre('orange', 'cal.camera.adaptateur');
  }
  return depassement_mm <= DEPASSEMENT_CAMERA_ORANGE_MM
    ? rendre('orange', 'cal.camera.serree')
    : rendre('rouge', 'cal.camera.trop_large');
}
