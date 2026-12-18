# ADR 0003 — Stockage local SQLite avec migrations numérotées

Date : 2026-12-18 — État : proposé

## Contexte
Données sur le téléphone uniquement (D4), relations nombreuses (builds, quads, pièces, batteries, cycles), aucune perte en cas de fermeture brutale, évolution prévue en V2.

## Décision
- SQLite via `expo-sqlite`, mode WAL, transactions pour les opérations multi-lignes.
- Migrations SQL numérotées, version dans `PRAGMA user_version` ; une migration livrée n'est jamais modifiée.
- Accès uniquement par des dépôts (`src/donnees/depots`) via une interface `BaseSql` ; en test, implémentation **sql.js** (pas de compilation native sous Windows).
- Identifiants UUID, dates ISO 8601 UTC, prix en centimes, poids en grammes.
- Pas d'ORM pour le MVP (moins de dépendances, SQL lisible).

## Conséquences
- Tests de la couche données sous Windows et en CI sans téléphone.
- Le SQL doit rester compatible entre sql.js et expo-sqlite (SQLite standard, pas d'extension).
- Enregistrement immédiat des saisies : pas de bouton « Enregistrer » obligatoire.
