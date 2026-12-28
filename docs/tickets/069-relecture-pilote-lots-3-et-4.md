# 069 — Relecture par le porteur, pilote : lots 3 et 4

- Taille : S — Écran : non — US : CAL-2 à CAL-5, BAT-1 à BAT-6
- Dépend de : 067, 068. Branche : `feature/069-relecture-pilote-fin`
- Statut : **fusionné dans `develop`** (2026-12-28), revue + QA verte — documentation seulement ; R3 à R17 acceptés le même jour (070), dont R4 remplacé par une règle plus sévère (071), R1 et R2 en correction (BUG-041, BUG-042)

Le relecteur est le porteur du projet : ce n'est pas une relecture indépendante.

## Lot 3, présenté et accepté le 2026-12-28
**Sa réponse, mot pour mot** : « le troisième lot me va, passe aux règles restantes ».

| N° | Présenté |
|---|---|
| 27 | 40 mm en 2S : OK de 12 000 à 14 000 KV (un guide T-Motor donne 6 000 à 9 000, dit au porteur) |
| 28 | 31 mm en 1S : OK de 23 000 à 30 000 ; 32 à 35 mm en 1S : OK jusqu'à 25 000 ; 40 mm : OK de 20 000 à 25 000 en 1S, de 8 000 à 11 000 en 3S ; 45 mm : jamais OK |
| 29 | Moteur 06xx ou 07xx avec une hélice de 36 à 40 mm : jamais OK |
| 30 | Décharge en whoop : orange dès que la batterie donne moins que les moteurs, OK sans marge au-dessus |
| 31 | 3 pouces : 3 000 à 4 200 en 4S, 2 500 à 3 000 en 6S ; 3,5 pouces : 2 500 à 4 000 et 1 800 à 3 000 ; 5 pouces : 2 300 à 2 700 et 1 700 à 2 100 ; orange au-dessus, rouge à environ + 25 % |
| 32 | Hélice trop grande : plus de OK au-delà d'environ 6 % de plus que la taille prévue (5,3 pouces pour un moteur 5 pouces), sauf essai du moteur qui va plus loin |
| 33 | Moteur sans essai : OK possible jusqu'à 3 pales ; taille d'hélice inconnue aussi : OK possible avec une remarque |
| 34 | Poussée reprise d'une hélice proche : 4 % de diamètre et 15 % de pas au plus, même nombre de pales ; une hélice 3D n'est comparée qu'à une hélice 3D |
| 35 | Tensions par élément pour la plage en volts : 3,5 / 3,7 / 4,2 V ; Li-ion : 3,0 V en fin de vol, 3,6 V nominal |
| 36 | Import : l'état le plus prudent est gardé ; quitter « Gonflée » : « Une batterie qui a gonflé reste abîmée, même si elle paraît normale aujourd'hui. » |
| 37 | Caméra et VTX DJI achetés séparément : non vérifié ; vendus ensemble : OK, lunettes à vérifier |
| 38 | Whoop à ± 50 %, même avec un tableau ; de 2 à 3 pouces, bas à − 50 ou − 60 % ; effet d'un conduit pas compté |

## Lot 4, présenté et accepté le 2026-12-28
**Sa réponse, mot pour mot** : « Le dernier lot me va ».

