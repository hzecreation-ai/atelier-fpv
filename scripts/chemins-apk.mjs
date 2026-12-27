/**
 * BUG-038 : cherche des chemins de poste et le nom de session dans un APK ou un AAB.
 *
 *   node scripts/chemins-apk.mjs <fichier.apk|fichier.aab>
 *
 * Sortie 0 : rien trouvé. 1 : au moins une trace. 2 : fichier illisible ou contrôle impossible.
 * Tous les fichiers de l'archive sont décompressés, archives imbriquées comprises, ainsi que leurs
 * noms et ce qui se trouve hors des fichiers (signature, commentaires). UTF-8 et UTF-16.
 * Le nom de session est lu dans l'environnement et n'est jamais affiché : la sortie est masquée.
 * Propre à une personne, il est cherché partout. Courant (`runner`, `root`…) ou trop court, il se
 * trouve dans n'importe quel code : il n'est cherché que dans un chemin de profil.
 */
import { Buffer } from 'node:buffer';
import { readFileSync } from 'node:fs';
import { homedir, userInfo } from 'node:os';
import { basename } from 'node:path';
import process, { argv, env } from 'node:process';
import { crc32, inflateRawSync } from 'node:zlib';

const FIN = 0x06054b50;
const CENTRAL = 0x02014b50;
const LOCAL = 0x04034b50;
/** Un nom plus court se trouverait par hasard dans n'importe quel fichier binaire. */
const LONGUEUR_NOM = 4;
/** Comptes de machines de construction et noms par défaut : ils ne désignent personne. */
const NOMS_COURANTS = new Set(
  (
    'admin administrateur administrator android app appveyor azureuser build builder buildkite circleci codespace container ' +
    'containeradmin debian default docker ec2-user expo gitlab-runner gradle guest jenkins node owner root runner ' +
    'runneradmin service system test tester travis ubuntu user username utilisateur vagrant vscode vsts windows workspace'
  ).split(' '),
);

const echapper = (texte) => texte.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const estCourant = (nom) => nom.length < LONGUEUR_NOM || NOMS_COURANTS.has(nom);

function nomsDeSession() {
  const noms = [env.USERNAME, env.USER, env.LOGNAME, userInfo().username, basename(homedir())];
  const utiles = [...new Set(noms.filter(Boolean).map((nom) => nom.normalize('NFC').toLowerCase()))];
  if (utiles.length === 0) throw new Error('nom de session introuvable dans l’environnement');
  return utiles;
}

/** Un texte dans un encodage, majuscules et minuscules, accents compris, pour des octets lus en latin1. */
function sansCasse(texte, encodage) {
  const octets = (signe) => echapper(Buffer.from(signe, encodage).toString('latin1'));
  // macOS sépare la lettre de son accent (NFD).
  const formes = [...new Set([texte.normalize('NFC'), texte.normalize('NFD')])];
  return `(?:${formes.map((forme) => [...forme].map((signe) => `(?:${octets(signe.toLowerCase())}|${octets(signe.toUpperCase())})`).join('')).join('|')})`;
}

/** Ce qui est cherché pour un nom : le nom seul, ou le dossier de profil qui le porte. */
function motifNom(nom, encodage) {
  const cherche = sansCasse(nom, encodage);
  if (!estCourant(nom)) return cherche;
  const barre = encodage === 'utf8' ? '[\\\\/]+' : '(?:[\\\\/]\\x00)+';
  const profils = ['users', 'home', 'documents and settings'].map((dossier) => sansCasse(dossier, encodage)).join('|');
  return `${barre}(?:${profils})${barre}${cherche}(?![\\w-])`;
}

/** Chaque motif, en UTF-8 puis en UTF-16, à appliquer sur des octets lus en latin1. */
function motifs(noms) {
  const simples = [
    ['C:/Users/', '[A-Za-z]:/+[Uu]sers/'],
    ['C:\\Users\\', '[A-Za-z]:\\\\+[Uu]sers\\\\'],
    ['/Users/', '/Users/'],
    ['/home/', '/home/'],
  ];
  const large = (source) => source.replace(/\[[^\]]+\]|\\.|[^+]/g, '(?:$&\\x00)');
  return [
    ...simples.map(([nom, source]) => ({ nom, regle: new RegExp(source, 'g') })),
    ...simples.map(([nom, source]) => ({ nom: `${nom} (UTF-16)`, regle: new RegExp(large(source), 'g') })),
    ...noms.map((nom) => ({ nom: 'nom de session', regle: new RegExp(motifNom(nom, 'utf8'), 'g') })),
    ...noms.map((nom) => ({ nom: 'nom de session (UTF-16)', regle: new RegExp(motifNom(nom, 'utf16le'), 'g') })),
  ];
}

