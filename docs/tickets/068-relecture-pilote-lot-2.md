# 068 — Relecture par le porteur, pilote : second lot de 14 points, et tri des règles restantes

- Taille : S — Écran : non — US : CAL-3, CAL-4, CAL-5, BAT-4 à BAT-6
- Dépend de : 067. Branche : `feature/068-relecture-pilote-lot-2`
- Statut : **en revue** (2026-12-28) — documentation seulement

## Contexte
Suite du 067. Le 2026-12-28, le chef de projet a présenté 14 points de plus au porteur, en tant que pilote, puis demandé le tri des règles restantes.

**Le relecteur est le porteur du projet, pilote FPV expérimenté. Ce n'est pas une relecture indépendante.**

**Sa réponse, mot pour mot** : « le second lot me va, passe au tri des règles secondaires ».

Elle accepte les 14 points tels que présentés. Elle n'accepte **pas** le tri : il est fait par l'équipe et reste à vérifier en revue.

## Les 14 points
« Ligne » = rang de la règle dans le registre de `docs/sources.md`, de 1 à 97, le 2026-12-28.

| N° | Présenté et accepté | Pas présenté, donc à relire | Ligne |
|---|---|---|---|
| 13 | Gonflée encore chargée : pas de chargeur, même pour la mettre en stockage ou mesurer sa résistance interne ; rappel jusqu'à « Retirée » | les textes exacts ; l'absence de rappel de stockage ; gonflée non chargée et batterie retirée, pour la mesure | 25, 26, 42 |
| 14 | « À surveiller » : chauffe inhabituelle, autonomie en baisse ou élément qui se vide plus vite ; « retire-la au moindre doute » | le reste de `bat.etat.a_surveiller.aide` : « Observe-la à chaque charge », « Si elle gonfle, même un peu… » | aucune, voir §6.6 |
| 15 | LiHV et Li-ion pleines à 4,35 V et 4,2 V par élément ; stockage : renvoi à la valeur du fabricant | LiHV : simple remarque sans changer le niveau ; Li-ion : 3,6 V nominale et 3,0 V en fin de vol | 20, 68, 86 |
| 16 | Résistance interne : même chargeur, même niveau de charge, température ambiante ; aucun seuil bon ou mauvais | les textes exacts | 40 |
| 17 | ESC ou batterie au chiffre non prouvé continu : l'appli peut alerter, jamais dire OK | niveaux rouge et orange ; chiffre non prouvé « par moteur » ; calcul avec le taux maximal (065) ; taux C gardés sans « continu » (écart 1) | 3, 69 |
| 18 | ESC 4-en-1 annoncé « continu » sans « par moteur » : lu par moteur, entre 30 et 80 A | la limite de 8 A/g | 6 |
| 19 | Batterie hors plage S : rouge pour ESC et FC ; moteur rouge au-dessus, orange en dessous ; VTX séparé orange | plages annoncées en volts | 66 |
| 20 | Hélice plus gourmande que celle de l'essai : + 20 % de courant par pale en plus, diamètre au cube ; sert seulement à refuser un OK | rapport des pas dès 2 pouces ; passage au S du build ; décharge sans marge | 72 |
| 21 | Hélice / châssis : maximum annoncé, orange jusqu'à + 3 %, rouge au-delà ; taille conseillée, non vérifié jusqu'à + 3 %, orange jusqu'à + 10 %, puis rouge | lecture des tailles de whoop | 61 |
| 22 | Trous : moteurs orange jusqu'à 0,5 mm d'écart ou 16 × 19 sur 16 × 16 ou 19 × 19, sinon rouge ; FC ou ESC qui ne tombe pas sur le châssis : rouge ; FC et ESC différents entre eux : orange | tolérance de 0,5 mm pour FC et ESC ; VTX hors du niveau ; 16 × 19 tel que l'appli le traite (écart 2) | 64, 65 |
| 23 | Caméra : plus étroite, ou plus large de 1 mm au plus : orange ; au-delà rouge | les largeurs des formats, sur leur page | 63 |
| 24 | KV en 4S : 2 pouces OK de 5 000 à 6 000, rouge au-dessus de 7 500 ; 2,5 pouces OK de 4 500 à 5 000, rouge au-dessus de 6 300 ; whoop 31 ou 35 mm en 3S : orange au-dessus de 13 800 | bornes de diamètre ; 2,5 pouces sans conduit ; « sinon non vérifié » en 2S et 3S ; toutes les autres tailles | 15, 19 |
| 25 | Temps de vol « en général » − 25 / + 15 % avec tableau, ± 50 % sans ; sans tableau, stationnaire à 250 W/kg dès 4 pouces, 300 en dessous | + 30 % sous la première mesure ; 2 à 3,5 pouces ; whoops au repli même avec un tableau ; diamètre inconnu | 44, 46 |
| 26 | Valeur pile sur la limite : ESC avec exactement 20 % de marge OK ; batterie égale au courant des moteurs OK ; poussée/poids de 2 juste, 3 tranquille, 5 ou 8 freestyle | – | 2, 53, 69 |

