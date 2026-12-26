# 052 — Un ancien rappel ne parle plus d'une batterie écartée

- Taille : M (S avant l'ajout de l'import et du nouvel ordre) — Écran : non — US : BAT-5 (parent P3)
- Dépend de : 027b. **À terminer avant de donner l'appli à qui que ce soit d'autre que le porteur**, même un seul pilote, même par Expo Go. Ne bloque ni le 027b ni le 027c.
- Statut : **terminé** (2026-12-26), revue + QA verte, fusionné dans `develop` en local — **Non vérifié sur appareil**, à faire avant toute diffusion. Demandé par le PO le 2026-12-26, revu le même jour après la réponse de l'architecte.

## But
Un ancien rappel de stockage ne doit plus compter une batterie devenue « Gonflée » ou « Retirée », même si la mise à jour des rappels échoue : la mettre en stockage passe par le chargeur.

## Constat
Si la base, le délai ou l'autorisation ne se lit pas, tous les rappels en place sont gardés. L'ancien peut sonner une fois par jour, 7 fois au plus, tant qu'aucune mise à jour n'a réussi. Le 027b avertit dans la page et dans la liste, mais le rappel sonne quand même.

## Vocabulaire
- **Batterie écartée** : passée « Gonflée » ou « Retirée », ou écartée par un import (règle 7), depuis la dernière mise à jour réussie.
- **Rappel fautif** : rappel de stockage en place qui compte une batterie écartée.

## Règles
1. **Contenu du rappel** : chaque rappel planifié garde la liste des identifiants des batteries qu'il compte, invisible pour le pilote. Ni numéro ni nom. Liste absente, vide ou mal formée : le rappel est « sans liste », jamais « aucune batterie ».

2. **Étape 1, corriger avant de lire la base**, seulement s'il y a une batterie écartée. Pour chaque rappel fautif, du plus proche au plus lointain :
   - il reste d'autres batteries : le remplacer au même moment, sans l'annuler avant, par `bat.stockage.notif.une_sans_date` ou `.plusieurs_sans_date`, avec le nombre et la liste qui restent [P] ;
   - il n'en reste aucune, ou son heure est déjà passée : l'annuler [P] ;
   - le téléphone refuse, ou le rappel est sans liste : ne rien faire encore.

   Si le téléphone refuse de donner la liste des rappels, passer à l'étape 2. S'il ne répond pas du tout, arrêt et avertissement, comme aujourd'hui.

3. **Étape 2, mise à jour complète**, comme aujourd'hui. Réussie : textes, durées et nombres sont exacts, et c'est fini. Rien d'autre n'est annulé.

4. **Étape 3, seulement si l'étape 2 échoue et qu'il y a une batterie écartée** : relire la liste du téléphone, puis annuler les rappels encore fautifs et les rappels de stockage sans liste [P].

5. **Ce qui ne change pas** : les rappels de stockage qui ne comptent aucune batterie écartée, ceux des gonflées, et tous les rappels en place si la mise à jour échoue sans batterie écartée.

6. **Mémoire des batteries écartées** :
   - elles se cumulent tant qu'aucune mise à jour n'a réussi ;
   - une batterie redevenue « Bonne » ou « À surveiller » n'est plus écartée ;
   - une mise à jour réussie n'oublie que les batteries écartées avant son début et non modifiées depuis ;
   - rien n'est écrit sur le disque.

7. **Import réussi** : un ancien rappel ne compte plus que les batteries présentes après l'import et notées « Bonne » ou « À surveiller » [P]. Toutes les autres qu'il compte sont écartées :
   - l'état qui vaut est celui **d'après** l'import, donc l'état gardé de ce téléphone quand il est plus grave que celui du fichier ;
   - un identifiant absent après l'import est écarté aussi : l'import reconnaît une batterie par son identifiant **ou** par le code de son QR, donc une batterie gonflée peut revenir sous un autre identifiant ;
   - un import qui échoue n'écarte rien.

8. **Autorisation illisible, base lue** : la mise à jour se fait en entier, annulations comprises. L'autorisation reste « non vérifiée » à l'écran. Un refus de planifier est alors un échec.

9. **L'avertissement du 027b ne change pas** : il reste tant que la dernière mise à jour a échoué, même si l'étape 1 ou 3 a tout corrigé. Dans le cas de la règle 8, si tout le reste a réussi, il n'y a pas d'échec à dire.