| N° | Présenté |
|---|---|
| 39 | « +1 cycle » enlève la marque « chargée » et arrête les rappels, même après un vol très court ou noté après coup, y compris sur une gonflée. L'appli l'affiche, « -1 » remet tout |
| 40 | État illisible : rien n'est possible avant de choisir un état ; en attendant, la batterie est signalée mais n'a aucun rappel |
| 41 | Gonflée ou retirée : plus aucune mesure de résistance interne, même déchargée |
| 42 | Type de batterie inconnu : jamais deviné ; calcul comme pour une lipo |
| 43 | LiHV : 3,7 V par élément pour le temps de vol ; si seule sa pleine charge à 4,35 V dépasse le maximum d'une pièce, simple remarque |
| 44 | C contredit par une batterie quasi identique (même S, même capacité, même C, poids à 5 % près) : retiré, comme celui des autres batteries de la même gamme |
| 45 | Chiffre non prouvé. ESC : rouge sous le maximum du moteur, orange jusqu'à 20 % de marge, « non vérifié » au-delà. Batterie avec seulement un C maximum : orange sous 80 %, sinon « non vérifié ». En whoop et en Li-ion : orange dès qu'elle passe sous 100 % |
| 46 | Plage donnée en volts : rouge si la tension dépasse déjà le maximum à 3,7 V par élément, ou reste sous le minimum à la tension nominale ; orange si seule la pleine charge ou la fin de vol en sort ; VTX séparé toujours orange |
| 47 | Hélice au pas plus fort mais un peu plus petite que celle de l'essai : l'appli peut ne pas voir qu'elle consomme plus. Les 20 % de l'ESC couvrent le seul cas connu, la batterie n'a pas cette marge. Présenté comme une limite connue |
| 48 | Hélice très petite pour le moteur (moins de 3,2 pouces sur un moteur 5 pouces) : simple remarque |
| 49 | FC et ESC : jusqu'à 0,5 mm d'écart sur les trous, OK ; VTX qui ne tombe pas en face : simple remarque |
| 50 | De 1,9 à 2,2 pouces, compte comme 2 pouces ; de 2,3 à 2,7, comme 2,5 ; repère des 2,5 pouces venu d'un cinewhoop, appliqué aussi sans conduit ; whoop à 0,8 mm près lu comme la taille standard, un si petit dépassement du châssis n'est pas signalé |
| 51 | 3,5 pouces : calcul normal, sans vol réel pour le vérifier ; quad très léger, sous la première mesure du tableau : − 25 / + 30 % ; Li-ion : au mieux « estimation approchée ». Présenté comme une limite connue |

## Textes du §6.6, présentés et acceptés le 2026-12-28
**Sa réponse, mot pour mot** : « Les 43 textes me vont ».

Présentés en une page, de T1 à T43, dans l'ordre du 068. Comparés par script le même jour : identiques à `fr.json` et à `docs/besoins.md` §6.6. Avec `bat.etat.gonflee.alerte` (067), les 44 textes du §6.6 sont acceptés. **Un texte modifié plus tard devra être relu.**

- **Gonflée** : T1 `bat.etat.gonflee.badge`, T2 `bat.fiche.charge_gonflee.aide`, T3 `bat.ri.arret_gonflee`, T4 `bat.gonflee.notif.titre`, T5 `bat.gonflee.notif.une`, T6 `bat.gonflee.notif.plusieurs`, T7 `bat.etat.echec_gonflee`, T8 `bat.etat.quitter_gonflee`, T9 `bat.etat.a_ete_gonflee`, T10 `bat.supprimer.question_gonflee`, T11 `bat.supprimer.refusee_aide_gonflee`, T12 `glossaire.batterie_gonflee`.
- **À surveiller, retirée, état illisible** : T13 `bat.etat.a_surveiller.aide`, T14 `bat.etat.retiree.badge`, T15 `bat.illisible.texte`, T16 `bat.liste.masquees.info`.
- **Charge et stockage** : T17 `bat.stockage.notif.titre`, T18 `bat.stockage.notif.une`, T19 `bat.stockage.notif.une_un_jour`, T20 `bat.stockage.notif.une_sans_date`, T21 `bat.stockage.notif.plusieurs`, T22 `bat.stockage.notif.plusieurs_un_jour`, T23 `bat.stockage.notif.plusieurs_sans_date`, T24 `bat.fiche.charge_sans_date.aide`, T25 `bat.stockage.reglage.aide`, T26 `bat.fiche.cycle_note_plus_chargee`, T27 `glossaire.tension_stockage`, T28 `glossaire.types`.
- **Rappels** : T29 `bat.rappel.erreur_ecartee`, T30 `bat.rappel.erreur_liste`, T31 `bat.avertissement.general`.
- **Résistance interne, décharge, étiquettes, numéros** : T32 `bat.ri.aide`, T33 `bat.ri.limite`, T34 `cal.decharge.proche`, T35 `bat.planche.decoupe`, T36 `bat.numero.deja_pris`, T37 `bat.numero.deja_pris_retiree`.
- **Libellés courts** : T38 `bat.etat.bonne`, T39 `bat.etat.a_surveiller`, T40 `bat.etat.gonflee`, T41 `bat.etat.retiree`, T42 `bat.stockage.marquer`, T43 `bat.stockage.marquee_stockage`.

Pas couverts : les textes hors du §6.6, plus bas.

## Écarts entre un point présenté et l'appli
Les 25 points sont comparés au code et à `fr.json`, puis les écarts revérifiés en revue en exécutant le code (test temporaire, supprimé), sauf le 44, une règle de saisie lue dans la fiche 064 et au catalogue. **Rien n'est changé ici, et la partie en écart n'est pas marquée relue.**

