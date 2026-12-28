# BUG-041 — À l'import, une gonflée devient « Retirée » sans annonce

- Taille : S — Écran : non (textes inchangés) — US : SAV-2
- Dépend de : 031b, BUG-020, BUG-040. Trouvé en préparant le 069 (point 36).
- Gravité : importante, sécurité des batteries.
- Branche : `fix/BUG-041-import-gonflee`
- Statut : **en revue** (2026-12-28) — **Non vérifié sur appareil**

## Constat
Batterie « Gonflée » sur le téléphone, « Retirée » dans le fichier : après l'import, elle est « Retirée ». Rien ne l'annonce, ni avant ni après, et son rappel quotidien s'arrête. C'était la règle écrite au 031 : entre les deux, l'état du fichier valait.

## Règle [P]
Décision du chef de projet (2026-12-28), d'après la réponse du porteur, pilote, au point 36 du 069 : « l'état le plus prudent est gardé ».

**Gonflée l'emporte sur Retirée, dans les deux sens.** « Retirée » arrête tout avertissement, alors qu'une gonflée demande encore de ne pas recharger. Ordre : Bonne, À surveiller, Retirée, Gonflée. Tableau complet : fiche 031.

## Critères d'acceptation
- [x] Gonflée ici, Retirée dans le fichier : Gonflée gardée, annoncée avant et après, nouvelle sauvegarde demandée.
- [x] Retirée ici, Gonflée dans le fichier : Gonflée, annoncée avant et après (déjà le cas, maintenant prouvé à l'écran aussi).
- [x] Les 14 autres cas et l'état illisible : inchangés.
- [x] Même fichier importé deux fois : même résultat, un seul événement.
- [x] Deux batteries d'ici, Gonflée et Retirée, pour une « Retirée » du fichier : Gonflée.
- [x] Marque « chargée » et rappel : une gonflée chargée après l'import a un seul rappel quotidien, jamais annulé en route ; non chargée, aucun.

### À essayer sur le Galaxy S25 Ultra
- [ ] Sauvegarder avec une batterie chargée « Retirée », la passer « Gonflée », importer le fichier : annoncée avant et après, toujours « Gonflée », rappel à 18 h.

## Textes
Aucun texte ajouté ni modifié, §6.6 des besoins compris. Phrases affichées dans ce cas, relues et justes :
- avant, `sauvegarde.import.etat_gonflee` : « Batterie B-07 : gonflée ici, mais « Retirée » dans le fichier. Elle restera « Gonflée » après l'import. Ne la recharge pas. »
- après, `sauvegarde.apres.etat_gonflee` : « Batterie B-07 : laissée « Gonflée », alors que le fichier la dit « Retirée ». Ne la recharge pas. »

## Réalisation (2026-12-28)
- `src/sauvegarde/etats.ts` : Gonflée passe au-dessus de Retirée dans `GRAVITE` ; l'exception `plusGrave` devient inutile et disparaît. L'annonce, l'événement, la date de sauvegarde effacée et les rappels suivaient déjà l'état gardé.
- `src/domaine/parametres.ts` : commentaire de `PALIER_DECHARGE`, `helice_min_po` est relu (069, point 30).

**Comment tester** : `npm test -- tests/sauvegarde tests/rappels/gonflee-quotidien tests/ui/import-sauvegarde`.

### Tests dont l'attente change
Écrits d'abord : 11 échecs avant la correction, tous sur ce cas.
- `etats-prudents` : une case du tableau, « Retirée » devient « Gonflée ».
- `comparaison-revue` : le tirage au hasard acceptait qu'une gonflée devienne « Retirée » ; il ne l'accepte plus. « Retirée d'après un premier fichier » part maintenant d'une « Bonne », et le départ « Gonflée » est vérifié à part.
- `historique-gonflee` : la batterie reste gonflée après l'import, le test la retire donc ensuite avant de vérifier la question.
- `gonflee-quotidien` : codes de QR d'essai rendus valides, sinon l'import écarte la batterie.

### Vérifications
Types et lint sans erreur. Sauvegarde, rappels, règles des batteries et textes : 58 suites, 1 745 tests verts. Écrans de sauvegarde, d'import et de rappels : 9 suites, 296 tests verts. Suite complète, `expo-doctor` et export non lancés, sur consigne.

### Points d'attention pour la revue
- **Marque « chargée »** : elle vient toujours du fichier, comme pour les autres états gardés (031). Si le fichier dit « Retirée » **et non chargée**, la batterie reste « Gonflée » mais n'est plus notée chargée : le rappel quotidien s'arrête. L'annonce « Ne la recharge pas » et `sauvegarde.apres.charge` restent affichés. Garder la marque du téléphone changerait aussi les cas « Bonne » et « À surveiller », et contredirait l'historique importé : à décider à part.
- **Batterie vraiment retirée depuis, sur un autre téléphone** : elle revient « Gonflée » ici. La repasser « Retirée » prend un appui, sans question.
- Deux batteries d'ici **toutes deux gonflées** pour une seule du fichier, avec des numéros différents : l'annonce d'avant import cite maintenant le numéro de celle qui a le même identifiant, et non le même code. L'état ne change pas.
