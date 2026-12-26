# 031c — Écran Sauvegarde et export

- Taille : S — Écran : oui — US : SAV-1
- Dépend de : 031a, 012. Suite : 031d (import), 032 (rappel).
- Branche : `feature/031c-ecran-sauvegarde`
- Statut : **terminé** (2026-12-26), revue + QA verte, captures validées par le porteur — **Non vérifié sur appareil**

Règles, textes et critères : fiche parent `031-exporter-importer.md`, qui fait foi. Maquette : `docs/design/maquettes-031-033.md`.

## Réalisation
- **Plus** : ligne « Sauvegarde », avec la date courte si une sauvegarde est notée.
- **Écran Sauvegarde** : dernière sauvegarde, « Sauvegarder mes données », puis la liste des manques s'il y en a, le partage du téléphone, et « Ton fichier est bien arrivé ? ».
- **Date** : notée seulement après « Oui, il est enregistré », avec la date de création du fichier (D32).
- **Fichier effacé** en quittant l'écran, même si la préparation finit après le départ ; déjà partagé, il garde son délai d'une heure. Restes d'un arrêt brutal effacés au démarrage.
- **Caché** en version diffusée (fonction `sauvegarde`), jusqu'au 031d.

Nouveaux fichiers : `app/(onglets)/plus/sauvegarde.tsx`, `src/ui/sauvegarde/`, `src/sauvegarde/manques.ts` et trois fichiers de tests (`docs/tests.md`).

Fichiers communs modifiés :
- `Bouton` : état `enCours`, désactivé sans raison écrite.
- `Confirmation` : « Annuler » devient facultatif ; le texte seul est centré.
- `nombres.ts` : date longue et date courte.
- `fichiers.ts` : `preparer` rend aussi le nom du fichier. Dépôt `sauvegarde` : `estVide()`.
- `fonctions.ts`, `app/_layout.tsx`, `plus/_layout.tsx`, `plus/index.tsx`, `fr.json`.

## Choix à connaître
1. La question « bien arrivé ? » est posée dès l'ouverture du partage : le pilote la trouve à son retour, même si le téléphone ne répond pas.
2. Section Import et rappel absents : 031d et 032. Sans date notée, la ligne de Plus n'affiche rien à droite (« À faire » vient avec le 032).
3. Manques : une ligne par sorte de perte et par élément (maquette §5). Élément écarté en entier : une seule ligne.
4. Photos : le 021 les ajoutera. D'ici là, une photo notée dans la base sort dans les manques.

## Textes ajoutés
Absents de la maquette, acceptés ou rédigés par le PO le 2026-12-26.

| Clé | Où | Texte exact |
|---|---|---|
| `sauvegarde.deja_en_cours` | sous le bouton | Une sauvegarde ou un import est déjà en cours. Attends un instant, puis réessaie. Si ça recommence, ferme complètement l'appli et rouvre-la. |
| `sauvegarde.export.repartage_impossible` | « Ton fichier est bien arrivé ? » | Ton téléphone n'arrive pas à rouvrir le partage. Vérifie si ton fichier est déjà arrivé, ou réessaie. |
| `sauvegarde.export.date_non_notee` | même page | La date de cette sauvegarde n'a pas pu être notée. Ton fichier n'a pas changé. Réessaie. |

## Corrections du PO (2026-12-26)
- [x] Date impossible à noter : son texte, la question reste affichée et « Oui, il est enregistré » redevient actif.
- [x] Quad qui perd deux pièces et sa photo : deux lignes, pièces puis photo.
- [x] Batterie qui perd trois cycles, une mesure et `chargee_depuis` : deux lignes, historique puis mesures.
- [x] Batterie écartée avec ses cycles et ses mesures : une ligne.

