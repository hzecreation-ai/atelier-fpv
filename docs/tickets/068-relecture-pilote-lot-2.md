# 068 — Relecture par le porteur, pilote : second lot de 14 points, et tri des règles restantes

- Taille : S — Écran : non — US : CAL-3, CAL-4, CAL-5, BAT-4 à BAT-6
- Dépend de : 067. Branche : `feature/068-relecture-pilote-lot-2`
- Statut : **fusionné dans `develop`** (2026-12-28), revue + QA verte ; quatre écarts acceptés par le porteur, le cinquième suit au BUG-040 — documentation seulement

## Contexte
Suite du 067. Le 2026-12-28, le chef de projet a présenté 14 points de plus au porteur, en tant que pilote, puis demandé le tri des règles restantes.

**Le relecteur est le porteur du projet, pilote FPV expérimenté. Ce n'est pas une relecture indépendante.**

**Sa réponse, mot pour mot** : « le second lot me va, passe au tri des règles secondaires ».

Elle accepte les 14 points tels que présentés. Elle n'accepte **pas** le tri : il est fait par l'équipe et reste à vérifier en revue.

## Les 14 points
« Ligne » = rang de la règle dans le registre de `docs/sources.md`, de 1 à 97, le 2026-12-28.

| N° | Présenté et accepté | Pas présenté, donc à relire | Ligne |
|---|---|---|---|
| 13 | Gonflée encore chargée : pas de chargeur, même pour la mettre en stockage ou mesurer sa résistance interne ; rappel jusqu'à « Retirée » | les textes exacts ; l'absence de rappel de stockage ; gonflée non chargée et batterie retirée, pour la mesure ; début du rappel après le délai réglé, arrêt après 7 rappels (écart 3) | 25, 26, 42 |
| 14 | « À surveiller » : chauffe inhabituelle, autonomie en baisse ou élément qui se vide plus vite ; « retire-la au moindre doute » | le reste de `bat.etat.a_surveiller.aide` : « Observe-la à chaque charge », « Si elle gonfle, même un peu… » | aucune, voir §6.6 |
| 15 | LiHV et Li-ion pleines à 4,35 V et 4,2 V par élément ; stockage : renvoi à la valeur du fabricant | LiHV : simple remarque sans changer le niveau ; Li-ion : 3,6 V nominale et 3,0 V en fin de vol | 20, 68, 86 |
| 16 | Résistance interne : même chargeur, même niveau de charge, température ambiante ; aucun seuil bon ou mauvais | les textes exacts | 40 |
| 17 | ESC ou batterie au chiffre non prouvé continu : l'appli peut alerter, jamais dire OK | niveaux rouge et orange ; chiffre non prouvé « par moteur » ; calcul avec le taux maximal (065) ; taux C gardés sans « continu » (écart 1) | 3, 69 |
| 18 | ESC 4-en-1 annoncé « continu » sans « par moteur » : lu par moteur, entre 30 et 80 A | la limite de 8 A/g | 6 |
| 19 | Batterie hors plage S : rouge pour ESC et FC ; moteur rouge au-dessus, orange en dessous ; VTX séparé orange | plages annoncées en volts | 66 |
| 20 | Hélice plus gourmande que celle de l'essai : + 20 % de courant par pale en plus, diamètre au cube ; sert seulement à refuser un OK | rapport des pas dès 2 pouces ; passage au S du build ; décharge sans marge, et orange de 80 à 100 % (écart 4) | 72 |
| 21 | Hélice / châssis : maximum annoncé, orange jusqu'à + 3 %, rouge au-delà ; taille conseillée, non vérifié jusqu'à + 3 %, orange jusqu'à + 10 %, puis rouge | lecture des tailles de whoop | 61 |
| 22 | Trous : moteurs orange jusqu'à 0,5 mm d'écart ou 16 × 19 sur 16 × 16 ou 19 × 19, sinon rouge ; FC ou ESC qui ne tombe pas sur le châssis : rouge ; FC et ESC différents entre eux : orange | tolérance de 0,5 mm pour FC et ESC ; VTX hors du niveau ; 16 × 19 tel que l'appli le traite (écart 2) | 64, 65 |
| 23 | Caméra : plus étroite, ou plus large de 1 mm au plus : orange ; au-delà rouge | les largeurs des formats, sur leur page | 63 |
| 24 | KV en 4S : 2 pouces OK de 5 000 à 6 000, rouge au-dessus de 7 500 ; 2,5 pouces OK de 4 500 à 5 000, rouge au-dessus de 6 300 ; whoop 31 ou 35 mm en 3S : orange au-dessus de 13 800 | bornes de diamètre ; 2,5 pouces sans conduit ; « sinon non vérifié » en 2S et 3S ; toutes les autres tailles ; « ok » sous le bas de la plage (écart 5) | 15, 19 |
| 25 | Temps de vol « en général » − 25 / + 15 % avec tableau, ± 50 % sans ; sans tableau, stationnaire à 250 W/kg dès 4 pouces, 300 en dessous | + 30 % sous la première mesure ; 2 à 3,5 pouces ; whoops au repli même avec un tableau ; diamètre inconnu ; haut relevé jusqu'au repli s'il le dépasse (ligne 48) | 44, 46 |
| 26 | Valeur pile sur la limite : ESC avec exactement 20 % de marge OK ; batterie égale au courant des moteurs OK ; poussée/poids de 2 juste, 3 tranquille, 5 ou 8 freestyle | – | 2, 53, 69 |

