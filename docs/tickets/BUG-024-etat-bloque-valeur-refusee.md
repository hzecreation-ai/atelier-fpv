# BUG-024 — « État » ne s'ouvre pas avec une valeur refusée en cours de saisie

- Trouvé le 2026-12-26 par le PO, en lisant le code du 026 (point C de ses réponses).
- Taille : S. Gravité : moyenne : retarde le moment de noter une batterie gonflée. L'erreur était visible, et vider le champ suffisait.
- Branche : `feature/026-scanner-cycle`, dans un commit à part.
- Statut : **terminé** (2026-12-26), revue + QA verte, fusion acceptée par le porteur — **Résultat de l'essai sur Galaxy S25 non précisé** : critères d'appareil encore ouverts

## Constat
Après « +1 cycle », une durée ou une tension refusée gardait la fiche ouverte, même pour aller à « État ».

## Règle du PO (2026-12-26)
« État » s'ouvre toujours et la saisie reste dans la fiche. Si la batterie revient « Gonflée » ou « Retirée », même texte qu'au 026, dans la page, sous le bloc de sécurité (complément 3 du PO) : `bat.fiche.valeur_refusee_perdue`. Les autres sorties restent bloquées par une valeur refusée.

## Critères
- [x] Durée refusée, tension valable : « État » s'ouvre, la tension est enregistrée, pas la durée.
- [x] Retour « Gonflée » ou « Retirée » : texte avec le numéro du cycle, sous le bloc de sécurité, sans bandeau.
- [x] Retour sans changement, ou « À surveiller » : saisie et erreur toujours là, aucun texte, rien d'enregistré à tort. La valeur corrigée ensuite est enregistrée.
- [x] Enregistrement en panne : « État » s'ouvre quand même. Au retour, saisie toujours là, ou nouvel essai si la batterie est écartée ; s'il échoue encore, `bat.fiche.valeurs_non_enregistrees`, une seule fois ; s'il réussit et que rien n'est refusé, aucun texte.
- [x] Cycle retiré par « -1 » avant le changement d'état : aucun texte.
- [x] « Caractéristiques » reste bloqué par une valeur refusée.
- [ ] Sur le Galaxy S25 Ultra : durée 4 min 75, « État », « Gonflée », retour.

## Réalisation
- `app/batteries/[id]/index.tsx` : « État » n'attend que l'enregistrement, pas son succès. La fiche garde la dernière saisie pour l'enregistrer et dire ce qui est perdu.
- `src/ui/batteries/LignesFacultatives.tsx` : `enregistrer()`, sans défilement ni annonce, qui gêneraient l'écran suivant.
- Une fois la batterie écartée, les lignes facultatives de ce cycle ne reviennent pas, même si elle redevient « Bonne » : vides, elles feraient croire la tension perdue.
- Tests : `tests/ui/cycle-batterie.test.tsx`, « État » s'ouvre toujours.

## Pour la revue
Réponses du PO (2026-12-26, complément 2) :
- `commun.erreur_enregistrement` refusé au retour : « Tes saisies sont toujours là » y est faux, les lignes ont disparu. Remplacé par `bat.fiche.valeurs_non_enregistrees`.
- Lignes facultatives qui ne reviennent pas une fois la batterie écartée : **accepté**. Ce qui est enregistré reste dans le cycle ; le cycle suivant a ses lignes, vides.
- `bat.fiche.valeur_refusee_perdue` raccourci en « Cycle {n} : valeur refusée non enregistrée. » pour dégager « Gonflée : ne plus utiliser » à 320 × 640 en police × 2. **Ne suffisait pas** : remplacé par un texte dans la page (complément 3).

## Revue + QA (2026-12-26), avant le complément 3

**VERT** pour la règle. **Non vérifié sur appareil.** Reste au PO le bandeau à 320 en police × 2 (fiche 026, passe finale) : le texte raccourci tient sur quatre lignes et cache encore « utiliser ».

- Base fermée : « État » s'ouvre ; base revenue, « Réessayer » puis « Gonflée » est notée, et la tension tapée avant est écrite au retour.
- « État » touché deux fois : un seul écran. Bandeau au premier retour, ni au deuxième, ni si la batterie redevient bonne puis de nouveau gonflée. Aucun cycle ajouté.
- Trouvé en revue, corrigé avec le texte du PO : au retour, un nouvel échec d'écriture disait « Tes saisies sont toujours là » alors que les lignes avaient disparu.
- Contre-épreuves : six règles cassées (ouverture malgré le refus, remontée de la fiche, bandeau une seule fois, cycle retiré, lignes qui ne reviennent pas, texte de l'échec), six détectées. « Une seule fois » ne l'était pas au premier essai ; un test est ajouté.
- Cinq tests de revue dans `tests/ui/scanner-revue.test.tsx`. Suite complète, types, lint, expo-doctor, export : voir la fiche 026.
