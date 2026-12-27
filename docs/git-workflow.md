# Flux Git — Atelier FPV

## Branches
- `main` : versions livrées uniquement (fusion et tag avec l'accord du porteur).
- `develop` : intégration ; on n'y committe jamais directement.
- `feature/<ticket>-<resume-court>` (ex. `feature/002-moteur-poids`) et `fix/<ticket>-<resume>` : une branche et une PR par ticket, partant de `develop`.
- `release/x.y.z`, `hotfix/x.y.z` : gérées par le tech-lead.

## Travail en parallèle
- Un **worktree par agent**, dans un dossier voisin du dépôt : `git worktree add ../atelier-fpv-<ticket> -b feature/<ticket>-<resume> develop`.
- Supprimé après fusion (`git worktree remove`, `git worktree prune`, `git branch -d`).

## Commits
- Messages en français, à l'impératif, préfixés par le ticket : `002 : ajoute le calcul du poids total`.
- **Aucune mention d'IA** (pas de `Co-Authored-By`, pas de « Generated with »).
- Pas de `git stash`, pas de rebase, pas de push forcé.

## Mise à jour d'une branche
`git merge develop` dans la branche (jamais de rebase).

## PR et fusion dans `develop`
Tant qu'il n'y a pas de dépôt distant, les PR sont locales : le tech-lead fusionne avec `git merge --no-ff feature/... -m "Fusion PR <ticket> : résumé"` après revue + QA verte écrite dans le ticket et validation du changement visible par le porteur.
Avec un dépôt distant (GitHub), les 4 conditions s'appliquent : revue + QA verte, CI réellement verte (`gh pr checks N --watch` ; 6 vérifications : « Contrôles », « Tests » parties 1 à 4, « Vérifier »), changement visible validé par le porteur, accord du porteur. Fusion : `gh pr merge N --merge --subject "Fusion PR #N : résumé"`, puis `git pull --ff-only` sur `develop`.

## Actions réservées au porteur (ou avec son accord explicite)
`git push`, création du dépôt distant, ouverture/fusion de PR distantes, fusion dans `main`, tags, publication.
