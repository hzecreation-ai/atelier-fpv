# 047 — Migration 002 et format de sauvegarde v2

- Taille : S — Écran : non — US : CAL-3, QUAD-1, BAT-1, SAV-1, SAV-2
- Dépend de : 009, 011. **À passer avant 046, 048 et 024.**
- Branche : `feature/047-migration-002`
- Statut : **terminé** (2026-12-26), revue + QA verte. **Vérifié sur Galaxy S25 Ultra** (Expo Go, 2026-12-26) : base remplie avec la version précédente, ouverte après la migration, pièces et builds intacts

## But
Trois tickets à venir ont besoin d'une nouvelle colonne. Une seule migration et un seul nouveau format de sauvegarde, livrés avant eux, évitent trois versions de suite. **Données seules** : rien ne change pour le pilote.

## Dans ce ticket
| Colonne | Contenu | Servira à |
|---|---|---|
| `build.poussee_saisie_pour` | texte : pièces pour lesquelles la poussée a été saisie | 046 |
| `quad.poids_pese_le` | date et heure ISO 8601 UTC de la pesée | 048 et 049 |
| `batterie.chimie` | `lipo`, `lihv` ou `li_ion` (`CHECK`) | 024 |

- Toutes facultatives. `NULL` = inconnu, jamais deviné : une batterie sans type n'est pas une lipo, un quad pesé peut ne pas avoir de date.
- Types et dépôts les lisent et les écrivent comme les autres champs. Aucune règle ne les lit.
- Sauvegarde : `VERSION_FORMAT` passe à 2. La conversion 1 → 2 met les trois à `null`.
- Valeur inconnue ou abîmée dans un fichier : **champ vidé et signalé, ligne gardée**.

Décisions : architecte et PO, 2026-12-25 (type de batterie facultatif et sans choix présélectionné ; date de pesée ajoutée à la même migration).

## Critères d'acceptation (tests)
- [x] Base de version 1 remplie dans toutes les tables, passée en version 2 : rien de perdu, nouvelles colonnes vides.
- [x] Migration interrompue au milieu : la base reste en version 1 avec ses données, puis se met à jour.
- [x] `reference-v1.json`, **inchangé**, s'importe sans aucun manque ; les trois champs sont vides.
- [x] Fichier v1 abîmé : même tri et mêmes manques qu'avant ce ticket.
- [x] `reference-v2.json` : import, puis nouvel export au contenu identique.
- [x] Type de batterie, date de pesée ou contexte de poussée abîmé ou absent : vidé et signalé ; la batterie, le quad et son poids, le build et sa poussée sont gardés.
- [x] Fichier de version 3 : refusé avec `sauvegarde.refus.version_recente`.
- [x] Types, lint, tests, `expo-doctor`, export Android + iOS.

## Hors périmètre
Contexte de la poussée et avis (046) ; annuler, corriger, peser (048 et 049) ; écran et textes du type de batterie (024) ; `chimie` sur une pièce du catalogue et calculs Li-ion (041-14) ; écriture des fichiers sur le téléphone (031a).

