# 026 — Scanner et « +1 cycle »

> **Validé par le porteur le 2026-12-25** : maquette, rester sur la fiche après « +1 cycle » (D29), pas de message « tension basse » au MVP (D31).

- Taille : M — Écran : oui — US : BAT-3 (parent P3)
- Dépend de : 024, 035, 037. En parallèle avec 025.
- Statut : en revue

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
- [x] 42 cycles, chargée depuis hier, « +1 » : 43, `cycle_note_plus_chargee` avec 43. « Annuler » : 42, chargée depuis hier. Même résultat avec « -1 ».
- [x] Deux appuis en moins d'une seconde : un seul cycle.
- [x] Échec du « +1 » : le compteur revient, `bat.fiche.erreur_cycle`.
- [x] 0 cycle : « -1 » désactivé, avec `bat.fiche.moins_un.aucun`.
- [x] Une durée saisie après le cycle 43 est dans le cycle 43. Durée tapée puis « Scanner la suivante » : elle est enregistrée.
- [x] Tension 4,5 acceptée ; 4,6 et 25,2 refusées avec `bat.fiche.tension_repos.erreur`, fiche toujours ouverte et cycle gardé ; 3,2 acceptée sans message.
- [x] Aucun quad : pas de ligne « Quad utilisé ».
- [x] Gonflée : bloc rouge avant le numéro ; aucun bouton de charge ni ligne facultative. « Noter un vol déjà fait » ajoute un cycle sans changer l'état.
- [x] Gonflée et chargée, vol déjà fait noté : la confirmation dit qu'elle n'est plus marquée chargée ; « Annuler » remet la marque.
- [x] Retirée : même structure en gris, avec `bat.scan.retiree.resume`.
- [x] État illisible scanné : choix de l'état, aucun « +1 cycle », jamais `bat.scan.inconnu`.
- [x] QR d'un site web, code tronqué : `bat.scan.autre_code`, aucun lien ouvert, le scanner lit encore le suivant.
- [x] Code inconnu : la batterie créée a exactement ce code ; un nouveau scan l'ouvre.
- [x] Caméra refusée, caméra en panne : textes et boutons de la maquette ; « Choisir dans la liste » marche dans les deux cas.
- [x] Le code reconnu n'ouvre la fiche qu'une fois, même lu plusieurs fois de suite.
- [x] Lecteur d'écran : la gonflée est annoncée avant son numéro ; la confirmation est lue sans déplacer le point de lecture et « Annuler » reste.
- [x] Aucun texte en dur ; « +1 cycle » ≥ 112 de haut ; `npm run verifier` et l'export Android + iOS passent.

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

## Réalisation (2026-12-26)

**Non vérifié sur appareil** : vraie caméra, lampe, vibration, réglages du téléphone, gants et soleil.

### Ce qui est fait
- **Liste** : « Scanner » fixe en bas, 64 de haut ; secondaire quand l'atelier est vide.
- **Scanner** (`app/batteries/scanner.tsx`, `src/ui/batteries/Viseur.tsx`, `src/batteries/scan.ts`) : autorisation demandée à l'ouverture de l'écran, une seule fois, relue au retour des réglages. L'écran est remplacé par la fiche : le retour mène à la liste. Format du QR inchangé (035).
- **Fiche** (`BlocCycles`, `LignesFacultatives`, `useCycles`, `src/batteries/cycles.ts`) : l'état est relu en base avant chaque « +1 ». S'il a changé depuis l'affichage (gonflée, illisible, supprimée), aucun cycle n'est noté et la fiche se met à jour.
- **« Annuler »** vise le cycle qu'il annonce (`cycles.annuler`), pas le dernier de la liste.
- **Ajout depuis une étiquette** : `/batteries/ajouter?code=…`, une seule batterie, brouillon séparé par code.
- **320 × 640, police × 2** : « +1 cycle » est visible sans défiler. Le nom, les caractéristiques et la date du dernier cycle passent dessous.
- Bibliothèques : `expo-camera` et `expo-haptics`, par `npx expo install`, compatibles Expo Go. `app.json` : texte iPhone de la caméra, micro désactivé.

### Comment tester
`npx jest scanner cycle-batterie cycles-batterie facultatifs dernierCycle`. Contre-épreuve : dix règles cassées une par une (délai d'une seconde, relecture de l'état, verrou du scanner, code étranger, état illisible, gonflée, « Annuler », code repris, valeur refusée, 4,5 V), dix détectées.

### Textes proposés au PO
| Où | Proposition |
|---|---|
| `bat.fiche.erreur_retrait` | Le cycle n'a pas été retiré. Réessaie. |
| `bat.fiche.dernier_cycle_aujourdhui` / `_hier` | Dernier cycle : aujourd'hui, {heure} / Dernier cycle : hier, {heure}. Sinon : « 24 déc., 16:20 » |
| `bat.fiche.duree.minutes` / `.secondes` | Minutes / Secondes |
| `bat.fiche.duree.erreur` | Entre une durée en nombres entiers, plus grande que 0, avec 59 secondes au plus. |
| `bat.fiche.bouton_cycle.a11y`, singulier | Ajouter un cycle. Batterie {nom}, {n} cycle. |
| `app.json`, autorisation de l'iPhone | La caméra sert à lire le QR code de tes batteries. Aucune image n'est enregistrée. |

### Écarts et points pour la revue
- Un quad choisi peut être changé, pas enlevé : il manque un texte « Aucun ».
- Une valeur facultative refusée bloque aussi un nouveau « +1 cycle », avec son erreur, pour ne rien perdre en silence.
- Police agrandie : le retour est en icône seule (nom lu par le lecteur d'écran). Dans le scanner, le message du code étranger remplace la consigne, sinon l'image sortirait de l'écran.
- À 320 × 640 en police × 2, la confirmation couvre « +1 cycle » pendant 6 s au plus, et un numéro très long (« Grande batterie longue distance 01 ») le repousse sous le bord.
- iPhone : le glissement de retour est désactivé tant que les lignes facultatives sont ouvertes.
- `depots.batteries.lister()` rend aussi `dernier_cycle_le`. `ajouter.tsx` et `ajout.ts` peuvent croiser le 025.
