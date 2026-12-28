# BUG-042 — Un import peut arrêter le rappel d'une gonflée encore chargée

- Taille : S — Écran : non (textes inchangés) — US : SAV-2, BAT-5
- Dépend de : 031, BUG-040, BUG-041. Trouvé en revue du 069.
- Gravité : importante, sécurité des batteries.
- Branche : `fix/BUG-042-import-charge-gonflee` (contient le BUG-041)
- Statut : **revue + QA verte** (2026-12-28), à fusionner — **Non vérifié sur appareil**

## Constat
Une batterie est gonflée et marquée chargée sur le téléphone. Le fichier importé la dit « Bonne » et non chargée. Après l'import, elle reste « Gonflée », mais la marque « chargée » vient du fichier : son rappel quotidien de 18 h s'arrête.

L'appli annonce l'état gardé et dit seulement, en général, que l'état ou la charge des batteries ont pu changer (`sauvegarde.apres.charge`). Rien ne dit que le rappel s'arrête.

Le porteur, pilote, a accepté le 2026-12-28 : **rappel jusqu'à « Retirée »** (point 13 du 068).

## Reproduire
1. Batterie « Gonflée », `chargee_depuis` rempli.
2. Importer une sauvegarde où la même batterie est « Bonne », `chargee_depuis` vide.
3. Résultat : « Gonflée », non chargée, `planifierRappels` ne rend aucun rappel.

Confirmé le 2026-12-28 en exécutant le code (test temporaire, supprimé). Le BUG-041 garde l'état « Gonflée », pas la charge.

## Décision (chef de projet, 2026-12-28) [P]
Par délégation du porteur, qui a accepté « rappel jusqu'à Retirée » (point 13 du 068).

**C'est l'état après l'import qui compte. Toute batterie gonflée après l'import et chargée ici garde sa marque « chargée » si le fichier ne la dit pas chargée**, qu'elle soit gonflée ici ou seulement dans le fichier. Pas gonflée après l'import : rien ne change.

Précisé le même jour, pendant la revue : la première version ne gardait la charge que d'une gonflée **ici**. Chargée et « Bonne » ici, « Gonflée » dans le fichier, elle devenait gonflée sans rappel.

### Cas tranchés en développement, au plus prudent
| Cas | Choix | Raison |
|---|---|---|
| Historique | un marquage « chargée » est ajouté, jamais un cycle | la marque est recalculée depuis l'historique à chaque action |
| Date | celle de la charge d'ici | c'est la vraie |
| Fichier avec un vol ou un marquage **plus récent** (ou de même date) que la charge d'ici | 1 ms après la dernière action du fichier | à sa vraie date, le marquage serait sans effet ; même règle que pour toute action (037, `dateNouvelleAction`). L'historique du fichier n'est pas touché |
| Fichier déjà chargé | sa date est gardée | le rappel d'une gonflée ne dépend pas de la date |
| Marque vide dans le fichier, mais son historique dit « chargée », au moins aussi récemment qu'ici | marque remise d'après cet historique, rien d'ajouté | pas de doublon |
| Date de charge illisible ici | date de l'import | l'historique ignore une date illisible : la marque se perdrait au premier « -1 » |
| Deux batteries d'ici pour une du fichier | une seule chargée suffit, même si c'est une autre qui est gonflée ; date lisible la plus ancienne | un rappel de trop vaut mieux qu'un rappel perdu |
| Une batterie d'ici pour deux du fichier | les deux restent chargées | comme pour l'état (031b) |
| Batterie d'ici abîmée | état lisible : règle appliquée, même si le reste est abîmé. État illisible : charge d'ici gardée si le fichier la dit « Gonflée », sinon charge du fichier | dans le second cas, elle n'est pas gonflée après l'import |
| Pas gonflée après l'import | charge du fichier | inchangé |
| Batteries d'ici illisibles, pilote averti | charge du fichier | rien à comparer |

Une charge gardée n'est pas dans le fichier : `derniere_sauvegarde` est effacée et le bilan demande une nouvelle sauvegarde, comme pour un état gardé.

