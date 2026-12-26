/**
 * BUG-038 : cherche des chemins de poste et le nom de session dans un APK ou un AAB.
 *
 *   node scripts/chemins-apk.mjs <fichier.apk|fichier.aab>
 *
 * Sortie 0 : rien trouvé. 1 : au moins une trace. 2 : fichier illisible ou contrôle impossible.
 * Tous les fichiers de l'archive sont décompressés, archives imbriquées comprises, ainsi que leurs
 * noms et ce qui se trouve hors des fichiers (signature, commentaires). UTF-8 et UTF-16.
 * Le nom de session est lu dans l'environnement et n'est jamais affiché : la sortie est masquée.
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

const echapper = (texte) => texte.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function nomsDeSession() {
  const noms = [env.USERNAME, env.USER, env.LOGNAME, userInfo().username, basename(homedir())];
  const utiles = [...new Set(noms.filter(Boolean).map((nom) => nom.toLowerCase()))];
  if (utiles.length === 0) throw new Error('nom de session introuvable dans l’environnement');
  if (utiles.some((nom) => nom.length < LONGUEUR_NOM)) throw new Error('nom de session trop court pour être cherché');
  return utiles;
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
  const octets = (nom, encodage) => echapper(Buffer.from(nom, encodage).toString('latin1'));
  return [
    ...simples.map(([nom, source]) => ({ nom, regle: new RegExp(source, 'g') })),
    ...simples.map(([nom, source]) => ({ nom: `${nom} (UTF-16)`, regle: new RegExp(large(source), 'g') })),
    ...noms.map((nom) => ({ nom: 'nom de session', regle: new RegExp(octets(nom, 'utf8'), 'gi') })),
    ...noms.map((nom) => ({ nom: 'nom de session (UTF-16)', regle: new RegExp(octets(nom, 'utf16le'), 'gi') })),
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

/** Le chemin autour de la trace, sans les octets nuls de l'UTF-16. */
function extrait(texte, index) {
  const suite = texte.slice(index, index + 400).replace(/([\x20-\x7e])\x00/g, '$1');
  return suite.match(/^[\x20-\x7e]*/)[0].slice(0, 140);
}

function masquer(texte, noms) {
  const sansDossier = texte.replace(/((?:users|home)[\\/]+)[^\\/\s]+/gi, '$1***');
  return noms.reduce((resultat, nom) => resultat.replace(new RegExp(echapper(nom), 'gi'), '***'), sansDossier);
}

/** Code de sortie : voir l'en-tête. */
function lancer(chemin) {
  if (!chemin) {
    console.error('Usage : node scripts/chemins-apk.mjs <fichier.apk|fichier.aab>');
    return 2;
  }
  try {
    const noms = nomsDeSession();
    const { traces, nombre } = controler(readFileSync(chemin), motifs(noms));
    for (const { ou, nom, fois, extrait: autour } of traces) {
      console.error(`${masquer(ou, noms)} : ${nom}, ${fois} fois. ${nom.startsWith('nom') ? '' : masquer(autour, noms)}`.trim());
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
