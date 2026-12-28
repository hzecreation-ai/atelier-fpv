# 069 — Relecture par le porteur, pilote : lots 3 et 4

- Taille : S — Écran : non — US : CAL-2 à CAL-5, BAT-1 à BAT-6
- Dépend de : 067, 068. Branche : `feature/069-relecture-pilote-fin`
- Statut : **en revue** — documentation seulement ; huit écarts à trancher par le porteur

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
Les 25 points sont comparés au code et à `fr.json` ; les cas ci-dessous sont confirmés en exécutant le code (test temporaire, supprimé), sauf le 44, une règle de saisie lue dans la fiche 064. **Rien n'est changé, et la partie en écart n'est pas marquée relue.**

| N° | Présenté | Ce que fait l'appli | Sens |
|---|---|---|---|
| 32 | plus de OK au-delà d'environ 6 % | 3,5, 5 et 7 pouces : conforme (3,7, 5,3 et 7,4). **Whoops : OK jusqu'à 1,4 et 1,8 pouce, soit environ 15 % de plus que 31 et 40 mm.** 2, 2,5 et 3 pouces : 5, 4 et 3 % | whoops : **moins sévère** ; 2 à 3 pouces : plus sévère |
| 33 | OK possible jusqu'à 3 pales ; « taille d'hélice inconnue aussi » | 4 pales et plus : OK encore possible, si l'ESC ou la batterie tient 20 % de courant en plus par pale. La remarque concerne un **moteur** dont la taille d'hélice prévue est inconnue. Si c'est le diamètre de l'hélice qui manque et que le moteur a une taille annoncée : non vérifié, sauf hélice du catalogue classée dans une taille qui convient | pales : **moins sévère** ; diamètre manquant : plus sévère |
| 34 | même nombre de pales | nombre de pales inconnu sur l'hélice : l'appli reprend l'essai quand même, en « estimation approchée », et cite la donnée manquante ; pareil pour le pas | **moins sévère** |
| 36 | l'état le plus prudent est gardé | **Gonflée ici, Retirée dans le fichier : devient Retirée, sans l'annoncer, et son rappel s'arrête.** État illisible ici : celui du fichier est pris, même « Bonne », avec « Vérifie-la avant de la recharger » | **moins protecteur** |
| 44 | C retiré si une batterie quasi identique le contredit, et dans toute la gamme | gardé malgré la jumelle si la page écrit « continu » ou donne à part une pointe plus haute ; dans la gamme, seulement les batteries au **même** taux | **moins sévère** |
| 46 | rouge si la batterie reste sous le minimum | moteur sous son minimum : orange, comme le point 19 accepté. Aucun moteur du catalogue n'a de plage en volts : seules les pièces du pilote sont touchées | **moins sévère** |
| 47 | pas plus fort, hélice un peu plus petite : l'appli peut ne pas le voir | **Point mal décrit.** Ce cas est vu : essai en 5,1 × 3,6 à 40 A, hélice 5 × 4,6, il faut un ESC d'environ 61 A au lieu de 48. La vraie limite est l'inverse : un pas plus **petit** qui consomme plus (AF2207.5 1960KV, 42,81 A en 5,1 × 3,6 contre 38,59 A en 5,1 × 4) | cas décrit : plus sévère ; vraie limite : **pas présentée** |
| 50 | dépassement du châssis non signalé à 0,8 mm près | non signalé jusqu'à moins de **1 mm** ; exemple, 0,95 mm : OK | **moins sévère**, de 0,2 mm |

### Points regardés de près, sans écart de niveau
- **28** : exact. Pas dit : de 32 à 35 mm en 1S, « non vérifié » de 25 001 à 30 000 KV, puis orange.
- **29** : vrai pour le contrôle KV seulement ; l'ESC et la décharge peuvent dire OK.
- **37** : le 044 n'est pas codé. Conforme à sa fiche ; à comparer de nouveau au 044c.
- **39** : exact, « -1 » remet la date de charge d'origine et relance les rappels.
- **43** : la remarque n'apparaît que si la pièce donne un maximum en volts ; pas de remarque pour un maximum en S.
- **45** : exact, aussi pour un whoop ou une Li-ion avec seulement un C maximum : orange sous 100 %, « non vérifié » dès 100 %. Pas dit : l'orange vaut aussi sous 100 % pour une hélice sans diamètre ou un courant trop peu sûr.
- **46, VTX séparé** : « toujours orange » vaut quand il y a une alerte ; dans la plage, OK. Un VTX intégré suit sa carte, donc rouge. Dans le catalogue, seuls des VTX (58 sur 95) ont une plage en volts.
- **51** : le haut peut dépasser + 15 ou + 30 % quand le calcul par le poids donne plus (ligne 48, pas présentée).