| N° | Présenté | Ce que fait l'appli | Sens | Proposition |
|---|---|---|---|---|
| 32 | plus de OK au-delà d'environ 6 % | 3,5, 5 et 7 pouces : conforme (3,7, 5,3 et 7,4). **Whoops : OK jusqu'à 1,4 et 1,8 pouce, environ 15 % de plus que 31 et 40 mm.** 2, 2,5 et 3 pouces : 5, 4 et 3 % | whoops : **moins sévère** ; 2 à 3 pouces : plus sévère | garder |
| 33 | OK possible jusqu'à 3 pales ; « taille d'hélice inconnue aussi » | 4 pales et plus : OK encore possible, avec 20 % de courant en plus par pale. Le pas n'est pas regardé (pas dit). La remarque concerne un **moteur** dont la taille d'hélice prévue est inconnue. Diamètre de l'hélice inconnu et moteur à taille annoncée : non vérifié, sauf hélice du catalogue classée dans une taille qui convient | pales : **moins sévère** ; diamètre : plus sévère | garder |
| 34 | même nombre de pales | nombre de pales inconnu sur l'hélice : l'essai est repris quand même, en « estimation approchée », et la donnée manquante est citée ; pareil pour le pas | **moins sévère** | garder |
| 36 | l'état le plus prudent est gardé | **Gonflée ici, Retirée dans le fichier : devient Retirée, sans l'annoncer, et son rappel s'arrête.** État illisible ici : celui du fichier est pris, même « Bonne », avec « Vérifie-la avant de la recharger » | **moins protecteur** | Gonflée ou Retirée : aligner, **BUG-041 en cours** ; illisible : garder |
| 36 bis (revue) | même point, et « rappel jusqu'à Retirée » (point 13, 068) | **La marque « chargée » vient toujours du fichier. Gonflée et chargée ici, non chargée dans le fichier : elle reste Gonflée, mais son rappel s'arrête.** Seul un texte général dit que la charge a pu changer. Le BUG-041 ne le corrige pas | **moins protecteur** | aligner, BUG-042 |
| 44 | C retiré si une batterie quasi identique le contredit, et dans toute la gamme | gardé malgré la jumelle si la page écrit « continu » ou donne à part une pointe plus haute ; dans la gamme, seulement les batteries au **même** taux | **moins sévère** | garder |
| 46 | rouge si la tension dépasse ou reste sous la plage en volts | **Sans effet dans l'appli** : le catalogue et la saisie n'acceptent une plage en volts que pour un VTX ou une caméra, et celle d'une caméra n'est pas comparée. Le résultat est donc au plus orange ; le rouge, et l'orange d'un moteur sous son minimum, existent seulement dans le code | aucun | garder, rien à présenter |
| 47 | pas plus fort, hélice un peu plus petite : l'appli peut ne pas le voir | **Point mal décrit.** Ce cas est vu : essai en 5,1 × 3,6 à 40 A, hélice 5 × 4,6, il faut un ESC d'environ 61 A au lieu de 48. La vraie limite est l'inverse : un pas plus **petit** qui consomme plus | cas décrit : plus sévère ; vraie limite : **pas présentée** | garder, présenter le vrai cas |
| 50 | dépassement du châssis non signalé à 0,8 mm près | non signalé jusqu'à moins de **1 mm** si l'hélice et le châssis sont lus à la même taille ; 0,95 mm : OK. Entre deux tailles lues différentes, 0,8 mm peut donner rouge | **moins sévère**, de 0,2 mm | garder |

### Points regardés de près, sans écart de niveau
- **28** : exact. Pas dit : de 32 à 35 mm en 1S, « non vérifié » de 25 001 à 30 000 KV, puis orange.
- **29** : vrai pour le contrôle KV seulement ; l'ESC et la décharge peuvent dire OK.
- **37** : le 044 n'est pas codé. Conforme à sa fiche ; à comparer de nouveau au 044c.
- **39** : exact, « -1 » remet la date de charge d'origine et relance les rappels.
- **43** : la remarque n'apparaît que si la pièce donne un maximum en volts, donc pour un VTX ; pas de remarque pour un maximum en S.
- **45** : exact, aussi pour un whoop ou une Li-ion avec seulement un C maximum : orange sous 100 %, « non vérifié » dès 100 %. Pas dit : l'orange vaut aussi sous 100 % pour une hélice sans diamètre ou un courant trop peu sûr.
- **46, VTX séparé** : « toujours orange » vaut quand il y a une alerte ; dans la plage, OK. Un VTX intégré suit sa carte, jugée en S. 87 VTX du catalogue sur 95 ont une plage en volts, 58 sont comparés en volts ; les autres le sont en S.
- **51** : le haut peut dépasser + 15 ou + 30 % quand le calcul par le poids donne plus (ligne 48, pas présentée).