## Vérifications
- Contre-épreuves : 10 défauts introduits un par un (date notée sans « Oui », partage avant la liste, fichier non effacé, double appui…), tous détectés.
- Captures web, avec un partage simulé : nuit et terrain, 412, 360 et 320 de large, police × 2 en 412 et 320. Pas de texte coupé dans l'écran, zones tactiles d'au moins 48. En police × 2, « Batteries » et « Atelier » sont abrégés dans la barre d'onglets (existant), et le titre « Sauvegarde » se coupe en fin de mot à 320.
- `develop` intégré, puis suite complète : 115 suites, 5 063 tests réussis ; types, lint, export Android + iOS et expo-doctor verts. Captures faites avant cette intégration.
- Après les corrections du PO : 115 suites, 5 069 tests réussis ; types et lint verts. Captures non refaites : la mise en page ne change pas, et les pertes montrées non plus.

## À essayer sur le Galaxy S25 Ultra
1. Plus, Sauvegarde, « Sauvegarder mes données » : vers les fichiers du téléphone, puis vers un cloud. Ouvrir chaque fichier.
2. Pareil en mode avion, vers les fichiers du téléphone.
3. Ouvrir le partage et l'annuler : la question est posée, la date ne change pas.
4. « Partager à nouveau », puis « Oui » : la date du jour apparaît, ici et dans Plus.
5. Retour du téléphone sur la question : retour à l'écran Sauvegarde, date inchangée.
6. Police au maximum.

## Revue + QA (2026-12-26)
**Verdict : vert**, après une correction d'une ligne faite dans la passe. Portée : `d21c72d`, le complément `05c8fbe`, et `develop` avec le 041-10.

### Corrigé dans la passe
- **D1** : la liste des manques gardait le défilement de la page d'avant (même titre, donc même clé). En police agrandie, « À vérifier » et « elle est incomplète » pouvaient être hors écran à l'arrivée. La page a maintenant sa propre clé.

### Vérifié
- **Date** : notée seulement après « Oui ». Inchangée après « Je vérifierai plus tard », « Fermer », le retour du téléphone, un changement d'onglet, un partage en échec ou une réponse tardive du partage.
- **Départs** : pendant la préparation, rien n'est partagé et le fichier est effacé, même si l'écran est rouvert avant la fin. Pendant le partage, le fichier est gardé, et un nouvel export prend un autre fichier. Sur la liste des manques, le fichier jamais partagé est effacé.
- **Double appui** sur les trois boutons : un fichier, un partage, une confirmation.
- **Manques** : toujours avant le partage. Règle du PO du 2026-12-26 respectée. Date future : « date à vérifier ».
- **Fichiers communs** : ajouts facultatifs seulement (`enCours`, `annuler` facultatif, deux formats de date). Le centrage de `Confirmation` ne change rien quand « Annuler » est là : il remplit déjà la hauteur. Au démarrage, `nettoyer` ne lève pas d'erreur et n'agit pas pendant une opération.
- **Version diffusée** : ni ligne, ni écran, même par son adresse.
- **Captures** relues (nuit, terrain, 320 à 412, police × 2) : conformes à la maquette. Elles datent d'avant D1 et le complément.
- **117 suites, 5 175 tests verts**, dont 12 ajoutés (`tests/ui/sauvegarde-revue.test.tsx`) ; types, lint, export Android et iOS, `expo-doctor` 20/20. **8 contre-épreuves sur 8** détectées, code restauré.

### Remarque mineure, non bloquante
- **M1** : « Sauvegarde » se coupe à 320 en police × 2, car le mot fait environ 302 de large pour 280 disponibles. Correction simple : ajouter `titre: 1.8` à `AGRANDISSEMENT_MAX` (`src/ui/theme/jetons.ts`), soit environ 272. Elle touche tous les titres de l'appli, au-delà de 180 % seulement : à décider à part, avec des captures. Elle servirait aussi à « Importer cette sauvegarde ? » (031d).

### Non vérifié
- **Sur appareil** : partage réel, annulation, mode avion, bouton retour, police au maximum (liste ci-dessus).
- iPhone : aucun essai.