Portées du lot 1 (067) fermées ici : ESC à 120 % tout juste, décharge à 100 % tout juste, poussée/poids égal à une borne, renvoi à la valeur du fabricant pour le stockage, « pas de chargeur, même pour le stockage », seuil des 31 ou 35 mm en 3S.

## Ce qui n'est PAS couvert
- La troisième colonne ci-dessus.
- Tous les **textes exacts** de `docs/besoins.md` §6.6, sauf `bat.etat.gonflee.alerte` (067) : le lot 2 présente des principes, pas des textes entiers.
- Toutes les lignes des groupes 1 et 3 ci-dessous.
- Les lignes « sans objet » : elles ne sont **pas relues**, elles ne demandent pas un avis de pilote.

## Écarts entre un point présenté et l'appli
À trancher ; rien n'est changé ici.
1. **Point 17, batteries** : « jamais dire OK » n'est pas vrai partout. Au 064, un taux C annoncé sans « continu » est gardé comme taux continu s'il n'a ni jumelle ni gamme douteuse : un OK reste alors possible. Ligne 92, laissée à relire. Compte de la revue : 124 taux sur 195 sans preuve écrite dans nos fiches.
2. **Point 22, 16 × 19** : présenté « sur 16 × 16 **ou** 19 × 19 ». L'appli donne l'orange seulement si le châssis a **les deux** ; avec un seul, c'est rouge (fiche 004). L'appli est plus sévère que le point accepté. Ligne 65, laissée à relire pour ce cas. Au catalogue, aucun moteur n'est en 16 × 19 : seules les pièces du pilote sont touchées.
3. **Point 13, rappel jusqu'à « Retirée »** (trouvé en revue) : l'appli prévoit 7 rappels, un par jour, puis se tait jusqu'à sa prochaine ouverture (ADR 0008). Le premier attend le délai réglé, 2 jours par défaut, même si la batterie est déjà gonflée. Un vol noté après coup l'arrête aussi (ligne 38). L'appli est **moins protectrice** que le point accepté. Ligne 25. **Corrigé par le BUG-040 (2026-12-28)**, sauf le vol noté après coup.
4. **Point 20, « sert seulement à refuser un OK »** (trouvé en revue) : vrai pour l'ESC. À la décharge, une batterie entre 80 et 100 % passe de « non vérifié » à orange si l'hélice est plus gourmande que celle de l'essai. Exemple : 160 A demandés, 144 A annoncés, une pale de plus. L'appli est plus sévère. Ligne 72.
5. **Points 8 et 24, KV « ok » de … à …** (trouvé en revue) : sous le bas de la plage, l'appli dit aussi « ok », par exemple 500 KV en 2 pouces 4S. Le contrôle ne cherche que le KV trop élevé ; un KV bas peut donner un quad qui manque de poussée. Lignes 19 et 93, et ligne 12 pour les autres tailles.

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

