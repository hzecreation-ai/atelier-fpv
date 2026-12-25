# 035 — Raccord de la marque « chargée » entre règles batteries et dépôts

- Taille : S — Écran : non — US : BAT-3, BAT-5
- Dépend de : 009 et 010 fusionnés. **À passer avant 026 et 027.**
- Statut : à faire

## But
Que la base applique la règle du PO (réponse 9 du ticket 010) : « +1 cycle » retire la marque « chargée », « -1 » la remet avec sa date d'origine si ce cycle l'avait retirée.

## Critères d'acceptation
- [ ] `cycles.ajouter` et `cycles.annulerDernier` recalculent `batterie.chargee_depuis` avec `chargeeDepuis` (`src/domaine/batteries/charge.ts`), dans la même transaction.
- [ ] Ordre des événements et des cycles sans ambiguïté à date égale entre dépôts et fonctions du domaine.
- [ ] `marquerChargee(id, depuis)` avec une date antérieure à un cycle ou à une mise en stockage : valeur recalculée, jamais contradictoire.
- [ ] Échec au milieu de l'opération : ni cycle ni marque modifiés.
- [ ] Aucun changement de la migration 001.
- [ ] Tests d'intégration avec sql.js reprenant les cas du PO.
