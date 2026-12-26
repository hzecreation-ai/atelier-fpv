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

## Décision du designer (2026-12-26), point 4

Règle : le nom lu **commence par le texte affiché**, mot pour mot, puis précise si besoin. Textes à faire relire par le `product-owner`, puis à proposer au porteur.

| Clé | Affiché | Lu aujourd'hui | Lu, proposé |
|---|---|---|---|
| `build.comparer.voir.a11y` | Voir ce build | Voir les résultats de {{nom}} | Voir ce build : {{nom}} |
| `bat.fiche.moins_un.a11y` | -1 | Retirer un cycle pour corriger une erreur | -1, retirer un cycle pour corriger une erreur |

**Même défaut trouvé sur le bouton principal**, absent du constat. « +1 cycle » se nomme « Ajouter un cycle. Batterie… ». Proposition, à corriger en même temps :

| Clé | Affiché | Lu, proposé |
|---|---|---|
| `bat.fiche.bouton_cycle.a11y_one` | +1 cycle | +1 cycle. Batterie {{nom}}, {{n}} cycle. |
| `bat.fiche.bouton_cycle.a11y_other` | +1 cycle | +1 cycle. Batterie {{nom}}, {{n}} cycles. |

### Critères ajoutés
- [ ] Le nom lu de ces trois boutons commence par leur texte affiché (test sur les clés de `fr.json`).
- [ ] TalkBack dit « moins un » et « plus un cycle » de façon compréhensible. S'il saute le signe « - », le noter ici avant la fusion : la suite de la phrase dit quand même « retirer un cycle ».
- [ ] Voice Access (Android) : « appuie sur Voir ce build » et « appuie sur plus un cycle » essayés sur le S25 Ultra, résultat noté ici.
