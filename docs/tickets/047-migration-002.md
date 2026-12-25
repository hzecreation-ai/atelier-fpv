# 047 — Migration 002 et format de sauvegarde v2

- Taille : S — Écran : non — US : CAL-3, QUAD-1, BAT-1, SAV-1, SAV-2
- Dépend de : 009, 011. **À passer avant 046, 048 et 024.**
- Branche : `feature/047-migration-002`
- Statut : **en revue** (2026-12-25)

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
- **Non vérifié sur appareil** : à faire, une base déjà remplie avec la version précédente doit s'ouvrir après la mise à jour.