## Cas où une bonne batterie perd un rappel : acceptés [P]
Principe : perdre un rappel de stockage est moins grave que conseiller de remettre une gonflée sur le chargeur. La mise à jour réussie suivante replanifie les rappels à venir.

| Cas | Décision |
|---|---|
| Rappel sans liste, mise à jour échouée, une batterie écartée | Annulé. Voir « Rappels planifiés avant ce ticket ». |
| Remplacement refusé, puis mise à jour échouée | Annulé. |
| Heure passée, rappel fautif pas encore affiché par le téléphone | Annulé : ce rappel du jour est perdu, ceux des jours suivants restent. Si c'était le dernier et que la mise à jour échoue, il n'y en a plus jusqu'à la suivante qui réussit. |
| Batterie écartée puis redevenue « Bonne », mise à jour toujours en échec | Elle n'est pas remise dans les rappels déjà corrigés. |
| Bonne batterie revenue par l'import sous un autre identifiant, mise à jour échouée | Elle sort des anciens rappels. |

Dans tous ces cas, si la mise à jour a échoué, l'échec est dit comme au 027b. Après un import, il reste sans message immédiat, comme aujourd'hui.

## Limite acceptée : appli fermée avant la fin [P]
- Fermée avant la fin de l'étape 1 ou de l'étape 3 : des rappels fautifs peuvent rester. L'ouverture suivante les corrige **si elle lit la base**.
- Si la base est illisible aussi à cette ouverture, l'appli ne sait plus quelle batterie était écartée. L'ancien rappel peut sonner, et la liste, illisible elle aussi, n'affiche pas l'avertissement du 027b.
- Un arrêt brutal juste après une correction peut, sur Android, rendre l'ancien texte.

Accepté parce qu'il faut deux pannes de suite, et que garder une copie sur le disque ajouterait une donnée à tenir à jour. La seule protection qui reste alors est le texte du rappel lui-même : c'est la raison d'y ajouter « si elle n'est pas gonflée » (choix du porteur, D37).

## Rappels planifiés avant ce ticket
Le 052 passe avant toute diffusion : seuls les téléphones d'essai du porteur peuvent avoir des rappels sans liste. La règle 4 suffit, sans texte neutre à écrire, à deux conditions :
- personne d'autre n'a reçu l'appli avant, par aucun moyen ;
- après l'installation du 052, l'appli est ouverte une fois sur chaque téléphone d'essai et la mise à jour réussit : les rappels sont réécrits avec leur liste. Expo Go et la version signée sont deux applis : le faire dans chacune.

Si l'une n'est pas tenue, revenir vers le PO avant de diffuser.

## Textes
Aucun nouveau. Les textes « sans date » disent déjà « si elle n'est pas gonflée » (D37).

## Critères d'acceptation

### Vérifiés par des tests
Correction :
- [x] B-03 et B-07 dans les mêmes rappels, B-03 passe « Gonflée », base illisible ensuite : tous les rappels de stockage en place comptent 1 batterie, sans durée, aux mêmes moments et avec les mêmes identifiants de rappel. Même chose pour « Retirée ».
- [x] La correction est faite **avant** la première lecture de la base : base qui ne répond pas, rappels déjà corrigés.
- [x] B-03 seule : plus aucun rappel de stockage.
- [x] Trois batteries, une écartée : le texte au pluriel compte 2.
- [x] Rappel fautif à l'heure déjà passée : annulé, jamais replanifié dans le passé ; les jours suivants sont corrigés.
- [x] Deux batteries écartées de suite, base toujours illisible : aucune des deux n'est comptée.
- [x] Batterie écartée pendant une mise à jour en cours : elle n'est pas oubliée quand celle-ci réussit.
- [x] Batterie redevenue « Bonne » avant l'étape 1 : rien n'est corrigé. Redevenue « Bonne » avant l'échec : aucun rappel annulé à cause d'elle à l'étape 3.
- [x] Délai illisible en base (panne de lecture) : mêmes résultats que base illisible.

