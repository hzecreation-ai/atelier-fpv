# 064 — Taux de décharge sans « continu » : batteries déjà au catalogue

- Taille : S — Écran : non — US : CAT-1, CAL-5
- Dépend de : 041-16 (fusionné)
- Statut : **prêt** (règle et liste fixées par le PO, 2026-12-27). **Avant la publication publique.**

## But
Au 041-16, le taux des Tattu R-Line V5 2200 a été retiré : la page dit 150C sans « continu », et la GEPRC Storm2.0 presque identique donne 150C comme un maximum. Le même doute existe pour des batteries saisies avant cette règle. Un « ok » en décharge peut y être faux.

## Décision du PO (2026-12-27, sur délégation du porteur) [P]
**24 taux retirés, 5 pages CNHL à relire, le reste gardé.** Taux saisis : 220 → 196, sur 264 batteries.

### Règle
Le taux d'une lipo ou LiHV est **douteux** si sa page ne lève pas le doute (1) et si 2, 3 ou 4 est vrai. Taux douteux : champ `c` absent.

1. **Doute levé** : la page écrit « continu » (« continuous », « continual », « constant », « Dauer… », « max cont. »), ou donne à part une pointe plus haute (« 150C », puis « Burst 300C »). Le taux reste, même avec une jumelle.
2. **Jumelle** : une batterie du catalogue donne le même chiffre **seulement comme maximum**, avec :
   - même nombre de S et même capacité en mAh, exactement ;
   - même taux C, exactement ;
   - poids à **5 % près** : écart ÷ poids de la plus lourde ;
   - type non contradictoire (lipo et LiHV ne sont pas jumelles ; type absent : compter comme identique).
   
   Dimensions et prise ne comptent pas : elles manquent trop souvent.
3. **Même gamme** : même marque, même gamme et version, même taux C qu'une batterie au taux retiré par 2 ou 4. S et capacité peuvent changer. Sans nom de gamme : même marque et même taux.
4. **La page met elle-même le chiffre à distance** : « stated », « manufacturer-stated », plaisanterie sur les taux.

Sans jumelle ni gamme touchée : **taux gardé**, comme au 041-7. Le seul silence de la page ne suffit pas.

### Pourquoi
- **Retirer** : les poids se suivent sur toute la gamme (8 jumelles pour 8 capacités comparables en V5). Garder 150C donnerait un « ok » que rien ne fonde. La règle suit le 041-16, où la 5S 2200 a perdu son taux avec la 6S.
- **Ne pas tout retirer** : le silence est courant. Tout retirer ferait afficher « non vérifié » à beaucoup de pilotes, sans indice contre leur batterie.
- **5 %** : la jumelle la plus éloignée est à 3,9 %, la première écartée à 5,7 % (Zeee 4S 1300). Un seuil entre les deux donne la même liste.
- **Limite** : un même poids est un indice, pas une preuve que les cellules sont les mêmes.
- **Indice contraire** : une boutique donne pour une autre Tattu (2S HV 300) « Discharge Rate: 75C » et « Max Burst: 150 » (041-10). Si une page V5, V3 ou de leur fabricant fait de même, remettre le taux.

### Taux retirés (24)
Le poids de la jumelle est entre parenthèses.

