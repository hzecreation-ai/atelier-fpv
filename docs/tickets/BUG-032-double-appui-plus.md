# BUG-032 — Plus : deux appuis rapides ouvrent deux pages

- Trouvé le 2026-12-26 en revue du 058, par lecture du code. Reproduit par des tests le 2026-12-26.
- Gravité : mineure, il faut revenir deux fois en arrière.
- Statut : **terminé** (2026-12-26), revue + QA verte, fusionné dans `develop` en local — **Non vérifié sur appareil** : critères du Galaxy encore ouverts

## Où
`app/(onglets)/plus/index.tsx` : les lignes qui utilisent encore `router.push`. « Glossaire » a été corrigé dans le 058 avec `router.navigate`.

## Critères
- [x] Un test montre le défaut sur chaque ligne concernée, puis passe après correction.
- [x] Les autres listes qui ouvrent une page par `router.push` sont vérifiées aussi.

## Réalisation (2026-12-26)
**Constat** : 61 boutons ou lignes essayés, chacun avec deux appuis dans le même instant, puis l'un après l'autre. 59 ouvraient deux pages, dont les cinq lignes de Plus encore en `push`. Les deux autres utilisaient déjà `navigate`.

**Correction** : `router.navigate` à la place de `router.push` dans `app/` et `src/ui/`.

**`navigate` dans la version installée (expo-router 58.1.2)**, lu dans `stack-router.js` et `StackRouter.js`
- Il ne regarde que la page du dessus. Une même page plus bas dans la pile n'est ni rappelée ni fermée : les retours restent ceux de `push`.
- Même page au-dessus, autre identifiant dans le chemin (`/batteries/[id]`) : nouvelle page, comme `push`.
- Même page au-dessus, autres paramètres hors du chemin (`?ligne=`) : la page reste et **change d'adresse**. Les deux pages « divers » (build et quad) auraient gardé la saisie de la première ligne : elles repartent maintenant de la bonne, grâce à une `key`.

**Autre correction** : dans un quad, une batterie à l'état illisible ouvre directement le choix de l'état. Avant, la fiche y renvoyait, et `navigate` ne suffisait pas.

**`push` gardés**
- Nouveau build, validation en quad, choix du fichier à importer : déjà protégés contre le double appui, avec leurs tests.
- « À propos », lien vers le catalogue (`plus/a-propos.tsx`) : **défaut constaté, non corrigé**, car le ticket 054 modifie cette page. Remplacer `push` par `navigate` suffit.

**Reste** : deux appuis rapides sur deux lignes différentes (deux batteries, par exemple) ouvrent toujours deux pages.

**Tests** : `tests/ui/double-appui.test.tsx`, 129 tests. Sans la correction, 116 des 127 premiers échouent ; les 2 derniers, ajoutés ensuite, vérifient les retours.

**À essayer sur le téléphone** : double appui rapide dans Plus, dans Batteries et sur un build, puis un seul retour.

**Suite complète**, en quatre parts, avec les deux corrections : tout est vert. Types et lint aussi. expo-doctor et construction non lancés.

## Revue + QA (2026-12-26) : vert

### Vérifié
- **Aucune régression de navigation trouvée.** 240 marches au hasard dans la vraie appli, 6 242 étapes, rejouées à l'identique sur l'ancien et le nouveau code : appuis, saisies, retours, liens, rappels touchés, scans. Même page, mêmes champs, mêmes boutons à chaque étape.
- **Pages dont seuls des paramètres changent**, relues une par une : seuls les deux « divers » gardaient une saisie, et leur `key` suffit. Le choix de comparaison et les résultats suivent leur adresse.
- **Deux boutons différents touchés très vite**, 306 paires sur 10 pages : la page affichée est celle de son adresse, ouverte à neuf. Seul écart, attendu : le bandeau « Annuler le retrait ».
- **Deux scans à la suite** : le « +1 cycle » va à la seconde batterie, et le retour montre la première.
- **État illisible depuis un quad** : l'état choisi, un retour ramène au quad, puis la fiche s'ouvre.
- **`push` gardés** : raisons valables. Le nouveau build et la validation passent par une écriture qui ignore le second appui, l'import par le choix du fichier. `a-propos.tsx` : laissé au 054.
- **Contre-épreuve** : 6 défauts de navigation introduits, 6 détectés. Avec l'ancien code, 116 tests échouent.
- **Suite complète** : 238 suites, 9 132 tests verts. Types, `npm run lint`, expo-doctor et export Android + iOS réussis.

### Mineur, déjà présent avant
- État illisible ouvert depuis un quad : le bouton de retour dit « Batteries », mais ramène au quad. Le commentaire « on vient de la liste » dans `etat.tsx` n'est plus toujours vrai.
- Deux lignes différentes touchées très vite ouvrent deux pages, comme noté plus haut.

### Pour la suite
Le 033 (accessibilité) ne touche aujourd'hui aucun de ces fichiers.

### Fait pendant la passe
`tests/ui/double-appui-revue.test.tsx` (8 tests) et `docs/tests.md`.

### Non vérifié
**Non vérifié sur appareil** : double appui réel, place de la liste au retour (aucun test ne mesure le défilement), geste de retour de l'iPhone, lien ouvert depuis une autre appli.