Refus et pannes du téléphone :
- [x] Remplacement refusé, puis base illisible : le rappel est annulé. Annulation refusée aussi : l'avertissement du 027b est affiché.
- [x] Remplacement refusé, puis mise à jour réussie : rappels exacts, rien d'annulé à tort.
- [x] Le téléphone ne répond pas quand on lui demande ses rappels : rien n'est modifié, l'avertissement est affiché.
- [x] Écriture des étapes 1 et 3 qui aboutit en retard : une nouvelle mise à jour est lancée, comme pour l'étape 2.
- [x] Arrêt après chaque opération de l'étape 1 : chaque rappel est l'ancien ou le corrigé, aucun rappel à venir d'une bonne batterie n'est perdu.

Rappels sans liste :
- [x] Liste absente, vide ou mal formée : gardé si la mise à jour échoue sans batterie écartée ; annulé si elle échoue avec une batterie écartée ; réécrit avec sa liste si elle réussit.

Import, base illisible juste après :
- [x] Batterie gonflée ou retirée dans le fichier : elle n'est plus comptée.
- [x] Batterie gonflée sur ce téléphone et « Bonne » dans le fichier : l'état gardé vaut, elle n'est pas comptée.
- [x] Même code de QR, autre identifiant, gonflée dans le fichier : l'ancien identifiant n'est plus compté.
- [x] Bonne batterie de même identifiant : toujours comptée.
- [x] Batterie écartée avant l'import, « Bonne » après : plus écartée.
- [x] Import échoué : aucun rappel modifié.