| Batterie | Taux | Raison |
|---|---|---|
| Tattu R-Line V5 4S 850, 100 g | 150C | Storm2.0 4S 850 (99 g) |
| Tattu R-Line V5 4S 1300, 156 g | 150C | Storm2.0 4S 1300 (156 g) |
| Tattu R-Line V5 4S 1550 | 150C | gamme |
| Tattu R-Line V5 6S 850, 145 g | 150C | Storm2.0 6S 850 (144 g) |
| Tattu R-Line V5 6S 1050, 186 g | 150C | Storm2.0 6S 1050 (186 g) |
| Tattu R-Line V5 6S 1200, 197 g | 150C | Storm2.0 6S 1200 (205 g) |
| Tattu R-Line V5 6S 1400, 222 g | 150C | Storm2.0 6S 1400 (224 g) |
| Tattu R-Line V5 6S 1480 | 150C | gamme |
| Tattu R-Line V5 6S 1550, 254 g | 150C | Storm2.0 6S 1550 (252 g) |
| Tattu R-Line V5 6S 1800, 287 g | 150C | Storm2.0 6S 1800 (281 g) |
| Tattu R-Line V3 6S 1050, 200 g | 120C | Storm 6S 1050 (196 g) |
| Tattu R-Line V3 6S 1300, 208 g | 120C | Storm 6S 1300 (207 g) |
| Tattu R-Line V3 6S 1400, 233 g | 120C | Storm 6S 1400 (226 g) |
| BosLipo P7 6S 1050, 182 g | 150C | Storm2.0 6S 1050 (186 g) |
| BosLipo P7 6S 1550, 256 g | 150C | Storm2.0 6S 1550 (252 g) |
| BosLipo P7 4S 1300, 4S 1550 et 6S 1300 | 150C | gamme |
| iFlight Fullsend 6S 1050, 187 g | 150C | Storm2.0 6S 1050 (186 g) |
| iFlight Fullsend 6S 1550, 253 g | 150C | Storm2.0 6S 1550 (252 g) |
| iFlight Fullsend 4S 870 | 150C | gamme |
| iFlight Fullsend 4S 850 | 95C | gamme de la Fullsend 6S 3300, taux retiré au 041-16 |
| Auline 6S 1050, 198,9 g | 120C | Storm 6S 1050 (196 g) |
| Auline 6S 1350 | 120C | gamme |
| CNHL Pizza 4S 2200 | 120C | « stated discharge rating » |

### Pages à relire avant la saisie (13)
Le texte du taux n'est pas noté dans nos fiches. Suivre `docs/sites-a-lire.md` ; noter la phrase ici.

| Pages | Si « continu » ou une pointe à part est écrit | Sinon, ou page illisible |
|---|---|---|
| CNHL Ultra Black 6S 1050, 1400, 1550 ; MiniStar 6S 1300, 1500 | garder | page lue et muette : retirer (jumelles à 3,2, 1,6 et 3,3 % pour les 1050, 1550 et 1300 ; gamme pour les 1400 et 1500). Page illisible : garder, car les pages de même gamme et de même taux déjà lues écrivent « Continual » ou « Continuous » |
| iFlight Fullsend 6S 1050, 6S 1550, 4S 850, 4S 870 | garder | retirer : les pages iFlight déjà lues n'écrivent que « Discharge rate » |
| Tattu R-Line V5 4S 1300, 6S 1050, 6S 1400, 6S 1800 | garder, et revoir toute la gamme avec le PO | retirer |

### Taux gardés
- **« Continu » écrit malgré une jumelle** : Dogcom UCELL 6S 1050 et 1550 ; CNHL MiniStar 4S 850 150C (XT30 et XT60) et 4S 1300 120C.
- **Autres CNHL Pizza** : 4S 600, 1S 350, V2 4S 1200 et Pro 6S 1500 écrivent « Continual ». 6S 1350 et V2 6S 1200 : aucune jumelle.
- **Dogcom 6S 1150, 1260 et 1350** : pointe de 300C donnée à part.
- **Aucune jumelle** : Tattu R-Line V6 160C, V4 130C, R-Line 95C, FunFly 100C et Tattu sans gamme ; Zeee (4S 1300 à 5,7 %, 6S 1300 à 9,2 %) ; BosLipo P7 95C et S8 160C ; GNB ; TBS ; SMC 90C ; TheFPV ; BETAFPV ; Flywoo.
- **Toutes les autres**, dont les 1S et 2S : rien ne change.

