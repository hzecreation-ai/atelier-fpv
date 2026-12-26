# BUG-033 — Petit écran, police × 2 : la confirmation recouvre le compteur et « +1 cycle »

- Trouvé le 2026-12-26, revue accessibilité du 033.
- Gravité : **moyenne**. Rien n'est perdu, mais le geste principal est caché juste après son usage.
- Statut : **terminé** (2026-12-26), revue + QA verte, fusionné dans `develop` en local — **Non vérifié sur appareil** : critères du Galaxy encore ouverts

## Reproduire
Navigateur, 320 × 640, police × 2, nuit ou terrain. Fiche d'une batterie chargée, « +1 cycle ».

Attendu : le nouveau nombre de cycles et « +1 cycle » restent visibles.
Obtenu : « Cycle 5 noté. La batterie n'est plus marquée chargée. » prend cinq lignes et « Annuler » une sixième. Le bandeau va de l'état de la batterie jusqu'à « Scanner la suivante » : compteur, « +1 cycle », « -1 » et « Marquer chargée » sont dessous.

Pendant 6 s. **Avec un lecteur d'écran, jusqu'à l'action suivante** : quelqu'un qui voit un peu et utilise TalkBack garde l'écran caché.

À 412 en police normale, seules les lignes du bas sont couvertes : comportement voulu.

## Cause
`src/ui/Confirmation.tsx` : bandeau posé au-dessus du bouton fixe, sans hauteur maximale. Le bouton fixe tient déjà sur deux lignes.

## Pistes, à trancher par le designer
1. Police agrandie : bandeau posé en bas, par-dessus « Scanner la suivante », qui n'est pas utile dans la seconde. Proposition par défaut.
2. Texte plus court en police agrandie. Demande un nouveau texte.

## Critères
- [x] À 320 × 640 et police × 2, le compteur et « +1 cycle » restent visibles et utilisables pendant la confirmation.
- [x] « Annuler » garde sa zone de 48 × 96 et reste sans effet la première seconde.
- [x] À 360 et 412 en police normale, rien ne change.

Pas de test reproducteur : Jest ne calcule pas la mise en page. À vérifier par capture.

## Décision du designer (2026-12-26)

**La piste 1 seule ne suffit pas.** Mesures prises sur la capture (320 × 640, police × 2, sans les zones système) :

| Élément | Haut | Bas |
|---|---|---|
| « +1 cycle », une fois le cycle noté | 383 | 495 |
| Bouton fixe « Scanner la suivante », marges comprises | 500 | 640 |
| Bandeau actuel (311 de haut), s'il était posé à 8 du bas | 321 | 632 |

Il couvrirait encore tout « +1 cycle ». Il faut donc **les deux pistes** : bandeau en bas **et** texte affiché plus court. Aucun nouveau texte affiché : les versions courtes existent déjà.

### 1. Place
- Nouvelle option de `confirmer` : `surPied: true`. Elle n'agit que si `fontScale >= POLICE_AGRANDIE` (1,3), le même seuil que l'empilement des boutons.
- Effet : `bottom` = zone système du bas + `ESPACES.esp2`, par-dessus le bouton fixe.
- Elle ne vaut que sur l'écran d'où part la confirmation (`adresse === adresseDepart`). Après un changement d'écran, la place habituelle s'applique : au-dessus des onglets ou du bouton fixe.
- À passer par **toutes** les confirmations de la fiche batterie : `useCycles.ts` et `BoutonCharge.tsx`.

### 2. Texte affiché
Nouvelle option `court` : affiché à la place de `texte` à partir de la même taille de police. Le texte complet reste celui de `accessibilityLabel` et de l'annonce.

| Texte complet, lu | `court`, affiché en police agrandie |
|---|---|
| `bat.fiche.cycle_note_plus_chargee` | `bat.fiche.cycle_note` : « Cycle 5 noté » |
| `bat.fiche.cycle_retire_chargee` | `bat.fiche.cycle_retire` : « Cycle retiré » |

Rien n'est perdu : la ligne « Chargée » et le bouton « Marquer chargée » de la fiche montrent déjà le changement.

**Exception voulue** : `cycle_note_refus` et `cycle_note_refus_plus_chargee` restent entiers, car ils annoncent une valeur perdue qui n'est écrite nulle part ailleurs. Dans ce cas rare, le bandeau monte et peut couvrir « +1 cycle » pendant 6 s. Les messages d'échec (`erreur_cycle`, `erreur_retrait`) restent entiers aussi ; ils prennent environ trois lignes et peuvent mordre sur le bas de « +1 cycle ».

Hauteur attendue de « Cycle 5 noté » avec « Annuler » dessous : 120 environ, donc de 512 à 632. « +1 cycle » reste entièrement libre.

### 3. « Annuler »
- Toujours en bas à droite du bandeau, zone 48 × 96, sans effet la première seconde : inchangé.
- Il tombe alors dans la zone du bouton fixe. Le nouvel emplacement de « +1 cycle » n'y est jamais, sans défilement.
- La seule position ne garantit pas tout : au **premier** cycle, le bouton fixe n'existe pas encore, et la ligne « Chargée » qui disparaît fait remonter « +1 cycle ». Le doigt peut donc être encore près du bas. C'est la seconde sans effet qui protège ce cas : ne pas la raccourcir.
- C'est aussi pourquoi `surPied` est réservé à la fiche batterie. Ailleurs, un bouton fixe peut lui-même déclencher la confirmation, et « Annuler » viendrait sous le doigt.

