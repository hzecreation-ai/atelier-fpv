# 031d — Écran d'import d'une sauvegarde

- Taille : M — Écran : oui — US : SAV-2
- Dépend de : 031b, 031c. Réuni avec 047, 049, BUG-013 et BUG-014. Suite : 032 (rappel), 021 (photos).
- Branche : `feature/031d-importer`
- Statut : **terminé** (2026-12-26), revue + QA verte, fusion acceptée par le porteur — **Résultat de l'essai sur Galaxy S25 non précisé** : critères d'appareil encore ouverts

Règles et critères : fiche parent `031-exporter-importer.md`, qui fait foi. Maquette : `docs/design/maquettes-031-033.md` §4, §5 et §7.3. Fusion prudente : `031b-comparaison-import.md`, inchangée.

## Réalisation
- **Écran Sauvegarde** : section « Changer de téléphone ». L'import devient le bouton principal s'il n'y a rien à sauvegarder.
- **Page d'import**, `/sauvegarde/importer`, hors des onglets : refus, confirmation, import, échec, bilan.
- **Rien n'est écrit avant « Importer »** : le fichier est lu, trié et comparé en mémoire seulement. `useImport.ts` est le seul endroit qui remplace les données, par `importerSauvegarde`.
- **Pendant l'import** : ni bouton, ni retour, ni onglets. Si la page disparaît quand même, l'import va au bout et ses suites sont faites.
- **Après réussite seulement** : brouillons de pièce effacés, rappels replanifiés.
- **« Sauvegarder d'abord ce téléphone »** : les pages d'export du 031c, puis retour à la confirmation, sur le même fichier.
- **Contenu du fichier** : jamais exécuté. Noms limités à 100 caractères, sur une ligne, sans caractère invisible qui change le sens de lecture ; longues listes affichées par 200 lignes au plus par appui.
- **Caché en version diffusée** : ligne, écran et page d'import. La valeur reste à `false` dans `fonctions.ts` ; la passer à `true` demande l'essai sur appareil et l'accord du porteur.

Aucune bibliothèque ajoutée.

Nouveaux fichiers : `app/sauvegarde/importer.tsx`, `src/sauvegarde/comptes.ts`, `src/rappels/autorisation.ts`, et dans `src/ui/sauvegarde/` les pages, blocs et hooks de l'import.

Fichiers existants modifiés :
- `plus/sauvegarde.tsx` et `ListeManques.tsx` : pages et lignes de l'export sorties dans `Page`, `PagesExport` et `LignesFiletees`, pour servir aux deux parcours. Comportement du 031c inchangé.
- `manques.ts` : un fichier qui répète des milliers de fois le même manque ne bloque plus l'appli.
- `brouillon.ts`, `nombres.ts` (heure), `textes.ts`, `fonctions.ts` (commentaires), `app/_layout.tsx`, `fr.json`.

## Choix à connaître
1. **Base de ce téléphone illisible** : « Importer » seul, car aucune sauvegarde n'est possible. La colonne « Ce téléphone » dit « Donnée manquante », jamais 0.
2. **Seule une saisie de pièce sera perdue** : elle est annoncée, mais « Sauvegarder d'abord » n'est pas proposé, car une sauvegarde ne la contient pas.
3. **Choix d'un autre fichier annulé** depuis la page de refus : retour à l'écran Sauvegarde, sans message (§4.1).
4. **Nombres** : cycles non annulés, pièces non retirées, quads archivés compris, comme dans les pertes.
5. **Deux listes de manques** (abîmés, puis déjà notés) : les deux mêmes au bilan, chacune avec sa limite de dix lignes.
6. **Notifications bloquées** par le téléphone, ou canal coupé : « Ouvrir les réglages » à la place de « Autoriser les notifications », selon la règle du 027. Le 027b peut reprendre `src/rappels/autorisation.ts`.
7. **Photos** : ce téléphone ne sait pas encore les ranger (021). Un fichier qui en contient s'importe, et le bilan dit combien manquent.

## Pas fait
- **Toucher une batterie du bilan pour ouvrir sa fiche** (§4.4) : la fiche batterie n'existe pas encore. À ajouter avec elle.

## Textes
Tous ceux du §7.3 de la maquette, mot pour mot, avec les deux textes corrigés par le PO pour une batterie gonflée absente du fichier.

Accepté par le PO le 2026-12-26 :

| Clé | Où | Texte exact |
|---|---|---|
| `sauvegarde.manque.pieces_quad` | liste des manques, export et import | Quad {nom} : une partie des pièces ou de l'historique. Son poids et son prix peuvent être faux. Ouvre sa fiche et vérifie chaque pièce. |

Acceptés tels quels par le PO le 2026-12-26 : visibles sur la planche validée, mais sans clé ni texte au §7.3.

| Clé | Où | Texte exact |
|---|---|---|
| `sauvegarde.apres.compte.batteries` | bilan, sous le titre | {n} batterie / {n} batteries |
| `sauvegarde.apres.compte.cycles` | à la suite | {n} cycle / {n} cycles |
| `sauvegarde.apres.compte.quads` | à la suite | {n} quad / {n} quads |
| `sauvegarde.apres.compte.builds` | à la suite | {n} build / {n} builds |
| `sauvegarde.apres.compte.pieces` | à la suite | {n} pièce / {n} pièces |
| `sauvegarde.compte.origine` | tableau, police agrandie (« Ce téléphone : 12 ») | {origine} : {nombre} |