### Lignes signalées comme discutables
- **32** : reste relue. Le point 36 cite la phrase, et T8 et T9 sont acceptés en entier.
- **49** : reste relue. − 50 et − 60 % sont les deux valeurs du code ; 750 W/kg n'en est que le calcul.
- **52** : **passe en partie**. Le point 43 ne parle que de la LiHV. Pour une lipo, 3,7 V n'a été présenté que pour la plage en volts : même traitement que la Li-ion, ligne 86.
- **87** : reste relue. 3,0 V est présenté « en fin de vol » pour la plage en volts, son seul usage dans le code.

### Limites connues, pas des valeurs vérifiées
**51** : le porteur accepte que l'appli ne sache pas vérifier ce cas ; aucun chiffre n'est confirmé par lui. Lignes 44, 50 et 88 du registre. **Le 47 n'est plus compté** : la limite acceptée n'était pas la vraie. La ligne 83 redevient « pas encore présentée ».

## État du registre après la revue
| État | Avant le 069 | Développeur | Après la revue |
|---|---|---|---|
| Relues | 13 | 29 | 28 |
| Relues en partie | 18 | 30 | 30 |
| Sans objet pour un pilote | 32 | 32 | 33 |
| Pas encore présentées | 32 | 4 | 4 |
| Source à ouvrir par une personne | 2 | 2 | 2 |
| **Total** | **97** | **97** | **97** |

- **Relues par ce ticket** (15) : 5, 17, 27, 32, 33, 38, 39, 42, 44, 49, 50, 64, 68, 85, 87. La 39 l'est par son texte, T35.
- **En partie, reste à présenter** (14) : 12, 13, 14, 18, 29, 30, 46, 47, 54, 72, 74, 76, 88, 92.
- **En partie, reste sans objet** (14) : 3, 6, 15, 16, 25, 52, 55, 67, 69, 77, 82, 86, 89, 94.
- **En partie, reste une page à ouvrir** (2) : 19, 93.
- **Pas encore présentées** (4) : 48, 81, 83, 90. La 73 passe à « sans objet », la 83 y revient.

## Ce qui reste à relire
**2026-12-28, après cette fiche** : R3 à R16 et les 23 textes (R17) sont présentés et acceptés, tous les « garder » sont tranchés. Suite et reste : `070-derniere-relecture-pilote.md`. Les listes ci-dessous sont gardées telles que présentées.

### Dernière liste à présenter au porteur
Phrases à recopier telles quelles ; chiffres vérifiés en exécutant le code, sauf R10 et R11 (catalogue et fiches 064 et 041-19).

