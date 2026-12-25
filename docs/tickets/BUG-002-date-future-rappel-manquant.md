# BUG-002 — Une date enregistrée dans le futur supprime le rappel de stockage

- Trouvé le 2026-12-25 pendant la revue + QA du ticket 035, reproduit en test (sql.js), non essayé sur appareil.
- Gravité : importante (sécurité), peu fréquent. **À régler avant 026 et 027.**
- Statut : **corrigé par 037** (revue + QA verte le 2026-12-25).

## Constat
L'heure du téléphone est avancée (réglage manuel), une action est notée, puis l'heure est corrigée. Les actions suivantes, datées avant, sont masquées jusqu'à la date future :

| Noté avec l'heure fausse (2030) | Puis, à la bonne heure (21/12/2026) | Résultat |
|---|---|---|
| « chargée » | « chargée » | premier rappel le 3 janvier 2030 au lieu du 23 décembre 2026 |
| « stockage » | « chargée » | batterie non chargée en base, **aucun rappel** |
| « +1 » | « chargée » | batterie non chargée en base, **aucun rappel** |
| « chargée » | « stockage » | reste chargée jusqu'en 2030 |

Aucun message ne prévient le pilote. `marquerChargee(id, depuis)` accepte aussi une date future. Même effet si l'heure du téléphone est en retard : les actions déjà notées semblent alors futures et masquent la nouvelle.

Le code du 035 applique la règle du PO (réponse 4 du ticket 010) : c'est la règle qui ne prévoit pas ce cas.

## Règle proposée au PO
**Non retenue** : le PO a choisi une autre règle (ticket 037), aucune date passée n'est réécrite.

**Rien n'est daté dans le futur, et l'action que le pilote vient de faire l'emporte toujours.**
1. Une date de charge choisie après l'instant présent est ramenée à l'instant présent.
2. À l'ouverture de l'appli et avant chaque action, un cycle ou un marquage daté après l'instant présent est ramené juste avant cet instant, dans la même transaction et sans changer l'ordre. « Juste avant », car un cycle à la même date que la charge ne retire pas la marque.

Contrepartie : si c'est l'heure actuelle qui est fausse (en retard), de vraies dates sont modifiées. Une date un peu fausse est préférable à un rappel absent. Le moyen technique est à confirmer par l'architecte.

## Test reproducteur
`tests/donnees/charge-robustesse.test.ts`, bloc « BUG-002 » : 4 cas, réactivés et verts avec le ticket 037. L'attendu de trois d'entre eux suit la règle du PO : rappel le jour même à 18 h.
