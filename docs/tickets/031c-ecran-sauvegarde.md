# 031c — Écran Sauvegarde et export

- Taille : S — Écran : oui — US : SAV-1
- Dépend de : 031a, 012. Suite : 031d (import), 032 (rappel).
- Branche : `feature/031c-ecran-sauvegarde`
- Statut : **en revue** (2026-12-26) — **Non vérifié sur appareil**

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
3. Une ligne par batterie, quad ou build, comme au §5 de la maquette : si un quad perd des pièces **et** sa photo, seules les pièces sont citées.
4. Photos : le 021 les ajoutera. D'ici là, une photo notée dans la base sort dans les manques.

## Textes à relire par le PO
| Clé | Texte | Origine |
|---|---|---|
| `sauvegarde.deja_en_cours` | Une sauvegarde ou un import est déjà en cours. Attends un instant, puis réessaie. Si ça recommence, ferme complètement l'appli et rouvre-la. | proposé, absent de la maquette |
| `sauvegarde.export.repartage_impossible` | Ton téléphone n'arrive pas à rouvrir le partage. Vérifie si ton fichier est déjà arrivé, ou réessaie. | proposé, absent de la maquette |
| `commun.erreur_enregistrement` | texte existant (« Tes saisies sont toujours là ») | réutilisé si la date ne peut pas être notée ; aucune saisie sur cet écran |

## Vérifications
- Contre-épreuves : 10 défauts introduits un par un (date notée sans « Oui », partage avant la liste, fichier non effacé, double appui…), tous détectés.
- Captures web, avec un partage simulé : nuit et terrain, 412, 360 et 320 de large, police × 2 en 412 et 320. Pas de texte coupé dans l'écran, zones tactiles d'au moins 48. En police × 2, « Batteries » et « Atelier » sont abrégés dans la barre d'onglets (existant), et le titre « Sauvegarde » se coupe en fin de mot à 320.
- `develop` intégré, puis suite complète : 115 suites, 5 063 tests réussis ; types, lint, export Android + iOS et expo-doctor verts. Captures faites avant cette intégration.

## À essayer sur le Galaxy S25 Ultra
1. Plus, Sauvegarde, « Sauvegarder mes données » : vers les fichiers du téléphone, puis vers un cloud. Ouvrir chaque fichier.
2. Pareil en mode avion, vers les fichiers du téléphone.
3. Ouvrir le partage et l'annuler : la question est posée, la date ne change pas.
4. « Partager à nouveau », puis « Oui » : la date du jour apparaît, ici et dans Plus.
5. Retour du téléphone sur la question : retour à l'écran Sauvegarde, date inchangée.
6. Police au maximum.