`commun.ouvrir_reglages`, « Ouvrir les réglages » : texte déjà rédigé pour le 026, sous la clé que la maquette recommande.

## Défaut connu, à corriger dans un ticket à part
**« Importer cette sauvegarde ? » est coupé au milieu d'un mot** à 320 de large et police × 2, comme « Sauvegarde » (031c, M1). La correction touche tous les titres de l'appli.

Deux détails du même genre, dans toute l'appli : un guillemet peut se séparer de son mot en fin de ligne (« / Bonne »), et le premier du mois s'écrit « 1 mai » ailleurs que sur les écrans de sauvegarde, corrigés ici en « 1er mai ».

## Vérifications
- Suite complète : 124 suites, 5 477 tests. Types, lint, `expo-doctor` et export Android + iOS : verts.
- 15 contre-épreuves dans le code de l'écran, toutes vues par les tests. L'une a fait ajouter un test : base toujours illisible, pilote averti ou non.
- Captures nuit et terrain, à 412, 360 et 320, et en police × 2 : aucun texte de l'import coupé, sauf le titre ci-dessus ; zones tactiles d'au moins 48. Rendu web : le téléphone peut différer.
- **Non vérifié sur appareil** : tout ce qui suit.

Pour tester : `npx jest tests/ui/import-sauvegarde tests/sauvegarde tests/rappels tests/i18n`


## À essayer sur le Galaxy S25 Ultra
1. Sauvegarder, noter une batterie « Gonflée » dans les données d'essai, puis importer ce fichier : elle le reste, avant et après.
2. Importer un fichier rangé dans le téléphone, puis un fichier d'un cloud, puis le même en mode avion.
3. Choisir une photo ou un PDF : « Import impossible ». Annuler le choix : aucun message.
4. « Sauvegarder d'abord ce téléphone » : partage, « Oui », retour à la confirmation avec « Importer » en bouton principal.
5. Bouton et geste de retour : sur la confirmation, retour à Sauvegarde sans rien changer. Pendant l'import, bouton et geste de retour : sans effet. Appli fermée de force pendant l'import : données d'avant intactes.
6. Bilan avec une batterie chargée : « Autoriser les notifications » ouvre la demande du téléphone. Refuser deux fois : « Ouvrir les réglages ».
7. Un gros fichier : durée, et l'appli ne se ferme pas.
8. Police au maximum, nuit et terrain.

## Réponses du PO (2026-12-26)
1. **Textes `sauvegarde.apres.compte.*` et `sauvegarde.compte.origine`** : acceptés tels quels.
2. **Base illisible, « Importer » seul** : accepté. `sauvegarde.perte.inconnue` est complété : il demande d'abord de fermer l'appli, de la rouvrir et de réessayer. Texte exact au §7.3 de la maquette, repris dans `fr.json`.
3. **Seule une saisie de pièce serait perdue** : accepté, sans bouton de sauvegarde.
4. **Écran caché jusqu'à l'essai** : accepté. Conditions dans la fiche 031, « Rendre l'écran visible ».

## Revue + QA (2026-12-26)
**Verdict : vert.** Aucun point bloquant ni important. Reste l'essai sur appareil, avant la PR.

- **Suite complète**, avec `develop` à jour : 137 suites, 6 017 tests verts ; types, lint, export Android et iPhone sans erreur.
- **Rien n'est écrit avant « Importer »** : le remplacement a un seul appel, derrière le bouton.
- **Échec ou page fermée en plein import** : une seule transaction. En panne au milieu, base et brouillons sont identiques à avant.
- **Batterie gonflée ici** : elle le reste, même si elle le devient après la confirmation. L'état est relu dans la transaction.
- **Pertes** : toutes annoncées. L'annonce des cycles perdus n'était testée nulle part à l'écran : test ajouté.
- **Fichiers abîmés, vides, d'une version future ou trop gros** : refusés ou triés, base inchangée.
- **Format 2** : chimie, pièces de la poussée, pesée et quads arrivent tels quels en base, depuis l'écran (test ajouté).
- **031c** : comportement inchangé, ses tests passent sans modification.
- **Espaces insécables** : deux tests comparaient un texte exact. Seules les espaces différaient, ils passent par `enEspacesSimples`. Le code ne coupe aucun texte traduit sur une espace simple.
- **Conseil du nouveau texte** : il tient d'après le code. La connexion à la base n'est gardée qu'en mémoire : rouvrir l'appli en crée une neuve, et chaque choix de fichier relit la base. Non essayé sur une vraie base abîmée.
- **Contre-épreuves** : 9 sur 9 détectées, dont une après l'ajout du test des cycles.

Corrigé en revue (mineur) : une batterie numérotée « B » mettait en gras le « B » de « Batterie » au lieu de « Batterie B » (`TexteNomme.tsx`, une ligne, avec son test).

Non vérifié : les huit essais sur le Galaxy S25 Ultra, dont l'appli fermée de force pendant l'import et un gros fichier. Le titre coupé à 320 en police × 2 reste le défaut connu décrit plus haut.