## Réalisation (2026-12-25)
- **Base** : `src/donnees/sql/002.ts`, trois `ALTER TABLE` ; la 001 n'est pas touchée. `tables.ts`, `types.ts`, et `CHIMIES_BATTERIE` dans `domaine/modele/batterie.ts`. Aucun dépôt modifié : ils suivent `tables.ts`.
- **Sauvegarde** : `format.ts` (v2) et l'étape 1 de `MIGRATIONS_FORMAT`. Ce qui n'a pas la forme attendue passe tel quel ; `tri.ts` et l'enveloppe le jugent ensuite. Si un fichier v1 contient déjà une de ces colonnes, sa valeur n'est pas écrasée : elle est contrôlée comme les autres.
- **Tests** : `reference-v2.json` (les trois types, une batterie sans type, un quad pesé sans date), `tests/jeux/sauvegardeV1.ts` (résultat attendu d'un fichier v1, écrit sans le code de conversion). `revue-robustesse` abîme maintenant le fichier v2, donc aussi les nouvelles colonnes ; ses valeurs figées restent lues dans le fichier v1.
- **Comparaison avec l'ancien code** (essai non gardé) : 20 000 fichiers v1 abîmés au hasard, 82 857 manques et 107 refus, résultats identiques aux trois nouvelles colonnes près.
- **Contre-épreuves** : 6 modifications du code (contrainte, conversion, format), 6 détectées.
- **Suite complète** (Windows), après fusion de `develop` (4e48243) : types et lint 0 erreur, **91 suites, 4 352 tests verts**, aucun délai dépassé, `expo-doctor` 20/20, export Android et iOS réussi.

### Points d'attention pour la revue
- `ALTER TABLE … ADD COLUMN … CHECK` : essayé avec sql.js et le SQLite de Node, **pas avec celui du téléphone**.
- Une appli restée en version 1 refuse un fichier v2, comme prévu. Aucune n'est diffusée.
- `reference-v2.json` ne doit plus être régénéré une fois ce ticket fusionné.
- La fiche 015 dit encore « le 046 y ajoute une colonne » : c'est maintenant le 047. Non modifiée, le 015 y travaille.
- BAT-1 dans `docs/besoins.md` ne cite pas encore le type de batterie : au PO.
- **Vérifié sur Galaxy S25 Ultra le 2026-12-26** : une base déjà remplie avec la version précédente doit s'ouvrir après la mise à jour.

## Revue + QA (2026-12-25)

**Verdict : vert.** Aucune perte ni valeur changée trouvée. Reste l'essai sur le téléphone, à faire avant la fusion (voir « Non vérifié »).

### Vérifié
| Risque | Résultat |
|---|---|
| Base v1 remplie dans toutes les tables | Sur fichier : chaque valeur, son type, le rang des lignes, les index et les contraintes sont gardés ; les trois colonnes valent `NULL`. Avec valeurs limites : textes vides, très petit et très grand nombre, date illisible, ligne effacée |
| Base et fichier écrits par le **code de `develop`** | Base ouverte et mise à jour sans écart. L'import du fichier v1 donne les mêmes données que la base mise à jour |
| Migration interrompue | Panne avant chacune des 4 commandes, et après chacune des 3 colonnes : version 1 intacte, puis mise à jour réussie |
| Base déjà en v2, base plus récente | v2 : aucune commande exécutée. Plus récente : refusée, rien ne change |
| Ancien code | Refuse le fichier v2 avec `sauvegarde.refus.version_recente`, et une base v2 sans y toucher |
| Fichiers figés | `reference-v1.json` et `sql/001.ts` identiques à `develop` |
| Valeur abîmée | Champ vidé et signalé, ligne gardée, pour les trois colonnes ; une valeur en trop dans un fichier v1 est contrôlée, pas masquée |
| Type de batterie | Jamais deviné : une batterie nommée « LiHV 6S » reste sans type. Aucun code ne lit `NULL` comme une valeur |
| Duplication d'un build | La méthode est dans la branche du 015 : essayée avec ce schéma, elle copie `poussee_saisie_pour`, rempli ou vide, et modifier la copie ne change pas l'original |

### Bloquant, important
Aucun.

### Mineur
1. Cette fiche cite le 048 pour la pesée (dépendance et tableau), mais la branche 048 traite des hélices et la pesée est au 049. Le découpage, lui, ne cite que 046 et 024 : y ajouter le 049.
2. `quads.modifier` peut changer le poids sans la date. Sans effet aujourd'hui, aucun écran ne pèse ; le 049 réserve déjà ces deux champs à la pesée.

### Tests
- Ajouté : `tests/donnees/migration-002-revue.test.ts`, 6 tests sur un vrai fichier. Les essais avec l'ancien code et avec le dépôt du 015 ne sont pas gardés.
- **Contre-épreuves** : 14 modifications (type par défaut ou deviné, contrainte retirée, date inventée, poids arrondi, base ou fichier plus récent accepté, version écrite hors de la transaction, conversion fausse, format trop souple ou trop strict, colonne oubliée), 14 détectées, code restauré. Parmi les fichiers lancés (migrations, contraintes, dépôts, aller-retour, fichiers abîmés), trois ne sont vues que par le nouveau test : type deviné d'après le nom, poids arrondi, version hors transaction.
- Types et lint sans erreur, **92 suites, 4 358 tests verts**, aucun délai dépassé, `expo-doctor` 20/20, export Android et iOS réussi, en parallèle.

### Non vérifié
- **Appareil** : ouvrir la nouvelle version sur une base déjà remplie par la précédente. Le SQLite d'expo-sqlite (3.53.3) n'a pas été exécuté ; essais faits avec sql.js et le SQLite de Node (3.54.1).
- CI non exécutée.
