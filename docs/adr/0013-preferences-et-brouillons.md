# ADR 0013 — Préférences du téléphone et brouillons dans le stockage clé-valeur

Date : 2026-12-25 — État : proposé

## Contexte
Trois données appartiennent au téléphone, pas à l'atelier : l'apparence (012), le dernier filtre de taille (013) et la saisie en cours d'une pièce (014, besoins §8). La table `reglage` est exportée en entier : elles n'y ont pas leur place.

## Décision
- **`expo-sqlite/kv-store`** : déjà installé avec `expo-sqlite`, inclus dans Expo Go, lecture synchrone (vérifié le 2026-12-25 sur docs.expo.dev). Il utilise son propre fichier, hors de nos tables : ni migration, ni sauvegarde. C'est le choix déjà fait par le 012.
- **Préférences** : `apparence`, `catalogue.taille`. Valeur absente, inconnue ou illisible : valeur par défaut.
- **Brouillon** : une clé par formulaire, `brouillon.piece.ajout` ou `brouillon.piece.<id>` (pièce modifiée, ou pièce du catalogue corrigée), `brouillon.batterie.ajout` ou `brouillon.batterie.<id>` (024b). Avec la saisie, il garde les valeurs de départ (`depart`, ajouté au 014, facultatif à la lecture) : après une mise à jour du catalogue, seul ce que le pilote avait changé est repris.
  - Contenu : JSON avec un numéro de version et les champs **tels que tapés** (texte brut), pour rendre aussi une saisie incomplète ou fausse.
  - Écrit 300 ms après la dernière frappe, et aussitôt quand l'appli passe en arrière-plan. Un arrêt brutal perd donc au plus 300 ms.
  - Effacé après un enregistrement **réussi**, un abandon confirmé, ou la suppression réussie de la batterie.
  - Contrôlé à la lecture : illisible ou d'une autre version, il est effacé et le formulaire s'ouvre normalement.
  - Un échec d'écriture est sans message : la saisie reste à l'écran.
- Un import (031) efface tous les brouillons, après sa réussite, et les annonce avant : leurs pièces et leurs batteries peuvent ne plus exister. Un nouveau formulaire ajoute sa sorte dans `brouillon.ts` et sa ligne avant l'import. Il ne touche pas aux préférences.

## Options écartées
- **Table `brouillon`** : migration, et une exception à écrire dans l'export.
- **Pièce enregistrée incomplète dans `piece_perso`** : elle apparaîtrait dans les listes et les sauvegardes.
- **AsyncStorage** : une bibliothèque de plus, sans gain.

## Conséquences
- Taille : **S**, faite dans le 014 (un module, son hook et ses tests). Aucune dépendance ajoutée.
- Réutilisable par d'autres formulaires.
- BUG-001 (copie automatique par le système) doit couvrir aussi ce fichier.
