# BUG-036 — Lecteur d'écran : choix sans nom de groupe, et autres détails

- Trouvé le 2026-12-26, revue accessibilité du 033, à la lecture du rendu.
- Gravité : **mineure**, à confirmer avec TalkBack. Chaque élément a déjà son nom, son rôle et son état.
- Statut : **terminé** (2026-12-26), revue + QA verte, fusionné dans `develop` en local — **Non vérifié sur appareil** : critères du Galaxy encore ouverts

## Constats
1. **Groupes de choix sans nom** : tri des batteries, taille du quad, état d'une batterie, catégorie d'une pièce, type de batterie, quad utilisé, rappel de sauvegarde, apparence. On entend « Jamais, non coché » sans savoir de quoi il s'agit si on arrive dessus au doigt. Le texte existe déjà au-dessus : il suffit de le donner au groupe (`accessibilityLabel`). Apparence est dans `app/(onglets)/plus/index.tsx`, en travaux au BUG-032.
2. **Nom d'un build** : lu comme un titre, alors qu'un appui le renomme. Seul l'indice le dit, et il peut être coupé dans TalkBack. Le menu « … », « Renommer », reste un autre chemin.
3. **Erreur de lecture d'une liste** : le message a un rôle de titre depuis cette revue, mais il n'est pas annoncé quand il arrive après le chargement.
4. **Commande vocale** : « Voir ce build » se nomme « Voir les résultats de… », et « -1 » « Retirer un cycle pour corriger une erreur ». Dire le mot affiché peut ne pas marcher. Change des textes lus : à proposer au porteur.

## Critères
- [ ] TalkBack dit de quel réglage il s'agit en entrant dans chaque groupe, sans arrêt en plus sur le groupe.
- [x] Tests `BUG-036` de `tests/ui/accessibilite.test.tsx` passés de `it.failing` à `it`.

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
- [x] Le nom lu de ces trois boutons commence par leur texte affiché (test sur les clés de `fr.json`).
- [ ] TalkBack dit « moins un » et « plus un cycle » de façon compréhensible. S'il saute le signe « - », le noter ici avant la fusion : la suite de la phrase dit quand même « retirer un cycle ».
- [ ] Voice Access (Android) : « appuie sur Voir ce build » et « appuie sur plus un cycle » essayés sur le S25 Ultra, résultat noté ici.

## Réalisation (2026-12-26)
**Fait**
- Point 1 : les neuf groupes de choix ont un nom, pris dans un texte déjà affiché. Aucun texte nouveau.
- Point 3 : l'échec d'une lecture est annoncé quand il arrive, sur tous les écrans sauf « État » d'une batterie. Là, l'annonce pourrait couper la consigne d'une batterie gonflée ; le message reste affiché et lisible.
- Point 4 : les textes lus acceptés par le chef de projet, reportés dans `identite.md` §8 et `maquettes-016-018.md`.

**Pas fait** : point 2, le nom d'un build. Aucune décision, et le menu « … » permet déjà de renommer.

**À confirmer avec TalkBack : arrêt en plus sur le groupe.** Le groupe a un nom mais n'est pas un élément à part (`accessible` absent). React Native 0.88.2 sait déclarer une collection seulement sur une liste qui défile, pas sur un groupe. TalkBack peut donc s'arrêter sur le nom du groupe avant le premier choix. Si c'est le cas, il lira deux fois de suite le même texte : retirer alors le nom sur Android.

**Tests** : `BUG-036` passés en `it`, annonce d'un échec, `tests/i18n/textes-lus.test.ts`. L'audit refuse maintenant un groupe sans nom ou lu d'un bloc, sur tous les écrans ; il a trouvé en plus la page de démonstration, corrigée. Contre-épreuve : trois défauts remis, tous détectés.

**À essayer sur le téléphone**, avec TalkBack : Plus, Apparence ; Batteries, « Tri » ; une batterie, « État ». Puis « +1 cycle » et « -1 », et Voice Access.

## Revue + QA (2026-12-26)

**Verdict : vert.** Non vérifié avec TalkBack, VoiceOver ni Voice Access : les trois critères correspondants restent ouverts.

- Groupes nommés sur tous les écrans, contrôlé par l'audit. Échec d'une lecture annoncé une fois. Noms lus de « +1 cycle », « -1 » et « Voir ce build » : ils commencent par le texte affiché.
- Un test de BUG-032 cherchait encore « Ajouter un cycle », après la réunion avec `develop` : corrigé.
- L'arrêt en plus sur le nom du groupe est à écouter sur le téléphone : il est dans la liste d'essais du 033.

**Reste ouvert : point 2**, le nom d'un build est lu comme un titre alors qu'un appui le renomme. Aucune décision prise ; « Renommer » du menu « … » fait la même chose.

**Bloquant, important, mineur** : aucun autre.