/** Fichiers d'une archive ZIP, et les octets qui n'appartiennent à aucun fichier. */
function lireArchive(octets) {
  let fin = octets.length - 22;
  while (fin >= 0 && !(octets.readUInt32LE(fin) === FIN && fin + 22 + octets.readUInt16LE(fin + 20) === octets.length)) fin--;
  if (fin < 0) throw new Error('archive ZIP illisible');
  const nombre = octets.readUInt16LE(fin + 10);
  let position = octets.readUInt32LE(fin + 16);
  if (nombre === 0xffff || position === 0xffffffff) throw new Error('archive ZIP64 non prise en charge');

  const fichiers = [];
  const zones = [];
  for (let i = 0; i < nombre; i++) {
    if (octets.readUInt32LE(position) !== CENTRAL) throw new Error('répertoire de l’archive abîmé');
    const methode = octets.readUInt16LE(position + 10);
    const somme = octets.readUInt32LE(position + 16);
    const taille = octets.readUInt32LE(position + 20);
    const longueurNom = octets.readUInt16LE(position + 28);
    const local = octets.readUInt32LE(position + 42);
    const nom = octets.toString('utf8', position + 46, position + 46 + longueurNom);
    if (octets.readUInt32LE(local) !== LOCAL) throw new Error('entrée de l’archive abîmée');
    const debut = local + 30 + octets.readUInt16LE(local + 26) + octets.readUInt16LE(local + 28);
    const brut = octets.subarray(debut, debut + taille);
    if (methode !== 0 && methode !== 8) throw new Error(`compression ${methode} non prise en charge`);
    const contenu = methode === 8 ? inflateRawSync(brut) : brut;
    if (crc32(contenu) !== somme) throw new Error('contenu abîmé dans l’archive');
    fichiers.push({ nom, contenu });
    zones.push([debut, debut + taille]);
    position += 46 + longueurNom + octets.readUInt16LE(position + 30) + octets.readUInt16LE(position + 32);
  }

  const reste = [];
  let curseur = 0;
  for (const [debut, apres] of zones.sort((a, b) => a[0] - b[0])) {
    if (debut > curseur) reste.push(octets.subarray(curseur, debut));
    curseur = Math.max(curseur, apres);
  }
  reste.push(octets.subarray(curseur));
  return { fichiers, reste: Buffer.concat(reste) };
}

function controler(octets, regles, prefixe = '') {
  const { fichiers, reste } = lireArchive(octets);
  const traces = [];
  let nombre = fichiers.length;
  const chercher = (ou, contenu) => {
    const texte = contenu.toString('latin1');
    for (const { nom, regle } of regles) {
      const trouves = [...texte.matchAll(regle)];
      if (trouves.length > 0) traces.push({ ou, nom, fois: trouves.length, extrait: extrait(texte, trouves[0].index) });
    }
  };
  chercher(`${prefixe}(hors des fichiers)`, reste);
  for (const { nom, contenu } of fichiers) {
    chercher(prefixe + nom, contenu);
    if (contenu.length > 22 && contenu.readUInt32LE(0) === LOCAL) {
      const dedans = controler(contenu, regles, `${prefixe}${nom} > `);
      traces.push(...dedans.traces);
      nombre += dedans.nombre;
    }
  }
  return { traces, nombre };
}

/** Le chemin autour de la trace, décodé pour que le nom y soit reconnu et masqué. */
function extrait(texte, index) {
  const octets = Buffer.from(texte.slice(index, index + 800), 'latin1');
  return octets.toString(octets[1] === 0 ? 'utf16le' : 'utf8').match(/^[^\p{C}\ufffd]*/u)[0];
}

/**
 * À faire avant de raccourcir : un nom coupé ne serait plus reconnu. Le dossier de profil d'abord :
 * masquer une session `user` change « Users » et empêcherait de le reconnaître.
 */
function masquer(texte, noms) {
  const sansProfil = texte.normalize('NFC').replace(/((?:users|home)[\\/]+)[^\\/]+/gi, '$1***');
  return noms.reduce((resultat, nom) => resultat.replace(new RegExp(echapper(nom), 'giu'), '***'), sansProfil);
}

/** Code de sortie : voir l'en-tête. */
function lancer(chemin) {
  if (!chemin) {
    console.error('Usage : node scripts/chemins-apk.mjs <fichier.apk|fichier.aab>');
    return 2;
  }
  try {
    const noms = nomsDeSession();
    if (noms.some(estCourant)) console.error('Nom de session courant ou trop court : cherché seulement dans un chemin de profil.');
    const { traces, nombre } = controler(readFileSync(chemin), motifs(noms));
    for (const { ou, nom, fois, extrait: autour } of traces) {
      console.error(`${masquer(ou, noms)} : ${nom}, ${fois} fois. ${nom.startsWith('nom') ? '' : masquer(autour, noms).slice(0, 140)}`.trim());
    }
    console.log(traces.length > 0 ? `ÉCHEC : ${traces.length} trace(s) dans ${nombre} fichiers.` : `Aucune trace dans ${nombre} fichiers.`);
    return traces.length > 0 ? 1 : 0;
  } catch (erreur) {
    // Le message d'une erreur système contient le chemin complet : seul son code est affiché.
    console.error(`Contrôle impossible : ${erreur.code ?? erreur.message}`);
    return 2;
  }
}

// Pas de `process.exit()` : il est déjà resté bloqué sous Windows, une fois le résultat affiché.
process.exitCode = lancer(argv[2]);
