# 041-14 — Règles 7 pouces longue distance, dont Li-ion

- Fiche parent : trois sous-tickets, **dans cet ordre**. US : CAT-1, CAT-2, CAL-4, CAL-5 (D21)
- Statut : partie a **terminée** (2026-12-26), revue + QA verte, seuils validés par le porteur (D36), **Non vérifié sur appareil** ; partie b **terminée** (2026-12-26), revue + QA verte, **Non vérifié sur appareil** ; partie c **terminée**, fusion acceptée par le porteur, revue + QA **verte** (2026-12-26), acceptée par le PO, **Non vérifié sur appareil**
- Porteur : rien à trancher. Valeurs [P] et textes à faire relire par un pilote expérimenté avant la publication. **2026-12-28 (069)** : tensions Li-ion et type inconnu acceptés en partie, détail au registre.

| Ordre | Partie | Taille | Écran | Dépend de |
|---|---|---|---|---|
| 1 | **a** : bornes, 12S, repère KV | S | non | 041-11 (mêmes fichiers) |
| 2 | **b** : type de batterie dans les calculs | S | non | a, **047** (type `ChimieBatterie`) ; pas en même temps que le 048 |
| 3 | **c** : type de batterie dans la fiche et le formulaire | S | oui | b, 014 |

Une branche et une PR par partie. Ensuite : 041-15 après a, 041-16 après b.

## But
Préparer l'appli avant d'ajouter des pièces 7 pouces et des batteries Li-ion, pour ne pas proposer des pièces qu'elle calcule mal. **Aucune pièce ajoutée ici.**

---

## 041-14a — Bornes, 12S et repère KV

### Bornes de plausibilité [P]
Elles attrapent les fautes de saisie ; ce ne sont pas des règles métier.

| Borne | Avant | Après |
|---|---|---|
| `s_min`, `s_max` d'un ESC ou d'un FC | 1 à 8 | **1 à 12** |
| `s_min`, `s_max` ailleurs ; `s` partout | 1 à 8 | inchangé |
| Poids d'une batterie | 5 à 700 g | **5 à 2 000 g** |
| Capacité | 150 à 6 000 mAh | **150 à 16 000 mAh** |
| Taux C | 5 à 250 | **1 à 250** |
| KV | 800 à 45 000 | **500 à 45 000** |

- Pourquoi 2 000 g : à 16 000 mAh, un pack 6S4P compte 24 cellules de 70 g au plus (Molicel P45B), soit jusqu'à 1 680 g sans les câbles.
- Une seule fonction (catégorie, champ) donne la borne, pour que l'écran de saisie puisse s'en servir. Une borne n'empêche jamais le pilote d'enregistrer sa pièce.
- 12S : rien d'autre à changer (ni schéma, ni base, ni sauvegarde, ni contrôle 5).

### Repère KV, contrôle 6
| Hélice | Diamètres, bornes comprises | S | Plage | Orange au-dessus de | Rouge au-dessus de |
|---|---|---|---|---|---|
| 7 pouces | 6,8 à 7,2 pouces | 6 | 980 à 1 300 KV | 1 300 | 1 600 |

- Plage **[F], à relire par une personne** : tableau d'Oscar Liang déjà noté dans `docs/sources.md`. L'équipe ne rouvre pas ce site.
- Rouge [P] : 1 300 + 25 % = 1 625, arrondi à la centaine.
- Autre nombre de S : « non vérifié ». KV sous la plage : pas d'alerte, comme ailleurs.
- Provisoire : des moteurs de 1 500 KV sont vendus pour cette taille et seront orange. À revoir avec les fiches du 041-15.
- **Remplacé le 2026-12-28 (D38, 067)** : « ok » jusqu'à 1 500, orange au-dessus, rouge au-dessus de 1 800.

### Ne change pas
- Puissance du repli (250 W/kg) et facteurs de style : aucun vol publié ne permet de les ajuster.
- Taille `7po` du filtre : ajoutée au 041-15, avec les premières pièces.

### Critères d'acceptation (tests)
- [x] ESC et FC : 12S accepté, 13S refusé. Moteur, VTX, caméra et batterie : 8S accepté, 9S refusé.
- [x] Chaque nouvelle borne testée des deux côtés : 2 000 / 2 001 g, 16 000 / 16 001 mAh, 1 / 0,9 C, 500 / 499 KV.
- [x] Hélice de 7 pouces en 6S : 1 300 KV « ok », 1 301 et 1 600 orange, 1 601 rouge.
- [x] Diamètres 6,8 et 7,2 : repère trouvé. 6,7 et 7,3, ou 4S avec 7 pouces : « non vérifié ».
- [x] Batterie 6S et ESC 4-12S : contrôle 5 « ok » pour l'ESC.
- [x] Autres tailles : mêmes résultats avant et après.
- [x] `docs/besoins.md` (7 bis) et `docs/catalogue.md` (bornes) à jour ; `npm run verifier` et l'export Android + iOS passent.

