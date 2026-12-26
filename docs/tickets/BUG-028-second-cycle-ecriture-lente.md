# BUG-028 — Écriture lente : un second appui sur « +1 cycle » compte un second cycle

- Trouvé le 2026-12-26 par le développeur du 027b, à la lecture du code ; confirmé par un test en revue. Antérieur au 027b (026).
- Gravité : mineure. Rare : il faut une écriture de plus d'une seconde. « Annuler » ou « -1 » corrige, mais le pilote peut ne pas voir le cycle en trop.
- Statut : à faire

## Reproduire
Fiche d'une batterie, « +1 cycle », écriture qui dure plus d'une seconde, puis second appui dès que « Cycle noté » s'affiche.

Attendu : le second appui est ignoré, comme pendant la première seconde. Obtenu : deux cycles. « -1 » a le même défaut : deux cycles retirés.

## Cause
Dans `unAppui` (`src/ui/batteries/useCycles.ts`), la seconde est comptée depuis l'appui, pas depuis la fin de l'écriture. Pendant l'écriture, un appui est déjà ignoré. Le bouton de charge avait le même défaut (027b, M1), corrigé dans `src/ui/batteries/BoutonCharge.tsx`.

## Critères
- [ ] Écriture de 1,2 s, second appui juste après la confirmation : un seul cycle ajouté, ou retiré.
- [ ] Une seconde après la confirmation, un nouvel appui compte.
- [ ] Écriture en échec, ou saisie non enregistrée : nouvel essai possible aussitôt, comme aujourd'hui.

Test prêt : « écriture lente (BUG-028) » dans `tests/ui/charge-rappels-revue.test.tsx`, marqué `it.failing.each` ; remettre `it.each` avec la correction. Non vérifié sur appareil.
