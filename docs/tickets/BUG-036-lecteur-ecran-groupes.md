# BUG-036 — Lecteur d'écran : choix sans nom de groupe, et autres détails

- Trouvé le 2026-12-26, revue accessibilité du 033, à la lecture du rendu.
- Gravité : **mineure**, à confirmer avec TalkBack. Chaque élément a déjà son nom, son rôle et son état.
- Statut : à vérifier sur le Galaxy S25 Ultra avant de corriger.

## Constats
1. **Groupes de choix sans nom** : tri des batteries, taille du quad, état d'une batterie, catégorie d'une pièce, type de batterie, quad utilisé, rappel de sauvegarde, apparence. On entend « Jamais, non coché » sans savoir de quoi il s'agit si on arrive dessus au doigt. Le texte existe déjà au-dessus : il suffit de le donner au groupe (`accessibilityLabel`). Apparence est dans `app/(onglets)/plus/index.tsx`, en travaux au BUG-032.
2. **Nom d'un build** : lu comme un titre, alors qu'un appui le renomme. Seul l'indice le dit, et il peut être coupé dans TalkBack. Le menu « … », « Renommer », reste un autre chemin.
3. **Erreur de lecture d'une liste** : le message a un rôle de titre depuis cette revue, mais il n'est pas annoncé quand il arrive après le chargement.
4. **Commande vocale** : « Voir ce build » se nomme « Voir les résultats de… », et « -1 » « Retirer un cycle pour corriger une erreur ». Dire le mot affiché peut ne pas marcher. Change des textes lus : à proposer au porteur.

## Critères
- [ ] TalkBack dit de quel réglage il s'agit en entrant dans chaque groupe, sans arrêt en plus sur le groupe.
- [ ] Tests `BUG-036` de `tests/ui/accessibilite.test.tsx` passés de `it.failing` à `it`.