**Fichiers** : `src/catalogue/verification.ts`, `src/domaine/parametres.ts`, tests.

### Réalisation de la partie a (2026-12-25)
- Branche `feature/041-14a-bornes-kv-7-pouces`. Statut : **terminée**.
- Bornes : 12S posé dans `CHAMPS_PAR_CATEGORIE` (prévu au 014), pour `esc` et `fc` seulement. Le contrôle du catalogue et l'avertissement du formulaire (`estPeuPlausible`) lisent les mêmes bornes.
- Repère KV : une ligne dans `REPERES_KV`. Registre : seule la ligne du repère KV est reprise ; celles de la Li-ion et la source Molicel restent pour la partie b.
- **Preuve avant/après** : chaque moteur × chaque hélice × un choix de batteries, temps de vol et 8 contrôles : 690 606 résultats du catalogue, identiques (script non gardé). Le test figé du 041-11 (270 résultats) passe aussi. Aucune hélice du catalogue ne dépasse 5,3 pouces.
- **À l'écran** : dans le formulaire d'une pièce, l'avertissement « peu plausible » ne s'affiche plus pour les valeurs désormais admises (ex. ESC 12S, batterie de 8 000 mAh). Rien d'autre. **Non vérifié sur appareil.**
- Test modifié : le KV essayé sous la plage est la moitié du bas, et non le bas − 1 000, négatif en 7 pouces.
- Résultats : types, lint, expo-doctor (20/20), export verts ; 94 suites, 4 511 tests réussis. Six contre-épreuves, toutes détectées puis annulées.

### Revue + QA de la partie a (2026-12-25)
**Verdict : vert pour tout sauf le repère KV. Fusion non validée** : le PO revoit les seuils 1 300 / 1 600 après la remarque du porteur (des 7 pouces longue distance en 1 500 KV existent et sont bien choisis). Complément à relire. Ces deux seuils ne sont pas comptés comme défaut.

**Levé le 2026-12-26** : le porteur a validé 1 300 / 1 600 (D36), après vérification des fiches de fabricants. La réserve ci-dessus ne bloque plus.

**Autres tailles inchangées** (ma propre comparaison, code de `develop` contre code du lot)
- Catalogue : 87 moteurs × 126 hélices × 3 choix de batterie, soit 394 632 résultats (temps dans les 3 styles, 8 contrôles, poussée/poids), 0 écart.
- Diamètres de 0,5 à 10 pouces au centième, 1S à 8S et 12S : seul le contrôle KV change, en 6S seulement, de 6,8 à 7,2 pouces.
- Entre 5,21 et 6,799 pouces, au millième : toujours « non vérifié ». De même à 6,7999 et 7,2001.
- Seuils actuels bien appliqués à 6,8, 7 et 7,2 : 1 300 « ok », 1 300,5 à 1 600 orange, 1 600,5 rouge. À refaire avec les nouvelles valeurs.

**Bornes**
- Rien n'est devenu plus strict. Seules les valeurs prévues ne sont plus signalées.
- Restent signalés, au catalogue comme au formulaire : poids en kg, capacité en Ah ou à 130 000 mAh, 0,5C et 1 000C, 196 KV, batterie, moteur ou VTX en 12S, ESC en 13S.
- 10 tests ajoutés dans `saisie.test.ts` : le formulaire avertit au-delà des nouvelles bornes, sans jamais bloquer.

**Test modifié** : justifié. « Bas − 1 000 » donne − 20 KV en 7 pouces, une valeur impossible. La moitié du bas reste sous la plage pour chaque ligne et vérifie la même règle.

**Documents** : `besoins.md`, `sources.md`, `catalogue.md` et le code disent la même chose. La fiche est intacte après la fusion : seuls le statut, les cases et la réalisation de la partie a diffèrent du texte du PO. La ligne du repère, en double dans `sources.md`, est retirée ; celle qui reste est déjà dans `develop`.