Portées du lot 1 (067) fermées ici : ESC à 120 % tout juste, décharge à 100 % tout juste, poussée/poids égal à une borne, renvoi à la valeur du fabricant pour le stockage, « pas de chargeur, même pour le stockage », seuil des 31 ou 35 mm en 3S.

## Ce qui n'est PAS couvert
- La troisième colonne ci-dessus.
- Tous les **textes exacts** de `docs/besoins.md` §6.6, sauf `bat.etat.gonflee.alerte` (067) : le lot 2 présente des principes, pas des textes entiers.
- Toutes les lignes des groupes 1 et 3 ci-dessous.
- Les lignes « sans objet » : elles ne sont **pas relues**, elles ne demandent pas un avis de pilote.

## Écarts entre un point présenté et l'appli
À trancher ; rien n'est changé ici.
1. **Point 17, batteries** : « jamais dire OK » n'est pas vrai partout. Au 064, un taux C annoncé sans « continu » est gardé comme taux continu s'il n'a ni jumelle ni gamme douteuse : un OK reste alors possible. Ligne 92, laissée à relire.
2. **Point 22, 16 × 19** : présenté « sur 16 × 16 **ou** 19 × 19 ». L'appli donne l'orange seulement si le châssis a **les deux** ; avec un seul, c'est rouge (fiche 004). L'appli est plus sévère que le point accepté. Ligne 65, laissée à relire pour ce cas.

## Tri du registre
| État | Lignes |
|---|---|
| Relues par le porteur, pilote (lots 1 et 2) | 12 |
| Relues en partie | 18 |
| Sans objet pour un pilote (groupe 2) | 32 |
| À relire, troisième lot (groupe 1) | 33 |
| Source à ouvrir par une personne (groupe 3) | 2 |
| **Total du registre** | **97** |

En cas de doute, une ligne va dans le groupe 1.

### Groupe 1 : à présenter dans un troisième lot
Valeurs recopiées du registre.

**KV et moteurs**