Déplacées en revue, le total de chaque groupe ne change pas :
- **vers le groupe 1** : 27 (« +1 cycle » arrête le rappel, même si le vol n'a presque pas vidé la batterie), 33 (elle est peut-être gonflée et chargée, et n'a aucun rappel), 90 (un type faux ferait charger une lipo à 4,35 V par élément) ;
- **vers le groupe 2** : 45, 56 et 58, raisons dans le tableau.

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
| 47 | Hélice de moins de 2 pouces : repli même avec un tableau | 300 W/kg × style, ± 50 % ; limite de 2 pouces exclue |
| 48 | Hélice de 2 pouces ou plus : haut de la fourchette | le plus grand entre le haut du tableau et la valeur centrale du repli ; valeur centrale et bas du tableau gardés |
| 49 | Hélice de 2 à 3 pouces : bas de la fourchette | − 50 % avec un tableau, − 60 % au repli (750 W/kg au pire) ; valeur centrale et haut inchangés |
| 50 | Limite connue : 3,5 pouces, avec ou sans conduit | aucun vol publié ne vérifie le calcul ; calcul inchangé, pas de champ « sous conduit » |
| 54 | Poussée approchée : écart maximal d'hélice (section 7) | diamètre 4 %, pas 15 %, même nombre de pales, même S ; au-delà « manquante » |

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
| 90 | Type d'une batterie du catalogue | « HV », « LiHV », 3,8 V nominal ou 4,35 V pleine par élément : LiHV ; « LiPo » avec 3,7 V nominal ou 4,2 V pleine, ou ligne « Type : LiPo » : lipo ; sinon sans type. 4,2 V présenté comme une charge incomplète ne contredit pas une LiHV |

**Sécurité des batteries**

| Ligne | Règle | Valeur exacte |
|---|---|---|
| 27 | « +1 cycle » et marque « chargée » | « +1 » la retire, « -1 » la remet avec sa date d'origine |
| 30 | Import d'une sauvegarde : même batterie, états différents | l'état le plus prudent est gardé (Bonne, puis À surveiller, puis Gonflée ou Retirée) et annoncé avant et après ; entre Gonflée et Retirée, celui du fichier |
| 32 | Quitter « Gonflée », ou quitter « Retirée » ou un état illisible après avoir été gonflée | confirmation ; « une batterie qui a gonflé reste abîmée » |
| 33 | Batterie à l'état illisible | ni cycle, ni charge, ni stockage, ni mesure, ni QR code avant le choix de l'état ; toujours signalée |
| 38 | Question au pilote expérimenté : vol noté après coup sur une gonflée encore chargée | un vol plus ancien que la charge retire la marque « chargée » et arrête le rappel ; la confirmation le dit, « Annuler » et « -1 » la remettent, le bloc rouge reste |
| 39 | Étiquettes découpées avant la pose | consigne dans l'appli et sur la planche |

**Reste des lignes relues en partie**

| Ligne | Reste à relire |
|---|---|
| 3 | Chiffre non prouvé « par moteur », peut-être un total des quatre sorties : même calcul, rouge sous 100 %, orange de 100 à 120 %, non vérifié à 120 % et plus |
| 5 | Whoop : aucune marge à la décharge quand le pas augmente |
| 6 | ESC 4-en-1 : lu par moteur jusqu'à 8 A/g |
| 15 | 31 à 35 mm en 2S et 3S : sous le seuil orange, non vérifié, jamais « ok » ; 32 à 34 mm : mêmes seuils que 31 et 35 mm |
| 19 | Une hélice de 1,9 à 2,2 pouces lue comme 2 pouces, de 2,3 à 2,7 comme 2,5 pouces ; plage de cinewhoop appliquée au 2,5 pouces sans conduit ; « ok » sous le bas de la plage |
| 25 | Gonflée encore chargée : aucun rappel de stockage ; son propre rappel à 18 h, dès le prochain 18 h, sans attendre le délai (BUG-040) |
| 29 | Autres textes sur une gonflée : voir « Textes » |
| 42 | Aucune nouvelle mesure de résistance interne sur une gonflée non chargée, ni sur une retirée |
| 44 | Sous la première mesure du tableau : − 25 / + 30 % |
| 46 | Diamètre inconnu : 300 W/kg ; temps obtenus pour les whoops et les 2 à 3,5 pouces à 300 W/kg × style |
| 64 | FC et ESC : tolérance de 0,5 mm par dimension, donnée « ok » ; VTX hors du niveau, simple remarque |
| 65 | Moteur 16 × 19 : orange seulement si le châssis a 16 × 16 **et** 19 × 19 ; rouge avec un seul des deux |
| 68 | LiHV pleine au-dessus du maximum d'une pièce : simple remarque, niveau inchangé |
| 69 | Taux maximal publié (065) : même calcul, orange sous 80 %, sinon non vérifié ; orange dès moins de 100 % pour une hélice de moins de 2 pouces ou sans diamètre, ou un courant trop peu sûr |
| 72 | Courant × rapport des pas, sans plafond dès 2 pouces ; essai ramené au S du build ; décharge sans marge, et orange de 80 à 100 % (écart 4) |
| 86 | Li-ion : 3,6 V nominale par élément |
| 94 | Deux DJI séparés : non vérifié ; système absent : non vérifié ; pièces vendues ensemble : ok, lunettes à vérifier |

