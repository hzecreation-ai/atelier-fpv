/**
 * Licences des parties natives Android (ticket 054b). Node seul, à lancer à la racine du projet après un build :
 *   npm run licences:android -- --arbre <fichier> --apk <fichier> --travail <dossier> [--cache <dossier>]
 *
 * - `--arbre` et `--apk` : écrits ensemble par `npm run android:construire`. L'empreinte gardée à côté de l'arbre est
 *   contrôlée d'abord ; aucune option ne permet de s'en passer (ticket 063) ;
 * - `--travail` : dossier hors du dépôt où sont gardés les POM et les textes téléchargés (seul moment où le réseau sert) ;
 * - `--cache` : cache Gradle, par défaut celui du profil utilisateur. Lu seulement.
 *
 * Écrit `src/licences/licences-android.json` (affiché) et `scripts/licences-android-releve.json` (contrôlé par
 * `licences:publication`), seulement si rien n'est resté inconnu. Compléments : `scripts/licences-android-complements.json`.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, resolve, toNamespacedPath } from 'node:path';
import { pathToFileURL } from 'node:url';
import { inflateRawSync } from 'node:zlib';

import { erreurDuLien } from './lien-apk.mjs';
import { aUneMention, comparer, nettoyer, normaliser, parNom, reconnaitre } from './licences-textes.mjs';

const RESULTAT = 'src/licences/licences-android.json';
const RELEVE = 'scripts/licences-android-releve.json';
const COMPLEMENTS = 'scripts/licences-android-complements.json';
const DEPOTS = ['https://dl.google.com/android/maven2', 'https://repo1.maven.org/maven2'];
/** Conditions propres à Google : ce ne sont pas des licences libres. */
const GOOGLE = 'LicenseRef-Google';
/** Ordre d'affichage des licences d'une ligne. Toute autre est refusée. */
const ACCEPTEES = [
  GOOGLE, 'MIT', 'ISC', 'BSD-2-Clause', 'BSD-3-Clause', '0BSD', 'Apache-2.0', 'Apache-2.0 WITH LLVM-exception',
  'BSL-1.0', 'Zlib', 'IJG', 'dtoa', 'Unlicense', 'blessing',
];
/** Celles que `reconnaitre` sait lire ; les autres sont lues à la main et gardées par leur empreinte. */
const RECONNUES = ['MIT', 'ISC', 'BSD-2-Clause', 'BSD-3-Clause', '0BSD', 'Apache-2.0'];
/** Ce qu'un POM déclare (nom, puis adresse), et les identifiants qui le satisfont. */
const DECLAREES = [
  [/ml kit terms of service|android software development kit license/i, [GOOGLE]],
  [/apache/i, ['Apache-2.0']],
  [/\bmit\b/i, ['MIT']],
  [/bsd/i, ['BSD-2-Clause', 'BSD-3-Clause']],
];
const TEXTE_LICENCE = /(^|\/)(licen[sc]e|notice|copying)[^/]*$/i;
const TIERS = 'third_party_licenses';

const lireJson = (chemin) => JSON.parse(readFileSync(chemin, 'utf8'));
const empreinteDe = (contenu) => createHash('sha256').update(contenu).digest('hex');
const enFichier = (objet) => `${JSON.stringify(objet, null, 2)}\n`;

/** Fichiers d'une archive ZIP (AAR, JAR, APK) : nom, puis lecture à la demande. */
function lireZip(octets) {
  let fin = octets.length - 22;
  while (fin >= 0 && octets.readUInt32LE(fin) !== 0x06054b50) fin -= 1;
  if (fin < 0) throw new Error('archive illisible');
  const fichiers = new Map();
  for (let i = octets.readUInt16LE(fin + 10), p = octets.readUInt32LE(fin + 16); i > 0; i -= 1) {
    const [methode, taille, nom, extra, commentaire, debut] = [
      octets.readUInt16LE(p + 10), octets.readUInt32LE(p + 20), octets.readUInt16LE(p + 28), octets.readUInt16LE(p + 30),
      octets.readUInt16LE(p + 32), octets.readUInt32LE(p + 42),
    ];
    fichiers.set(octets.toString('utf8', p + 46, p + 46 + nom), () => {
      const donnees = debut + 30 + octets.readUInt16LE(debut + 26) + octets.readUInt16LE(debut + 28);
      const contenu = octets.subarray(donnees, donnees + taille);
      return methode === 0 ? contenu : inflateRawSync(contenu);
    });
    p += 46 + nom + extra + commentaire;
  }
  return fichiers;
}