| N° | Ligne | Phrase | Proposition |
|---|---|---|---|
| R1 | 30 | Import : une batterie gonflée sur ton téléphone et « Retirée » dans le fichier devient aujourd'hui « Retirée », sans que l'appli te le dise, et son rappel s'arrête. La correction en cours garde « Gonflée » et te l'annonce. | aligner (BUG-041) ; relu seulement après sa fusion |
| R2 | 30 | Import : une batterie gonflée et encore chargée sur ton téléphone, mais non chargée dans le fichier, reste « Gonflée », mais son rappel de 18 h s'arrête. L'appli dit seulement que l'état ou la charge de tes batteries ont pu changer. | aligner (BUG-042) : garder la marque « chargée » d'une gonflée |
| R3 | 30 | Import : si l'appli n'arrive pas à lire l'état d'une batterie sur ton téléphone, elle prend celui du fichier, même « Bonne », et te dit de la vérifier avant de la recharger. | garder |
| R4 | 76 | Moteur de whoop sans essai : OK possible jusqu'à une hélice de 1,4 pouce pour un 65 mm et de 1,8 pouce pour un 75 mm, soit environ 15 % de plus que 31 et 40 mm ; à 1,41 et 1,81 pouce, plus de OK. Sur le seul essai comparable, passer de 1,57 à 1,77 pouce ajoute 23 % de courant : un peu plus que les 20 % de marge de l'ESC, et la batterie n'a pas de marge. | garder : ce sont des tailles vendues pour ces quads |
| R5 | 74 | Moteur sans essai : le courant de sa fiche est supposé valable jusqu'à 3 pales, quel que soit le pas ; chaque pale en plus ajoute 20 %. Exemple, fiche à 30 A : à 3 pales, OK dès 36 A d'ESC et 120 A de batterie ; à 4 pales, dès 43,2 A et 144 A. | garder : mêmes 20 % par pale que ceux déjà acceptés |
| R6 | 81 | Moteur que tu as ajouté, sans essai ni taille d'hélice prévue : OK possible quelle que soit la taille de l'hélice, avec une remarque qui te dit de vérifier qu'elle convient. Exemple, fiche à 30 A et ESC de 36 A : OK avec une 5 pouces comme avec une 7 pouces. | garder, avec la remarque |
| R7 | 72 | Dès 2 pouces, le courant est supposé monter comme le pas. Exemple : essai en 5 × 4 à 40 A ; avec une 5 × 5, l'appli compte 50 A, et dit OK dès 60 A d'ESC et 200 A de batterie, sans marge pour la batterie. | garder |
| R8 | 83 | Une hélice au pas plus petit que celle de l'essai peut consommer plus, et l'appli ne le voit pas. Seul cas connu : 38,59 A en 5,1 × 4, mais 42,81 A en 5,1 × 3,6, soit 11 % de plus. Les 20 % de marge de l'ESC le couvrent ; la batterie peut être dite OK avec 155 A, alors qu'il en faudrait 171. | garder, comme limite connue |
| R9 | 54 | Hélice dont le nombre de pales ou le pas manque : l'appli reprend quand même la poussée d'un essai proche, en « estimation approchée », et dit ce qui manque. Exemple : essais de même taille à 1 400 g en 2 pales et 1 650 g en 3 pales ; elle garde le plus faible, soit 5 600 g pour les quatre moteurs. | garder : une hélice du catalogue sans pales, quatre sans pas |
| R10 | 92 | Un taux C contredit par une batterie presque identique est gardé si sa page écrit « continu » ou donne à part une pointe plus haute. Exemple : la Dogcom UCELL 6S 1050 garde 150C, soit 157 A. Dans une gamme, seules les batteries au même taux perdent le leur : la BosLipo P7 6S 1300 perd ses 150C, la P7 6S 650 garde ses 95C. | garder |
| R11 | 90 | Type d'une batterie du catalogue : « LiPo » à 3,7 V ou 4,2 V par élément, lipo ; « HV », 3,8 V ou 4,35 V, LiHV ; sinon, aucun type. Exemple en 6S : « LiPo 22,2 V », lipo ; « 22,8 V », LiHV. Une erreur peut te faire choisir le mauvais type sur ton chargeur. | garder : sans indice clair, aucun type |
| R12 | 12, 13, 14 | KV en whoop, orange puis rouge au-dessus de : 30 000 et 37 500 jusqu'à 35 mm en 1S ; de 36 à 45 mm, 25 000 et 31 300 en 1S, 14 000 et 17 500 en 2S, 11 000 et 13 800 en 3S. De 36 à 39 mm, l'hélice compte comme une 40 mm, OK compris. | garder |
| R13 | 18 | Whoop : une hélice qui dépasse le maximum du châssis de moins de 1 mm n'est pas signalée si les deux sont lues à la même taille. Exemple : 0,95 mm de trop, OK ; 1 mm, alerte. Je t'avais dit 0,8 mm. | garder |
| R14 | 48 | Dès 2 pouces, si le calcul par le poids donne plus que le haut du tableau, il devient le haut de la fourchette ; le bas ne change pas. Exemple, 5 pouces de 700 g, 6S 1300, freestyle : 1,8 à 4,0 min au lieu de 1,8 à 2,8. | garder : l'appli dit de prévoir le bas |
| R15 | 46, 47 | Temps de vol calculés par le poids, en freestyle : whoop de 25 g en 1S 300, 1,8 à 5,3 min, même si le moteur a un tableau ; 3 pouces de 250 g en 4S 850, 1,6 à 6,0 min ; 3,5 pouces, même poids et même batterie, 2,0 à 6,0 min. | garder si ces temps te paraissent réalistes |
| R16 | 88 | Li-ion : la poussée et le temps lus dans un tableau restent ceux d'une lipo, avec une note qui prévient que la vraie poussée sera plus faible. Exemple, 5 pouces de 700 g, 6S 3000, vol calme : 10,6 à 16,2 min dans les deux cas. | garder |
| R17 | 29 | La page des 23 textes hors du §6.6, plus bas. | accepter ou corriger texte par texte |