| Ligne | Règle | Valeur exacte |
|---|---|---|
| 12 | Plages KV par taille d'hélice et S (section 7 bis) | « ok » jusqu'au haut de la plage, orange au-dessus, puis rouge : 31 mm 1S 23 000–30 000, rouge > 37 500 ; 40 mm 1S 20 000–25 000, > 31 300 ; 40 mm 2S 12 000–14 000, > 17 500 ; 40 mm 3S 8 000–11 000, > 13 800 ; 3 pouces 4S 3 000–4 200, > 5 300 ; 3 pouces 6S 2 500–3 000, > 3 800 ; 3,5 pouces 4S 2 500–4 000, > 5 000 ; 3,5 pouces 6S 1 800–3 000, > 3 800 ; 5 pouces 4S 2 300–2 700, > 3 400 ; 5 pouces 6S 1 700–2 100, > 2 600. 2 et 2,5 pouces en 4S et 7 pouces en 6S : lignes 19 et 93 |
| 13 | Seuils d'alerte KV | orange au-dessus du haut de la plage ; rouge au-dessus de + 25 % (7 pouces en 6S : 1 800, voir sa ligne) |
| 14 | Repères KV des tailles voisines, whoops | 41 à 45 mm : alertes du repère des 40 mm, jamais « ok » ; 32 à 35 mm en 1S : « ok » jusqu'à 25 000 KV, non vérifié jusqu'à 30 000 |
| 16 | Moteur trop petit pour l'hélice (contrôle KV) | 06xx ou 07xx avec 36 à 40 mm : jamais « ok » ; taille du moteur absente ou illisible : pareil |
| 17 | Question au pilote expérimenté : plage KV d'une 40 mm en 2S | 12 000 à 14 000, gardée en attendant |
| 18 | Taille d'une hélice ou d'un châssis de whoop lue par les contrôles KV et hélice / châssis | 31, 35, 40 ou 45 mm si le diamètre en est à 0,8 mm au plus ; sinon mm entier |

**Courant, hélices et moteurs**

| Ligne | Règle | Valeur exacte |
|---|---|---|
| 55 | Hélice de vol 3D | comparée seulement à un essai fait avec une hélice 3D ; sinon poussée manquante, temps par le repli, contrôles 4 et 8 jamais OK |
| 56 | Gemfan 513D-3 classée vol 3D | d'après son nom, comme les 353D et 493D |
| 73 | Même règle, hélice de moins de 2 pouces dont seul le pas est inconnu (hors vol 3D) | ESC : effet du pas compté au plafond, × 1,25, aucun essai ne couvre l'hélice. Décharge : jamais OK, faute de marge |
| 74 | Même règle, moteur sans aucun essai | OK gardé jusqu'à 3 pales ; au-delà, fiche × 1,2 par pale |
| 76 | Même règle, moteur sans essai : hélice trop grande pour lui | jamais OK au-dessus de 1,4 pouce (65 mm), 1,8 (75 mm), 2,1, 2,6, 3,1, 3,7, 5,3 et 7,4 (2, 2,5, 3, 3,5, 5 et 7 pouces) |
| 77 | Même règle, moteur avec essai : hélice trop grande pour lui | jamais OK au-dessus de la plus grande de ces deux valeurs : la limite par taille ci-dessus, le plus grand diamètre essayé au S du build ou plus ; aucune marge au-dessus de l'essai |
| 81 | Moteur sans essai ni taille annoncée | OK gardé, avec une remarque |
| 82 | Remarque « hélice petite pour ce moteur » (contrôle 6) | diamètre sous 0,6 × le diamètre maximal de la plus petite taille annoncée du moteur : remarque, niveau inchangé |
| 83 | Limite acceptée : pas plus petit mais plus gourmand | non détecté ; couvert par les 20 % de l'ESC dans le seul cas connu, pas par le contrôle 8 |

**Poussée et temps de vol**

| Ligne | Règle | Valeur exacte |
|---|---|---|
| 45 | Courant sous la première mesure du tableau | droite depuis (0 g, 0 A) |
| 47 | Hélice de moins de 2 pouces : repli même avec un tableau | 300 W/kg × style, ± 50 % ; limite de 2 pouces exclue |
| 48 | Hélice de 2 pouces ou plus : haut de la fourchette | le plus grand entre le haut du tableau et la valeur centrale du repli ; valeur centrale et bas du tableau gardés |
| 49 | Hélice de 2 à 3 pouces : bas de la fourchette | − 50 % avec un tableau, − 60 % au repli (750 W/kg au pire) ; valeur centrale et haut inchangés |
| 50 | Limite connue : 3,5 pouces, avec ou sans conduit | aucun vol publié ne vérifie le calcul ; calcul inchangé, pas de champ « sous conduit » |
| 54 | Poussée approchée : écart maximal d'hélice (section 7) | diamètre 4 %, pas 15 %, même nombre de pales, même S ; au-delà « manquante » |
| 58 | Poussée saisie peu plausible | avertissement au-delà du double du tableau ; sans tableau, rapport au-delà de 15:1 ou plus de 4 000 g par moteur |