### 4. Autres écrans
Rien ne change : au-dessus des onglets ou du bouton fixe, texte entier. Aucun n'a un geste répété comme « +1 cycle », et le bandeau part au bout de 6 s.

### 5. Lecteur d'écran, sur tous les écrans
Le bandeau reste jusqu'à l'action suivante. Il faut donc pouvoir le fermer, sinon il cache « Scanner la suivante » sans fin.
- Lecteur actif seulement : le texte du bandeau devient un bouton (`accessibilityRole="button"`), qui ferme la confirmation comme la fin des 6 s (`onFermer`). Pas d'arrêt de plus : le texte en était déjà un. « Annuler » reste un bouton séparé.
- Zone du texte : 48 de haut au moins.
- Indice lu (`accessibilityHint`), nouvelle clé à faire relire par le `product-owner` : `commun.confirmation.fermer.a11y` = « Ferme ce message ».
- Sans lecteur d'écran, le texte n'est pas un bouton.

### Critères ajoutés
- [x] 320 × 640, police × 2, batterie chargée puis « +1 cycle » : « Cycle 5 noté » et « Annuler » sont affichés, le compteur et « +1 cycle » sont entièrement visibles. Même résultat avec « Cycle 128 noté ».
- [x] Même essai à police × 1,3 et × 1,5, puis avec « -1 » sur un cycle qui avait déchargé la batterie.
- [x] Le texte complet est lu et annoncé, même quand le texte court est affiché.
- [x] Valeur refusée au cycle d'avant : le message entier est affiché.
- [ ] TalkBack : un double appui sur le texte ferme le bandeau et rend « Scanner la suivante » visible.
- [x] Quitter la fiche pendant la confirmation : elle reprend sa place habituelle sur l'écran suivant.
- [x] Police inférieure à × 1,3 : place et texte inchangés.

Non vérifié sur appareil : les zones système du S25 Ultra réduisent la hauteur utile.

## Réalisation (2026-12-26)
**Fait**, selon la décision du designer : options `surPied` et `court` de `confirmer`, utilisées par « +1 cycle », « -1 », « Annuler », « Marquer chargée » et « Marquer en stockage », échecs compris. Avec un lecteur d'écran, sur tous les écrans, toucher le texte ferme le message.

**Écart avec la décision** : `surPied` contient l'adresse de la fiche, au lieu de `true`. Une écriture lente peut finir après que le pilote a quitté la fiche : avec `true`, le message couvrirait alors le bouton fixe de l'écran suivant.

**Mesuré dans un navigateur** (« +1 cycle », cycle noté, puis haut du message)

| Écran | « +1 cycle » | Message |
|---|---|---|
| 320 × 640, police × 2, « Cycle 5 noté » ou « Cycle 128 noté » | 383 à 495 | à partir de 512 |
| 360 × 740, police × 1,3 et × 1,5 | finit à 440 et 455 | sous « Marquer chargée » |
| 412 × 915, police normale | inchangé | inchangé |

**Accepté par le designer** : après une valeur refusée, le message entier couvre « +1 cycle » à 320 en police × 2, pendant 6 s.

**Tests** : `tests/ui/confirmation-police.test.tsx`, 10 tests. Contre-épreuve : quatre défauts remis dans le code, tous détectés.

**Pour la revue** : `src/ui/Confirmation.tsx`, `src/ui/batteries/useCycles.ts`, `BoutonCharge.tsx`.

**À essayer sur le téléphone** : police au maximum, batterie chargée, « +1 cycle » puis « Annuler ». Avec TalkBack, double appui sur le texte du message : il se ferme.

## Revue + QA (2026-12-26)

**Verdict : vert.** Non vérifié sur appareil, ni avec TalkBack.

| Vérifié | Résultat |
|---|---|
| Bon cycle | « Annuler » vise le cycle du message, même si un autre est enregistré ensuite ; un seul retrait en double appui |
| Seconde sans effet | gardée ; changer de police ne la relance pas |
| Écriture lente finie sur la fiche d'une autre batterie | place habituelle, et « Annuler » retire le cycle de la bonne batterie |
| Changement d'écran, liste des batteries ouverte comme par un rappel | le message ne se pose jamais sur les onglets ni sur le bouton d'un autre écran |
| Police changée appli ouverte | texte et place suivent, dans les deux sens |
| Fiche ouverte par le scanner | même place |
| Texte court | il tait seulement la fin de « chargée ». La fiche le montre : bouton « Marquer chargée ». À 320 il faut défiler pour le voir, mais la ligne « Chargée » a disparu du haut. Aucune consigne de sécurité raccourcie |
| Police normale | texte et place inchangés, mesurés à 412 |
| Captures, nuit et terrain, 412 et 320 | 320 × 640, police × 2 : « +1 cycle » finit à 471, message à partir de 512 |

**Bloquant** : aucun.

**Important, hors ticket** : BUG-037. Batterie chargée, un double appui dans le bas de « +1 cycle » touche ensuite « -1 » et retire le vol. Existait avant, y compris en police normale.

**Mineur** : avec TalkBack, le message est une zone annoncée et il est aussi annoncé par le code : écouter s'il est dit deux fois.

**Tests** : `tests/ui/confirmation-police-revue.test.tsx`, 7 tests et le reproducteur de BUG-037. Contre-épreuves détectées : place gardée sur tous les écrans, « Annuler » sans l'identifiant du cycle. La seconde passait au début ; un test a été ajouté.