## Critères d'acceptation
- [x] Gonflée et chargée ici, non chargée dans le fichier (« Bonne », « À surveiller », « Retirée » ou « Gonflée ») : gonflée, chargée, rappel de 18 h planifié.
- [x] Chargée ici et « Bonne », « À surveiller », « Retirée » ou à l'état illisible, « Gonflée » et non chargée dans le fichier : gonflée, chargée, rappel de 18 h planifié.
- [x] « +1 cycle » puis « -1 » après l'import : la marque et le rappel suivent, comme avant. « Stockage » aussi.
- [x] Batterie non gonflée après l'import : rien ne change, la charge du fichier est prise.
- [x] Même fichier réimporté : même résultat, un seul marquage ajouté.
- [x] Importer, exporter, réimporter : rien ne change, ici comme sur un téléphone vide.

### À essayer sur le Galaxy S25 Ultra
- [ ] Sauvegarder avec une batterie en stockage, la marquer chargée puis « Gonflée », importer le fichier : toujours « Gonflée » et chargée, rappel à 18 h.
- [ ] Sauvegarder avec une batterie « Gonflée » et en stockage, la remettre « Bonne », la marquer chargée, importer le fichier : « Gonflée » et chargée, rappel à 18 h, même appli fermée.
- [ ] Ensuite « Noter un vol déjà fait », puis « -1 » : la marque part, puis revient.

## Textes
Aucun texte ajouté ni modifié, §6.6 des besoins compris. Phrases du bilan relues dans ce cas :
- `sauvegarde.apres.etat_gonflee` et `sauvegarde.apres.charge` : vraies.
- `sauvegarde.apres.etat_gonflee_fichier` : vraie, l'état vient du fichier. `sauvegarde.apres.refaire` s'affiche alors aussi, pour la charge.
- `sauvegarde.apres.refaire` : vraie, la charge gardée n'est pas dans le fichier. Si la batterie est gonflée des deux côtés, la phrase s'affiche seule, sans la nommer, comme pour une trace (BUG-020).
- `sauvegarde.apres.notifications` : parle des « rappels de stockage », comme déjà pour toute gonflée chargée. Elle s'affiche maintenant aussi pour une charge gardée.
- Avant l'import, `sauvegarde.perte.autres` compte la charge d'ici parmi les différences, comme il le fait pour un état gardé : trop prudent, pas dangereux.
- `sauvegarde.manque.charge` (date de charge illisible dans le fichier) : « l'appli ne sait plus si elle est chargée… marque-la chargée si c'est le cas ». Pour une gonflée chargée ici, **ce n'est plus tout à fait vrai** : l'appli le sait. Rare et sans danger, laissé tel quel ; à voir par le porteur.

## Réalisation (2026-12-28)
- `src/sauvegarde/etats.ts` : `chercherCharges` applique la règle ; `appliquerEtats` écrit la marque et le marquage.
- `src/sauvegarde/import.ts` : décidé dans la transaction ; le résultat donne `chargesGardees`, compté dans `infosGardees`.
- `src/donnees/depots/sauvegarde.ts` : la lecture d'avant remplacement prend aussi `chargee_depuis`.
- `src/ui/sauvegarde/useImport.ts` : une charge gardée compte pour proposer les notifications au bilan.

Ni le schéma, ni le format de sauvegarde, ni les bibliothèques ne changent.

**Comment tester** : `npm test -- tests/sauvegarde tests/rappels/gonflee-quotidien tests/ui/import-sauvegarde`.

### Tests
Écrits d'abord : 58 échecs avant la correction. Une partie, dont les cas « rien ne change », n'échouait que par l'absence de `chargesGardees` dans le résultat.

Attentes changées :
- `gonflee-quotidien` : le test qui fixait l'ancienne règle (« gonflée, non chargée comme dans le fichier, donc sans rappel ») attend maintenant le rappel, dans les quatre états. Le cas « non chargée des deux côtés, aucun rappel » est vérifié à part.
- `etats-prudents` : le résultat complet d'un import contient un champ de plus, `chargesGardees`.
- `comparaison-revue` : une charge gardée efface aussi la date de sauvegarde. Le tirage met en plus des batteries du fichier en stockage, et vérifie la charge de chaque batterie contre une règle écrite à part.

Contre-épreuves : 9 erreurs mises exprès, puis annulées. 8 détectées d'emblée ; la neuvième (charge gardée non comptée dans `infosGardees`) a demandé un test de plus dans `charge-gonflee`.