/** Fichiers de l'APK écrits ou réécrits par la construction elle-même : ils ne disent rien d'un module. */
const DE_LA_CONSTRUCTION =
  /^(res|lib|assets)\/|^(AndroidManifest\.xml|kotlin-tooling-metadata\.json)$|\.(dex|arsc|kotlin_module)$|^META-INF\/(services|com\/android\/build)\/|^META-INF\/version-control-info/;
/** Fichiers où un module écrit son nom et sa version : `META-INF/*.version` (AndroidX), `*.properties` (Google). */
const MARQUEUR = /^META-INF\/[^/]+\.version$|^[^/]+\.properties$/;

/** Numéro de construction d'une bibliothèque native, gardé quand ses symboles sont retirés. `undefined` si elle n'en a pas. */
function numeroDuSo(octets) {
  for (let i = octets.indexOf('GNU\0'); i >= 12; i = octets.indexOf('GNU\0', i + 1)) {
    if (octets.readUInt32LE(i - 4) === 3 && octets.readUInt32LE(i - 12) === 4) return octets.toString('hex', i + 4, i + 4 + octets.readUInt32LE(i - 8));
  }
  return undefined;
}

/** Dossiers Java des classes d'un fichier DEX. Une classe renommée par R8 perd le sien ; `R` est écrite par la construction. */
function dossiersDuDex(dex) {
  const [chaines, types, nombre, classes] = [60, 68, 96, 100].map((ou) => dex.readUInt32LE(ou));
  const dossiers = new Set();
  for (let i = 0; i < nombre; i += 1) {
    let p = dex.readUInt32LE(chaines + 4 * dex.readUInt32LE(types + 4 * dex.readUInt32LE(classes + 32 * i)));
    while (dex[p] & 0x80) p += 1; // longueur, sur un à cinq octets
    const nom = dex.toString('utf8', p + 2, dex.indexOf(0, p) - 1);
    if (nom.includes('/') && !/\/R(\$|$)/.test(nom)) dossiers.add(nom.slice(0, nom.lastIndexOf('/')));
  }
  return dossiers;
}