La ligne 93 (7 pouces en 6S) n'attend plus que sa source : groupe 3.

**Textes** : aucun n'a été présenté mot pour mot dans le lot 2. Les 43 textes du §6.6 à lire sont dans « Textes de sécurité à lire », plus bas.
- Hors du §6.6 : `bat.scan.gonflee.resume` et `bat.scan.retiree.resume` (`docs/design/identite.md` §8), `bat.ri.vide` (057), textes d'import sur les batteries gonflées ou illisibles (`docs/design/maquettes-031-033.md`).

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
| 28 | Numéro de batterie en double | logique de l'appli : numéros |
| 31 | Rappel de sauvegarde | rappel de sauvegarde |
| 34 | Ajout en série | limite de saisie |
| 35 | Tension au repos saisie | contrôle de saisie |
| 36 | Deuxième appui rapproché | gestes à l'écran |
| 37 | Panneau « Un rappel si elle reste chargée ? » | gestes à l'écran |
| 41 | Courbe de la résistance interne | affichage d'une courbe |
| 45 | Courant sous la première mesure du tableau | méthode de calcul, prudente ; le résultat, − 25 / + 30 %, reste à relire (ligne 44) |
| 51 | Temps de vol non calculé au-delà du tableau, ou si le résultat est absurde | logique du calcul : aucun temps affiché |
| 56 | Gemfan 513D-3 classée vol 3D | classement au catalogue, dans le sens prudent : ni poussée ni OK sans essai 3D |
| 57 | Poussée saisie par le pilote | sens d'un champ de saisie |
| 58 | Poussée saisie peu plausible | contrôle de saisie, sans blocage |
| 59 | Affichage du temps de vol | affichage : arrondi vers le bas |
| 60 | Style de vol d'un nouveau build | réglage de départ, modifiable |
| 70 | Plusieurs batteries dans le build (CAL-5 n° 4, 5, 6 et 8) | prudence : jamais OK |
| 71 | Courant moteur connu comme un minimum (CAL-5 n° 4 et 8) | prudence : jamais OK |
| 75 | Essais soupçonnés d'être calculés | saisie du catalogue |
| 78 | Essai de poussée : rendement minimal accepté à la saisie | contrôle de saisie du catalogue |
| 79 | Essai de poussée : rendement maximal accepté à la saisie | contrôle de saisie du catalogue |
| 80 | Poids d'une hélice de 7 pouces à la saisie | contrôle de saisie du catalogue |
| 84 | Contrôles 4 et 8 : S de la batterie inconnu, ou hélice impossible à comparer | prudence : jamais OK |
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

## Textes de sécurité à lire
Les 43 textes du §6.6 que le porteur n'a pas encore lus mot pour mot, recopiés le 2026-12-28 pour une lecture d'une traite. `bat.etat.gonflee.alerte` est déjà accepté (067). Entre accolades : une valeur que l'appli remplit. En cas d'écart, `docs/besoins.md` §6.6 fait foi.

