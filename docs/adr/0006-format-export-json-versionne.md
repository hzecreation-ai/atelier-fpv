# ADR 0006 — Fichier de sauvegarde JSON versionné, import par remplacement

Date : 2026-12-18 — État : proposé

## Contexte
Sans compte (D4), le fichier d'export est la seule protection contre la perte de données (SAV-1, SAV-2). Il doit rester lisible par les versions futures.

## Décision
- Un seul fichier JSON `*.atelierfpv.json` avec `format: "atelier-fpv-sauvegarde"`, `versionFormat` (1 au départ), versions de l'appli et du catalogue, date, toutes les tables du pilote, et les photos réduites en base64.
- Import : validation complète avant écriture, migration des anciennes versions de format par fonctions pures, refus des versions plus récentes, confirmation, remplacement en une seule transaction.
- Pas de fusion dans le MVP.

## Conséquences
- Les identifiants (donc les QR codes collés) survivent à un changement de téléphone.
- Toute modification du schéma de base doit s'accompagner d'une réflexion sur le format (nouvelle version + migration si nécessaire).
- Fichier non chiffré : à signaler à l'écran.
