# BUG-041 — À l'import, une gonflée devient « Retirée » sans annonce

- Taille : S — Écran : non (textes inchangés) — US : SAV-2
- Dépend de : 031b, BUG-020, BUG-040. Trouvé en préparant le 069 (point 36).
- Gravité : importante, sécurité des batteries.
- Branche : `fix/BUG-041-import-gonflee`
- Statut : **fusionné** (2026-12-28), revue + QA verte — **Non vérifié sur appareil**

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
- [x] Rappel : une gonflée notée « chargée » après l'import a un seul rappel quotidien, jamais annulé en route.

Hors périmètre : la marque « chargée » de ce téléphone, perdue si le fichier dit la batterie non chargée. C'est un défaut, corrigé par le **BUG-042**.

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
- **Marque « chargée »** : dans ce ticket, elle vient encore du fichier. Si le fichier dit la batterie non chargée, elle reste « Gonflée » mais son rappel quotidien s'arrête. **Cette règle n'est pas gardée** : le porteur, pilote, a accepté « rappel jusqu'à « Retirée » ». Correction : fiche `BUG-042-import-charge-gonflee.md`, juste après ce ticket.
- **Batterie vraiment retirée depuis, sur un autre téléphone** : elle revient « Gonflée » ici. La repasser « Retirée » prend un appui, sans question.
- Deux batteries d'ici **toutes deux gonflées** pour une seule du fichier, avec des numéros différents : l'annonce d'avant import cite maintenant le numéro de celle qui a le même identifiant, et non le même code. L'état ne change pas.

## Revue + QA (2026-12-28)
**Verdict : VERT.** Rien de bloquant ni d'important. **Non vérifié sur appareil.**

### Vérifié, en exécutant le code
- **Une batterie d'ici** : 4 états et l'état illisible, par l'identifiant puis par le code, face aux 4 états du fichier (40 imports).
- **Deux batteries d'ici pour une du fichier** : tous les couples, état illisible compris, dans les deux ordres d'enregistrement (200 imports). À chaque fois : phrases exactes avant et après, état en base, puis second import sans changement d'état ni événement de plus.
- **Numéro annoncé** : avant, celui d'une batterie d'ici qui a vraiment l'état annoncé ; après, celui du fichier, que la batterie porte désormais.
- **Deux gonflées d'ici** : le changement signalé est accepté. Les deux numéros sont connus du pilote et les deux batteries sont gonflées ; celle du même identifiant est citée, comme c'était déjà le cas pour les autres états égaux. L'appli ne peut pas créer ce cas : le code d'une batterie ne change jamais. Il faut un fichier modifié à la main.
- **Historique** : un seul événement `etat` daté de l'import, aucun double avec la trace du BUG-020.
- **Textes** : `fr.json` et le §6.6 des besoins ne changent pas.
- **Attentes modifiées** : toutes découlent de la règle, aucune affaiblie. Le tirage au hasard est plus strict qu'avant.
- **Commentaire de `PALIER_DECHARGE`** : conforme à la fiche 069, point 30.

### Contre-épreuves
Sept erreurs mises exprès dans `etats.ts`, sept détectées, annulées : Gonflée et Retirée égales ; Retirée au-dessus de Gonflée ; Retirée sous À surveiller ; À surveiller égale à Bonne ; à gravité égale, la seconde batterie citée ; numéro de la première batterie au lieu de la plus grave ; état égal noté comme gardé. La cinquième n'était vue par aucun test avant la revue.

### Corrigé pendant la revue
- Tests ajoutés dans `comparaison-revue.test.ts` (8), et liste des tests mise à jour.
- Cette fiche présentait la perte de la marque « chargée » comme une règle : elle renvoie au BUG-042. Le test « retirée et non chargée dans le fichier » (`gonflee-quotidien`) fixe ce défaut : son attente est à inverser au BUG-042.

### Résultats
Types et lint sans erreur. Suite complète en huit parts : **284 suites, 10 776 tests verts**. Export Android et iOS réussi. `expo-doctor` : 18 contrôles sur 20, les deux autres demandent un accès réseau refusé à ce poste.

### À la fusion
Conflit attendu dans `docs/sources.md`, ligne « Import d'une sauvegarde » : garder la règle de ce ticket et la colonne de relecture du 069. Petits conflits avec la branche du BUG-042, partie avant cette revue : `docs/reprise.md` et `docs/tests.md`.

### Non vérifié
Aucun essai sur téléphone. CI non lancée.