Le 46 n'a rien à présenter. **R1 et R2 d'abord** : un rappel de sécurité s'arrête.

### Sans objet pour un pilote (tranché en revue)
La règle reste [P] et couverte par ses tests. « Sans objet » ne veut pas dire « relu ».

| Ligne | Reste | Pourquoi |
|---|---|---|
| 3 | courant d'ESC qui serait un total des quatre sorties | jamais OK : au mieux « non vérifié », et le courant continu est demandé |
| 6 | limite de 8 A/g | règle de saisie ; elle ne peut que refuser un courant |
| 12 | diamètres rangés dans chaque taille, dès 3 pouces | ± 0,2 pouce, comme l'écart accepté pour le 2,5 pouces |
| 14 | 41 à 44 mm ; « non vérifié » de 25 001 à 30 000 KV | prudence : jamais OK |
| 15 | 31 à 35 mm en 2S et 3S | jamais OK ; 32 à 34 mm entre deux tailles acceptées |
| 16 | taille du moteur absente | prudence : jamais OK |
| 25 | heure, début au prochain 18 h, pas de rappel de stockage | heure d'une notification ; début plus tôt, donc plus protecteur ; suite de « pas de chargeur, même pour le stockage » |
| 46 | diamètre d'hélice inconnu : 300 W/kg | la plus prudente des deux valeurs |
| 47 | limite de 2 pouces exclue | borne de calcul |
| 52 | 3,7 V pour une lipo, temps de vol sans tableau | tension nominale, déjà acceptée pour la plage en volts |
| 55 | suites sans essai 3D | poussée manquante, jamais OK |
| 67 | moteur, ESC et FC en volts | aucune pièce de l'appli ne peut avoir cette donnée |
| 69 | hélice sans diamètre, courant trop peu sûr | prudence : orange au lieu de « non vérifié » |
| 72 | essai ramené au S du build | ne sert qu'à refuser un OK, et la fiche reste le minimum |
| 73 | whoop au pas inconnu | plafond de 25 % déjà accepté ; décharge jamais OK ; une seule hélice au catalogue |
| 76 | 2 à 3 pouces | même calcul, arrondi vers le bas : plus sévère |
| 77 | essai au S du build ou plus, aucune marge | ne peut que refuser un OK |
| 82 | seuil des autres tailles | simple remarque, niveau inchangé |
| 86 | 3,6 V dans le temps de vol sans tableau | même valeur acceptée ; temps un peu plus court |
| 89 | remarque LiHV si le type est inconnu | simple remarque |
| 94 | système vidéo absent | non vérifié, jamais deviné ; pas encore codé |

### Pages à ouvrir par une personne
Lignes 1 et 62, et les plages publiées des lignes 12, 19 et 93 ; plus les deux guides T-Motor des lignes 16 et 17. Liste : `docs/sources.md`, « Pages à relire par une personne ».

### Textes hors du §6.6, acceptés au 070
Présentés en une page, comme les 43. Texte exact de `fr.json` le 2026-12-28, comparé par script, sans doublon entre eux ni avec le §6.6 ; entre doubles accolades, une valeur que l'appli remplit. Les 15 premiers viennent du développeur ; les 5 suivants, qu'il avait cités sans les recopier, et les 3 derniers sont ajoutés en revue. `apropos.estimations.securite` redit `cal.temps_vol.securite` presque mot pour mot.

