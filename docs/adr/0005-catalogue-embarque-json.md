# ADR 0005 — Catalogue embarqué en JSON versionné, source par pièce

Date : 2026-12-18 — État : proposé

## Contexte
Petit catalogue de départ (D3, D10), données de poussée des fabricants (D16), interdiction de reprendre une base concurrente, valeurs corrigeables par le pilote (principe 3).

## Décision
- Fichiers JSON dans le code de l'appli, un par catégorie, avec `versionCatalogue`.
- Chaque pièce a un identifiant stable, ses caractéristiques par catégorie, et une `source` obligatoire (type, URL, date de vérification).
- Le catalogue est en lecture seule ; les pièces du pilote et ses corrections sont en base (`piece_perso`, avec `id_catalogue_origine` pour une copie corrigée).
- Une fiche quad garde un instantané des pièces posées.
- Validation automatique de tout le catalogue dans les tests.

## Conséquences
- Pas de réseau ni de serveur ; mise à jour du catalogue = nouvelle version de l'appli.
- Une pièce n'est jamais supprimée du fichier, seulement marquée `retiree`.
- La saisie des données de catalogue est un travail en soi (tickets dédiés, relecture du porteur).
