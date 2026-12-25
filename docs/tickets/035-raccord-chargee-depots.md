# 035 — Raccord de la marque « chargée » entre règles batteries et dépôts

- Taille : S — Écran : non — US : BAT-3, BAT-5
- Dépend de : 009 et 010 fusionnés. **À passer avant 026 et 027.**
- Branche : `feature/035-raccord-chargee-depots`
- Statut : **en revue**
- Réalisé en local sans dépôt distant, sur décision du porteur du 2026-12-25 ; CI non exécutée.

## But
Que la base applique la règle du PO (réponse 9 du ticket 010) : « +1 cycle » retire la marque « chargée », « -1 » la remet avec sa date d'origine si ce cycle l'avait retirée.

## Critères d'acceptation
- [x] `cycles.ajouter` et `cycles.annulerDernier` recalculent `batterie.chargee_depuis` avec `chargeeDepuis` (`src/domaine/batteries/charge.ts`), dans la même transaction.
- [x] Ordre des événements et des cycles sans ambiguïté à date égale entre dépôts et fonctions du domaine.
- [x] `marquerChargee(id, depuis)` avec une date antérieure à un cycle ou à une mise en stockage : valeur recalculée, jamais contradictoire.
- [x] Échec au milieu de l'opération : ni cycle ni marque modifiés.
- [x] Aucun changement de la migration 001.
- [x] Tests d'intégration avec sql.js reprenant les cas du PO.
- [x] **Sécurité** : un état de batterie inconnu (donnée importée, base abîmée) n'entre jamais dans un rappel de stockage : `planifierRappels` ne retient que `estProposable(etat)`, et la lecture en base refuse ou signale l'état inconnu. Test dédié (revue du 010, point 1).
- [x] ADR 0008 : préciser que les 7 jours se comptent à partir du premier rappel.

## Réalisation (2026-12-25)

### Fichiers
- `src/donnees/depots/charge.ts` (nouveau) : `recalculerCharge`, seul endroit qui écrit `chargee_depuis` après la création.
- `src/donnees/depots/cycles.ts`, `batteries.ts`, `batteriesQuads.ts` ; `src/donnees/tables.ts` (contrôle de l'état à la lecture).
- `src/domaine/batteries/rappels.ts` : stockage réservé à `estProposable(etat)`.
- Tests : `tests/donnees/charge.test.ts` (nouveau), `rappels.test.ts`, `depots.test.ts` adapté. ADR 0008 précisé.

### Choix
- **Une transaction** : « +1 », « -1 », « chargée » et « stockage » écrivent, puis recalculent la marque avec la base de la transaction. « +1 » et « -1 » n'écrivent aucun événement.
- **Ordre** : les calculs relisent l'historique dans l'ordre d'enregistrement (`rowid`) et laissent le domaine comparer les dates ; « -1 » utilise `dernierCycle`. `cycles.lister` et `batteries.listerEvenements` rendent désormais **du plus ancien au plus récent**, l'ordre attendu par le domaine : un écran qui veut l'inverse retourne la liste.
- **Cycle à la même date que la charge** : la batterie reste chargée (règle du 010, inchangée).
- **Date passée** dans `marquerChargee` : le marquage est noté, la marque recalculée. La date est rangée en UTC ; une date illisible est refusée (`RangeError`), sinon le marquage serait noté sans effet.
- **État inconnu** : `batteries.lister` et `batteriesDuQuad` rendent maintenant `{ lignes, illisibles }` ; `lire`, `trouverParCode` lèvent `ErreurLigneIllisible`. On peut toujours noter un cycle, et `changerEtat` répare la batterie.

### Comment tester
`npx jest tests/donnees src/domaine/batteries`, puis `npm run verifier`.

### Résultats (Windows)
- Types et lint : 0 erreur. Tests : **31 suites, 683 tests verts**. Couverture : 100 % des lignes de `src/domaine/batteries` et de `src/donnees`.
- `npm run verifier` finit en erreur sur `expo-doctor` (19/20), cause connue : 5 versions correctives d'Expo.
- 11 contre-épreuves (recalcul retiré, hors transaction, ordre inversé, état inconnu accepté…), toutes détectées, code restauré.
- Migration 001 et dépendances inchangées.

### Points d'attention
- **024, 026, 027** : afficher les `illisibles` ; une batterie dont l'état est inconnu n'a **aucun** rappel, le pilote doit donc être averti à l'écran.
- **011** : `batteries.lister` et `batteriesDuQuad` ont changé de forme. Une batterie importée avec `chargee_depuis` mais sans événement `chargee` perd sa marque au premier « +1 », et « -1 » ne la rend pas : garder les événements dans l'export.
- **Date dans le futur** (question ouverte) : si `chargee` est daté après l'instant présent (horloge du téléphone avancée puis corrigée), « Mise en stockage » et « +1 » restent sans effet jusqu'à cette date. C'est la règle du PO appliquée à la lettre ; à trancher avant 026.
- Architecture §9 dit encore « au plus 7 jours planifiés d'avance » : à aligner sur l'ADR 0008 par l'architecte.

### Non vérifié
- **Non vérifié sur appareil** (aucun écran) ; adaptateur expo-sqlite réel non essayé ; export Android et iOS non lancé ; CI non exécutée. Thème, police et petit écran : sans objet.
