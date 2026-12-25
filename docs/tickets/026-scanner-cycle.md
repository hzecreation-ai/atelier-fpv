# 026 — Scanner et « +1 cycle »

> **Validé par le porteur le 2026-12-25** : maquette, rester sur la fiche après « +1 cycle » (D29), pas de message « tension basse » au MVP (D31).

- Taille : M — Écran : oui — US : BAT-3 (parent P3)
- Dépend de : 024, 035, 037. En parallèle avec 025.
- Statut : à faire

## But
Noter une batterie en moins de 5 secondes, dehors, avec des gants, sans se tromper.

Références : maquette §5 et §8 ; planche, partie « Scanner » ; `identite.md` §5.2 et §8 ; `docs/besoins.md` BAT-3 et §6.6 ; fiches 010, 035 et 037.

## Dans ce ticket
1. « Scanner » dans la liste, écran du scanner, lampe, cas d'erreur.
2. Dans la fiche : compteur, « +1 cycle », « -1 », « Annuler », lignes facultatives, « Scanner la suivante ».
3. Fiches gonflée et retirée : « Noter un vol déjà fait ».

## Règles
- **Gonflée d'abord** : le bloc rouge est au-dessus du numéro, avec `bat.scan.gonflee.resume` en entier. Ni « +1 cycle » en grand, ni charge, ni stockage, ni facultatif.
- **État illisible** : le scan ouvre le choix de l'état, avec `bat.illisible.texte`. Aucun cycle avant ce choix [P]. L'erreur `ErreurLigneIllisible` est rattrapée, jamais montrée comme un code inconnu.
- **Charge** : « +1 cycle » la retire, « -1 » et « Annuler » la remettent avec sa date d'origine. La confirmation le dit toujours (`bat.fiche.cycle_note_plus_chargee`, `bat.fiche.cycle_retire_chargee`), y compris pour une gonflée, dont le rappel s'arrête alors.
- **Un appui, un cycle** : un deuxième appui dans la seconde est ignoré.
- **Facultatif** : visible après l'appui, enregistré dans ce cycle-là. Une valeur valable en cours de saisie est enregistrée quand on quitte la fiche ou qu'on touche « Scanner la suivante » ; une valeur refusée affiche son erreur et garde la fiche ouverte. Le cycle, lui, est déjà noté.
- **Tension au repos** : par élément ; au-dessus de 4,5 V, refusée [P], jamais convertie. Aucun commentaire sur une tension basse (B3).
- **Code étranger** : rien n'est ouvert, le scanner continue.
- **Code inconnu, « Créer une batterie »** : une seule batterie, qui reprend ce code ; `bat.ajout.numero_etiquette` sous le numéro. Une saisie déjà commencée au 024 n'est ni remplacée ni mélangée.
- Après chaque cycle ajouté ou retiré, appeler `replanifierRappels` (027a) s'il est fusionné ; un échec n'annule pas le cycle.

## Textes
`identite.md` §8 (`bat.fiche.*`, `bat.scan.*`) et maquette §8.3, partie 026, mot pour mot. `bat.scan.inconnu.aide` n'est affiché qu'une fois le 031 fait.

## Critères d'acceptation

### Vérifiés par des tests
- [ ] 42 cycles, chargée depuis hier, « +1 » : 43, `cycle_note_plus_chargee` avec 43. « Annuler » : 42, chargée depuis hier. Même résultat avec « -1 ».
- [ ] Deux appuis en moins d'une seconde : un seul cycle.
- [ ] Échec du « +1 » : le compteur revient, `bat.fiche.erreur_cycle`.
- [ ] 0 cycle : « -1 » désactivé, avec `bat.fiche.moins_un.aucun`.
- [ ] Une durée saisie après le cycle 43 est dans le cycle 43. Durée tapée puis « Scanner la suivante » : elle est enregistrée.
- [ ] Tension 4,5 acceptée ; 4,6 et 25,2 refusées avec `bat.fiche.tension_repos.erreur`, fiche toujours ouverte et cycle gardé ; 3,2 acceptée sans message.
- [ ] Aucun quad : pas de ligne « Quad utilisé ».
- [ ] Gonflée : bloc rouge avant le numéro ; aucun bouton de charge ni ligne facultative. « Noter un vol déjà fait » ajoute un cycle sans changer l'état.
- [ ] Gonflée et chargée, vol déjà fait noté : la confirmation dit qu'elle n'est plus marquée chargée ; « Annuler » remet la marque.
- [ ] Retirée : même structure en gris, avec `bat.scan.retiree.resume`.
- [ ] État illisible scanné : choix de l'état, aucun « +1 cycle », jamais `bat.scan.inconnu`.
- [ ] QR d'un site web, code tronqué : `bat.scan.autre_code`, aucun lien ouvert, le scanner lit encore le suivant.
- [ ] Code inconnu : la batterie créée a exactement ce code ; un nouveau scan l'ouvre.
- [ ] Caméra refusée, caméra en panne : textes et boutons de la maquette ; « Choisir dans la liste » marche dans les deux cas.
- [ ] Le code reconnu n'ouvre la fiche qu'une fois, même lu plusieurs fois de suite.
- [ ] Lecteur d'écran : la gonflée est annoncée avant son numéro ; la confirmation est lue sans déplacer le point de lecture et « Annuler » reste.
- [ ] Aucun texte en dur ; « +1 cycle » ≥ 112 de haut ; `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Appli fermée, mode avion, gants fins, plein soleil : de l'icône au cycle noté en moins de 5 s, 9 fois sur 10. Noter les temps. Refaire hors d'Expo Go à la première version installable.
- [ ] Six batteries à la suite avec « Scanner la suivante » : six compteurs justes.
- [ ] Étiquettes de la planche, au soleil, à l'ombre et avec la lampe.
- [ ] Autorisation de la caméra refusée, puis accordée dans les réglages : le scanner marche au retour.
- [ ] 320 × 640 et police au maximum : « +1 cycle » visible sans défiler (en navigateur si besoin).
- [ ] Captures nuit et terrain jointes pour le porteur : scanner, avant, après, gonflée.

## Technique
- `expo-camera` et `expo-haptics`, par `npx expo install`, compatibles Expo Go.
- Ne pas passer de date à `cycles.ajouter`.

## Hors périmètre
Bouton de charge et de stockage dans la fiche (027), message « tension basse » (B3), correction d'un ancien cycle, liste des cycles, associer une batterie à un quad (029).