### Limites connues, pas des valeurs vérifiées
**47 et 51** : le porteur accepte que l'appli ne sache pas vérifier ces cas. Aucun chiffre n'est confirmé par lui. Lignes 44, 50, 83 et 88 du registre.

## État du registre après les quatre lots
| État | Avant | Après |
|---|---|---|
| Relues | 13 | 29 |
| Relues en partie | 18 | 30 |
| Sans objet pour un pilote | 32 | 32 |
| Pas encore présentées | 32 | 4 |
| Source à ouvrir par une personne | 2 | 2 |
| **Total** | **97** | **97** |

- **Relues par ce ticket** (16) : 5, 17, 27, 32, 33, 38, 39, 42, 44, 49, 50, 52, 64, 68, 85, 87. La 39 l'est par son texte, T35.
- **Pas encore présentées** (4) : 48, 73, 81, 90.

## Ce qui reste à relire
La colonne « Proposition » est celle du développeur : le chef de projet ou le porteur tranche. Rien n'est reclassé au registre en attendant.

### À présenter au porteur
| Ligne | Reste | Question proposée |
|---|---|---|
| 30 | import, Gonflée ici et Retirée dans le fichier ; état illisible ici | garder « Gonflée », ou au moins l'annoncer ? Le plus important : un rappel de sécurité s'arrête |
| 76 | hélice trop grande sur un whoop | OK jusqu'à 1,4 pouce pour un 65 mm et 1,8 pour un 75 mm ? |
| 74 | moteur sans essai, 4 pales et plus | OK avec 20 % de courant en plus par pale, ou jamais OK ? |
| 81 | moteur sans essai ni taille prévue | OK avec une remarque ? |
| 83 | pas plus petit mais plus gourmand | présenter le vrai cas : + 11 %, couvert par l'ESC, pas par la batterie |
| 72 | pas au-delà de 2 pouces, S du build, décharge sans marge | courant proportionnel au pas, et au S, sans marge à la batterie ? |
| 54 | nombre de pales ou pas inconnu | reprendre quand même la poussée de l'essai, en approché ? |
| 92 | C gardé malgré une jumelle ; gamme au même taux | la page qui écrit « continu » suffit-elle ? |
| 90 | type d'une batterie du catalogue | « LiPo » à 3,7 V ou 4,2 V : lipo ; « HV » ou 4,35 V : LiHV ; sinon sans type |
| 3 | courant d'ESC qui serait un total des quatre sorties | l'alerte peut être trop douce : acceptable, puisque jamais OK ? |
| 12, 13, 14 | seuils orange et rouge des whoops | 31 mm 1S : 30 000 / 37 500 ; 40 mm : 25 000 / 31 300 en 1S, 14 000 / 17 500 en 2S, 11 000 / 13 800 en 3S ; mêmes seuils jusqu'à 45 mm |
| 12 | diamètres rangés dans chaque taille | 2,8 à 3,2 : 3 pouces ; 3,3 à 3,7 : 3,5 ; 4,8 à 5,2 : 5 ; 36 à 39 mm comme 40 mm |
| 18 | châssis dépassé de 0,8 à 1 mm | non signalé : acceptable ? |
| 48 | haut du temps de vol relevé par le calcul au poids | exemple : 2,2 min, fourchette 1,6 à 4,7 |
| 46, 47 | temps obtenus à 300 W/kg | exemple : whoop de 25 g, 1S 300 mAh, freestyle : 1,8 à 5,3 min ; et 2 à 3,5 pouces |
| 88 | Li-ion : poussée et temps du tableau gardés tels quels | simple note, sans baisser le chiffre ? |
| 67 | moteur sous son minimum en volts | orange, comme en S ? |
| 29 | textes hors du §6.6 | liste ci-dessous |