**Mineur, accepté par la règle** : un zéro de trop sur une petite batterie (1 300 → 13 000 mAh) ou un poids de 1 950 g au lieu de 195 g n'est plus signalé. C'est le prix d'une borne unique pour toutes les batteries.

**Contre-épreuves** : 10 sur 10 détectées (bornes trop larges, 12S étendu ou oublié, diamètres et S du repère), puis annulées.

**Vérifications** : 94 suites et 4 521 tests réussis, aucun échec ; types, lint, expo-doctor (20/20) et export Android et iPhone verts.

**Non vérifié sur appareil** : l'avertissement du formulaire.

---

## 041-14b — Type de batterie dans les calculs

### Champ
- `chimie`, facultatif, dans les caractéristiques d'une **pièce batterie** : `lipo`, `lihv` ou `li_ion`. Liste existante du 047 (`CHIMIES_BATTERIE`), à réutiliser.
- **Absent = « je ne sais pas »**, pas « lipo » : les calculs sont alors exactement ceux d'aujourd'hui. Valeur inconnue du moteur : traitée comme absente.
- **Jamais déduit** du nom, de la capacité ou du C.
- JSON : ni migration, ni changement du format de sauvegarde. Les batteries déjà au catalogue ne changent pas ici.

### Valeurs par élément
| Valeur | Li-ion | Lipo, LiHV ou absent | Statut |
|---|---|---|---|
| Nominale (repli ; contrôle 5, côté **minimum**) | **3,6 V** | 3,7 V | [F] pour la cellule lue ; [P] pour toutes les Li-ion |
| Seuil du rouge (contrôle 5, côté **maximum**) | **3,7 V** | 3,7 V | [P], précisé par le PO le 2026-12-26 (I1) |
| Pleine (contrôle 5) | **4,2 V** | 4,2 V | [F] pour la cellule lue ; [P] pour toutes les Li-ion |
| Fin de vol (contrôle 5 seulement) | **3,0 V** | 3,5 V | [P] |
| Part de capacité utilisable | **80 %** | 80 % | [P], inchangée (H4) |

- **Source** : Molicel, « Cell Specifications of INR-21700-P45B », version 0.2, pages 3, 8 et 9 : https://www.kronium.cz/uploads/p45b-datasheet.pdf. « Nominal voltage 3.6V », « End of charge voltage 4.20 ± 0.05V », « Avoid discharge to voltage less than 2.5V ». Une seule cellule lue.
- Côté maximum, 3,7 V est un seuil de sévérité commun, pas la tension nominale d'une Li-ion : pleine, elle atteint 4,2 V comme une lipo et ne doit pas être jugée moins sévèrement.
- 3,0 V garde une marge au-dessus de ces 2,5 V. **Cette valeur n'est jamais affichée ni présentée comme une tension d'atterrissage** ; le nom de la constante dit qu'elle sert à la plage des pièces.
- Un tableau par type dans `parametres.ts`, lu par une seule fonction.

### Effets
1. **Contrôle 5** : les tensions ci-dessus. La remarque `cal.elements.lihv` disparaît pour `lipo` et `li_ion` ; elle reste pour `lihv` et type absent.
2. **Repli du temps de vol** : même formule, avec 3,6 V. Vaut aussi quand le repli sert de haut de fourchette (040).
3. **Qualité au mieux « approchée »** [P] pour la poussée et le temps lus dans un tableau, donc aussi pour poussée/poids. Raison : les essais sont faits à une tension que la Li-ion ne tient pas à fort courant. Les chiffres ne changent pas. « Saisie », « très approximative » et « manquante » restent telles quelles.
4. **Notes**, en plus de l'explication :
   - `cal.poussee.note_li_ion` : poussée lue dans un tableau. Hélice exacte : garder `cal.poussee.exacte` et ajouter la note, car `cal.poussee.approchee` dirait à tort que l'hélice n'a pas été retrouvée.
   - `cal.temps_vol.note_li_ion` : temps lu dans un tableau, `tableau_incertain` compris. Pas pour le repli.
   - Champ facultatif `notes` sur l'estimation. Le 016 les affiche sous l'explication ; si le 016 est déjà fusionné, l'ajouter ici.
5. **Contrôle 8** : même seuil, même orange. Le texte d'alerte devient `cal.decharge.insuffisante_li_ion`.
6. **Rappels de stockage et règles des batteries du pilote** : rien ne change.