**Tensions, Li-ion et taux C**

| Ligne | Règle | Valeur exacte |
|---|---|---|
| 52 | Tension nominale dans le repli | 3,7 V par élément, LiHV comprises |
| 67 | Plage en volts (CAL-5 n° 5) | 3,5 / 3,7 / 4,2 V par élément (fin de vol / nominale / pleine) ; rouge si la nominale sort de la plage, orange si seule la pleine charge ou la fin de vol en sort |
| 85 | Contrôle 5, côté maximum : seuil du rouge | 3,7 V par élément pour tous les types ; seuil de sévérité, pas la tension nominale d'une Li-ion |
| 87 | Li-ion : fin de vol, pour comparer S à une plage en volts | 3,0 V par élément ; jamais affichée comme tension d'atterrissage |
| 88 | Li-ion : qualité de la poussée et du temps lus dans un tableau | au mieux « approchée » ; chiffres inchangés, note ajoutée |
| 89 | Type de batterie absent | jamais deviné ; calculs d'une lipo, remarque LiHV gardée |
| 92 | Taux C annoncé sans « continu », lipo et LiHV | absent si une jumelle (même S, capacité et taux, poids à 5 % près) le donne comme maximum, ou même gamme |

**Sécurité des batteries**

| Ligne | Règle | Valeur exacte |
|---|---|---|
| 30 | Import d'une sauvegarde : même batterie, états différents | l'état le plus prudent est gardé (Bonne, puis À surveiller, puis Gonflée ou Retirée) et annoncé avant et après ; entre Gonflée et Retirée, celui du fichier |
| 32 | Quitter « Gonflée », ou quitter « Retirée » ou un état illisible après avoir été gonflée | confirmation ; « une batterie qui a gonflé reste abîmée » |
| 38 | Question au pilote expérimenté : vol noté après coup sur une gonflée encore chargée | un vol plus ancien que la charge retire la marque « chargée » et arrête le rappel ; la confirmation le dit, « Annuler » et « -1 » la remettent, le bloc rouge reste |
| 39 | Étiquettes découpées avant la pose | consigne dans l'appli et sur la planche |

**Reste des lignes relues en partie**

| Ligne | Reste à relire |
|---|---|
| 3 | Chiffre non prouvé « par moteur », peut-être un total des quatre sorties : même calcul, rouge sous 100 %, orange de 100 à 120 %, non vérifié à 120 % et plus |
| 5 | Whoop : aucune marge à la décharge quand le pas augmente |
| 6 | ESC 4-en-1 : lu par moteur jusqu'à 8 A/g |
| 15 | 31 à 35 mm en 2S et 3S : sous le seuil orange, non vérifié, jamais « ok » ; 32 à 34 mm : mêmes seuils que 31 et 35 mm |
| 19 | Une hélice de 1,9 à 2,2 pouces lue comme 2 pouces, de 2,3 à 2,7 comme 2,5 pouces ; plage de cinewhoop appliquée au 2,5 pouces sans conduit |
| 25 | Gonflée encore chargée : aucun rappel de stockage |
| 29 | Autres textes sur une gonflée : voir « Textes » |
| 42 | Aucune nouvelle mesure de résistance interne sur une gonflée non chargée, ni sur une retirée |
| 44 | Sous la première mesure du tableau : − 25 / + 30 % |
| 46 | Diamètre inconnu : 300 W/kg ; temps obtenus pour les whoops et les 2 à 3,5 pouces à 300 W/kg × style |
| 64 | FC et ESC : tolérance de 0,5 mm par dimension, donnée « ok » ; VTX hors du niveau, simple remarque |
| 65 | Moteur 16 × 19 : orange seulement si le châssis a 16 × 16 **et** 19 × 19 ; rouge avec un seul des deux |
| 68 | LiHV pleine au-dessus du maximum d'une pièce : simple remarque, niveau inchangé |
| 69 | Taux maximal publié (065) : même calcul, orange sous 80 %, sinon non vérifié ; orange dès moins de 100 % pour une hélice de moins de 2 pouces ou sans diamètre, ou un courant trop peu sûr |
| 72 | Courant × rapport des pas, sans plafond dès 2 pouces ; essai ramené au S du build ; décharge sans marge |
| 86 | Li-ion : 3,6 V nominale par élément |
| 94 | Deux DJI séparés : non vérifié ; système absent : non vérifié ; pièces vendues ensemble : ok, lunettes à vérifier |

