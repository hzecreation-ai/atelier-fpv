# 031b — Comparer le téléphone et le fichier, garder l'état le plus prudent

- Taille : S — Écran : non — US : SAV-2 (parent 031)
- Dépend de : 011, BUG-004. En parallèle de 031a et du 047 : ne pas toucher à `fichiers.ts`, ni au format, ni aux migrations.
- Statut : prêt, aucun choix du porteur n'est attendu

## But
Une vieille sauvegarde ne doit pas remettre « Bonne » une batterie notée gonflée depuis, et le pilote doit pouvoir lire ce qu'il va perdre. Ce ticket fait le calcul et l'écriture ; 031d fait l'écran.

Références : fiche 031, « Règles » ; `docs/design/maquettes-031-033.md` §4.3 et §9, réponse 1.

## Dans ce ticket
1. **Comparaison**, fonction pure : contenu de la base (`lireTout`) et `AnalyseValide` donnent les états de batterie différents et les pertes. Elle rend des données, aucun texte.
2. **État prudent**, dans la transaction de l'import : relire les états d'ici, remplacer, écrire l'état gardé.
3. L'import rend ce qui s'est réellement passé, pour le bilan : états gardés, états illisibles, batteries gonflées disparues.

## Règles

### État de batterie [P]
- **Même batterie** : même identifiant **ou** même code de QR. Le numéro ne compte pas : deux batteries peuvent avoir le même.
- Le tableau des 16 cas est dans la fiche 031. En bref : l'état d'ici est gardé s'il est plus grave (Bonne, puis À surveiller, puis Gonflée ou Retirée) ; entre Gonflée et Retirée, celui du fichier vaut.
- Deux batteries d'ici pour une seule du fichier : la plus grave compte. Un état lisible l'emporte sur un état illisible.
- **État gardé** : `etat` et `modifie_le` changent, et un événement `etat` est ajouté, à la date de l'import. Le reste de la batterie vient du fichier.
- **État illisible ici**, sans autre batterie correspondante lisible : l'état du fichier est pris et la batterie est signalée.
- **Gonflée ici, absente du fichier trié** : signalée à part. Elle n'est jamais ajoutée au contenu du fichier.
- Les états sont relus dans la transaction, jamais repris de la comparaison d'avant.

### Pertes
- Comparées au fichier **après** son tri.
- Nommées : batteries, quads (archivés compris), builds, pièces ajoutées ou corrigées non archivées. Une batterie retrouvée par son code n'est pas perdue.
- Cycles : nombre de cycles **non annulés** d'ici, absents du fichier, sur les batteries gardées. Ceux d'une batterie perdue ne sont pas comptés à part.
- « Autres changements » (oui ou non) : toute autre donnée d'ici absente ou différente dans le fichier. Ignorer `derniere_sauvegarde`, et la valeur de `photo_chemin` : une photo présente ici et absente du fichier compte.
- Ce que le fichier a **en plus** n'est pas une perte.
- Une ligne d'ici abîmée ne fait pas échouer la comparaison. Nom illisible : `null`.
- Distinguer « téléphone vide », « aucune perte » et « base illisible ».
- Le brouillon de pièce n'est pas dans la base : 031d s'en charge.

### Base illisible
Si la lecture des états échoue dans la transaction, l'import échoue et rien n'est remplacé, **sauf** si l'appelant dit explicitement que le pilote a été averti (`sauvegarde.perte.inconnue`). Par défaut : échec.

## Critères d'acceptation, vérifiés par des tests
- [ ] **Même identifiant** : les 16 cas du tableau.
- [ ] **Même code de QR**, identifiants différents : les 16 cas aussi, et la batterie n'est pas dans les pertes.
- [ ] Même numéro seulement : deux batteries différentes, aucun état repris.
- [ ] Deux batteries d'ici, « À surveiller » par l'identifiant et « Gonflée » par le code, pour une « Bonne » du fichier : « Gonflée ».
- [ ] **État illisible** ici : état du fichier, batterie signalée, import réussi. Avec une seconde correspondance « Gonflée » : « Gonflée ».
- [ ] **Gonflée absente du fichier** : signalée par la comparaison et par le résultat de l'import. Même résultat si le tri l'a écartée.
- [ ] **Historique** : état gardé, un seul événement `etat` en plus, daté de l'import ; cycles, mesures, charge et autres événements identiques au fichier. État du fichier pris : aucun événement ajouté.
- [ ] Importer deux fois le même fichier : l'état reste gardé.
- [ ] Batterie passée « Gonflée » entre la comparaison et l'import : elle le reste et figure dans le résultat.
- [ ] **Tout ou rien** : erreur provoquée pendant l'effacement, l'insertion et l'écriture de l'état gardé ; à chaque fois la base est identique à avant.
- [ ] Lecture des états impossible : échec par défaut, base inchangée ; import réussi si l'appelant a averti le pilote.
- [ ] Pertes : une de chaque sorte est nommée ; un cycle annulé n'est pas compté ; un champ modifié donne « autres changements ».
- [ ] Export puis comparaison immédiate, avec une photo : aucune perte, aucun état différent. Téléphone vide : distingué.
- [ ] Les tests existants de `tests/sauvegarde` passent sans être assouplis ; `reference-v1.json` inchangé.
- [ ] `npm run verifier` passe.

## Hors périmètre
Écran et textes (031d), fichiers et partage (031a), format v2 (047), brouillons, photos sur le téléphone, rappels, fusion de deux sauvegardes.
