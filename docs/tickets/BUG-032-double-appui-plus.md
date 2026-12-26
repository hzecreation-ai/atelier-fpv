# BUG-032 — Plus : deux appuis rapides ouvrent deux pages

- Trouvé le 2026-12-26 en revue du 058, par lecture du code. **Pas encore reproduit** sur ces lignes.
- Gravité : mineure, il faut revenir deux fois en arrière.
- Statut : à faire.

## Où
`app/(onglets)/plus/index.tsx` : les lignes qui utilisent encore `router.push`. « Glossaire » a été corrigé dans le 058 avec `router.navigate`.

## Critères
- [ ] Un test montre le défaut sur chaque ligne concernée, puis passe après correction.
- [ ] Les autres listes qui ouvrent une page par `router.push` sont vérifiées aussi.