La ligne 93 (7 pouces en 6S) n'attend plus que sa source : groupe 3.

**Textes** : aucun n'a été présenté mot pour mot dans le lot 2.
- Les 43 autres textes de `docs/besoins.md` §6.6. D'abord ceux qui donnent une consigne : `bat.etat.a_surveiller.aide`, `bat.etat.quitter_gonflee`, `bat.etat.a_ete_gonflee`, `bat.etat.echec_gonflee`, `bat.supprimer.question_gonflee`, `bat.supprimer.refusee_aide_gonflee`, `bat.fiche.charge_gonflee.aide`, `bat.fiche.charge_sans_date.aide`, `bat.illisible.texte`, `bat.planche.decoupe`, `bat.ri.aide`, `bat.ri.limite`, `bat.ri.arret_gonflee`, `bat.stockage.notif.*`, `bat.gonflee.notif.*`, `bat.rappel.erreur_ecartee`, `bat.rappel.erreur_liste`, `bat.stockage.reglage.aide`, `cal.decharge.proche`, `bat.avertissement.general`, `glossaire.*`.
- Hors du tableau : `bat.scan.gonflee.resume` et `bat.scan.retiree.resume` (`docs/design/identite.md` §8), `bat.ri.vide` (057), textes d'import sur les batteries gonflées ou illisibles (`docs/design/maquettes-031-033.md`).

### Groupe 2 : sans objet pour un pilote
La règle reste [P] et couverte par ses tests. « Sans objet » ne veut pas dire « relu ».

| Ligne | Règle | Pourquoi |
|---|---|---|
| 7 | Deux poids publiés pour la même version d'une pièce | saisie du catalogue |
| 8 | Diamètre d'hélice : taille ronde en pouces (« 5in ») et mm publiés | saisie du catalogue |
| 9 | Hélices de 5,2 et 5,3 pouces | classement au catalogue ; le contrôle du châssis reste fait |
| 10 | Poids d'hélice publié sans « par hélice » | saisie du catalogue |
| 22 | Heure du rappel de stockage | heure d'une notification |
| 23 | Date de charge non fiable (horloge déréglée) | logique de l'appli : elle rappelle au plus tôt |
| 24 | Durée de charge la plus longue affichée | affichage d'une durée ; rappel inchangé |
| 27 | « +1 cycle » et marque « chargée » | logique de l'appli : compter et annuler un cycle |
| 28 | Numéro de batterie en double | logique de l'appli : numéros |
| 31 | Rappel de sauvegarde | rappel de sauvegarde |
| 33 | Batterie à l'état illisible | prudence : tout est bloqué avant le choix de l'état |
| 34 | Ajout en série | limite de saisie |
| 35 | Tension au repos saisie | contrôle de saisie |
| 36 | Deuxième appui rapproché | gestes à l'écran |
| 37 | Panneau « Un rappel si elle reste chargée ? » | gestes à l'écran |
| 41 | Courbe de la résistance interne | affichage d'une courbe |
| 51 | Temps de vol non calculé au-delà du tableau, ou si le résultat est absurde | logique du calcul : aucun temps affiché |
| 57 | Poussée saisie par le pilote | sens d'un champ de saisie |
| 59 | Affichage du temps de vol | affichage : arrondi vers le bas |
| 60 | Style de vol d'un nouveau build | réglage de départ, modifiable |
| 70 | Plusieurs batteries dans le build (CAL-5 n° 4, 5, 6 et 8) | prudence : jamais OK |
| 71 | Courant moteur connu comme un minimum (CAL-5 n° 4 et 8) | prudence : jamais OK |
| 75 | Essais soupçonnés d'être calculés | saisie du catalogue |
| 78 | Essai de poussée : rendement minimal accepté à la saisie | contrôle de saisie du catalogue |
| 79 | Essai de poussée : rendement maximal accepté à la saisie | contrôle de saisie du catalogue |
| 80 | Poids d'une hélice de 7 pouces à la saisie | contrôle de saisie du catalogue |
| 84 | Contrôles 4 et 8 : S de la batterie inconnu, ou hélice impossible à comparer | prudence : jamais OK |
| 90 | Type d'une batterie du catalogue | saisie du catalogue |
| 91 | Taux C absent, mais courant continu du pack publié | saisie du catalogue : simple division |
| 95 | Pièce introuvable ou illisible à la validation d'un build | logique de l'appli |
| 96 | « Pesé avec la batterie ? » | contrôle de saisie, sans blocage |
| 97 | Écart entre pesé et calculé | affichage : arrondi |