**1. Batterie gonflée : quoi faire, changer d'état, supprimer** (12)

| Clé | Texte exact |
|---|---|
| `bat.etat.gonflee.badge` | Gonflée : ne plus utiliser |
| `bat.fiche.charge_gonflee.aide` | Ne la remets pas sur le chargeur, même pour la mettre en stockage. Suis les consignes du fabricant. |
| `bat.ri.arret_gonflee` | Ne la remets pas sur un chargeur, même pour la mesurer. |
| `bat.gonflee.notif.titre` | Batterie gonflée : ne plus utiliser |
| `bat.gonflee.notif.une` | 1 batterie gonflée est encore notée chargée. Ne la remets pas sur le chargeur et ne vole plus avec. Garde-la loin de tout ce qui peut s'enflammer. Suis les consignes du fabricant pour t'en débarrasser, puis passe-la en « Retirée ». |
| `bat.gonflee.notif.plusieurs` | {n} batteries gonflées sont encore notées chargées. Ne les remets pas sur le chargeur et ne vole plus avec. Garde-les loin de tout ce qui peut s'enflammer. Suis les consignes du fabricant pour t'en débarrasser, puis passe-les en « Retirée ». |
| `bat.etat.echec_gonflee` | « Gonflée » n'est pas enregistré. Ne recharge plus {numero} et ne vole plus avec, même si l'appli ne la montre pas comme gonflée. Réessaie. |
| `bat.etat.quitter_gonflee` | {numero} est notée gonflée. Une batterie qui a gonflé reste abîmée, même si elle paraît normale aujourd'hui. Change son état seulement pour corriger une erreur. |
| `bat.etat.a_ete_gonflee` | {numero} a déjà été notée gonflée. Une batterie qui a gonflé reste abîmée, même si elle paraît normale aujourd'hui. Change son état seulement pour corriger une erreur. |
| `bat.supprimer.question_gonflee` | Supprimer la batterie {numero} ? Elle est notée gonflée : l'appli ne t'avertira plus. Fais-le seulement si tu ne l'as plus, ou pour corriger une erreur. C'est définitif. |
| `bat.supprimer.refusee_aide_gonflee` | Elle est notée gonflée. Passe-la en « Retirée » seulement quand tu ne l'as plus : l'appli ne t'avertira plus. |
| `glossaire.batterie_gonflee` | Batterie gonflée : batterie dont l'enveloppe a gonflé, signe d'usure ou de dommage interne. Elle peut prendre feu : on ne la recharge plus et on ne vole plus avec. |

**2. Batterie à surveiller, retirée ou à l'état illisible** (4)

| Clé | Texte exact |
|---|---|
| `bat.etat.a_surveiller.aide` | Par exemple : chauffe inhabituelle, autonomie en baisse ou un élément qui se vide plus vite que les autres. Observe-la à chaque charge et retire-la au moindre doute. Si elle gonfle, même un peu, choisis « Gonflée ». |
| `bat.etat.retiree.badge` | Retirée |
| `bat.illisible.texte` | L'appli ne sait plus si cette batterie est bonne ou gonflée. Regarde-la avant de t'en servir, puis choisis son état. En attendant, elle n'a aucun rappel. |
| `bat.liste.masquees.info` | Les batteries gonflées ou retirées ne sont plus proposées. |

**3. Charge et stockage** (12)

