/**
 * Licences de ce que l'appli embarque (ticket 054a). Node seul, à lancer à la racine du projet :
 *   node scripts/licences.mjs ecrire       écrit src/licences/licences.json
 *   node scripts/licences.mjs verifier     compare ce fichier avec l'export déjà fait dans dist-verif
 *   node scripts/licences.mjs publication  vérifie aussi que les parties natives sont relevées
 *
 * La liste vient des cartes de l'export, jamais de package.json. Tout ce qui n'est pas reconnu (source, police,
 * licence) est une erreur, jamais un oubli silencieux.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { posix } from 'node:path';

const EXPORT = 'dist-verif';
const PLATEFORMES = ['android', 'ios'];
const COMPLEMENTS = 'scripts/licences-complements.json';
const RESULTAT = 'src/licences/licences.json';
const ACCEPTEES = ['MIT', 'ISC', 'BSD-2-Clause', 'BSD-3-Clause', '0BSD', 'Apache-2.0', 'OFL-1.1'];
/** CC BY 4.0, pour ce seul extrait de documentation (décision de l'architecte, 2026-12-26) : refusée partout ailleurs. */
const EXTRAIT_CC_BY = { paquet: 'expo-sqlite', fichier: 'build/hooks.js', adresse: 'https://creativecommons.org/licenses/by/4.0/legalcode' };
const estExtraitCcBy = ({ paquet, fichiers, texte }) =>
  paquet === EXTRAIT_CC_BY.paquet && fichiers?.join() === EXTRAIT_CC_BY.fichier && texte?.includes(EXTRAIT_CC_BY.adresse);
const POLICE = /\.(ttf|otf|ttc|woff2?|eot)$/i;
const FICHIER_LICENCE = /^(licen[sc]e|copying|notice)/i;
const NOTICE = /^notice/i;
/** Fichiers de l'appli elle-même. */
const DE_L_APPLI = /^(app|src|assets)\//;
/** Modules que l'outil d'export fabrique sans fichier, et le paquet dont vient leur code. `/app?ctx=` liste nos écrans. */
const FABRIQUES = new Map([
  ['\0polyfill:external-require', '@expo/cli'],
  ['\0shim:HMRClientProdShim.js', '@expo/cli'],
]);
const LISTE_DES_ECRANS = /^\/?app\?ctx=[0-9a-f]{40}$/;

const erreurs = [];
const signaler = (message) => void erreurs.push(message);
const lireJson = (chemin) => JSON.parse(readFileSync(chemin, 'utf8'));
const barres = (chemin) => chemin.replace(/\\/g, '/');
const estFichier = (chemin) => existsSync(chemin) && statSync(chemin).isFile();
/** Ordre fixe : `localeCompare` dépend du poste. */
const comparer = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
/** Seuls la marque d'ordre des octets, les fins de ligne et les lignes vides du bord changent. */
const normaliser = (texte) => texte.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').replace(/^(?:[ \t]*\n)+|\s+$/g, '');

/** Licences reconnues dans un texte ; vide si une partie ne l'est pas. */
function reconnaitre(texte) {
  const mots = texte.toLowerCase().replace(/[^a-z0-9]+/g, ' ');
  const a = (...phrases) => phrases.every((phrase) => mots.includes(phrase));
  if (/gnu (lesser |affero )?general public|mozilla public|creative commons|commons clause|all advertising materials|business source/.test(mots)) return [];
  const trouvees = [];
  if (a('permission is hereby granted free of charge', 'the above copyright notice and this permission notice', 'provided as is')) trouvees.push('MIT');
  if (a('permission to use copy modify and or distribute this software for any purpose with or without fee is hereby granted')) {
    trouvees.push(a('provided that the above copyright notice and this permission notice appear in all copies') ? 'ISC' : '0BSD');
  }
  if (a('redistributions of source code must retain', 'redistributions in binary form must reproduce')) {
    trouvees.push(/neither the names? of|names? of .{0,80} may not be used to endorse/.test(mots) ? 'BSD-3-Clause' : 'BSD-2-Clause');
  }
  if (a('apache license version 2 0 january 2004', 'end of terms and conditions')) trouvees.push('Apache-2.0');
  if (a('sil open font license version 1 1', 'permission is hereby granted free of charge to any person obtaining a copy of the font software')) trouvees.push('OFL-1.1');
  return trouvees;
}