### Groupe 3 : source publiée à ouvrir par une personne
Pages et valeurs à relever : `docs/sources.md`, « Pages à relire par une personne ».

| Ligne | Règle | Page |
|---|---|---|
| 1 | ESC : comparer au courant continu, pas au burst | https://oscarliang.com/choose-esc-racing-drones/ |
| 62 | Largeurs de caméra : 14, 19, 20, 21 et 28 mm | https://oscarliang.com/fpv-camera |

Pages à ouvrir aussi pour des lignes classées ailleurs :
- 12, 19 et 93, plages KV : https://oscarliang.com/table-prop-motor-lipo-weight
- 16 et 17, petits moteurs et 40 mm en 2S : les deux guides T-Motor liés dans le registre.
- 46 et 47, vols publiés : les six pages de priorité 1.
- 52, 67 et 68, tensions : https://oscarliang.com/lipo-battery-guide
- 64 et 66, entraxes et sorties régulées : https://oscarliang.com/flight-controller

## Critères
- [x] Les 14 points, la réponse mot pour mot, la date et ce qui n'est pas couvert.
- [x] Registre : date du lot 2 seulement sur ce qui a été présenté, portée écrite quand la ligne contient plus.
- [x] Chaque ligne du registre est dans un seul état ; le total est 97.
- [x] Aucun changement de code, de seuil, de texte affiché ni de catalogue.

## Réalisation (2026-12-28)
**Documents** : registre et phrase d'introduction de `sources.md` ; `besoins.md` (contrôle 8, §6.6, §11, H2, H3) ; `reprise.md`, `decoupage.md` ; note datée dans les fiches qui portaient une question au pilote (024, 041-1, 062, 064, 066, 067, BUG-007, BUG-018).

### Comment tester
1. `npx jest --maxWorkers=1 tests/outillage/textes-batteries.test.ts`
2. Compter les états dans la dernière colonne du registre et comparer au tableau « Tri du registre ».

### Points d'attention pour la revue
- Comparer chaque cellule datée au texte des points, pas à leur esprit.
- Classements discutables du groupe 2 : 22 (heure du rappel), 27 (« +1 cycle » retire « chargée »), 33 (état illisible), 70 et 71 (alertes gardées, jamais OK).
- Ligne 3 : le registre dit « continu **et** par moteur », le point 17 ne dit que « continu ».
- Ligne 69 : le principe du point 17 est noté, le calcul du 065 reste à relire.

### Résultats
- Compte par script (non gardé) : 12 + 18 + 32 + 33 + 2 = 97, le total du registre. Seules la dernière colonne et la source de la ligne 15 changent.
- Tests qui lisent `docs/` et voisins, `--maxWorkers=1` : 25 suites, 1 471 tests verts. Lint sans erreur.
- Suite complète, types, `expo-doctor` et export non lancés : aucun code changé, la CI les fera.
