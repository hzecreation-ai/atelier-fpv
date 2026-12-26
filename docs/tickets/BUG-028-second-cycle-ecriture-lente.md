# BUG-028 — Écriture lente : un second appui sur « +1 cycle » compte un second cycle

- Trouvé le 2026-12-26 par le développeur du 027b, à la lecture du code ; confirmé par un test en revue. Antérieur au 027b (026).
- Gravité : mineure. Rare : il faut une écriture de plus d'une seconde. « Annuler » ou « -1 » corrige, mais le pilote peut ne pas voir le cycle en trop.
- Statut : **terminé** (2026-12-26), revue + QA verte, fusionné dans `develop` en local — **Non vérifié sur appareil** : critères du Galaxy encore ouverts

## Reproduire
Fiche d'une batterie, « +1 cycle », écriture qui dure plus d'une seconde, puis second appui dès que « Cycle noté » s'affiche.

Attendu : le second appui est ignoré, comme pendant la première seconde. Obtenu : deux cycles. « -1 » a le même défaut : deux cycles retirés.

## Cause
Dans `unAppui` (`src/ui/batteries/useCycles.ts`), la seconde est comptée depuis l'appui, pas depuis la fin de l'écriture. Pendant l'écriture, un appui est déjà ignoré. Le bouton de charge avait le même défaut (027b, M1), corrigé dans `src/ui/batteries/BoutonCharge.tsx`.

## Critères
- [x] Écriture de 1,2 s, second appui juste après la confirmation : un seul cycle ajouté, ou retiré.
- [x] Une seconde après la confirmation, un nouvel appui compte.
- [x] Écriture en échec, ou saisie non enregistrée : nouvel essai possible aussitôt, comme aujourd'hui.

Test prêt : « écriture lente (BUG-028) » dans `tests/ui/charge-rappels-revue.test.tsx`, marqué `it.failing.each` ; remettre `it.each` avec la correction. Non vérifié sur appareil.

## Réalisation (2026-12-26)
**Non vérifié sur appareil.**

- `src/ui/batteries/useCycles.ts`, `unAppui` : la seconde part de la fin de l'écriture, donc de la confirmation. Elle ne part pas si l'écriture échoue ou si la saisie du cycle d'avant n'a pas pu être enregistrée. Pendant l'écriture, un appui reste ignoré, comme avant.
- Pas de code partagé avec `BoutonCharge.tsx` : deux lignes en commun, et des suites différentes en cas d'échec.
- Le scanner ouvre la fiche, qui seule note les cycles : rien ne change pour lui.
- Tests : « écriture lente (BUG-028) » repassé en `it.each`, sans changer ce qu'il vérifie. Ajoutés dans `tests/ui/cycle-batterie.test.tsx`, pour « +1 » et « -1 » : appui ignoré 999 ms après la confirmation, compté à 1 s ; échec d'une écriture lente, nouvel essai aussitôt.
- Avant la correction, les quatre cas d'écriture lente échouaient. Contre-épreuve : seconde comptée depuis l'appui, après un échec, ou après une saisie non enregistrée : un test échoue à chaque fois.
- Tests ciblés : 7 suites, 294 tests verts ; types et lint verts. Suite complète laissée à la QA.

**Pour la revue** : deux vols comptent s'il y a une seconde entre la confirmation du premier et l'appui suivant. Avec une écriture lente, une seconde entre les deux appuis ne suffit donc plus : c'est le but du correctif.

## Revue + QA (2026-12-26)
**Verdict : vert.** Les trois critères sont tenus.

**Vérifié**
- Suite complète : 201 suites, 8 197 tests verts, dont 30 ajoutés dans `tests/ui/ecriture-lente-revue.test.tsx`. Types, lint, expo-doctor (20/20) et construction verts.
- « Noter un vol déjà fait » (gonflée ou retirée) existe et passe par la même fonction que « +1 cycle » : la correction s'y applique. Les cas ci-dessous sont testés sur les trois boutons, sauf ceux de la saisie facultative, absente d'une batterie écartée.
- Appuis pendant l'écriture : perdus, sans file d'attente. Un appui compte de nouveau une seconde après la confirmation.
- Échec : aucun cycle, nouvel essai aussitôt, un seul cycle même en double appui.
- « Annuler », en double appui et avec une annulation lente : seul le cycle noté est défait.
- « +1 » puis « -1 » aussitôt après la confirmation, et l'inverse : chaque geste compte une fois. Pendant l'écriture, l'autre bouton est sans effet.
- Durée refusée : le cycle passe, un second appui ne compte pas. Durée impossible à écrire : aucun cycle, nouvel essai aussitôt, durée gardée.
- Batterie supprimée pendant l'écriture, avant l'ajout : aucun cycle, retour à la liste. Devenue gonflée : le second appui ne note pas de « vol déjà fait » par erreur.
- Heure du téléphone changée d'une heure, en avant ou en arrière, pendant ou après l'écriture : ni cycle en trop, ni bouton bloqué.

| N° | Classe | Remarque |
|---|---|---|
| 1 | Mineur | Commentaire de `unAppui` inexact : `false` veut dire « saisie du cycle d'avant non écrite », pas « rien n'est noté ». Corrigé pendant la revue, en commit séparé. |
| 2 | Mineur | Lu dans le code, antérieur : « Annuler » ne passe pas par le verrou d'écriture. Pendant une annulation lente, « +1 » et « -1 » répondent. Ce sont des gestes voulus sur d'autres boutons : rien à corriger ici. |

**Contre-épreuves** (code remis ensuite), un test au moins échoue à chaque fois : seconde comptée depuis l'appui, après un échec, après une saisie non écrite, ou supprimée ; valeur absolue retirée ; seconde commune à « +1 » et « -1 » ; verrou d'écriture retiré ; pas de seconde quand rien n'est noté ; « Annuler » qui retire deux cycles ; « Noter un vol déjà fait » branché sur « -1 ».

**Non vérifié** : essai sur appareil. La lenteur est simulée, sur une vraie base mais pas sur un téléphone.