### Taux C calculé, pour la saisie du catalogue [P]
À écrire dans `docs/catalogue.md` ; utilisé au 041-16.
> Si la page donne un **courant continu** mais pas de C : `c` = courant continu ÷ capacité en Ah, arrondi au dixième inférieur. Exemple de remarque : « C calculé : 45 A continus ÷ 4,5 Ah = 10. »
> - « continuous », « continue » ou « constant » doit être écrit. Un nombre d'ampères seul (« 140A ») ne suffit pas.
> - Le courant est celui du **pack entier**. Ne jamais multiplier celui d'une cellule : câbles, soudures et prise peuvent limiter avant.
> - C continu publié : le prendre tel quel. S'il s'écarte de plus de 10 % du courant continu publié : champ absent, et le noter.
> - Seulement un maximum bref : champ absent et réserve `decharge_max`.

### Textes
| Clé | Texte |
|---|---|
| `cal.poussee.note_li_ion` | Batterie Li-ion : à plein gaz, sa tension baisse souvent plus que celle d'une lipo. La vraie poussée sera sans doute plus faible. |
| `cal.temps_vol.note_li_ion` | Batterie Li-ion : sa tension est un peu plus basse que celle d'une lipo, donc tes moteurs demandent plus de courant. Prévois plutôt le bas de la fourchette. |
| `cal.decharge.insuffisante_li_ion` | Ta batterie Li-ion annonce environ {{batterie_a, number}} A ({{capacite_mah, number}} mAh × {{c, number}}C), moins que le courant maximal estimé des {{nombre}} moteurs ({{moteurs_a, number}} A). À plein gaz, elle risque de trop chauffer, de s'user plus vite et de perdre beaucoup de tension. Évite les pleins gaz, ou choisis une batterie qui accepte plus de courant, et suis les consignes du fabricant. |

### Critères d'acceptation (tests)
- [x] Type absent ou inconnu : tous les résultats identiques à avant, sur tout le catalogue. `lipo` : seule la remarque LiHV disparaît. `lihv` : rien ne change.
- [x] Contrôle 5, 6S, pièce sans S annoncé, de 20 à 27 V : « ok » en lipo (fin de vol 21 V), orange « limite » en Li-ion (18 V). De 18 à 27 V : « ok » pour les deux.
- [x] Contrôle 5, 6S, pièce de 18 à 26 V : remarque LiHV pour `lihv` et type absent, aucune pour `lipo` et `li_ion`.
- [x] Repli : 6S 8 000 mAh, 1 200 g, hélice de 7 pouces, vol calme : 23,04 min en Li-ion (11,52 à 34,56), 23,68 min sans type.
- [x] Li-ion, hélice du tableau : même poussée qu'en lipo, « approchée », `cal.poussee.exacte` et la note. Hélice proche : `cal.poussee.approchee` et la note.
- [x] Li-ion, poussée saisie : « saisie », sans note. Repli : « très approximative », sans note.
- [x] Li-ion, temps lu dans le tableau : au mieux « approchée », avec la note ; même chose pour `tableau_incertain`, qui reste « très approximative ».
- [x] Contrôle 8 : 4 500 mAh à 10C et 4 moteurs de 35 A : orange, `cal.decharge.insuffisante_li_ion`, 45 A contre 140 A. Même batterie sans type : texte actuel.
- [x] Aucun texte n'affiche 3,0 V.
- [x] `docs/besoins.md` et `docs/catalogue.md` à jour ; aucun texte en dur ; `npm run verifier` et l'export Android + iOS passent.

**Fichiers** : `src/catalogue/schema.ts`, `src/domaine/parametres.ts`, `calcul/poussee.ts`, `calcul/temps-vol.ts`, `modele/estimation.ts`, `compatibilite/electrique.ts`, `src/i18n/fr.json`, tests.