/** Une vraie mention, ni la phrase « copyright notice », ni l'alinéa « (c) » ou le modèle à remplir de la licence Apache. */
const aUneMention = (texte) => /^\W*(?:copyright\s*(?:\(c\)|©)\s*(?!\[yyyy)\S|(?:copyright|\(c\)|©)\s*\d{4})/im.test(texte);

/** Code embarqué : ses commentaires peuvent citer un auteur ou une licence, que l'export retire. */
const CODE = /\.[cm]?[jt]sx?$/;
const MENTION = /copyright\b(?!\s+(?:notice|holders?|owners?)\b)|©\s*[\p{L}\d]|\(c\)\s*\d{4}/iu;
const LICENCE_CITEE = /licen[sc]ed under|released under|SPDX-License-Identifier|\b(?:MIT|BSD|ISC|Apache)\b.{0,12}licen[sc]e|\((?:MIT|Apache-2\.0)\)/i;
/** « … found in the LICENSE file in the root directory » : la licence du paquet, déjà affichée. */
const RENVOI_A_LA_RACINE = /found in the/i;
/** Ligne sans ses marques de commentaire. */
const nettoyer = (ligne) => ligne.replace(/^[\s/*#]+|\s*\*+\/\s*$|\s+$/g, '').replace(/\s+/g, ' ');
const lireLignes = (chemin) => readFileSync(chemin, 'utf8').split(/\r?\n/).map(nettoyer);
const enMots = (texte) => ` ${texte.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `;
/** Qui est cité : ce qui suit la marque de copyright, sans les années ni la licence. */
const titulaire = (ligne) =>
  enMots(ligne.split(/copyright|\(c\)|©/i).at(-1).split(' -- ')[0].replace(/\b\d{4}\b|\bpresent\b|all rights reserved|\bMIT license\b/gi, ' '));

/** `MIT AND OFL-1.1` ; toute autre écriture est refusée. */
function licencesDeclarees({ license }) {
  if (typeof license !== 'string') return null;
  const ids = license.replace(/^\((.*)\)$/, '$1').split(' AND ');
  return ids.every((id) => ACCEPTEES.includes(id)) ? ids : null;
}

/** Le paquet d'un fichier : le premier dossier parent dont le package.json a un nom et une version. */
function paquetDe(fichier) {
  for (let dossier = posix.dirname(fichier); posix.basename(dossier) !== 'node_modules' && dossier !== '.'; dossier = posix.dirname(dossier)) {
    if (!estFichier(`${dossier}/package.json`)) continue;
    const description = lireJson(`${dossier}/package.json`);
    if (description.name && description.version) return { racine: dossier, description };
  }
  return null;
}

/** Fichiers de node_modules présents dans l'export des deux plateformes. */
function lireExport() {
  const fichiers = new Set();
  const ajouter = (origine, chemin) => {
    if (DE_L_APPLI.test(chemin) && estFichier(chemin)) {
      // Une police copiée dans nos dossiers a aussi un auteur.
      if (POLICE.test(chemin)) signaler(`police inconnue : ${chemin}`);
      return;
    }
    if (chemin.startsWith('node_modules/') && estFichier(chemin)) fichiers.add(chemin);
    else signaler(`${origine} non reconnue : ${JSON.stringify(chemin)}`);
  };
  const fabriques = new Set();
  for (const plateforme of PLATEFORMES) {
    const dossier = `${EXPORT}/_expo/static/js/${plateforme}`;
    const cartes = existsSync(dossier) ? readdirSync(dossier).filter((nom) => nom.endsWith('.map')) : [];
    if (cartes.length === 0) signaler(`carte de source absente pour ${plateforme} : refaire l'export avec --source-maps external --dump-assetmap`);
    for (const nom of cartes) {
      const { sources } = lireJson(`${dossier}/${nom}`);
      if (!Array.isArray(sources) || sources.length === 0) signaler(`carte de source illisible : ${plateforme}`);
      for (const source of sources ?? []) {
        if (FABRIQUES.has(source)) fabriques.add(FABRIQUES.get(source));
        else if (!LISTE_DES_ECRANS.test(source)) ajouter('source', barres(source).replace(/^\//, ''));
      }
    }
  }
  const ressources = `${EXPORT}/assetmap.json`;
  if (!existsSync(ressources)) signaler("carte des ressources absente : refaire l'export avec --source-maps external --dump-assetmap");
  else {
    for (const { httpServerLocation, name, type, files } of Object.values(lireJson(ressources))) {
      const dossier = barres(httpServerLocation).replace(/^\/assets\//, '');
      if (!files?.length) signaler(`ressource non reconnue : ${dossier}/${name}.${type}`);
      for (const fichier of files ?? []) ajouter('ressource', `${dossier}/${posix.basename(barres(fichier))}`);
    }
  }
  return { fichiers: [...fichiers].sort(comparer), fabriques };
}

/** Regroupe les fichiers par paquet, avec tous les fichiers de licence trouvés jusqu'à sa racine. */
function relever(fichiers) {
  const paquets = new Map();
  for (const fichier of fichiers) {
    const trouve = paquetDe(fichier);
    if (!trouve) {
      signaler(`fichier sans paquet : ${fichier}`);
      continue;
    }
    const { racine, description } = trouve;
    if (!paquets.has(racine)) paquets.set(racine, { racine, description, embarques: [], licences: new Set() });
    const paquet = paquets.get(racine);
    paquet.embarques.push(fichier.slice(racine.length + 1));
    for (let dossier = posix.dirname(fichier); ; dossier = posix.dirname(dossier)) {
      for (const nom of readdirSync(dossier)) {
        if (FICHIER_LICENCE.test(nom) && !/\.(js|ts|json|map)$/i.test(nom) && estFichier(`${dossier}/${nom}`)) {
          paquet.licences.add(`${dossier}/${nom}`.slice(racine.length + 1));
        }
      }
      if (dossier === racine) break;
    }
  }
  return [...paquets.values()];
}

function produire() {
  const complements = lireJson(COMPLEMENTS);
  const { fichiers, fabriques } = lireExport();
  const paquets = relever(fichiers);
  const textes = {};
  const garderTexte = (brut) => {
    const texte = normaliser(brut);
    const id = createHash('sha256').update(texte).digest('hex').slice(0, 12);
    textes[id] = texte;
    return id;
  };
  const nommer = ({ name, version }) => `${name} ${version}`;
  const trouver = (nom) => paquets.filter(({ description }) => description.name === nom);
  /** Le paquet visé par un complément, dans la version pour laquelle il a été écrit. */
  const viser = ({ paquet: nom, version }) => {
    const candidats = trouver(nom);
    const vise = candidats.find(({ description }) => description.version === version);
    if (candidats.length === 0) signaler(`complément inutile : ${nom} n'est plus dans l'export`);
    else if (!vise) signaler(`complément de mauvaise version : ${nom} ${version}, installé ${candidats.map(({ description }) => description.version).join(', ')}`);
    return vise;
  };
  /** Lignes de l'auteur (lues dans le fichier, puis à la source), suivies du texte complet de sa licence. */
  const texteDuComplement = (complement) => {
    const { mention = [], auteur = [], paquet, licence } = complement;
    const type = licence === undefined ? undefined : complements.textes_types[licence]?.join('\n');
    if (licence !== undefined && type === undefined) signaler(`complément de ${paquet} : aucun texte pour la licence ${licence}`);
    return [mention.join('\n'), auteur.join('\n'), type ?? corpsDuComplement(complement)].filter(Boolean).join('\n\n') || undefined;
  };
  const corpsDuComplement = ({ paquet, texte, copie_de: copie }) => {
    if (texte !== undefined) return texte.join('\n');
    if (copie === undefined) return undefined;
    const fichier = `node_modules/${copie.paquet}/${copie.fichier}`;
    if (!estFichier(fichier)) return void signaler(`complément de ${paquet} : ${fichier} introuvable`);
    const { version } = lireJson(`node_modules/${copie.paquet}/package.json`);
    if (version !== copie.version) signaler(`complément de mauvaise version : ${paquet} reprend ${copie.paquet} ${copie.version}, installé ${version}`);
    return readFileSync(fichier, 'utf8');
  };
  for (const { source, lu_le: luLe, nom, paquet } of [...complements.paquets, ...complements.polices]) {
    if (!/^https:\/\//.test(source ?? '') || !/^\d{4}-\d\d-\d\d$/.test(luLe ?? '')) signaler(`complément sans source ou sans date : ${nom ?? paquet}`);
  }
  for (const nom of fabriques) if (trouver(nom).length === 0) signaler(`module fabriqué par ${nom}, absent de l'export`);

  // Polices : chaque fichier embarqué est reconnu à son empreinte.
  const policesParPaquet = new Map();
  const polices = complements.polices.flatMap((police) => {
    const vise = viser(police);
    if (!vise) return [];
    const connues = policesParPaquet.get(vise) ?? policesParPaquet.set(vise, { fichiers: new Set(), licences: [], textes: new Set() }).get(vise);
    for (const [fichier, empreinte] of Object.entries(police.fichiers)) {
      if (!vise.embarques.includes(fichier)) signaler(`complément inutile : la police ${fichier} n'est plus dans l'export`);
      else if (createHash('sha256').update(readFileSync(`${vise.racine}/${fichier}`)).digest('hex') !== empreinte) signaler(`police inconnue : ${fichier} a changé`);
      connues.fichiers.add(fichier);
    }
    connues.licences.push(police.licence);
    const contenus = (police.textes ?? []).map((texte) => texte.join('\n'));
    if (complements.textes_types[police.licence]) contenus.push(complements.textes_types[police.licence].join('\n'));
    if (police.fichier_licence !== undefined) {
      connues.textes.add(police.fichier_licence);
      const chemin = `${vise.racine}/${police.fichier_licence}`;
      if (estFichier(chemin)) contenus.push(readFileSync(chemin, 'utf8'));
      else signaler(`police sans texte : ${police.nom}, ${police.fichier_licence} introuvable`);
    }
    if (!ACCEPTEES.includes(police.licence)) signaler(`licence inconnue : ${police.nom}, ${police.licence}`);
    if (!contenus.some((texte) => reconnaitre(texte).includes(police.licence))) signaler(`police sans texte : ${police.nom}, ${police.licence}`);
    return [entree(police.nom, police.version_police ?? police.version, [police.licence], contenus, police.sans_copyright)];
  });

  function entree(nom, version, licences, contenus, sansCopyright = false) {
    const mention = contenus.some((texte) => aUneMention(normaliser(texte)));
    if (!mention && !sansCopyright) signaler(`mention de copyright absente : ${nom} ${version}`);
    if (mention && sansCopyright) signaler(`complément inutile : ${nom} donne une mention de copyright`);
    return {
      nom,
      version,
      licences: ACCEPTEES.filter((id) => licences.includes(id)),
      ...(sansCopyright && { sans_copyright: true }),
      textes: [...new Set(contenus.map(garderTexte))],
    };
  }

  /** Code d'un autre auteur, cité en commentaire dans ces fichiers : la phrase doit toujours y être. */
  function controlerExtraits({ racine, embarques }, { paquet, fichiers: vises, mention, repere }) {
    const attendues = (mention ?? [repere]).filter((ligne) => ligne);
    if (attendues.length === 0) signaler(`complément sans mention ni repère : ${paquet}, ${vises.join(', ')}`);
    for (const fichier of vises) {
      if (!embarques.includes(fichier)) {
        signaler(`complément inutile : ${paquet}, ${fichier} n'est plus dans l'export`);
        continue;
      }
      const lignes = new Set(lireLignes(`${racine}/${fichier}`));
      for (const ligne of attendues) if (!lignes.has(nettoyer(ligne))) signaler(`mention changée : ${paquet}, ${fichier} ne contient plus « ${ligne} »`);
    }
  }

  const exceptions = (complements.exceptions ?? []).map((exception) => {
    if (!exception.raison) signaler(`exception sans raison : ${exception.paquet}`);
    return { ...exception, vise: viser(exception), vus: new Set() };
  });
  /** Tout auteur et toute licence cités en commentaire doivent être dans les textes affichés du même paquet. */
  function controlerMentions(paquet, nom, contenus, ajouts) {
    const affiche = enMots(contenus.join('\n'));
    // Phrase repère d'un complément : l'auteur qu'elle cite est affiché, d'après sa source.
    const estRepere = (fichier, ligne) => ajouts.some((c) => c.repere !== undefined && c.fichiers.includes(fichier) && nettoyer(c.repere) === ligne);
    for (const fichier of paquet.embarques.filter((chemin) => CODE.test(chemin))) {
      lireLignes(`${paquet.racine}/${fichier}`).forEach((ligne, i) => {
        const mention = MENTION.test(ligne);
        if (!mention && !LICENCE_CITEE.test(ligne)) return;
        if (affiche.includes(enMots(ligne))) return;
        const qui = mention ? titulaire(ligne) : '';
        if (mention ? qui.trim() !== '' && affiche.includes(qui) : RENVOI_A_LA_RACINE.test(ligne) || estRepere(fichier, ligne)) return;
        const exception = exceptions.find((e) => e.vise === paquet && e.fichiers.includes(fichier) && nettoyer(e.ligne) === ligne);
        if (exception) exception.vus.add(fichier);
        else signaler(`${mention ? 'mention' : 'licence citée'} non affichée : ${nom}, ${fichier}:${i + 1} « ${ligne.slice(0, 160)} »`);
      });
    }
  }

  const complementsDe = new Map();
  for (const complement of complements.paquets) {
    const vise = viser(complement);
    if (!vise) continue;
    const { paquet, dossier, complete, fichiers: vises } = complement;
    if (vises !== undefined) {
      controlerExtraits(vise, complement);
      complementsDe.set(vise, [...(complementsDe.get(vise) ?? []), complement]);
      continue;
    }
    const dedans = (chemin) => dossier === undefined || chemin.startsWith(`${dossier}/`);
    if (!vise.embarques.some(dedans)) signaler(`complément inutile : ${paquet}, ${dossier} n'est plus dans l'export`);
    // « complete » : le fichier de l'auteur cite sa licence sans en donner le texte. Il est gardé, le texte vient à la suite.
    if (complete !== undefined) {
      const chemin = `${vise.racine}/${complete}`;
      if (!vise.licences.has(complete)) signaler(`complément inutile : ${paquet} n'a plus ${complete}`);
      else if (reconnaitre(readFileSync(chemin, 'utf8')).length > 0) signaler(`complément inutile : ${paquet} fournit ${complete}`);
    }
    // Sinon, sans dossier, le complément remplace le fichier de licence de la racine ; avec, celui du code copié.
    const deja = complete === undefined && [...vise.licences].find((chemin) => (dossier === undefined ? !chemin.includes('/') && !NOTICE.test(chemin) : dedans(chemin)));
    if (deja) signaler(`complément inutile : ${paquet} fournit ${deja}`);
    complementsDe.set(vise, [...(complementsDe.get(vise) ?? []), complement]);
  }

  const parNomEtVersion = new Map();
  for (const paquet of paquets) {
    const nom = nommer(paquet.description);
    const connues = policesParPaquet.get(paquet);
    for (const fichier of paquet.embarques) if (POLICE.test(fichier) && !connues?.fichiers.has(fichier)) signaler(`police inconnue : ${nom}, ${fichier}`);
    const declarees = licencesDeclarees(paquet.description);
    if (!declarees) signaler(`licence inconnue : ${nom} déclare ${JSON.stringify(paquet.description.license)}`);

    const contenus = [];
    const licences = [];
    const ajouter = (origine, contenu, sansTexte = false) => {
      if (contenu === undefined) return;
      contenus.push(contenu);
      const reconnues = reconnaitre(contenu);
      if (reconnues.length === 0 && !sansTexte) signaler(`licence inconnue : ${nom}, texte de ${origine}`);
      licences.push(...reconnues);
    };
    // La licence de la racine d'abord, puis celles du code copié dedans.
    const aProfondeur = (chemin) => chemin.split('/').length;
    const lues = [...paquet.licences].filter((chemin) => !connues?.textes.has(chemin));
    lues.sort((a, b) => aProfondeur(a) - aProfondeur(b) || comparer(a, b));
    const ajouts = complementsDe.get(paquet) ?? [];
    const remplace = ({ dossier, complete, fichiers: vises }) => dossier === undefined && complete === undefined && vises === undefined;
    const completes = new Set(ajouts.map(({ complete }) => complete));
    for (const complement of ajouts.filter(remplace)) ajouter('son complément', texteDuComplement(complement));
    for (const chemin of lues) {
      ajouter(chemin, readFileSync(`${paquet.racine}/${chemin}`, 'utf8'), NOTICE.test(posix.basename(chemin)) || completes.has(chemin));
    }
    for (const complement of ajouts.filter((c) => !remplace(c))) ajouter('son complément', texteDuComplement(complement), estExtraitCcBy(complement));

    if (contenus.length === 0) {
      signaler(`paquet sans licence : ${nom}`);
      continue;
    }
    controlerMentions(paquet, nom, contenus, ajouts);
    const manquantes = (declarees ?? []).filter((id) => !licences.includes(id) && !connues?.licences.includes(id));
    if (manquantes.length > 0) signaler(`paquet sans licence : ${nom} déclare ${manquantes.join(', ')}, sans son texte`);
    const nouvelle = entree(paquet.description.name, paquet.description.version, licences, contenus, ajouts.some((c) => c.sans_copyright));
    // Le même paquet installé deux fois dans la même version : une seule entrée, tous ses textes.
    const deja = parNomEtVersion.get(nom);
    if (deja) {
      nouvelle.licences = ACCEPTEES.filter((id) => deja.licences.includes(id) || nouvelle.licences.includes(id));
      nouvelle.textes = [...new Set([...deja.textes, ...nouvelle.textes])];
    }
    parNomEtVersion.set(nom, nouvelle);
  }

  for (const { vise, vus, paquet, fichiers: vises } of exceptions) {
    for (const fichier of vise ? vises : []) if (!vus.has(fichier)) signaler(`exception inutile : ${paquet}, ${fichier}`);
  }

  const parNom = (a, b) => comparer(a.nom.toLowerCase(), b.nom.toLowerCase()) || comparer(a.nom, b.nom) || comparer(a.version, b.version);
  return {
    natif: complements.natif,
    police_icones: polices.sort(parNom),
    bibliotheques: [...parNomEtVersion.values()].sort(parNom),
    textes: Object.fromEntries(Object.entries(textes).sort(([a], [b]) => comparer(a, b))),
  };
}

const commande = process.argv[2];
if (!['ecrire', 'verifier', 'publication'].includes(commande)) {
  console.error('Commande attendue : ecrire, verifier ou publication.');
  process.exit(2);
}
const resultat = produire();
const contenu = `${JSON.stringify(resultat, null, 2)}\n`;
if (commande !== 'ecrire') {
  const versionne = existsSync(RESULTAT) ? readFileSync(RESULTAT, 'utf8').replace(/\r\n/g, '\n') : '';
  // Inutile de le dire en plus d'une autre erreur : le résultat serait incomplet.
  if (erreurs.length === 0 && versionne !== contenu) signaler(`${RESULTAT} périmé : lancer npm run licences`);
}
if (commande === 'publication' && resultat.natif?.android?.etat !== 'releve') {
  signaler('parties natives Android non relevées (054b) : ne donner aucun APK ni AAB, à personne');
}
if (erreurs.length > 0) {
  console.error(`Licences : ${erreurs.length} erreur(s).\n${[...new Set(erreurs)].map((erreur) => `- ${erreur}`).join('\n')}`);
  process.exit(1);
}
if (commande === 'ecrire') writeFileSync(RESULTAT, contenu);
console.log(`Licences : ${resultat.police_icones.length} police(s), ${resultat.bibliotheques.length} bibliothèques, ${Object.keys(resultat.textes).length} textes.`);