| Clé | Texte exact |
|---|---|
| `bat.stockage.notif.titre` | Batteries à mettre en stockage |
| `bat.stockage.notif.une` | 1 batterie chargée depuis {jours} jours : pense à la mettre en stockage si elle n'est pas gonflée (environ 3,8 V par élément pour une lipo, sinon la valeur indiquée par le fabricant). |
| `bat.stockage.notif.une_un_jour` | 1 batterie chargée depuis 1 jour : pense à la mettre en stockage si elle n'est pas gonflée (environ 3,8 V par élément pour une lipo, sinon la valeur indiquée par le fabricant). |
| `bat.stockage.notif.une_sans_date` | 1 batterie est notée chargée : pense à la mettre en stockage si elle n'est pas gonflée (environ 3,8 V par élément pour une lipo, sinon la valeur indiquée par le fabricant). |
| `bat.stockage.notif.plusieurs` | {n} batteries chargées depuis {jours} jours : pense à les mettre en stockage si elles ne sont pas gonflées (environ 3,8 V par élément pour une lipo, sinon la valeur indiquée par le fabricant). |
| `bat.stockage.notif.plusieurs_un_jour` | {n} batteries chargées depuis 1 jour : pense à les mettre en stockage si elles ne sont pas gonflées (environ 3,8 V par élément pour une lipo, sinon la valeur indiquée par le fabricant). |
| `bat.stockage.notif.plusieurs_sans_date` | {n} batteries sont notées chargées : pense à les mettre en stockage si elles ne sont pas gonflées (environ 3,8 V par élément pour une lipo, sinon la valeur indiquée par le fabricant). |
| `bat.fiche.charge_sans_date.aide` | L'appli ne sait pas depuis quand : l'heure du téléphone a pu être fausse, ou la charge est très ancienne. Vérifie sa tension et regarde si elle a gonflé. Si elle est pleine, pas gonflée, et que tu ne voles pas bientôt, mets-la en stockage. |
| `bat.stockage.reglage.aide` | Une lipo laissée chargée plusieurs jours s'use plus vite et peut gonfler. L'appli te le rappelle après ce délai. |
| `bat.fiche.cycle_note_plus_chargee` | Cycle {n} noté. La batterie n'est plus marquée chargée. |
| `glossaire.tension_stockage` | Tension de stockage : tension à laquelle on range une batterie qu'on n'utilise pas tout de suite, environ 3,8 V par élément pour une lipo (la plupart des chargeurs ont un mode « stockage »). Pour les autres types (LiHV, Li-ion), suis la valeur du fabricant. Une lipo laissée pleine plusieurs jours s'use plus vite et peut gonfler. |
| `glossaire.types` | Lipo, LiHV, Li-ion : types de batterie. Ils n'ont pas les mêmes tensions : règle toujours ton chargeur sur le bon type et suis les consignes du fabricant. |

**4. Rappels : pannes et limites** (3)

| Clé | Texte exact |
|---|---|
| `bat.rappel.erreur_ecartee` | Les rappels n'ont pas pu être mis à jour. Si une notification parle de mettre une batterie en stockage, ne remets pas celle-ci sur le chargeur. L'appli réessaiera à sa prochaine ouverture. |
| `bat.rappel.erreur_liste` | Les rappels n'ont pas pu être mis à jour. Si une notification parle de mettre une batterie en stockage, ne remets pas sur le chargeur une batterie gonflée ou retirée. L'appli réessaiera à sa prochaine ouverture. |
| `bat.avertissement.general` | Les rappels de l'appli t'aident à suivre tes batteries. Ils ne remplacent pas les consignes du fabricant de ta batterie et de ton chargeur. |

**5. Résistance interne, décharge en vol, étiquettes** (6)

| Clé | Texte exact |
|---|---|
| `bat.ri.aide` | Compare des mesures faites dans les mêmes conditions : même chargeur, même niveau de charge, batterie à température ambiante. Suis la notice de ton chargeur. |
| `bat.ri.limite` | Une valeur stable ne prouve pas que ta batterie est en bon état : regarde aussi si elle gonfle ou chauffe. |
| `cal.decharge.proche` | Contrôle non vérifié : ta batterie annonce environ {batterie_a} A ({capacite_mah} mAh × {c}C), un peu moins que le courant maximal estimé des {nombre} moteurs ({moteurs_a} A). L'écart est trop petit pour trancher : ces chiffres sont approchés, et le C annoncé est souvent optimiste. Évite les longs pleins gaz. Si ta batterie chauffe plus que d'habitude, choisis-en une avec plus de capacité ou un C plus élevé. Si elle gonfle, ne la recharge plus. |
| `bat.planche.decoupe` | Découpe les étiquettes, puis colle-les. Ne coupe jamais sur la batterie : tu pourrais la percer. |
| `bat.numero.deja_pris` | Tu as déjà une batterie {numero}. Avec deux numéros identiques, tu risques de les confondre. Numéro libre : {libre}. |
| `bat.numero.deja_pris_retiree` | Une batterie retirée porte déjà le numéro {numero}. Tu peux le réutiliser : pense à enlever l'ancien QR code. |