| Clé | Texte exact |
|---|---|
| `bat.scan.gonflee.resume` | Une batterie gonflée est abîmée et peut prendre feu. Ne la recharge plus et ne vole plus avec. Ne la perce pas, ne l'écrase pas et éloigne-la de tout ce qui peut s'enflammer. |
| `bat.scan.retiree.resume` | Tu as retiré cette batterie : ne la recharge plus et ne vole plus avec. Si elle a gonflé, garde-la loin de tout ce qui peut s'enflammer. Elle n'est plus proposée dans tes choix. Pour t'en débarrasser, suis les consignes du fabricant et dépose-la dans un point de collecte de piles et batteries, jamais à la poubelle. |
| `bat.ri.vide` | La résistance interne monte en général quand une batterie s'use. Si ton chargeur l'affiche, note-la ici pour suivre son évolution. |
| `sauvegarde.import.etat_gonflee` | Batterie {{nom}} : gonflée ici, mais « {{etat}} » dans le fichier. Elle restera « Gonflée » après l'import. Ne la recharge pas. |
| `sauvegarde.import.etat_gonflee_fichier` | Batterie {{nom}} : gonflée dans le fichier. Elle sera notée « Gonflée » après l'import. Ne la recharge pas. |
| `sauvegarde.import.etat_illisible` | Batterie {{nom}} : l'appli n'arrive pas à lire son état ici. Après l'import, elle sera notée « {{etat}} », comme dans le fichier. Vérifie-la avant de la recharger. |
| `sauvegarde.perte.batterie_gonflee` | Batterie {{nom}}, gonflée, avec son historique. L'appli ne la connaîtra plus : ne la recharge pas et ne vole plus avec. |
| `sauvegarde.perte.batterie_illisible` | Batterie {{nom}}, avec son historique. L'appli n'arrive pas à lire son état : vérifie-la avant de la recharger. |
| `sauvegarde.perte.inconnue` | L'appli n'arrive pas à lire les données de ce téléphone. Avant d'importer, ferme complètement l'appli, rouvre-la et réessaie. Si ça recommence, tu peux importer, mais l'appli ne peut dire ni ce que tu vas perdre, ni quelles batteries étaient notées gonflées ici. Après l'import, vérifie chaque batterie avant de la recharger. |
| `sauvegarde.apres.etat_gonflee` | Batterie {{nom}} : laissée « Gonflée », alors que le fichier la dit « {{etat}} ». Ne la recharge pas. |
| `sauvegarde.apres.etat_gonflee_fichier` | Batterie {{nom}} : notée « Gonflée », comme dans le fichier. Ne la recharge pas. |
| `sauvegarde.apres.etat_illisible` | Batterie {{nom}} : notée « {{etat}} », comme dans le fichier, car l'appli n'arrivait pas à lire son état d'avant. Vérifie-la avant de la recharger. |
| `sauvegarde.apres.batterie_gonflee` | Batterie {{nom}} : elle était gonflée et n'est pas dans le fichier. L'appli ne la connaît plus. Mets-la à part, ne la recharge pas et ne vole plus avec. Si une autre sauvegarde la fait revenir, choisis de nouveau « Gonflée ». |
| `sauvegarde.apres.batterie_illisible` | Batterie {{nom}} : elle n'est pas dans le fichier, et l'appli n'arrivait pas à lire son état. Vérifie-la avant de la recharger. |
| `sauvegarde.apres.charge` | Avant de recharger, vérifie tes batteries : leur état ou leur charge ont pu changer depuis cette sauvegarde. Ne recharge jamais une batterie gonflée. |
| `cal.decharge.insuffisante` | Ta batterie annonce environ {{batterie_a, number}} A ({{capacite_mah, number}} mAh × {{c, number}}C), moins que le courant maximal estimé des {{nombre}} moteurs ({{moteurs_a, number}} A). À plein gaz, elle risque de chauffer, de s'user plus vite et de gonfler. Choisis une batterie avec plus de capacité ou un C plus élevé, et suis les consignes du fabricant. |
| `cal.decharge.insuffisante_li_ion` | Ta batterie Li-ion annonce environ {{batterie_a, number}} A ({{capacite_mah, number}} mAh × {{c, number}}C), moins que le courant maximal estimé des {{nombre}} moteurs ({{moteurs_a, number}} A). À plein gaz, elle risque de trop chauffer, de s'user plus vite et de perdre beaucoup de tension. Évite les pleins gaz, ou choisis une batterie qui accepte plus de courant, et suis les consignes du fabricant. |
| `bat.fiche.vol_deja_fait.aide_gonflee` | Seulement pour un vol fait avant de voir qu'elle était gonflée. |
| `sauvegarde.manque.batterie` | Batterie {{nom}}, avec son historique. Avant de la recréer, vérifie son état : si elle est gonflée, ne la recharge pas. |
| `sauvegarde.manque.historique_batterie` | Batterie {{nom}} : une partie de l'historique. Son nombre de cycles peut être trop bas, et l'appli peut se tromper en la disant chargée ou non. Regarde si elle a gonflé et vérifie sa tension. Si elle n'est pas gonflée, marque-la chargée ou en stockage. |
| `sauvegarde.manque.charge` | Batterie {{nom}} : l'appli ne sait plus si elle est chargée. Vérifie-la, et marque-la chargée si c'est le cas. |
| `cal.elements.lihv` | Si ta batterie est une LiHV chargée à 4,35 V par élément, elle dépasse un peu ce que « {{piece}} » accepte ({{plage}}). Vérifie sur la fiche du fabricant que cette pièce est prévue pour une LiHV. |
| `cal.temps_vol.securite` | Ne te fie pas à ce temps pour atterrir : surveille la tension de ta batterie en vol et suis les consignes de son fabricant. |