### Réalisation de la partie b (2026-12-26)
- Branche `feature/041-14b-type-batterie`. Statut : **terminée**.
- **Lecture du type** : `src/domaine/calcul/chimie.ts` (nouveau). `chimieDuBuild` rend le type, ou rien s'il est absent ou inconnu ; `tensionsElement` est la seule à lire le tableau `TENSIONS_ELEMENT_V` de `parametres.ts`.
- **Notes** : champ facultatif `notes` sur l'estimation, celui que le temps de vol avait déjà. **Le 016 doit afficher les notes de la poussée et celles du temps** ; aucun écran n'est touché ici. Poussée/poids passe à « approchée » sans note, pour ne pas la montrer deux fois.
- **Part utilisable** : 80 % pour tous les types, donc une seule constante (`CAPACITE_UTILISABLE`), pas une valeur par type.
- **Champ `lihv`** : il n'existe pas, il n'y a que la remarque `cal.elements.lihv`. Rien ne peut donc contredire `chimie` dans les calculs. Seul le nom d'une pièce le pourrait (« LiHV » avec `chimie: lipo`) ; aucune batterie du catalogue n'a encore de type. Proposition pour le 041-16, quand les types seront remplis : un test qui refuse un nom « LiHV » ou « HV » avec un autre type.
- **Preuve avant/après** : chaque moteur × chaque hélice × un choix de batteries, puis chaque batterie × chaque ESC, FC, VTX et caméra (poussée, poussée/poids, temps, 8 contrôles) : 5 209 776 résultats, identiques à `develop` sans type, avec un type inconnu et avec `lihv` (script non gardé). Avec `lipo`, seul le nombre de remarques LiHV change : 430, puis aucune. Un test gardé refait la comparaison sur chaque pièce du catalogue.
- **Conséquence des 3,6 V** : le haut « tableau incertain » d'une Li-ion baisse de 2,7 %. Tout près de la limite du 040, une Li-ion peut donc être « approchée » là où une lipo est « très approximative ».
- **Tests modifiés** : `saisie.test.ts` met `chimie` à part des champs du formulaire, à retirer au 041-14c ; le formulaire garde déjà un type qu'il ne montre pas.
- Registre et source Molicel : déjà dans `docs/sources.md`.
- Résultats : types, lint, expo-doctor (20/20), export Android et iOS verts ; 138 suites, 6 110 tests réussis. Neuf contre-épreuves, toutes détectées puis annulées.
- **Non vérifié sur appareil** : rien de visible tant qu'aucune batterie n'a de type.

### Revue + QA de la partie b (2026-12-26)
**Verdict : rouge**, pour un seul point (I1), qui tient en une ligne. Le reste est vert.

**Important**
- **I1. Contrôle 5 : trop de tension, une Li-ion est moins sévère qu'une lipo.** Pièce dont la fiche ne donne que des volts : le rouge se décide sur la tension nominale. À 3,6 V au lieu de 3,7 V, il devient orange pour l'ESC, le FC et le moteur, alors que les deux batteries sont pleines à la même tension (4,2 V par élément).
  - Exemple : batterie 7S, ESC annoncé jusqu'à 25,2 V. Lipo : rouge, « dépasse ce que la pièce accepte ». Li-ion : orange, « sort un peu », pour 29,4 V une fois pleine. Même chose en 6S sur 22 V et en 3S sur 11 V.
  - Le code suit le tableau de la fiche : c'est la règle qui est à préciser. Aucune pièce du catalogue n'est touchée (essai de 1S à 8S) ; une pièce ajoutée ou corrigée par le pilote peut l'être.
  - Proposition, à confirmer par le PO : du côté du maximum, garder 3,7 V pour tous les types ; 3,6 V ne sert qu'au minimum. Essayée puis annulée : tous les tests de `type-batterie.test.ts` passent. Un test est prêt, désactivé (« remarque I1 »), à activer avec la correction.

**Mineur, à accepter**
- **M1. Limite du 040** : 106 cas sur 8 646 où une Li-ion est « approchée » et une lipo « très approximative ». C'est, à la lettre, une qualité meilleure, mais **pas trompeur** : même valeur centrale, même bas, un haut plus court de 2,7 % au plus, et la note conseille le bas. Le temps d'une Li-ion n'est jamais plus long que celui d'une lipo. Rien à changer.

**Pour le 016** : sa branche n'affiche que les notes du temps. Il faudra y ajouter celles de la poussée, sinon `cal.poussee.note_li_ion` ne sera jamais vue.

