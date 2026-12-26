# BUG-032 — Plus : deux appuis rapides ouvrent deux pages

- Trouvé le 2026-12-26 en revue du 058, par lecture du code. Reproduit par des tests le 2026-12-26.
- Gravité : mineure, il faut revenir deux fois en arrière.
- Statut : en revue (2026-12-26). Non vérifié sur appareil.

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