### Proposées « sans objet pour un pilote »
| Ligne | Reste | Pourquoi |
|---|---|---|
| 6 | limite de 8 A/g | règle de saisie ; elle ne peut que refuser un courant |
| 14 | 41 à 44 mm ; « non vérifié » de 25 001 à 30 000 KV | prudence : jamais OK ; les alertes sont dans le lot à présenter |
| 15 | 31 à 35 mm en 2S et 3S | jamais OK ; 32 à 34 mm entre deux tailles acceptées |
| 16 | taille du moteur absente | prudence : jamais OK |
| 25 | heure, début au prochain 18 h, pas de rappel de stockage | heure d'une notification ; début plus tôt, donc plus protecteur ; suite de « pas de chargeur, même pour le stockage » |
| 46 | diamètre d'hélice inconnu : 300 W/kg | la plus prudente des deux valeurs |
| 47 | limite de 2 pouces exclue | borne de calcul |
| 55 | suites sans essai 3D | poussée manquante, jamais OK |
| 69 | hélice sans diamètre, courant trop peu sûr | prudence : orange au lieu de « non vérifié » |
| 73 | whoop au pas inconnu | plafond de 25 % déjà accepté ; décharge jamais OK ; une seule hélice au catalogue |
| 76 | 2 à 3 pouces | même calcul, arrondi vers le bas : plus sévère |
| 77 | essai au S du build ou plus, aucune marge | ne peut que refuser un OK |
| 82 | seuil des autres tailles | simple remarque, niveau inchangé |
| 86 | 3,6 V dans le temps de vol sans tableau | même valeur acceptée ; temps un peu plus court |
| 89 | remarque LiHV si le type est inconnu | simple remarque |
| 94 | système vidéo absent | non vérifié, jamais deviné ; pas encore codé |

### Pages à ouvrir par une personne
Lignes 1 et 62, et les plages publiées des lignes 12, 19 et 93 ; plus les deux guides T-Motor des lignes 16 et 17. Liste : `docs/sources.md`, « Pages à relire par une personne ».

### Textes hors du §6.6, pas encore relus
Proposition : à présenter en une page, comme les 43. Texte exact de `fr.json` le 2026-12-28 ; entre doubles accolades, une valeur que l'appli remplit.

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

Trouvés en plus, cités ni par le 068 ni par le §6.6, à joindre à la même page : `cal.decharge.insuffisante`, `cal.decharge.insuffisante_li_ion`, `bat.fiche.vol_deja_fait.aide_gonflee`, `sauvegarde.manque.batterie`, `sauvegarde.manque.historique_batterie`.

## Réalisation (2026-12-28)
**Documents** : dernière colonne et introduction du registre (`sources.md`) ; `besoins.md` (contrôle 8, §6.6, §11, H3), `reprise.md`, `decoupage.md` ; note datée dans les fiches qui portaient une question au pilote. Dans le registre, « gardée en attendant » devient « gardée » aux lignes 5 et 17, dont les questions sont fermées. Aucun changement de code, de seuil, de texte affiché ni de catalogue.

### Comment tester
1. `npx jest --maxWorkers=1 tests/outillage tests/i18n`
2. Compter les états dans la dernière colonne du registre : « à relire » dans une cellule « porteur, pilote » veut dire « en partie ».

### Points d'attention pour la revue
- Comparer chaque cellule datée au texte du point, pas à son esprit. Discutables : 32, 49, 52 et 87, comptées relues.
- Ligne 83 : seule l'acceptation d'une limite est notée, car le point 47 décrit un autre cas.
- `src/domaine/parametres.ts`, commentaire de `PALIER_DECHARGE` : dit encore que `helice_min_po` reste à relire. Le point 30 l'accepte ; à corriger dans un ticket qui touche au code.

### Résultats
- Compte par script (non gardé) : 29 + 30 + 32 + 4 + 2 = 97, le total du registre.
- Les 44 textes du §6.6 sont identiques à `fr.json`.
- Outillage, textes et autres suites qui citent `docs/`, `--maxWorkers=1` : 31 suites, 1 596 tests verts. Lint sans erreur.
- Suite complète, types, `expo-doctor` et export non lancés : aucun code changé, la CI les fera.
- Pas vérifié : pages des fabricants ; la page des 43 textes montrée au porteur, comparée à `fr.json` par le chef de projet.