**Vérifié**
- Type absent ou inconnu (`nimh`, `null`) : ma propre comparaison, code de `develop` contre code du lot, sur un tiers des trios moteur × hélice × batterie du catalogue (une batterie par nombre d'éléments) : 1 739 400 résultats (poussée, poussée/poids, 3 styles, 8 contrôles), 0 écart.
- Li-ion, mêmes builds : aucun « ok » nouveau, aucune alerte plus faible ; 6 qualités meilleures, le cas M1.
- Contrôle 5 près du minimum : ESC, FC, VTX et moteur passent à l'orange juste au-dessus de 18 V en Li-ion et de 21 V en lipo (6S).
- Notes et texte du contrôle 8 : mot pour mot, une seule fois ; poussée/poids sans note.
- Plusieurs batteries : quantité 2, contrôles comme sans type. Deux types différents : impossible dans un build, la base n'accepte qu'une ligne par rôle ; dans le calcul seul, la première ligne compte.
- `chimie` dans une pièce ajoutée ou une correction : connue, gardée après import ; inconnue, retirée et signalée ; absente, reste absente.

**Fait pendant la passe** : 14 tests ajoutés, dont 4 désactivés pour I1 (contrôle 5 sur les 4 pièces, correction du type) ; deux lignes du 048 en double, identiques, retirées de `docs/sources.md`.

**Contre-épreuves** : 12 sur 12 détectées, puis annulées.

**Résultats** : 138 suites, 6 120 tests réussis, 4 désactivés (I1), aucun échec ; types, lint, expo-doctor (20/20), export Android et iOS verts. `reference-v1.json` non modifié.

**Non vérifié sur appareil** : rien de visible dans ce lot.

### Correction de I1 (2026-12-26)
Règle confirmée par le PO. M1 accepté, rien de changé.
- [x] ESC, FC ou moteur avec un maximum en volts : même niveau en Li-ion qu'en lipo ; 7S sur 25,2 V, 6S sur 22 V, 3S sur 11 V : rouge. VTX : même niveau qu'en lipo (orange).
- [x] 6S sur 25,2 V : « ok » pour les deux ; sur 24 V : orange pour les deux.
- [x] Côté minimum et temps de vol inchangés ; les quatre tests désactivés sont activés.
- Code : constante `TENSION_TROP_HAUTE_V`, lue seulement du côté maximum. Aucun texte ne change.
- Vérifications, avec le catalogue 2026.12.22 : 5 358 804 résultats sans type, identiques à ceux du code de `develop` ; 140 suites, 6 198 tests réussis, aucun désactivé pour I1 ; types, lint, export Android et iOS verts. Contre-épreuve : sans la correction, les tests de l'ESC, du FC et du moteur échouent (celui du VTX non, orange dans les deux cas).

### Relecture de la correction (2026-12-26)
**Verdict : vert.** I1 levé, M1 accepté par le PO. Aucune nouvelle remarque.
- **Règle** : 3,7 V côté maximum pour tous les types ; 3,6 V côté minimum et dans le repli seulement. Le calcul du temps de vol n'a pas changé depuis la première passe.
- **Ma propre grille** (ESC, FC, VTX, moteur ; 1S à 12S ; 30 384 plages en volts) : sans type ou avec un type inconnu, 0 écart avec `develop`. En Li-ion, aucun « ok » nouveau, aucun niveau plus faible, et le même niveau partout quand seul le maximum est donné.
- **Tests de I1** : les 4 sont activés et renforcés (niveau exact, maximum de 15 à 30 V, 6S sur 24 V).
- **Documents** : `besoins.md`, `sources.md` et le code disent la même chose. Corrigé par la QA : le statut de la ligne « Pleine » de la fiche, « idem », renvoyait à la mauvaise ligne depuis l'ajout du seuil.
- **Contre-épreuves** : 2 sur 2 détectées (3,6 V côté maximum, 3,7 V côté minimum), puis annulées.
- **Résultats** : 140 suites, 6 198 tests réussis, aucun désactivé ni en échec ; types, lint, export Android et iOS verts.
- **Non vérifié sur appareil** : rien de visible dans ce lot.

---

## 041-14c — Type de batterie dans la fiche et le formulaire

### Règles
- Formulaire d'une **pièce batterie** (ajout et correction, 014) : un choix parmi quatre. **Aucun type n'est présélectionné** : « Je ne sais pas » est coché au départ et laisse le champ absent.
- Jamais obligatoire, jamais d'alerte s'il manque.
- Fiche d'une batterie : le type s'il est connu ; sinon, comme les autres caractéristiques absentes.
- Correction : elle vaut pour tous les builds (D18) et leurs résultats suivent.
- Les mêmes textes serviront au 024 pour les batteries du pilote.

### Textes
| Clé | Texte |
|---|---|
| `cat.champ.chimie` | Type de batterie |
| `bat.chimie.libelle` | Type de batterie |
| `bat.chimie.lipo` | Lipo |
| `bat.chimie.lihv` | LiHV |
| `bat.chimie.li_ion` | Li-ion |
| `bat.chimie.inconnu` | Je ne sais pas |
| `bat.chimie.aide` | Il est écrit sur l'étiquette ou sur la fiche du fabricant. Dans le doute, laisse « Je ne sais pas ». |

`cat.champ.chimie` sert à la fiche, `bat.chimie.libelle` au formulaire.

### Critères d'acceptation
- [x] Nouvelle batterie sans toucher au type : enregistrée, champ absent.
- [x] Li-ion choisi, puis « Je ne sais pas » : champ retiré, calculs d'avant.
- [x] Type corrigé sur une batterie du catalogue : un build qui l'utilise change de résultat ; une fiche quad ne change pas.
- [x] Type retrouvé après fermeture, puis après export et import.
- [x] Le champ n'apparaît que pour une batterie.
- [x] Choix lu avec son état par le lecteur d'écran ; zones tactiles ≥ 48 × 48 ; aucun texte en dur ; `npm run verifier` et l'export Android + iOS passent.
- [ ] Galaxy S25 Ultra, avant la PR : formulaire et fiche, police au maximum ; captures nuit et terrain pour le porteur.

### Réalisation de la partie c (2026-12-26)
- Branche `feature/041-14c-type-batterie-ecran`. Statut : **terminée**.
- **Formulaire** : le choix du 024 (`ChoixType`, textes `bat.chimie.*`) sert tel quel à l'ajout et à la correction d'une pièce batterie. Nouveau mode de saisie `chimie` dans `caracteristiques.ts` ; la ligne se déplie seule. Aucune donnée ni forme de brouillon nouvelle.
- **Fiche** : `cat.champ.chimie`, en dernier, après le C. La ligne courte des listes (« 6S · 1 300 mAh ») ne change pas.
- **Correction d'une batterie dont le catalogue connaît le type** (aucune aujourd'hui, prévu au 041-16) : « Je ne sais pas » remontre le type du catalogue. Vider un champ rétablit le catalogue (014) : afficher « Je ne sais pas » cacherait le type qui sert aux calculs. **Remplacé au 041-19** (réponse 5 du PO) : trois choix, sans « Je ne sais pas ».
- **Notes de la poussée** : `origine.tsx` les montre comme celles du temps, sous leur explication. `cal.poussee.note_li_ion` n'était visible nulle part. Un test vérifie que chaque `note_*` de `cal` a sa place.
- **Effet vérifié dans l'appli** : Li-ion sur le build 5 pouces 6S : mêmes chiffres, poussée/poids « estimation approchée », deux notes de plus, comparaison changée du seul côté concerné ; VTX 20 à 26 V et décharge : alertes et textes de la Li-ion ; retour à « Je ne sais pas » : écrans identiques au départ. Un quad déjà créé garde sa copie.
- **Deux défauts trouvés par la suite complète, hors du périmètre, corrigés ici** (présents sans ce ticket, dès la réunion des branches) :
  1. l'alerte de décharge de la Li-ion n'avait pas de découpage prévu (017 et 041-14b écrits séparément) : entière, jamais repliée, comme celle de la lipo ;
  2. comparaison (018) : le poids lu pouvait différer d'un dixième du poids écrit (173,35 g : lu 173,3, écrit 173,4). Un seul arrondi désormais, `arrondirDixieme`. À reporter sur la branche du 018 si elle est fusionnée avant.
