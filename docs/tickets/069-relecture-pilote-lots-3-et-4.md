# 069 — Relecture par le porteur, pilote : lots 3 et 4

- Taille : S — Écran : non — US : CAL-2 à CAL-5, BAT-1 à BAT-6
- Dépend de : 067, 068. Branche : `feature/069-relecture-pilote-fin`
- Statut : **en cours** — documentation seulement ; registre pas encore mis à jour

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