### Vérifications
Types et lint sans erreur. Sauvegarde, données, rappels et règles des batteries : 60 suites, 1 455 tests verts. Écrans de sauvegarde, d'import et de rappels, et textes : 21 suites, 985 tests verts. Suite complète, `expo-doctor` et export non lancés, sur consigne. **Non vérifié sur appareil.**

### Points d'attention pour la revue
- **Vol fait sur un autre téléphone après la charge d'ici** : la batterie est peut-être vide, mais reste notée chargée et rappelée. C'est la décision ; « Stockage » ou « Retirée » arrête le rappel.
- **Date décalée** : dans ce cas, « chargée depuis » montre la date de la dernière action du fichier, pas celle de la charge.
- **Action du fichier datée du futur** : la charge l'est aussi, à 1 ms près. Le rappel d'une gonflée n'en dépend pas.

## Revue + QA (2026-12-28)
**Verdict : VERT**, après une correction faite pendant la passe. **Non vérifié sur appareil.**

### Corrigé pendant la revue
- **Important, règle précisée par le chef de projet** : chargée et pas gonflée ici, « Gonflée » et non chargée dans le fichier, la batterie devenait gonflée sans rappel. `chercherCharges` regarde maintenant l'état après l'import. Tests écrits d'abord, en échec avant la correction. L'état illisible ici et deux batteries d'ici pour une du fichier sont couverts.
- Fiche, registre, 031, 031b, maquettes et commentaires alignés.

### Vérifié
- **`noterImport`** reçoit bien `chargee_depuis` du fichier, mais ne lit que l'identifiant et l'état. Le rappel vient ensuite de la base. Aucun rappel, marquage ni écran faux : rien à corriger.
- **Parcours complet**, de l'écran d'import à la notification planifiée, modules natifs simulés : sept paires d'états, un seul rappel quotidien à 18 h, jamais annulé si elle était déjà gonflée ici. Même résultat après une relance simulée (nouveau suivi des rappels, même base et mêmes notifications).
- **Historique** : 300 paires de téléphones au hasard, horloge parfois en avance de 40 jours. Cycles et marquages du fichier intacts, un marquage ajouté au plus, export et réimport stables. « -1 » sur tous les anciens cycles du fichier : elle reste chargée. Une date du futur n'est jamais affichée : « Chargée, date à vérifier ».
- **Cas abîmés et doubles** : choix prudents et exacts.
- **Pas gonflée après l'import** : même état des deux côtés, la ligne est celle du fichier, date de modification comprise.
- **Bilan** : phrases vraies, nouveau cas compris.
- **Attentes modifiées** : justifiées, aucune affaiblie. L'ancien test « donc sans rappel » fixait le défaut. Le tableau « rien ne change » perd les trois cas « Gonflée » dans le fichier, repris avec la nouvelle attente.

### Remarques
- Bloquant, important : aucune restante.
- **m1, mineur** : `sauvegarde.manque.charge` dit « l'appli ne sait plus si elle est chargée » alors que la charge d'ici est gardée, et « marque-la chargée », bouton absent pour une gonflée. Cas rare (date abîmée dans le fichier) et conseil prudent (« Vérifie-la ») : pas assez trompeur pour changer maintenant. À revoir si les textes d'import sont repris.
- **m2, mineur, déjà là avant** : gonflée dans le fichier, date de charge abîmée, et pas chargée ici : ni marque, ni rappel, ni bouton pour la remettre. Seule la phrase de m1 prévient.
- La colonne « Relu » du registre dit encore « marque « chargée » toujours prise dans le fichier » : gardée telle que dans `develop`, sur consigne, à mettre à jour à la fusion.

### Contre-épreuves
14 erreurs mises exprès dans `etats.ts`, `import.ts` et `useImport.ts`, 14 détectées, puis annulées ; témoin sans erreur vert.

### Résultats
`develop` fusionné (BUG-041 compris). Suite complète en 8 parties : 287 suites, 10 858 tests verts. Types et lint sans erreur. Export Android et iOS réussi. `expo-doctor` : 18 contrôles sur 20, les 2 autres (schéma de la configuration, annuaire React Native) demandent un réseau absent ici.

### Non vérifié
- Aucun essai sur téléphone : faire ceux de « À essayer sur le Galaxy S25 Ultra », dont la notification de 18 h appli fermée.
- Les 2 contrôles d'`expo-doctor`, et la CI.