**6. Libellés courts** (6)

| Clé | Texte exact |
|---|---|
| `bat.etat.bonne` | Bonne |
| `bat.etat.a_surveiller` | À surveiller |
| `bat.etat.gonflee` | Gonflée |
| `bat.etat.retiree` | Retirée |
| `bat.stockage.marquer` | Marquer chargée |
| `bat.stockage.marquee_stockage` | Marquer en stockage |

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

## Revue + QA (2026-12-28)
**Verdict : vert**, après les corrections ci-dessous. Documentation seulement. Les cinq écarts restent à trancher par le porteur : le vert ne dit pas qu'ils sont acceptables.

**Registre** : 22 lignes portent « lot 2 », chacune renvoie à un des 14 points, sans rien de plus après correction. Compte refait par un autre script : 12 + 18 + 32 + 33 + 2 = 97, et chaque ligne des groupes 1, 2 et 3 a le même état ici et au registre.

**Les 26 points comparés au code et à `fr.json`** : 19 sans écart ; le point 7 n'est pas encore codé ; écarts sur les points 8, 13, 17, 20, 22 et 24. Les écarts 2 à 5 sont confirmés en exécutant le code (test temporaire, supprimé). Le plus important est l'écart 3 : une gonflée encore chargée n'est plus rappelée après 7 jours sans ouvrir l'appli.

**Écart 1, taux C saisis sans preuve de « continu »** (script sur les 195 taux, remarques et fiches)

| Preuve dans nos fiches | Batteries |
|---|---|
| « Continu » écrit par la page | 63 |
| Pointe plus haute donnée à part, sans « continu » | 8 |
| Texte du taux cité, sans « continu » ni pointe | 53 |
| Aucun texte du taux dans nos fiches | 71 |

Soit **124 sans preuve**. C'est un maximum : sur les 71, 14 sont des CNHL, dont les pages déjà lues écrivent « Continual ». Aucune page n'a été rouverte.

**Corrigé en revue**
- Important : écarts 3, 4 et 5 ajoutés ; portée resserrée aux lignes 19, 25, 69 et 72 du registre et aux points 13, 20, 24 et 25.
- Important : lignes 27, 33 et 90 remises à relire ; 45, 56 et 58 sorties du troisième lot.
- Ajouté : les 43 textes du §6.6, par thème. `besoins.md` et `reprise.md` suivent.

**Gardées dans le groupe 1** : 18, car un dépassement de moins de 1 mm entre l'hélice et le châssis n'est pas signalé ; 54, qui décide d'une poussée affichée. **Gardées sans objet** : 22 (l'heure seule), 70 et 71 (jamais OK).

**Autres documents** : liens, renvois et notes des 8 fiches justes ; ni nom ni donnée personnelle.

**Tests**, `--maxWorkers=1` : 33 suites qui lisent `docs/` et voisines, 1 903 tests verts. Lint sans erreur. Les 43 textes de cette fiche sont identiques à `fr.json`.

**Pas vérifié** : pages des fabricants, suite complète, types, `expo-doctor` et export (aucun code changé, la CI les fera).

## Suites données aux écarts (chef de projet, 2026-12-28)
- **Point 13** : l'appli est alignée sur ce que le porteur a accepté, rappel jusqu'à « Retirée », sans attendre le délai de stockage. Ticket BUG-040.
- **Points 8 et 24, 17, 20 et 22** : écarts expliqués au porteur le 2026-12-28, compte des 124 batteries compris. Sa réponse, mot pour mot : « oui garde l'appli telle quelle sur les quatre écarts ». L'appli ne change pas ; portées du registre mises à jour. La ligne 92 passe de « à relire » à « relue en partie », la 65 de « en partie » à « relue » : 13 relues, 18 en partie, 32 sans objet, 32 à relire, 2 sources à ouvrir, total 97.
- **Troisième et quatrième lots, et 43 textes du §6.6** : acceptés le 2026-12-28. Portées, écarts et reste à relire : `069-relecture-pilote-lots-3-et-4.md`, qui remplace le tri ci-dessus.
