# 035 — Raccord de la marque « chargée » entre règles batteries et dépôts

- Taille : S — Écran : non — US : BAT-3, BAT-5
- Dépend de : 009 et 010 fusionnés. **À passer avant 026 et 027.**
- Branche : `feature/035-raccord-chargee-depots`
- Statut : **terminé** (revue + QA verte le 2026-12-25), fusionné dans `develop` en local ; CI à venir avec le dépôt distant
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

## Revue + QA (2026-12-25)

**Verdict : vert.** Aucun point bloquant pour la fusion. **BUG-002 est à régler avant 026 et 027.** Relu : `feature/035-raccord-chargee-depots` avec `develop` à jour (dae330f), passe faite sur `qa/035-raccord-chargee-depots`. Code de production non modifié.

### Commandes (Windows)
- Types et lint : 0 erreur. `expo-doctor` : 20/20. Export Android et iOS : réussi, dossier supprimé.
- Tests : **34 suites, 761 tests verts**, 4 désactivés (BUG-002) ; 751 avant la passe, 10 ajoutés.
- Couverture : 100 % des lignes de `src/domaine/batteries` et de `src/donnees`.

### Critères d'acceptation
1. [x] « +1 » et « -1 » recalculent la marque dans la même transaction : 300 suites de 25 actions sur 2 batteries, comparées après chaque action à un modèle écrit à part, 0 écart.
2. [x] Dates égales : même tirage (heure qui avance, stagne ou recule) et cas dédiés.
3. [x] `marquerChargee` avec une date passée, égale ou future : la base suit toujours la règle du PO. Pour une date future, c'est la règle qui pose problème (BUG-002).
4. [x] Panne provoquée à **chaque** étape de « +1 », « -1 », « chargée », « stockage », de l'ouverture à la validation, seules ou dans un `enTransaction` : base identique à chaque fois. Erreur rattrapée dans une transaction plus large : l'action ratée disparaît, le reste est gardé. Aucune opération ne passe par la base globale.
5. [x] Migration 001, `package.json` et `package-lock.json` absents du diff.
6. [x] Cas du PO présents dans `charge.test.ts`.
7. [x] Sécurité : 200 parcs de 5 batteries tirés au hasard. Gonflée, retirée ou état inconnu : jamais dans un rappel de stockage. `lignes` et `illisibles` redonnent toujours toutes les batteries. Un rappel « gonflée » reste émis pour une gonflée chargée, comme prévu.
8. [x] ADR 0008 précisé.

Signatures : aucun écran n'utilise encore ces listes ; les tests suivent la nouvelle forme et le nouvel ordre. Rien hors périmètre dans le diff.

### Contre-épreuves
**18 sur 18 détectées**, une par une, puis code restauré (`git diff` vide) : recalcul retiré (« +1 », « -1 », marquage), écriture hors transaction (2), recalcul par la base globale, ordre inversé (4), date gardée telle quelle, égalité inversée, cycle annulé compté, état inconnu accepté, perdu sans signalement ou rappelé, gonflée et retirée comptées dans le stockage.

### Remarques
**Bloquant** : aucune.

**Important, non bloquant** :
- **BUG-002 — date dans le futur : oui, il y a un risque pour la sécurité.** Il est plus large que noté plus haut : un « +1 » ou un « stockage » daté dans le futur empêche ensuite « chargée » de prendre effet, donc **aucun rappel**, sans message. Règle simple proposée au PO dans la fiche du bug.
- **État inconnu** : la batterie n'a plus aucun rappel, même « gonflée ». Elle n'est signalée que si l'écran affiche `illisibles` : à mettre dans les critères de 024, 026 et 027.

**Mineur** :
- `tables.ts` : le commentaire de `Lecture` dépasse largement la largeur des lignes voisines.
- Architecture §9 (« au plus 7 jours planifiés d'avance ») reste à aligner sur l'ADR 0008 par l'architecte.

### Non vérifié
- **Non vérifié sur appareil** : adaptateur expo-sqlite réel, changement d'heure du téléphone. CI non exécutée (pas de dépôt distant).
- Thème, police, petit écran : sans objet (aucun écran).
