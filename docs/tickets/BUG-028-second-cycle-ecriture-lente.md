# BUG-028 — Écriture lente : un second appui sur « +1 cycle » compte un second cycle

- Trouvé le 2026-12-26 par le développeur du 027b, à la lecture du code ; confirmé par un test en revue. Antérieur au 027b (026).
- Gravité : mineure. Rare : il faut une écriture de plus d'une seconde. « Annuler » ou « -1 » corrige, mais le pilote peut ne pas voir le cycle en trop.
- Statut : en revue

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