### Saisie
- Retirer `c`, et le taux du `nom`, comme au 041-16. **Identifiants inchangés**, même s'ils contiennent « 150c » : des builds s'en servent.
- Pas de réserve `decharge_max` : son texte dit que le fabricant publie un maximum, ce qui serait faux ici.
- Garder la remarque sur le poids, puis ajouter :
  - **jumelle** : « Taux de décharge non saisi : la page annonce 150C sans dire « continu », et la GEPRC Storm2.0 6S 1400 mAh, presque identique, le donne comme maximum. »
  - **gamme** : « Taux de décharge non saisi : la page annonce 150C sans dire « continu », comme la R-Line V5 6S 1400 mAh, dont la jumelle GEPRC le donne comme maximum. »
  - **Pizza 4S 2200** : « Taux de décharge non saisi : la page annonce 120C comme un taux déclaré, sans dire « continu ». » Remplace la phrase actuelle sur le taux.
  - **Auline** : écrire « le titre annonce » au lieu de « la page annonce ». Remplace la phrase actuelle.
  - **Page illisible** : remplacer « sans dire « continu » » par « page non relue, « continu » non confirmé ».

### Texte pour `docs/catalogue.md`
Remplace la ligne « **Lipo et LiHV** » sous « Taux C annoncé sans « continu » » :

> - **Lipo et LiHV** (PO, 2026-12-27, ticket 064) : saisi, sauf doute précis. **Champ absent** si la page n'écrit pas « continu » et ne donne pas à part une pointe plus haute, **et** si l'un de ces cas est vrai :
>   - **jumelle** : une batterie du catalogue donne le même taux seulement comme maximum, avec même S, même capacité, poids à 5 % près (écart ÷ poids de la plus lourde) et type non contradictoire ;
>   - **même gamme** (marque, gamme, version) et même taux qu'une batterie dont le taux est absent pour un doute précis ; sans nom de gamme, même marque et même taux ;
>   - la page met elle-même le chiffre à distance (« stated », « manufacturer-stated »).
>
>   Dire pourquoi dans la remarque, sans `decharge_max`, et ne pas mettre le taux dans le nom. Vérifier dans les deux sens : une nouvelle batterie « maximum » peut rendre douteux un taux déjà saisi.

### Ligne pour `docs/sources.md`
> | Taux C annoncé sans « continu », lipo et LiHV | absent si une jumelle (même S, capacité et taux, poids à 5 % près) le donne comme maximum, ou même gamme | [P] | choix du projet, comparaison des fiches du catalogue | 064 | non |

## Critères
- [ ] Les 13 pages relues, ou notées illisibles ; phrases du taux recopiées ici.
- [ ] Règle dans `docs/catalogue.md` et `docs/sources.md`, appliquée de la même façon aux anciennes et aux nouvelles batteries.
- [ ] Les 24 taux ci-dessus retirés, sauf page relue qui lève le doute. Chacun a sa raison dans la remarque ; seuls `c`, `nom` et `remarque` changent, plus `verifie_le` pour une page relue.
- [ ] Test de la règle 2 sur tout le catalogue : aucune batterie avec `c` n'a de jumelle « maximum », sauf une liste nominative de pages qui écrivent « continu » (5 ci-dessus, plus les CNHL gardées).
- [ ] Test : les batteries retirées donnent « non vérifié » en décharge et demandent `c`.
- [ ] Nombre d'« ok », de « non vérifié » et d'**alertes orange** en décharge, avant et après.
- [ ] Batterie déjà utilisée par un pilote : son build affiche « non vérifié », rien n'est perdu.
- [ ] Identifiants inchangés.

## Points ouverts (hors de ce ticket)
1. **Des alertes orange disparaissent aussi.** Exemple : R-Line V5 4S 850, 127,5 A annoncés pour 160 A demandés. L'orange devient « non vérifié », alors que même le maximum ne suffit pas. Proposition : un ticket pour garder le maximum publié à part et afficher l'orange quand il est déjà insuffisant, jamais « ok ». Il servirait aussi aux GEPRC Storm. **À faire avant la publication publique.**
2. **Le pilote ne voit pas la raison** : la remarque n'est pas affichée. Il peut lire 150C sur l'étiquette et l'entrer lui-même. Proposition, dans le même ticket : une réserve « Taux de décharge (C) non indiqué : la page ne dit pas si le chiffre annoncé est continu. Ne l'entre pas comme une valeur continue. »
3. Règle et seuil de 5 % à faire relire par un pilote expérimenté, avec les autres valeurs [P].