/** Paquets npm qui ont une partie Android : dossier (y compris sous un autre paquet), nom et version installée. */
export function paquetsNatifs(dossier = 'node_modules') {
  if (!existsSync(dossier)) return [];
  const noms = readdirSync(dossier).flatMap((nom) => (nom.startsWith('@') ? readdirSync(`${dossier}/${nom}`).map((n) => `${nom}/${n}`) : [nom]));
  return noms.sort(comparer).flatMap((nom) => {
    const racine = `${dossier}/${nom}`;
    if (!existsSync(`${racine}/package.json`)) return [];
    const expo = `${racine}/expo-module.config.json`;
    const natif =
      nom === 'react-native' || ['build.gradle', 'build.gradle.kts'].some((f) => existsSync(`${racine}/android/${f}`)) ||
      (existsSync(expo) && lireJson(expo).platforms?.includes('android'));
    return [...(natif ? [{ racine, nom, version: lireJson(`${racine}/package.json`).version }] : []), ...paquetsNatifs(`${racine}/node_modules`)];
  });
}
const versionsDe = (natifs) => Object.fromEntries(natifs.map(({ racine, version }) => [racine.replace(/^node_modules\//, ''), version]));

/** Erreurs qui interdisent de donner un APK ou un AAB : relevé absent, retouché, ou fait avant un changement. */
export function controlerReleve({ bibliotheques }) {
  if (!existsSync(RELEVE) || !existsSync(RESULTAT) || lireJson(RELEVE).etat !== 'releve') {
    return ['parties natives Android non relevées (054b) : ne donner aucun APK ni AAB, à personne'];
  }
  const releve = lireJson(RELEVE);
  const contenu = readFileSync(RESULTAT, 'utf8').replace(/\r\n/g, '\n');
  const erreurs = [];
  if (empreinteDe(contenu) !== releve.empreinte) erreurs.push(`${RESULTAT} ne vient pas du dernier relevé : le refaire`);
  const natifs = paquetsNatifs();
  const installes = versionsDe(natifs);
  for (const nom of new Set([...Object.keys(installes), ...Object.keys(releve.paquets)])) {
    const [avant, apres] = [releve.paquets[nom] ?? 'absent', installes[nom] ?? 'absent'];
    if (avant !== apres) erreurs.push(`relevé Android à refaire après un nouveau build : ${nom}, ${avant} au relevé, ${apres} aujourd'hui`);
  }
  const affiches = new Set([...bibliotheques, ...JSON.parse(contenu).android].map(({ nom }) => nom));
  for (const { nom } of natifs) if (!affiches.has(nom)) erreurs.push(`paquet natif sans licence affichée : ${nom}`);
  return erreurs;
}

async function relever({ arbre, apk, travail, cache }) {
  const erreurs = [];
  const signaler = (message) => void erreurs.push(message);
  const complements = lireJson(COMPLEMENTS);

  /** Contenu d'une adresse, téléchargé une seule fois. `undefined` s'il n'existe pas. */
  const telecharger = async (adresse) => {
    const fichier = `${travail}/${empreinteDe(adresse).slice(0, 24)}`;
    if (!existsSync(fichier)) {
      const reponse = await fetch(adresse, { headers: { 'User-Agent': 'curl' } });
      if (reponse.status === 404) return undefined;
      if (!reponse.ok) throw new Error(`${adresse} : réponse ${reponse.status}`);
      mkdirSync(travail, { recursive: true });
      writeFileSync(fichier, Buffer.from(await reponse.arrayBuffer()));
    }
    return readFileSync(fichier);
  };

  /** Texte d'une adresse, ou d'un fichier de `node_modules`. Les serveurs Git de Google l'envoient en base 64. */
  const lireTexte = async (source) => {
    if (!source.startsWith('https://')) return existsSync(`node_modules/${source}`) ? readFileSync(`node_modules/${source}`, 'utf8') : undefined;
    const contenu = (await telecharger(source))?.toString('utf8');
    return source.endsWith('?format=TEXT') && contenu ? Buffer.from(contenu, 'base64').toString('utf8') : contenu;
  };

  // --- Modules de l'arbre -------------------------------------------------------------------------------------------
  const modules = new Set();
  const projets = new Set();
  for (const ligne of readFileSync(arbre, 'utf8').split(/\r?\n/)) {
    // « groupe:nom:demandée -> retenue (*) » ; une contrainte « (c) » n'embarque rien par elle-même.
    const [, coordonnees] = /^[| ]*[+\\]--- (.*)$/.exec(ligne) ?? [];
    if (!coordonnees) continue;
    const projet = /^project :(\S+)/.exec(coordonnees);
    if (projet) projets.add(projet[1]);
    else if (/FAILED/.test(coordonnees)) signaler(`dépendance non résolue : ${coordonnees}`);
    else if (!/\(c\)$/.test(coordonnees)) {
      const [demande, retenue] = coordonnees.replace(/ \([*n]\)$/, '').split(' -> ');
      const [groupe, nom, version] = demande.split(':');
      const finale = retenue?.includes(':') ? retenue : `${groupe}:${nom}:${(retenue ?? version).replace(/^\{.*\} ?/, '')}`;
      if (/^[^:\s]+:[^:\s]+:[^:\s]+$/.test(finale)) modules.add(finale);
      else signaler(`dépendance illisible : ${coordonnees}`);
    }
  }
  if (modules.size === 0) signaler(`aucune dépendance dans ${basename(arbre)}`);

  // Modules d'Expo déjà compilés, livrés dans leur paquet npm.
  const natifs = paquetsNatifs();
  const locaux = new Map();
  const parcourir = (dossier) => {
    for (const nom of readdirSync(dossier)) {
      const chemin = `${dossier}/${nom}`;
      if (statSync(chemin).isDirectory()) parcourir(chemin);
      else if (/\.(pom|aar|jar)$/.test(nom)) locaux.set(nom, chemin);
    }
  };
  for (const { racine } of natifs) if (existsSync(`${racine}/local-maven-repo`)) parcourir(`${racine}/local-maven-repo`);

  const chercher = ([groupe, nom, version], extension) => {
    const dossier = toNamespacedPath(resolve(cache, groupe, nom, version));
    for (const sous of existsSync(dossier) ? readdirSync(dossier) : []) {
      const trouve = readdirSync(resolve(dossier, sous)).find((f) => f.endsWith(extension) && !/-(sources|javadoc)\./.test(f));
      if (trouve) return readFileSync(toNamespacedPath(resolve(dossier, sous, trouve)));
    }
    const local = locaux.get(`${nom}-${version}${extension}`);
    return local && readFileSync(local);
  };
  const lirePom = async (coordonnees) => {
    const [groupe, nom, version] = coordonnees;
    const dansLeCache = chercher(coordonnees, '.pom');
    if (dansLeCache) return dansLeCache.toString('utf8');
    for (const depot of DEPOTS) {
      const contenu = await telecharger(`${depot}/${groupe.replaceAll('.', '/')}/${nom}/${version}/${nom}-${version}.pom`);
      if (contenu) return contenu.toString('utf8');
    }
    return undefined;
  };
  const balise = (xml, nom) => new RegExp(`<${nom}>\\s*([^<]*?)\\s*</${nom}>`).exec(xml)?.[1];
  /** Licences déclarées par le POM, sinon par ses parents. */
  const licencesDuPom = async (coordonnees, profondeur = 0) => {
    const pom = (await lirePom(coordonnees))?.replace(/<!--[^]*?-->/g, '');
    if (pom === undefined) return undefined;
    const bloc = /<licenses>([^]*?)<\/licenses>/.exec(pom)?.[1];
    if (bloc) return [...bloc.matchAll(/<license>([^]*?)<\/license>/g)].map(([, l]) => ({ nom: balise(l, 'name') ?? '', url: balise(l, 'url') ?? '' }));
    const parent = /<parent>([^]*?)<\/parent>/.exec(pom)?.[1];
    if (!parent || profondeur > 5) return [];
    return (await licencesDuPom(['groupId', 'artifactId', 'version'].map((nom) => balise(parent, nom)), profondeur + 1)) ?? [];
  };

  // --- Textes -------------------------------------------------------------------------------------------------------
  const textes = {};
  const garder = (brut, titre) => {
    const texte = normaliser(brut);
    const id = empreinteDe(texte).slice(0, 12);
    textes[id] = texte;
    return { ...(titre && { titre }), id };
  };
  const servis = new Set();
  /** Texte d'un complément : téléchargé ou lu dans un paquet npm, puis comparé aux empreintes des versions lues. */
  const texteDuComplement = async (origine, complement, version) => {
    servis.add(complement);
    const { extrait, empreintes, licence, titre, mention } = complement;
    const source = complement.source.replaceAll('{version}', version);
    const contenu = await lireTexte(source);
    if (contenu === undefined) return void signaler(`texte introuvable : ${origine}, ${source}`);
    let texte = normaliser(contenu);
    if (extrait) {
      const [debut, fin] = [texte.indexOf(extrait[0]), texte.indexOf(extrait[1])];
      if (debut < 0 || fin < debut) return void signaler(`extrait introuvable : ${origine}, ${source}`);
      texte = normaliser(texte.slice(debut, fin + extrait[1].length).split('\n').map((ligne) => ligne.replace(/^\s*(?:\*|\/\/) ?/, '')).join('\n'));
    }
    if (!empreintes?.includes(empreinteDe(texte))) signaler(`texte changé : ${origine}, ${source}, empreinte ${empreinteDe(texte)}`);
    if (licence !== undefined && !ACCEPTEES.includes(licence)) signaler(`licence inconnue : ${origine}, ${licence}`);
    if (RECONNUES.includes(licence) && !reconnaitre(texte).includes(licence)) signaler(`licence inconnue : ${origine}, ${source} n'est pas ${licence}`);
    if (mention) {
      // Mention que l'auteur donne ailleurs que dans son fichier de licence : relue à sa source.
      const [ou, ligne] = mention;
      const lignes = (await lireTexte(ou.replaceAll('{version}', version)))?.split(/\r?\n/).map(nettoyer) ?? [];
      if (!lignes.includes(ligne)) signaler(`mention changée : ${origine}, ${ou} ne contient plus « ${ligne} »`);
      texte = `${ligne}\n\n${texte}`;
    }
    return { licences: licence === undefined ? [] : [licence], ...garder(texte, titre) };
  };

  // --- Bibliothèques Maven ------------------------------------------------------------------------------------------
  const lignes = new Map();
  const vise = (regle, coordonnees) => {
    const [groupe, nom] = coordonnees;
    return regle.endsWith('*') ? `${groupe}:${nom}`.startsWith(regle.slice(0, -1)) : regle === groupe || regle === `${groupe}:${nom}`;
  };
  const soDesModules = new Map();
  /** Ce que les modules de l'arbre mettent dans l'APK : fichier, puis [module, empreinte] ; bibliothèque native, puis son numéro. */
  const fichiersDesModules = new Map();
  const sosDesModules = new Map();
  const dossiersDesModules = new Set();
  const sansBinaire = [];
  for (const module of [...modules].sort(comparer)) {
    const coordonnees = module.split(':');
    const [groupe, nom, version] = coordonnees;
    const octets = chercher(coordonnees, '.aar') ?? chercher(coordonnees, '.jar');
    if (!octets) {
      // Un POM seul (« bom ») ou un renvoi vers « -android » ou « -jvm » n'embarque rien ; un binaire absent du cache, si.
      const pom = await lirePom(coordonnees);
      const renvoi = ['android', 'jvm'].some((suffixe) => modules.has(`${groupe}:${nom}-${suffixe}:${version}`));
      if (!renvoi && balise(pom ?? '', 'packaging') !== 'pom') signaler(`module sans binaire dans le cache : ${module}`);
      sansBinaire.push(module);
      continue;
    }
    const archive = lireZip(octets);
    for (const chemin of archive.keys()) if (/\.so$/.test(chemin) && !/^prefab\//.test(chemin)) soDesModules.set(basename(chemin), module);
    const archives = [archive, ...[...archive].filter(([chemin]) => chemin.endsWith('.jar')).map(([, lire]) => lireZip(lire()))];
    for (const [chemin, lire] of archives.flatMap((a) => [...a])) {
      if (chemin.endsWith('.class')) dossiersDesModules.add(chemin.slice(0, Math.max(0, chemin.lastIndexOf('/'))));
      else if (/^jni\/.*\.so$/.test(chemin)) sosDesModules.set(chemin.replace(/^jni/, 'lib'), { module, numero: numeroDuSo(lire()) });
      else if (!/\/$|\.(jar|so)$/.test(chemin) && !DE_LA_CONSTRUCTION.test(chemin)) {
        if (!fichiersDesModules.has(chemin)) fichiersDesModules.set(chemin, []);
        fichiersDesModules.get(chemin).push([module, empreinteDe(lire())]);
      }
    }
    // Paquet npm : sa ligne est celle du paquet.
    if (locaux.has(`${nom}-${version}.pom`)) continue;

    const declarees = await licencesDuPom(coordonnees);
    if (declarees === undefined) signaler(`POM introuvable : ${module}`);
    const idsDe = (declaree) => DECLAREES.find(([motif]) => motif.test(`${declaree.nom} ${declaree.url}`))?.[1];
    // Une ligne par groupe et par version ; un module sous conditions de Google garde la sienne.
    const cle = declarees?.some((declaree) => idsDe(declaree)?.[0] === GOOGLE) ? module : `${groupe} ${version}`;
    if (!lignes.has(cle)) lignes.set(cle, { groupe, version, modules: [], licences: new Set(), textes: [], regles: new Set() });
    const ligne = lignes.get(cle);
    ligne.modules.push(nom);
    const ajouter = ({ licences: ids = [], ...texte }) => {
      ids.forEach((id) => ligne.licences.add(id));
      if (!ligne.textes.some(({ id }) => id === texte.id)) ligne.textes.push(texte);
    };

    const attendues = (declarees ?? []).map((declaree) => {
      const ids = idsDe(declaree);
      if (!ids) signaler(`licence inconnue : ${module} déclare « ${declaree.nom} » ${declaree.url}`);
      // Conditions de Google : citées avec leur adresse, jamais présentées comme une licence libre.
      if (ids?.[0] === GOOGLE) ajouter({ licences: [GOOGLE], ...garder(`Distributed by Google under its own terms, not under an open source license.\n\n${declaree.nom}\n${declaree.url}`) });
      return ids ?? [];
    });

    // Fichiers LICENSE et NOTICE du module, y compris dans le JAR d'un AAR.
    /** Licence de ce module même : celle d'un autre module du groupe ne vaut pas pour lui. */
    let aSaLicence = attendues.some((ids) => ids.length > 0);
    for (const [chemin, lire] of archives.flatMap((a) => [...a])) {
      if (!TEXTE_LICENCE.test(chemin) || chemin.endsWith('.class')) continue;
      const texte = lire().toString('utf8');
      const licences = reconnaitre(texte);
      aSaLicence ||= licences.length > 0;
      if (licences.length === 0 && !/notice/i.test(basename(chemin))) signaler(`licence inconnue : ${module}, ${chemin}`);
      ajouter({ licences, ...garder(texte) });
    }
    for (const regle of complements.modules.filter((r) => [r.module].flat().some((m) => vise(m, coordonnees)))) {
      servis.add(regle);
      ligne.regles.add(regle);
      for (const complement of regle.textes ?? []) {
        const texte = await texteDuComplement(module, complement, version);
        // Le module fournit déjà ce texte de licence : inutile de le répéter.
        if (texte && (texte.titre || complement.mention || !texte.licences.length || !texte.licences.every((id) => ligne.licences.has(id)))) ajouter(texte);
      }
    }
    // Code d'autres auteurs, déclaré par Google dans ses propres AAR : un nom, puis une partie du second fichier.
    if (archive.has(`${TIERS}.json`)) {
      const contenu = archive.get(`${TIERS}.txt`)();
      for (const [titre, { start, length }] of Object.entries(JSON.parse(archive.get(`${TIERS}.json`)().toString('utf8')))) {
        if (start + length > contenu.length) signaler(`textes de tiers illisibles : ${module}, ${titre}`);
        const { id } = garder(contenu.toString('utf8', start, start + length));
        const deja = ligne.textes.find((texte) => texte.id === id);
        if (!deja) ligne.textes.push({ titre, id });
        else if (deja.titre && !deja.titre.split(', ').includes(titre)) deja.titre += `, ${titre}`;
      }
    }

    // Seule exception : ce module nommé dans les compléments, avec la raison.
    const exception = complements.modules.find((r) => r.licence_absente && [r.module].flat().includes(`${groupe}:${nom}`));
    if (!aSaLicence && !exception) signaler(`module sans licence : ${module}`);
    if (aSaLicence && exception) signaler(`complément inutile : ${module} a maintenant sa licence`);
    if (ligne.licences.size === 0) signaler(`module sans texte de licence : ${module}`);
    for (const ids of attendues) if (ids.length > 0 && !ids.some((id) => ligne.licences.has(id))) signaler(`module sans texte de licence : ${module} déclare ${ids.join(' ou ')}`);
  }

  const entree = (nom, version, licences, contenus, sansCopyrightAdmis) => {
    const mention = contenus.some(({ id }) => aUneMention(textes[id]));
    if (!mention && !sansCopyrightAdmis) signaler(`mention de copyright absente : ${nom} ${version}`);
    return {
      nom,
      version,
      licences: ACCEPTEES.filter((id) => licences.has(id)),
      ...(!mention && !licences.has(GOOGLE) && { sans_copyright: true }),
      textes: contenus.map(({ titre, id }) => ({ ...(titre && { titre }), id })),
    };
  };
  const android = [...lignes.values()].map(({ groupe, version, modules: noms, licences, textes: contenus, regles }) =>
    entree(noms.length === 1 ? `${groupe}:${noms[0]}` : groupe, version, licences, contenus, licences.has(GOOGLE) || [...regles].some((r) => r.sans_copyright)));

  // --- Paquets npm : ceux dont seule la partie native est embarquée, et le code d'autres auteurs dans leur partie Android
  const affiches = new Set(lireJson('src/licences/licences.json').bibliotheques.map(({ nom }) => nom));
  const nomDuProjet = (nom) => nom.replace(/^@/, '').replaceAll('/', '_');
  for (const projet of projets) {
    if (!natifs.some(({ nom }) => [nomDuProjet(nom), nomDuProjet(nom).replace('_', '-')].includes(projet))) signaler(`projet inconnu : ${projet}`);
  }
  for (const { racine, nom, version } of natifs) {
    const contenus = [];
    const licences = new Set();
    const ajouter = ({ licences: ids, ...texte }) => {
      ids.forEach((id) => licences.add(id));
      if (!contenus.some(({ id }) => id === texte.id)) contenus.push(texte);
    };
    if (!affiches.has(nom)) {
      const fichier = readdirSync(racine).find((f) => /^licen[sc]e/i.test(f));
      const texte = fichier && readFileSync(`${racine}/${fichier}`, 'utf8');
      if (texte && reconnaitre(texte).length > 0) ajouter({ licences: reconnaitre(texte), ...garder(texte) });
      else if (!complements.paquets.some((c) => c.paquet === nom && c.fichiers === undefined)) signaler(`paquet sans licence : ${nom}`);
    }
    for (const complement of complements.paquets.filter(({ paquet }) => paquet === nom)) {
      servis.add(complement);
      for (const [fichier, repere] of Object.entries(complement.fichiers ?? {})) {
        const chemin = `${racine}/${fichier}`;
        if (!existsSync(chemin) || !readFileSync(chemin, 'utf8').split(/\r?\n/).some((l) => nettoyer(l) === nettoyer(repere))) signaler(`mention changée : ${nom}, ${fichier} ne contient plus « ${repere} »`);
      }
      for (const c of complement.textes) {
        const texte = await texteDuComplement(nom, c, version);
        if (texte) ajouter(texte);
      }
    }
    if (contenus.length > 0) android.push(entree(affiches.has(nom) ? `${nom} (Android)` : nom, version, licences, contenus, false));
  }

  // --- Code C et C++ compilé dans l'APK -----------------------------------------------------------------------------
  const archive = lireZip(readFileSync(apk));
  const so = new Map([...archive].filter(([chemin]) => /^lib\/[^/]+\/[^/]+\.so$/.test(chemin)).map(([chemin, lire]) => [basename(chemin), lire]));
  if (so.size === 0) signaler(`aucune bibliothèque native dans ${basename(apk)}`);
  for (const nom of so.keys()) if (!soDesModules.has(nom) && !complements.compilees[nom]) signaler(`bibliothèque native inconnue : ${nom}`);
  for (const [nom, paquet] of Object.entries(complements.compilees)) {
    if (!so.has(nom)) signaler(`complément inutile : ${nom} n'est plus dans l'APK`);
    if (paquet !== 'ndk' && !natifs.some((natif) => natif.nom === paquet)) signaler(`complément inutile : ${nom}, ${paquet} n'est plus installé`);
  }

  // --- L'arbre et l'APK viennent-ils du même build ? Tout ce que l'APK laisse voir est comparé, dans les deux sens -----
  const ecart = (message) => signaler(`l'arbre et l'APK ne concordent pas : ${message}`);
  for (const [chemin, lire] of archive) {
    if (DE_LA_CONSTRUCTION.test(chemin)) continue;
    const origines = fichiersDesModules.get(chemin);
    if (!origines) ecart(`aucun module de l'arbre ne contient ${chemin}`);
    else if (!origines.some(([, empreinte]) => empreinte === empreinteDe(lire()))) ecart(`${chemin} n'est pas celui de ${origines[0][0]}`);
  }
  for (const [chemin, origines] of fichiersDesModules) {
    if (MARQUEUR.test(chemin) && !archive.has(chemin)) ecart(`${origines[0][0]} est dans l'arbre, ${chemin} n'est pas dans l'APK`);
  }
  const architectures = new Set([...archive.keys()].map((chemin) => /^lib\/([^/]+)\//.exec(chemin)?.[1]));
  for (const [chemin, { module, numero }] of sosDesModules) {
    if (!architectures.has(chemin.split('/')[1])) continue;
    if (!archive.has(chemin)) ecart(`${module} est dans l'arbre, ${chemin} n'est pas dans l'APK`);
    else if (numeroDuSo(archive.get(chemin)()) !== numero) ecart(`${chemin} n'est pas celle de ${module}`);
  }
  // Classes gardées sous leur nom : leur dossier est celui d'un module, d'un paquet npm, de l'appli ou d'Android.
  const sources = (dossier) =>
    readdirSync(dossier, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? (f.name === 'node_modules' ? [] : sources(`${dossier}/${f.name}`)) : [`${dossier}/${f.name}`]));
  for (const fichier of natifs.flatMap(({ racine }) => (existsSync(`${racine}/android`) ? sources(`${racine}/android`) : []))) {
    const declare = /\.(kt|java)$/.test(fichier) && /^\s*package\s+([\w.]+)/m.exec(readFileSync(fichier, 'utf8'))?.[1];
    if (declare) dossiersDesModules.add(declare.replaceAll('.', '/'));
  }
  dossiersDesModules.add(lireJson('app.json').expo.android.package.replaceAll('.', '/'));
  for (const [chemin, lire] of archive) {
    if (!/^classes\d*\.dex$/.test(chemin)) continue;
    for (const dossier of dossiersDuDex(lire())) {
      if (!dossier.startsWith('android/') && !dossiersDesModules.has(dossier)) ecart(`aucun module de l'arbre ne contient les classes de ${dossier}`);
    }
  }

  const versionsNatives = readFileSync('node_modules/react-native/gradle/libs.versions.toml', 'utf8');
  const lus = new Map();
  const lireSo = (nom) => lus.get(nom) ?? lus.set(nom, so.get(nom)?.().toString('latin1') ?? '').get(nom);
  for (const composant of complements.composants) {
    const { nom, version, preuve, raison, version_react_native: cle } = composant;
    // Des en-têtes seuls ne laissent pas toujours de nom dans le binaire : la raison est alors écrite.
    if (!preuve && !raison) signaler(`complément sans preuve ni raison : ${nom}`);
    const [fichier, motif] = preuve ?? [];
    if (preuve && !new RegExp(motif).test(lireSo(fichier))) signaler(`complément inutile : ${nom}, aucune trace dans ${fichier}`);
    const declaree = cle && new RegExp(`^${cle}\\s*=\\s*"([^"]+)"`, 'm').exec(versionsNatives)?.[1].replaceAll('_', '.');
    if (cle && declaree !== version) signaler(`complément de mauvaise version : ${nom} ${version}, React Native compile ${declaree}`);
    const contenus = [];
    for (const c of composant.textes) {
      const texte = await texteDuComplement(nom, c, version);
      if (texte) contenus.push(texte);
    }
    android.push(entree(nom, version, new Set(contenus.flatMap(({ licences }) => licences)), contenus, composant.sans_copyright));
  }
  // Nom d'un code tiers connu, trouvé ailleurs que prévu.
  for (const [motif, attendu] of Object.entries(complements.traces)) {
    for (const nom of so.keys()) {
      if (new RegExp(motif).test(lireSo(nom)) && !attendu.includes(nom)) signaler(`code tiers inattendu : « ${motif} » dans ${nom}`);
    }
  }

  // Fichiers NOTICE et LICENSE restés dans l'APK : tous repris par une ligne.
  for (const [chemin, lire] of archive) {
    if (TEXTE_LICENCE.test(chemin) && !textes[empreinteDe(normaliser(lire().toString('utf8'))).slice(0, 12)]) signaler(`texte de l'APK non repris : ${chemin}`);
  }
  for (const regle of [...complements.modules, ...complements.paquets]) {
    if (!servis.has(regle)) signaler(`complément inutile : ${[regle.module ?? regle.paquet].flat().join(', ')}`);
    if (!/^\d{4}-\d\d-\d\d$/.test(regle.lu_le ?? '')) signaler(`complément sans date : ${[regle.module ?? regle.paquet].flat().join(', ')}`);
  }

  // Beaucoup de textes ne diffèrent que d'un paragraphe : chaque paragraphe est écrit une seule fois.
  const numeros = new Map();
  const android_ = android.sort(parNom);
  const affichesIci = new Set(android_.flatMap(({ textes: contenus }) => contenus.map(({ id }) => id)));
  const enParagraphes = Object.fromEntries(
    Object.keys(textes).filter((id) => affichesIci.has(id)).sort(comparer).map((id) => [
      id, textes[id].split(/\n(?:[ \t]*\n)+/).map((p) => numeros.get(p) ?? numeros.set(p, numeros.size).get(p)),
    ]),
  );
  const resultat = enFichier({ android: android_, textes: enParagraphes, paragraphes: [...numeros.keys()] });
  return {
    erreurs,
    resultat,
    releve: enFichier({ etat: 'releve', empreinte: empreinteDe(resultat), paquets: versionsDe(natifs), bibliotheques_natives: [...so.keys()].sort(comparer), modules: [...modules].sort(comparer), sans_binaire: sansBinaire }),
    nombre: android_.length,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const options = { cache: `${homedir()}/.gradle/caches/modules-2/files-2.1` };
  for (let i = 2; i < process.argv.length; i += 2) options[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
  if (!options.arbre || !options.apk || !options.travail) {
    console.error('Attendu : --arbre <fichier> --apk <fichier> --travail <dossier> [--cache <dossier>]');
    process.exit(2);
  }
  const erreurDeLien = erreurDuLien(options.arbre, options.apk);
  if (erreurDeLien) {
    console.error(`Licences Android : relevé refusé.\n- ${erreurDeLien}`);
    process.exit(1);
  }
  const { erreurs, resultat, releve, nombre } = await relever(options);
  if (erreurs.length > 0) {
    console.error(`Licences Android : ${erreurs.length} erreur(s).\n${[...new Set(erreurs)].map((erreur) => `- ${erreur}`).join('\n')}`);
    process.exit(1);
  }
  writeFileSync(RESULTAT, resultat);
  writeFileSync(RELEVE, releve);
  console.log(`Licences Android : ${nombre} lignes.`);
}