## Réalisation (2026-12-28)
**Documents** : dernière colonne et introduction du registre (`sources.md`) ; `besoins.md` (contrôle 8, §6.6, §11, H3), `reprise.md`, `decoupage.md` ; note datée dans les fiches qui portaient une question au pilote. Dans le registre, « gardée en attendant » devient « gardée » aux lignes 5 et 17, dont les questions sont fermées. Aucun changement de code, de seuil, de texte affiché ni de catalogue.

### Comment tester
1. `npx jest --maxWorkers=1 tests/outillage tests/i18n`
2. Compter les états dans la dernière colonne du registre : « à relire » dans une cellule « porteur, pilote » veut dire « en partie ».

### Points d'attention pour la revue
- Comparer chaque cellule datée au texte du point, pas à son esprit. Discutables : 32, 49, 52 et 87, comptées relues. Tranché en revue : la 52 passe en partie.
- Ligne 83 : le point 47 décrit un autre cas. En revue, elle revient à « pas encore présentée ».
- `src/domaine/parametres.ts`, commentaire de `PALIER_DECHARGE` : dit encore que `helice_min_po` reste à relire. Le point 30 l'accepte ; à corriger dans un ticket qui touche au code.

### Résultats
- Compte par script (non gardé), avant la revue : 29 + 30 + 32 + 4 + 2 = 97, le total du registre.
- Les 44 textes du §6.6 sont identiques à `fr.json`.
- Outillage, textes et autres suites qui citent `docs/`, `--maxWorkers=1` : 31 suites, 1 596 tests verts. Lint sans erreur.
- Suite complète, types, `expo-doctor` et export non lancés : aucun code changé, la CI les fera.
- Pas vérifié : pages des fabricants ; la page des 43 textes montrée au porteur, comparée à `fr.json` par le chef de projet.

## Revue + QA (2026-12-28)
**Verdict : vert**, après les corrections ci-dessous. Documentation seulement. Le vert ne dit pas que les écarts sont acceptables : R1 à R17 restent à présenter.

**Bloquant** : aucun.

**Important, corrigé en revue**
- Ligne 83 : comptée comme limite acceptée, alors que le point 47 décrivait un autre cas. Remise à « pas encore présentée ».
- Ligne 52 : seule la LiHV a été présentée. Passée en partie.
- Écart manquant, 36 bis : l'import peut arrêter le rappel d'une gonflée encore chargée. Le BUG-041 ne le corrige pas : BUG-042 créé.
- Écart 46 : « seules les pièces du pilote sont touchées » était faux. Ni le catalogue ni la saisie n'acceptent de volts pour un moteur, un ESC ou un FC.
- Ligne 74 : le pas n'est jamais regardé sans essai ; ajouté à ce qui reste à présenter.

**Mineur, corrigé** : écart 50 limité à deux pièces lues à la même taille ; exemple de la ligne 48 remplacé par un cas exécuté ; 5 textes cités sans être recopiés, et 3 oubliés, ajoutés.

**BUG-041** : fusionné après cette revue, le 2026-12-28. Gonflée l'emportera sur Retirée ; la ligne 30 n'est pas marquée relue pour ce cas avant la fusion.

**Vérifié** : chaque cellule « lot 3 », « lot 4 » ou « textes » comparée au point présenté et au code ; écarts 32, 33, 34, 36, 36 bis, 46, 47 et 50 et exemples chiffrés confirmés en exécutant le code ; écart 44 sur le catalogue. Compte refait par un autre script : 28 + 30 + 33 + 4 + 2 = 97. Les 43 textes sont ceux du §6.6 ; les 23 autres sont identiques à `fr.json`, sans doublon. Ni nom ni donnée personnelle.

**Tests**, `--maxWorkers=1` : 26 suites (outillage, textes et suites qui citent `docs/`), 1 736 tests verts. Lint sans erreur.

**Pas vérifié** : la page réellement montrée au porteur, les pages des fabricants, la règle vidéo du 044 (pas codée). Suite complète, types, `expo-doctor` et export non lancés : aucun code changé, la CI les fera. Pas de contre-épreuve : aucun test ajouté. `docs/tests.md` inchangé, pour la même raison.