- **Points posés au PO**, tranchés le 2026-12-26 (réponses plus bas)
  1. `bat.chimie.libelle` : la fiche dit « Type de batterie (facultatif) », l'appli « Type de batterie » depuis le 024, sous le titre « Facultatif ». Proposition : garder le texte du 024.
  2. « Rien n'est présélectionné » : le choix du 024 coche « Je ne sais pas » au départ. Le champ reste absent et aucun type n'est supposé. Proposition : garder, comme pour les batteries du pilote.
  3. Fiche des batteries du catalogue : toutes affichent « Type de batterie : Donnée manquante » jusqu'au 041-16. C'est la règle écrite ci-dessus. Proposition : garder.
  4. Les notes Li-ion ne se lisent que dans « D'où viennent ces chiffres ? ». Proposition : garder, comme la note des 2 à 3 pouces ; l'alerte de décharge, elle, est visible dans les résultats.
- Vérifié : 162 suites, 6 933 tests ; types, lint, export Android et iOS. Sept contre-épreuves, toutes détectées. Captures web nuit et terrain à 412, 360 et 320, police × 2 à 412 et 320 : aucun débord, aucune petite cible
- **Non vérifié sur appareil** : à essayer sur le Galaxy S25 Ultra avant la PR (formulaire, fiche, page « D'où viennent ces chiffres ? », police au maximum, TalkBack).

### Réponses du PO (2026-12-26) [P]
Le 041-14c est accepté tel quel, sans changement de code.
1. **Libellé** : garder « Type de batterie ». Le titre « Facultatif » est juste au-dessus, et c'est le texte du 024. Tableau des textes corrigé.
2. **« Je ne sais pas » coché au départ** : garder. Aucun type n'est supposé. Règle corrigée.
3. **« Donnée manquante » sur les 236 batteries du catalogue** : garder la ligne. « Jusqu'au 041-16 », écrit plus haut, est inexact : ce ticket ajoute des batteries, il ne remplit pas celles déjà présentes. Ticket à créer, « Catalogue : type des batteries déjà présentes » (041-19 si le numéro est libre), à faire avant la publication publique.
4. **Notes Li-ion dans « D'où viennent ces chiffres ? »** : suffisant. La phrase de sécurité, l'alerte de courant entière et « estimation approchée » sont déjà sur les résultats. À confirmer sur le téléphone au 041-16, avec un vrai build longue distance ; à faire relire par le pilote expérimenté.
5. **« Je ne sais pas » en correction, quand le catalogue connaît le type** : acceptable aujourd'hui, car aucun type n'est au catalogue. À changer, voir la règle ci-dessous.

**Règle à livrer au plus tard avec le premier type écrit au catalogue**
- [ ] Correction d'une batterie dont le catalogue connaît le type : trois choix, Lipo, LiHV, Li-ion. Ni « Je ne sais pas », ni `bat.chimie.aide`, qui en parle.
- [ ] « Rétablir » remet le type du catalogue.
- [ ] Type absent du catalogue, ou pièce ajoutée par le pilote : les quatre choix, comme aujourd'hui.
- [ ] Une correction déjà faite par le pilote est gardée quand le catalogue apprend le type.

### Revue + QA de la partie c (2026-12-26)
**Verdict : vert.** Aucune remarque bloquante, importante ou mineure. Relus : le commit de la partie c et sa réunion avec la QA du 018.

**Vérifié**
- **Type** : jamais enregistré sans choix ; « Je ne sais pas » retire le champ ; gardé dans le brouillon, puis après export et import, pour une pièce ajoutée comme pour une correction ; « Rétablir » supprime la correction.
- **Effets** : résultats, « D'où viennent ces chiffres ? » et comparaison suivent le type, d'un seul côté dans la comparaison ; un quad déjà créé ne change pas.
- **Batteries du pilote (024)** : `ChoixType` ne gagne que deux réglages d'affichage facultatifs, que le 024 n'utilise pas. Ses tests passent sans modification.
- **Notes du moteur** : il y en a trois, toutes visibles une seule fois dans « D'où viennent ces chiffres ? ».
- **Alerte de décharge Li-ion** : ses trois phrases sont à l'écran et lues, sans rien déplier, à 412 et à 320 avec la police × 2.
- **Conflit de `BlocComparaison.tsx`** : bien réglé. Le poids lu vient du même arrondi que le poids écrit (`arrondirDixieme`), identique sur 20 000 valeurs, demi-dixièmes compris.
- **Lecteur d'écran et zones tactiles** : ligne lue avec sa valeur, choix lus avec leur état, 48 de haut au moins, police × 1 et × 2.
- **Captures web** : les 20 planches regardées (nuit et terrain ; 412, 360 et 320 ; police × 2 à 412 et 320). Aucun débord, aucun texte coupé.

**Fait pendant la passe** : 2 tests ajoutés (alerte de décharge entière à l'écran et à la lecture) ; réponses du PO reportées.

**Contre-épreuves** : 7 sur 7 détectées, puis annulées. Les deux corrections hors périmètre sont couvertes : alerte de décharge repliée ou sans découpage prévu, et poids lu avec l'ancien arrondi. Avant cette passe, aucun test d'écran ne vérifiait l'alerte entière.

**Résultats** : 162 suites, 6 936 tests réussis, aucun échec ; types, lint, export Android et iOS verts.

**Non vérifié sur appareil** : formulaire, fiche et « D'où viennent ces chiffres ? » sur le Galaxy S25 Ultra, police au maximum, avec TalkBack. À faire avant la PR, avec les captures pour le porteur.

---

## Hors périmètre
Pièces 7 pouces (041-15), batteries longue distance (041-16), alerte de tension basse, tension de stockage propre à la Li-ion (le texte renvoie déjà au fabricant), type dans l'enregistrement des batteries du pilote (colonne : 047, écran : 024).