Reste :
- [x] Autorisation illisible (refus et absence de réponse), base lue : rappels périmés annulés, nouveaux planifiés, aucun avertissement d'échec. Avec un refus de planifier : avertissement.
- [x] Échec sans batterie écartée : tous les rappels en place sont gardés, comme avant.
- [x] Rappels des gonflées déjà en place : inchangés aux étapes 1 et 3.
- [x] Mise à jour réussie ensuite : rappels identiques à ceux d'une planification normale, sans doublon.
- [x] Aucun numéro ni nom de batterie dans la liste gardée.
- [x] `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra
Dans Expo Go, puis dans la version signée quand elle existe :
- [ ] Deux batteries chargées, une passée « Gonflée » : la notification suivante n'en compte qu'une, et la gonflée a son propre rappel.
- [ ] Appli fermée puis rouverte, puis téléphone redémarré : mêmes rappels, mêmes listes.
- [ ] Rappel remplacé : une seule notification, avec le nouveau texte, à l'heure prévue.
- [ ] « Forcer l'arrêt » dans les réglages Android : noter si le rappel sonne.
- [ ] Les pannes ne se provoquent pas sur l'appareil : écrire « Non vérifié sur appareil » pour elles. iPhone : « Non vérifié », pas d'appareil.

## Points techniques
Architecte, 2026-12-26, d'après la documentation et le code, sans essai sur appareil. **Toutes les règles tiennent**, avec les précisions ci-dessous.

**Contenu** : `content.data = { batteries: string[] }`, rempli avec `batterieIds`. Lire le type et le moment dans l'identifiant du rappel, pas dans `trigger`.

**Mémoire** (règles 6 et 7), dans `src/rappels`, deux données :
- `ecartees` : identifiants écartés, chacun avec un numéro de modification ;
- `importEnAttente` : identifiants « Bonne » ou « À surveiller » du dernier import, ou rien.

**Deux fonctions**, appelées juste après l'écriture en base réussie et juste avant `replanifierRappels()`, sans `await` entre les deux :
- `noterEtat(id, etat)`, depuis `enregistrerEtat`. État proposable (`estProposable`) : retirer de `ecartees`, et ajouter à `importEnAttente` s'il existe. Sinon : ajouter à `ecartees`.
- `noterImport(batteries)`, depuis `remplacer` de `useImport.ts`, avec l'état d'après l'import : `gardes.get(id) ?? etat` (calcul déjà fait plus bas pour `chargee`, à remonter). Les proposables sortent de `ecartees` et forment le nouvel `importEnAttente` ; les autres entrent dans `ecartees`.

**Identifiants disparus à l'import** : `importEnAttente` ne sert qu'une fois.
1. Chaque mise à jour prend à son début l'`importEnAttente` du moment. Une mise à jour commencée avant l'import ne s'en sert pas.
2. À sa première lecture réussie de la liste du téléphone, à n'importe quelle étape, tout identifiant compté par un rappel de stockage et absent de `importEnAttente` entre dans `ecartees`. Puis `importEnAttente` est effacé, sauf si un autre import l'a remplacé.

Une batterie ajoutée après l'import n'est donc pas écartée : la lecture précède toute écriture de cette mise à jour, aucun rappel ne la compte encore. Rien à transmettre à l'ajout ni à la charge.

**Déroulement** :
- L'étape 1 a lieu s'il y a une écartée **ou** un import en attente.
- Une réussite oublie les écartées connues au début et celles tirées de l'import, si leur numéro n'a pas changé.
- L'étape 3 utilise `ecartees` telle qu'elle est à ce moment-là.
- Distinguer « la base ne répond pas » de « le téléphone ne répond pas » : `ErreurSansReponse` ne le dit pas aujourd'hui. Base muette : l'étape 3 a lieu. Téléphone muet en listant, planifiant ou annulant : arrêt, pas d'étape 3. Autorisation muette : on continue (règle 8).

**Précisions sur les règles et les critères** :
- « Avant de lire la base » vaut pour la mise à jour lancée par le changement. Si une autre est en cours, elle finit d'abord, jusqu'à 30 s par réponse manquante.
- Écriture en retard : une nouvelle mise à jour n'est lancée que si une autre a commencé depuis, comme aujourd'hui. Sinon l'écriture arrivée en retard est la bonne, rien à défaire.
- Import fait alors que la base de ce téléphone était illisible : aucun état gardé, celui du fichier vaut. Une gonflée notée « Bonne » dans le fichier redevient comptée, comme dans la base elle-même. Le 052 ne corrige pas ce cas ; le pilote a été averti avant l'import.

**Tests à ajouter** :
- [x] Import, première mise à jour en échec après avoir écrit une partie des rappels, avec une batterie ajoutée et chargée depuis l'import : ni l'étape 3 ni la mise à jour suivante ne l'écarte.
- [x] Import pendant une mise à jour en cours : c'est la suivante qui écarte les identifiants disparus.
- [x] Liste du téléphone refusée à l'étape 1, rendue à l'étape 2 ou 3 : les identifiants disparus sont écartés à ce moment-là.
- [x] Batterie importée « Gonflée », remise « Bonne » avant la première lecture de la liste : pas écartée.
- [x] Téléphone muet à l'étape 2 : pas d'étape 3. Base muette : étape 3 faite.

## Hors périmètre
Règles et heures des rappels (010, 037), planifier le rappel d'une gonflée sans avoir lu la base, écran ouvert par la notification (027c), message immédiat d'échec après un import, bonne batterie supprimée que l'ancien rappel compte encore (nombre faux, sans danger).

## Réalisation (2026-12-26)
**Non vérifié sur appareil.** Aucun écran, texte ni bibliothèque ne change.

- `src/rappels/ecartees.ts` : mémoire des batteries écartées et de l'import en attente.
- `src/rappels/replanification.ts` : les trois étapes. `ErreurSansReponse` dit si c'est la base ou le téléphone.
- `src/rappels/planificateurExpo.ts` : liste gardée dans `content.data`, contrôlée à la lecture.
- `src/ui/batteries/enregistrerEtat.ts` et `src/ui/sauvegarde/useImport.ts` : appellent `noterEtat` et `noterImport`.

Comment tester : `npm test -- tests/rappels charge-rappels import-sauvegarde`.

### Ajouts à la fiche, à valider en revue
La règle « aucun rappel ne conseille de stocker une gonflée » n'était pas tenue dans quatre cas :
1. **Notifications coupées et rappel refusé par le téléphone** : ce n'est pas un échec (027a), mais l'ancien rappel restait et sonnait une fois l'autorisation rendue. L'étape 3 a lieu aussi dans ce cas.
2. **Appli arrêtée avant l'étape 1, puis ouverture qui lit la base mais échoue ensuite** (délai illisible, rappel refusé) : la mémoire était vide. Les gonflées et les retirées lues en base sont maintenant écartées.
3. **Même arrêt après un import** : jusqu'à la première réussite depuis l'ouverture, un identifiant compté et absent des « Bonne » et « À surveiller » de la base est écarté. Ensuite, une bonne batterie supprimée ne fait plus rien annuler.
4. **Écriture abandonnée qui aboutit après une réussite** : tant qu'elle peut encore aboutir, les écartées ne sont pas oubliées, et l'import tient compte des batteries qu'elle contient.

### Points d'attention pour la revue
- Deux imports de suite, le second pendant la mise à jour du premier : seul le dernier est comparé, par la mise à jour suivante.
- Batterie ajoutée et chargée juste après un import, alors qu'une mise à jour commencée avant l'import lit la base : elle peut être écartée à tort jusqu'à la réussite suivante. Un rappel perdu, jamais un mauvais conseil.
- Le test `telephone.test.ts` « création du canal refusée » change d'attente : règle 8.

## Revue + QA (2026-12-26) — **vert**
Sur b1e2256 réuni avec develop (e5641a1, BUG-028 compris). **Non vérifié sur appareil.**

### Contrôles
- Suite complète : 203 suites, 8 278 tests réussis, en quatre parts. Types, lint sans cache, expo-doctor et export Android + iOS réussis (les commandes de `npm run verifier`, lancées une par une).
- `tests/rappels/ecartees-revue.test.ts`, écrit à part : un modèle du téléphone et de la base, départ fixe. À chaque lecture et écriture, refus, silence ou réponse en retard ; à tout moment, changement d'état, import (identifiants changés ou disparus), ajout, charge, suppression, notifications coupées puis rendues, appli fermée. 400 suites dans le dépôt ; 3 000 suites (24 000 tours) passées une fois à la main, sans écart.
- Résultat : après une réussite, les rappels sont ceux d'une planification neuve. Après un échec, un rappel fautif ne reste que dans les cas listés plus bas, et l'échec est rendu. Le rappel propre d'une gonflée dont l'état n'a pas bougé ne disparaît jamais. Une fois les pannes finies, une seule ouverture ou un seul retour dans l'appli remet tout.
- Contre-épreuve : 18 pannes mises dans le code, 18 vues par les tests, puis annulées.
- Critères relus un par un avec leur test. Texte D37 : `fr.json` ne change pas.

### Quand un rappel fautif peut encore rester
Toujours avec un échec rendu, sauf le dernier cas si les notifications sont coupées :
- le téléphone ne répond pas, refuse sa liste, ou refuse aussi l'annulation ;
- appli fermée avant la correction, puis base illisible (double panne acceptée) ;
- import, appli fermée avant la correction, puis au moins deux échecs de suite : la base a été lue, mais pas la liste du téléphone (M1) ;
- rappel **sans liste** qui compte une batterie disparue avec un import, sans aucune gonflée ni retirée connue : seulement sur les téléphones d'essai.

### Les quatre ajouts : justes, à garder
Chacun ferme un vrai trou : retiré seul, il fait échouer au moins un test. Ils tiennent en peu de lignes, dans `ecartees.ts` pour l'essentiel. L'ajout 4 est le plus difficile à lire, mais il est commenté et testé.

### Limite « batterie ajoutée et chargée juste après un import » : reproduite, acceptable
Il faut une mise à jour commencée avant l'import et encore en cours à l'ajout. Si la suivante réussit, rien n'est perdu. Si elle échoue, la batterie sort des rappels **jusqu'à la première réussite**, sans limite de temps tant que la base ne se lit pas. La première ouverture, ou le premier retour dans l'appli, qui réussit la remet. Les deux sont testés.

### Test du 027a changé (`telephone.test.ts`, canal refusé) : légitime
La règle 8 le demande : une autorisation illisible ne bloque plus la mise à jour. L'ancien test gardait un rappel périmé.

### Correction du test au hasard du 027b (e5641a1) : pas d'affaiblissement
Elle est plus stricte : chaque rappel est recalculé à son jour, au lieu du plus grand nombre seulement. Le nombre de rappels (7 ou 0) reste vérifié.

### Remarques
- Bloquant, important : aucun.
- **M1, mineur** : après une fermeture, la comparaison entre la base et les rappels (`enBase`) est oubliée à la fin de chaque mise à jour. La garder jusqu'à la première liste lue fermerait le troisième cas ci-dessus. Trois incidents de suite sont nécessaires : peut attendre.

### Non vérifié
- Tout ce qui est listé sous « Vérifiés sur le Galaxy S25 Ultra », iPhone compris. Le plus important : un rappel remplacé donne une seule notification, avec le nouveau texte, et sa liste est rendue après un redémarrage. Tout le ticket en dépend, et Expo ne le documente pas.
