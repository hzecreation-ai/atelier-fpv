# 070 — Dernière relecture par le porteur, pilote : 14 règles et 23 textes

- Taille : S — Écran : non — US : CAL-3 à CAL-5, BAT-1, BAT-4 à BAT-6, SAV-2
- Dépend de : 069. Branche : `docs/070-derniere-relecture`
- Statut : **revue + QA verte** (2026-12-28) — documentation seulement ; S1 à S3 et 53 des 160 textes acceptés le même jour (voir « Suite »), 107 textes pas relus

Le relecteur est le porteur du projet, pilote FPV expérimenté : **ce n'est pas une relecture indépendante**.

## Présenté et accepté le 2026-12-28
**Sa réponse, mot pour mot** : « Tout me va ».

Il a vu une page avec les règles **R3 à R16**, chacune avec la proposition « garder », et les textes **T1 à T23**. Le message qui l'accompagnait attirait son attention sur R4, R8, R11 et R15. Les phrases exactes sont dans la fiche 069, « Dernière liste » et « Textes hors du §6.6 ».

**Pas sur la page** : R1 et R2. Il a seulement été dit au porteur qu'ils étaient en correction (BUG-041 et BUG-042). Ils ne sont donc pas relus.

| N° | Ligne du registre | Portée acceptée |
|---|---|---|
| R3 | 30 | état illisible ici : celui du fichier est pris, avec « Vérifie-la » ; registre pas encore mis à jour, voir plus bas |
| R4 | 76 | whoop sans essai : OK jusqu'à 1,4 et 1,8 pouce. **À présenter de nouveau** (S1) : la page ne montrait pas le pire essai |
| R5 | 74 | moteur sans essai : + 20 % par pale au-delà de 3, pas jamais regardé |
| R6 | 81 | moteur ajouté sans essai ni taille : OK possible, avec une remarque |
| R7 | 72 | dès 2 pouces, courant qui monte comme le pas, sans marge pour la batterie |
| R8 | 83 | pas plus petit mais plus gourmand : pas vu par l'appli. **Limite acceptée** |
| R9 | 54 | pales ou pas inconnus : essai repris, en « estimation approchée » |
| R10 | 92 | taux C gardé si la page lève le doute ; gamme limitée au même taux |
| R11 | 90 | type d'une batterie du catalogue ; **risque d'erreur accepté**, types pas vérifiés un par un |
| R12 | 12, 13, 14 | seuils orange et rouge des KV de whoop ; 36 à 39 mm comptés comme 40 mm |
| R13 | 18 | whoop : dépassement du châssis de moins de 1 mm pas signalé |
| R14 | 48 | dès 2 pouces, haut du temps de vol relevé par le calcul par le poids |
| R15 | 46, 47 | trois temps de vol en freestyle ; **aucun vol mesuré ne les confirme** |
| R16 | 88 | Li-ion : chiffres d'une lipo, avec une note |
| T1 à T23 | 29, 30 | les 23 textes hors du §6.6, dans l'ordre de la fiche 069 (R17) |

Une limite acceptée n'est pas une valeur vérifiée : le porteur sait que l'appli ne couvre pas ce cas.

**Un texte ou une valeur modifié après le 2026-12-28 est à relire**, y compris si le BUG-041 ou le BUG-042 change un des 23 textes.

## Suite, 2026-12-28 : S1 à S3 et textes A1 à A53
**Sa réponse, mot pour mot** : « Tout me va ». Il avait vu une page avec S1 à S3, chacun avec sa proposition, les textes A1 à A53, et 107 autres textes (B1 à B107) repliés et marqués « Facultatif ». Le chef de projet lui avait écrit que ceux-ci resteraient « pas relus » s'il ne les ouvrait pas. Le relecteur est le porteur du projet : **ce n'est pas une relecture indépendante**.

| N° | Ligne | Portée acceptée |
|---|---|---|
| S1 | 76 | **règle nouvelle** : moteur de whoop sans essai, plus de OK mais « non vérifié » au-dessus de la plus petite taille annoncée. Codée au 071. **Elle ne couvre pas l'exemple à + 42 % qui la motivait** : à lui dire, voir la fiche 071 |
| S2 | 46 | temps de vol calculés par le poids en 2 et 2,5 pouces, sur les deux exemples ; **aucun vol mesuré ne les confirme** |
| S3 | 90 | trois batteries gardées LiHV quand leur page parle aussi de 4,2 V |
| A1 à A53 | — | les 53 textes de cinq groupes de la liste plus bas : ESC, batterie, tension, KV, hélices et châssis (pas « Temps de vol et poussée », placé entre les deux derniers) |
| B1 à B107 | — | **pas relus** : repliés et facultatifs, rien ne dit qu'il les a ouverts |

Comparé par script le 2026-12-28 : les 160 textes de la page sont ceux de la liste et de `fr.json`, aux noms de valeurs près ; S1 à S3 y sont mot pour mot, sauf la proposition de S1, qui n'en retient qu'une des deux.

## Écarts du 069, tranchés
« Garder l'appli » pour les points 32 (R4), 33 (R5, R6), 34 (R9), 36 pour l'état illisible (R3), 44 (R10), 47 pour le vrai cas (R8) et 50 (R13). Le 46 n'avait rien à présenter. L'appli ne change pas.

Pas tranchés ici : 36 pour Gonflée ou Retirée (BUG-041) et 36 bis (BUG-042).

## Écarts entre la page et l'appli
| N° | Sur la page | Constaté | Suite proposée |
|---|---|---|---|
| R8 | « Seul cas connu » | **Inexact.** Le catalogue contient cinq cas, même moteur, même S, même diamètre et mêmes pales : AF2207.5 1960KV (+ 11 %, celui de la page), F40 Pro V 2306.8 1950KV et 2150KV (+ 4 %), P22.6.7 1880KV (+ 2 %) et 1980KV (+ 3 %). Le plus fort est bien celui présenté | dit au porteur le 2026-12-28 ; ligne 83 corrigée |
| R4 | « Le seul essai comparable » : + 23 % de 1,57 à 1,77 pouce | **Inexact.** Autres paires de whoop, où le pas change aussi : + 8 à + 20 % de 1,22 à 1,4 pouce, + 19 et + 42 % de 1,4 à 1,57 pouce. Le pire cas n'était pas sur la page | S1 |
| R14, R15 | temps au dixième de minute | l'appli affiche des minutes et secondes, arrondies aux 10 s inférieures : un peu moins | aucune |
| R11 | « sinon, aucun type » | une ligne « Type : LiPo » sans tension donne aussi lipo ; une LiHV dont la page parle aussi de 4,2 V reste LiHV | la première : aucune ; la seconde : S3 |
| T1 à T23 | `{nom}`, `{batterie_a}` | noms de valeurs simplifiés, le reste est identique | aucune |

## Import : à écrire au registre après la fusion des deux bugs
La ligne « Import d'une sauvegarde : même batterie, états différents » n'est **pas modifiée ici** : deux branches en cours la changent. Elle reste comptée « en partie ». Après leur fusion, y écrire :
- **R3 accepté** (dernière liste, 2026-12-28) : état illisible sur ce téléphone, celui du fichier est pris, avec « Vérifie-la avant de la recharger ».
- **Textes d'import acceptés** (T4 à T15 et T19 à T21), s'ils n'ont pas changé entre-temps.
- **Gonflée contre Retirée, et marque « chargée » d'une gonflée** : règle corrigée (BUG-041, BUG-042), **annoncée au porteur, pas présentée comme point à relire**. Ne pas écrire « relu ».

## État du registre
Le 071 ne change aucun total ; ce qui reste est mis à jour dans la liste.

| État | Après le 069 | Après le 070 |
|---|---|---|
| Relues | 28 | 38 |
| Relues en partie | 30 | 24 |
| Sans objet pour un pilote | 33 | 33 |
| Pas encore présentées | 4 | 0 |
| Source à ouvrir par une personne | 2 | 2 |
| **Total** | **97** | **97** |

- **Passées à « relues »** (10) : 13, 18, 29, 48, 54, 74, 81, 83, 88, 92. La 83 l'est comme limite acceptée, comme la 44 et la 50 avant elle.
- **En partie, reste à présenter** (3) : 46, 76, 90 (S1 à S3, revue). **Après le 071** : 76 seule, pour l'exemple que S1 ne couvre pas.
- **En partie, reste sans objet pour un pilote** (17) : 3, 6, 14, 15, 16, 25, 47, 52, 55, 67, 69, 72, 77, 82, 86, 89, 94. **Après le 071** (19) : plus 46 et 90.
- **En partie, reste une page à ouvrir** (3) : 12, 19, 93.
- **En partie, attend les bugs d'import** (1) : 30.

## Ce qui reste avant la diffusion
1. **BUG-041** : fusionné le 2026-12-28, essai à faire. **BUG-042** : revue + QA, fusion, essai, puis la fin de la ligne 30.
2. **Pages à ouvrir par une personne** : lignes 1 et 62, plages publiées des lignes 12, 19 et 93, deux guides T-Motor des lignes 16 et 17. Liste : `docs/sources.md`, « Pages à relire par une personne », dont les six pages de temps de vol.
3. **Avis juridique** : ML Kit, code de `react-native-svg` sans licence retrouvée, politique de confidentialité à compléter puis à faire relire.
4. **Essais sur le téléphone** : liste dans `docs/reprise.md`, dont l'import, jamais essayé, et le rappel d'une gonflée (BUG-040).
5. **À dire au porteur** : S1 ne couvre pas son pire exemple (071). **Pas relus** : 107 textes, listés plus bas, groupes « Temps de vol et poussée », puis « Alertes en général » et suivants.

Une relecture par un pilote indépendant n'a pas eu lieu. Le `CLAUDE.md` demande « un pilote expérimenté », sans dire « indépendant » : au porteur de dire si la sienne suffit.

## Présentés au porteur : 3 points (revue)
Acceptés le 2026-12-28, voir « Suite ». Pour S1, la proposition montrée était : « ne plus dire OK, mais « non vérifié », au-dessus de la plus petite taille annoncée ».

Phrases à recopier telles quelles ; chiffres obtenus en exécutant le code.

| N° | Ligne | Phrase | Proposition |
|---|---|---|---|
| S1 | 76 | Moteur de whoop sans essai : je t'avais dit « seul essai comparable, + 23 % ». Il y en a d'autres. Le plus fort, sur un moteur 75 mm : + 42 % de 1,4 à 1,57 pouce (3,1 A puis 4,4 A), avec un pas plus fort aussi. Si la fiche d'un moteur venait de la plus petite hélice, l'appli dirait OK dès 3,72 A d'ESC et 12,4 A de batterie, alors qu'il faut 4,4 A et 17,6 A. Un moteur vendu pour 65 et 75 mm garde l'OK jusqu'à 1,8 pouce, un moteur vendu pour 75 mm et 2 pouces jusqu'à 2,1. | à décider : garder comme limite connue, ou ne plus dire OK au-dessus de la plus petite taille annoncée |
| S2 | 46 | Temps de vol calculés par le poids, sans tableau, en freestyle : 2 pouces de 100 g en 3S 450, 1,6 à 6,0 min ; 2,5 pouces de 180 g en 4S 650, 1,7 à 6,4 min. | garder si ces temps te paraissent réalistes |
| S3 | 90 | Trois batteries du catalogue sont notées LiHV alors que leur page parle aussi de 4,2 V par élément : elle donne 4,35 V pleine ou 3,8 V nominal, et présente 4,2 V comme une charge incomplète. CNHL Lightning 4S 750, CNHL MiniStar 4S 550, BETAFPV LAVA II 2S 680. | garder LiHV |

## Textes de sécurité hors du §6.6 et des 23 : 160, dont 107 pas relus
**Acceptés le 2026-12-28 (A1 à A53)** : groupes « ESC et courant des moteurs », « Courant de la batterie », « Tension et nombre d'éléments », « KV » et « Hélices et châssis ». **Tous les autres : pas relus.**

Texte exact de `fr.json` le 2026-12-28, recopié par script, sans doublon entre eux ni avec les 67 déjà acceptés (44 du §6.6, 23 de la page). Entre doubles accolades : une valeur que l'appli remplit. Les lots 1 et 2 ne contenaient qu'un texte exact, `bat.etat.gonflee.alerte`. Un texte pas relu le reste, même quand sa règle l'est.

**ESC et courant des moteurs (15)**

| Clé | Texte exact |
|---|---|
| `cal.esc.ok` | Le courant continu de l'ESC ({{esc, number}} A) laisse au moins 20 % de marge au-dessus du courant maximal du moteur ({{moteur, number}} A). |
| `cal.esc.orange` | Le courant continu de l'ESC ({{esc, number}} A) laisse moins de 20 % de marge au-dessus du courant maximal du moteur ({{moteur, number}} A). L'ESC risque de trop chauffer si tu restes longtemps à plein gaz. Un ESC avec plus de marge serait plus prudent. |
| `cal.esc.rouge` | Le courant continu de l'ESC ({{esc, number}} A) est inférieur au courant maximal du moteur ({{moteur, number}} A). Risque de surchauffe ou de casse de l'ESC. Choisis un ESC plus costaud ou vérifie les chiffres des fabricants. |
| `cal.esc.orange_annonce` | L'ESC annonce {{esc, number}} A, sans preuve que ce soit en continu et pour un seul moteur. Même si c'était le cas, il laisserait moins de 20 % de marge au-dessus du courant maximal du moteur ({{moteur, number}} A). L'ESC risque de trop chauffer si tu restes longtemps à plein gaz. Un ESC avec plus de marge serait plus prudent. |
| `cal.esc.rouge_annonce` | L'ESC annonce {{esc, number}} A, sans preuve que ce soit en continu et pour un seul moteur. Même si c'était le cas, ce serait moins que le courant maximal du moteur ({{moteur, number}} A). Risque de surchauffe ou de casse de l'ESC. Choisis un ESC plus costaud ou vérifie les chiffres des fabricants. |
| `cal.esc.source_fiche` | Courant moteur pris sur la fiche du moteur, pas dans un tableau de poussée avec ton hélice : chiffre approché. |
| `cal.esc.non_verifie` | Donnée manquante : courant continu de l'ESC ou courant maximal du moteur. Contrôle non vérifié. |
| `cal.esc.source_fiche_sans_taille` | Courant moteur pris sur la fiche du moteur : chiffre approché. L'appli ne sait pas pour quelle taille d'hélice ce moteur est prévu. Vérifie que la tienne convient : une hélice trop grande demande plus de courant. |
| `cal.esc.source_partielle` | Ce courant moteur est un minimum : les chiffres publiés sont mesurés avec moins de gaz ou moins d'éléments que ton build, ou se contredisent. Le vrai maximum est sans doute plus élevé. |
| `cal.esc.non_verifie_s` | Nombre d'éléments (S) de la batterie inconnu : l'appli ne peut pas dire si le courant annoncé pour ton moteur vaut pour ton build. Contrôle non vérifié. |
| `cal.esc.non_verifie_helice` | Contrôle non vérifié : ton hélice demande peut-être plus de courant que celle qui a servi à mesurer ton moteur. L'ESC ({{esc, number}} A) convient au courant annoncé ({{moteur, number}} A), mais sa marge n'est pas sûre avec ton hélice. Cherche un essai de ce moteur avec ton hélice, ou prévois un ESC avec plus de marge. |
| `cal.esc.non_verifie_helice_grande` | Contrôle non vérifié : ton hélice est plus grande que celles prévues pour ton moteur, et demande peut-être plus de courant que le chiffre annoncé. Le moteur peut aussi trop chauffer. L'ESC ({{esc, number}} A) convient au courant annoncé ({{moteur, number}} A), mais sa marge n'est pas sûre avec ton hélice. Choisis une hélice prévue pour ton moteur, ou cherche un essai de ce moteur avec la tienne. |
| `cal.helice.a_choisir` | Contrôle non vérifié : choisis d'abord tes hélices. Le courant que demandent tes moteurs dépend de leur taille. |
| `cal.helice.non_comparable` | Contrôle non vérifié : une dimension de ton hélice manque (diamètre, pas ou nombre de pales). L'appli ne peut pas dire si elle demande plus de courant que celle qui a servi à mesurer ton moteur. Cherche cette dimension sur la fiche du fabricant de l'hélice. |
| `cal.helice.non_comparable_3d` | Contrôle non vérifié : ton hélice est faite pour le vol 3D. L'appli ne peut pas dire si elle demande plus de courant que l'hélice classique qui a servi à mesurer ton moteur. |

**Courant de la batterie (5)**

| Clé | Texte exact |
|---|---|
| `cal.decharge.ok` | Ta batterie annonce environ {{batterie_a, number}} A ({{capacite_mah, number}} mAh × {{c, number}}C), au moins autant que le courant maximal estimé des {{nombre}} moteurs ({{moteurs_a, number}} A). Le C annoncé est souvent optimiste : garde de la marge. |
| `cal.decharge.taux_max` | Ce C est le plus haut annoncé pour cette batterie, sans preuve qu'elle le tienne en continu. L'écart réel est peut-être plus grand. |
| `cal.decharge.non_verifie` | Donnée manquante : capacité ou C de la batterie, ou courant maximal du moteur. Contrôle non vérifié. |
| `cal.decharge.non_verifie_helice` | Contrôle non vérifié : ton hélice demande peut-être plus de courant que celle qui a servi à mesurer ton moteur. Ta batterie annonce environ {{batterie_a, number}} A, assez pour le courant annoncé des {{nombre}} moteurs ({{moteurs_a, number}} A), mais peut-être pas avec ton hélice. Cherche un essai de ce moteur avec ton hélice, ou prévois une batterie avec plus de capacité ou un C plus élevé. |
| `cal.decharge.non_verifie_helice_grande` | Contrôle non vérifié : ton hélice est plus grande que celles prévues pour ton moteur, et demande peut-être plus de courant que le chiffre annoncé. Ta batterie risque alors de trop chauffer. Elle annonce environ {{batterie_a, number}} A, assez pour le courant annoncé des {{nombre}} moteurs ({{moteurs_a, number}} A), mais peut-être pas avec ton hélice. Choisis une hélice prévue pour ton moteur, ou cherche un essai de ce moteur avec la tienne. |

**Tension et nombre d'éléments (13)**

| Clé | Texte exact |
|---|---|
| `cal.elements.ok` | D'après les fiches, l'ESC, le FC, le VTX et les moteurs acceptent une batterie {{s}}S. |
| `cal.elements.trop` | Ta batterie {{s}}S dépasse ce que « {{piece}} » accepte ({{plage}}). Risque de surchauffe ou de casse. Choisis une batterie avec moins d'éléments ou une autre pièce. |
| `cal.elements.pas_assez` | Ta batterie {{s}}S est en dessous de ce que « {{piece}} » accepte ({{plage}}). Cette pièce risque de ne pas démarrer ou de mal fonctionner. Choisis une batterie avec plus d'éléments ou une autre pièce. |
| `cal.elements.limite` | Pleine ou en fin de vol, ta batterie {{s}}S sort un peu de ce que « {{piece}} » accepte ({{plage}}). Cette pièce risque de s'abîmer ou de s'éteindre. Vérifie sur la fiche du fabricant qu'elle est prévue pour une batterie {{s}}S. |
| `cal.elements.vtx_regule` | Si ton VTX est alimenté par une sortie régulée du FC, et non par la batterie, compare plutôt sa plage à la tension de cette sortie. |
| `cal.elements.non_verifie` | Donnée manquante : nombre d'éléments de la batterie, ou nombre accepté par l'ESC, le FC, le VTX ou les moteurs. Contrôle non vérifié. |
| `cal.elements.vtx_trop` | Ta batterie {{s}}S dépasse ce que le VTX « {{piece}} » accepte ({{plage}}). Branché directement sur la batterie, il risque de casser. Alimente-le par une sortie régulée du FC dont la tension lui convient, ou choisis un autre VTX. |
| `cal.elements.vtx_pas_assez` | Ta batterie {{s}}S est en dessous de ce que le VTX « {{piece}} » accepte ({{plage}}). Branché directement sur la batterie, il risque de ne pas démarrer ou de s'éteindre en vol. Vérifie comment l'alimenter, ou choisis un autre VTX. |
| `cal.elements.moteur_pas_assez` | Ta batterie {{s}}S est en dessous de ce qui est annoncé pour « {{piece}} » ({{plage}}). Tes moteurs tourneront moins vite et pousseront moins. Vérifie le rapport poussée/poids, ou choisis une batterie avec plus d'éléments. |
| `cal.batteries.non_verifie` | Contrôle non vérifié : l'appli ne sait le faire qu'avec une seule batterie dans le build, car un branchement en série ou en parallèle change le résultat. N'y compte pas tes batteries de rechange. |
| `cal.batteries.alerte` | Contrôle fait avec une seule de tes batteries. Si tu en branches plusieurs en série, la tension monte et le risque aussi. |
| `quad.batteries.autre_s` | {{s}}S, alors que la batterie prévue est en {{prevu}}S. |
| `quad.batteries.controle` | Ici, l'appli ne contrôle que le nombre d'éléments (S). |

**KV (13)**

| Clé | Texte exact |
|---|---|
| `cal.kv.ok` | Le KV de tes moteurs ne dépasse pas le repère courant pour des hélices de {{taille}} en {{s}}S ({{min, number}}–{{max, number}} KV). |
| `cal.kv.orange` | KV élevé pour des hélices de {{taille}} en {{s}}S : le repère courant est {{min, number}}–{{max, number}} KV. Risque de surchauffe du moteur ou de l'ESC. Vérifie sur la fiche du fabricant que ce moteur est prévu pour cette tension. |
| `cal.kv.rouge` | KV très élevé pour des hélices de {{taille}} en {{s}}S (repère courant : {{min, number}}–{{max, number}} KV). Risque important de surchauffe ou de casse du moteur ou de l'ESC. Ce moteur est peut-être prévu pour une tension plus basse : vérifie sa fiche. |
| `cal.kv.non_verifie` | Pas de repère KV pour des hélices de {{taille}} en {{s}}S : contrôle non vérifié. |
| `cal.kv.ok_plus_grande` | Le KV de tes moteurs ne dépasse pas le repère courant pour des hélices de {{voisine}} en {{s}}S ({{min, number}}–{{max, number}} KV). Les tiennes sont plus petites ({{taille}}) et forcent moins sur le moteur. |
| `cal.kv.non_verifie_plus_petite` | Pas de repère KV pour des hélices de {{taille}} en {{s}}S. Ton KV ne dépasse pas celui des hélices de {{voisine}} ({{min, number}}–{{max, number}} KV), mais les tiennes sont plus grandes et forcent plus sur le moteur. Regarde sur la fiche du moteur s'il est prévu pour cette taille. Contrôle non vérifié. |
| `cal.kv.orange_plus_petite` | KV élevé pour des hélices de {{taille}} en {{s}}S : il dépasse déjà le repère courant des hélices de {{voisine}}, plus petites ({{min, number}}–{{max, number}} KV). Risque de surchauffe du moteur ou de l'ESC. Vérifie sur la fiche du fabricant que ce moteur est prévu pour cette tension et cette taille d'hélice. |
| `cal.kv.rouge_plus_petite` | KV très élevé pour des hélices de {{taille}} en {{s}}S : il dépasse largement le repère courant des hélices de {{voisine}}, plus petites ({{min, number}}–{{max, number}} KV). Risque important de surchauffe ou de casse du moteur ou de l'ESC. Ce moteur est peut-être prévu pour une tension plus basse : vérifie sa fiche. |
| `cal.kv.non_verifie_petit_moteur` | Ton KV ne dépasse pas le repère courant pour des hélices de {{taille}} en {{s}}S, mais ton moteur est très petit pour cette taille. Regarde sur sa fiche s'il est prévu pour ces hélices. Contrôle non vérifié. |
| `cal.kv.non_verifie_taille_moteur` | Ton KV ne dépasse pas le repère courant pour des hélices de {{taille}} en {{s}}S, mais la taille de ton moteur manque. Un moteur trop petit peut surchauffer avec ces hélices. Regarde sur sa fiche s'il est prévu pour cette taille. Contrôle non vérifié. |
| `cal.kv.orange_sans_repere` | KV très élevé pour du {{s}}S. Il n'y a pas de repère publié pour des hélices de {{taille}} en {{s}}S, mais ton KV dépasse de plus de 25 % celui des hélices de {{voisine}} ({{min, number}}–{{max, number}} KV). Des hélices plus petites ne suffisent sans doute pas à compenser. Risque de surchauffe du moteur ou de l'ESC. Vérifie sur la fiche du fabricant que ce moteur est prévu pour du {{s}}S. |
| `cal.kv.donnee_manquante` | Donnée manquante : KV du moteur, diamètre de l'hélice ou nombre d'éléments de la batterie. Contrôle non vérifié. |
| `cal.kv.helice_petite` | Ton hélice paraît petite pour ce moteur. Vérifie ton choix : elle poussera sans doute moins, et sa fixation peut être différente. |

**Temps de vol et poussée (23)**

| Clé | Texte exact |
|---|---|
| `cal.temps_vol.tableau` | Estimation : {{utilisable_pct}} % des {{capacite_mah, number}} mAh de la batterie ÷ courant moyen de {{courant_moyen_a, number(maximumFractionDigits: 1)}} A (courant en vol stationnaire × {{facteur, number}} pour ce style de vol). La consommation de la vidéo et du FC n'est pas comptée. Le vent, la température, l'âge de la batterie et ton pilotage changent beaucoup le résultat. |
| `cal.temps_vol.repli` | Estimation très approximative : le tableau de poussée du moteur manque ou n'est pas utilisable. L'appli compte {{utilisable_pct}} % des {{capacite_mah, number}} mAh de la batterie et une puissance moyenne de {{puissance_w_kg, number(maximumFractionDigits: 0)}} W par kilo, selon la taille d'hélice et le style de vol. Le vrai temps de vol peut être très différent. |
| `cal.temps_vol.petite_helice` | Estimation très approximative : avec une hélice de moins de {{diametre_po, number}} pouces, l'appli n'utilise pas le tableau de poussée du moteur, car il peut donner un temps très éloigné des vols réels. Elle compte {{utilisable_pct}} % des {{capacite_mah, number}} mAh de la batterie et une puissance moyenne de {{puissance_w_kg, number(maximumFractionDigits: 0)}} W par kilo, selon le style de vol. À poids et batterie égaux, changer de moteur ne change donc pas ce temps. Le vrai temps de vol peut être très différent. |
| `cal.temps_vol.tableau_incertain` | Estimation très approximative : deux calculs donnent des temps différents. Le premier part du tableau de poussée du moteur : {{utilisable_pct}} % des {{capacite_mah, number}} mAh de la batterie ÷ courant moyen de {{courant_moyen_a, number(maximumFractionDigits: 1)}} A (courant en vol stationnaire × {{facteur, number}} pour ce style de vol). Le second part du poids du quad et donne le haut de la fourchette. Rien ne dit lequel est le plus juste : prévois plutôt le bas. Le vent, la température, l'âge de la batterie, la vidéo et ton pilotage changent aussi le résultat. |
| `cal.temps_vol.note_2_3_pouces` | L'appli n'a pu comparer ce calcul à aucun vol réel avec des hélices de 2 à 3 pouces. La fourchette est donc volontairement large vers le bas. |
| `cal.temps_vol.note_li_ion` | Batterie Li-ion : sa tension est un peu plus basse que celle d'une lipo, donc tes moteurs demandent plus de courant. Prévois plutôt le bas de la fourchette. |
| `cal.temps_vol.au_dela_tableau` | Temps de vol non calculé : ton quad demande {{poussee_g, number(maximumFractionDigits: 0)}} g de poussée par moteur rien que pour tenir en l'air, plus que la plus forte mesure du tableau du moteur ({{dernier_g, number(maximumFractionDigits: 0)}} g). Vérifie la poussée que tu as saisie et le poids de tes pièces. |
| `cal.temps_vol.courant_inconnu` | Temps de vol non calculé : ton quad demande {{poussee_g, number(maximumFractionDigits: 0)}} g de poussée par moteur rien que pour tenir en l'air, et le tableau du moteur ne donne plus le courant au-delà de {{dernier_g, number(maximumFractionDigits: 0)}} g. Vérifie le poids de tes pièces. |
| `cal.temps_vol.non_calculable` | Temps de vol non calculé : une des valeurs de ton build est beaucoup trop grande ou trop petite. Vérifie le poids des pièces, la capacité de la batterie et la poussée. |
| `cal.courant.interpole` | {{courant_a, number(maximumFractionDigits: 2)}} A par moteur en vol stationnaire : courant lu dans le tableau du moteur pour {{poussee_g, number(maximumFractionDigits: 1)}} g de poussée (poids total ÷ {{nombre}}), d'après les mesures les plus proches. |
| `cal.courant.sous_tableau` | {{courant_a, number(maximumFractionDigits: 2)}} A par moteur en vol stationnaire : valeur approchée. Il faut {{poussee_g, number(maximumFractionDigits: 1)}} g de poussée par moteur (poids total ÷ {{nombre}}), mais le tableau du moteur commence à {{premier_g, number(maximumFractionDigits: 1)}} g. L'appli réduit donc le courant dans la même proportion que la poussée : un calcul simple, plutôt prudent. |
| `cal.courant.ne_vole_pas` | La poussée maximale estimée ({{poussee_g, number(maximumFractionDigits: 0)}} g) est inférieure au poids total avec batterie ({{poids_g, number(maximumFractionDigits: 0)}} g) : avec ces pièces, ton quad ne pourrait pas décoller. |
| `cal.poussee.exacte` | {{nombre}} × {{poussee_g, number}} g : poussée à plein gaz du tableau du moteur, avec cette hélice en {{s}}S. Mesure sur banc : en vol, c'est souvent un peu moins. |
| `cal.poussee.approchee` | {{nombre}} × {{poussee_g, number}} g : valeur approchée. Ton hélice n'a pas pu être retrouvée exactement dans le tableau du moteur en {{s}}S : l'appli prend la plus proche ({{diametre_po, number}} × {{pas_po, number}} pouces, {{pales}} pales). La vraie poussée peut être nettement différente. |
| `cal.poussee.note_li_ion` | Batterie Li-ion : à plein gaz, sa tension baisse souvent plus que celle d'une lipo. La vraie poussée sera sans doute plus faible. |
| `cal.poussee.manquante` | Poussée inconnue pour cette combinaison moteur, hélice et batterie. Tu peux saisir la poussée à plein gaz d'un seul moteur, lue sur la fiche du fabricant avec la même hélice et la même tension. |
| `cal.poussee.manquante_3d` | Poussée inconnue : ton hélice est faite pour le vol 3D, et les essais de ce moteur utilisent des hélices classiques. Si tu trouves un essai avec ton hélice et ta tension, tu peux saisir la poussée à plein gaz d'un seul moteur. |
| `cal.poussee.saisie_aide` | À plein gaz, avec ton hélice et ta tension de batterie. N'entre pas le total des quatre moteurs : l'appli multiplie déjà par {{nombre}}. |
| `cal.poussee.saisie_a_verifier` | Tu as changé le moteur, l'hélice ou la tension depuis cette saisie. Vérifie que cette poussée est toujours la bonne. |
| `cal.poussee.saisie_a_verifier_court` | À vérifier : poussée saisie pour d'autres pièces |
| `cal.poussee.douteuse` | Cette poussée paraît élevée pour ton build. Vérifie que c'est bien celle d'un seul moteur, et non le total des quatre. |
| `cat.fiche.poussee_manquante` | Sans ce tableau, l'appli ne connaît pas la poussée : tu pourras la saisir dans ton build. Le temps de vol sera très approximatif. |
| `apropos.estimations.securite` | Ne te fie pas au temps de vol estimé pour atterrir : surveille la tension de ta batterie en vol et suis les consignes de son fabricant. |

**Hélices et châssis (7)**

| Clé | Texte exact |
|---|---|
| `cal.helice.ok` | Tes hélices ({{helice}}) ne dépassent pas la taille annoncée pour ce châssis ({{chassis}}). |
| `cal.helice.orange_max` | Tes hélices ({{helice}}) dépassent un peu le maximum annoncé pour ce châssis ({{chassis}}). Vérifie qu'elles ne touchent ni le châssis ni les autres hélices. |
| `cal.helice.rouge_max` | Tes hélices ({{helice}}) sont plus grandes que le maximum annoncé pour ce châssis ({{chassis}}). Elles risquent de toucher le châssis ou de se toucher entre elles. Choisis des hélices plus petites ou un autre châssis. |
| `cal.helice.non_verifie_conseillee` | Le fabricant du châssis annonce une taille de {{chassis}}, sans maximum précis, et tes hélices mesurent {{helice}}. C'est un écart courant, mais vérifie qu'elles ne touchent rien. Contrôle non vérifié. |
| `cal.helice.orange_conseillee` | Tes hélices ({{helice}}) sont plus grandes que la taille annoncée pour ce châssis ({{chassis}}). Vérifie auprès du fabricant qu'elles passent. |
| `cal.helice.rouge_conseillee` | Tes hélices ({{helice}}) sont bien plus grandes que la taille annoncée pour ce châssis ({{chassis}}). Elles risquent de toucher le châssis ou de se toucher entre elles. Choisis des hélices plus petites ou un autre châssis. |
| `cal.helice.non_verifie` | Donnée manquante : taille d'hélice acceptée par le châssis ou diamètre de l'hélice. Contrôle non vérifié. |

**Alertes en général (11)**

| Clé | Texte exact |
|---|---|
| `cal.niveau.rouge` | Bloquant probable |
| `cal.niveau.orange` | À vérifier |
| `cal.niveau.non_verifie` | Non vérifié |
| `cal.niveau.ok` | OK |
| `cal.alertes.pas_bloquant` | Une alerte n'empêche jamais d'enregistrer ton build. Vérifie-la avant de monter tes pièces ou de voler. |
| `quad.valider.alertes` | Une alerte n'empêche pas de créer la fiche. Vérifie-la avant de monter tes pièces ou de voler. |
| `quad.valider.non_verifie` | Un contrôle non vérifié n'est pas un OK. Vérifie-le avant de monter tes pièces ou de voler. |
| `quad.remplacer.sans_controle` | La compatibilité n'est pas contrôlée ici. Pour la vérifier avant de monter, essaie d'abord la pièce dans un build. |
| `quad.pieces.sans_controle` | La compatibilité de ces pièces n'est pas contrôlée ici. Une alerte vue dans un build compte toujours, sauf si tu as changé la pièce en cause. |
| `apropos.estimations.texte` | Les poids, la poussée et les temps de vol sont des estimations, calculées à partir des données des pièces. Le vent, la température, l'âge de la batterie et ton pilotage changent beaucoup le temps de vol. Les contrôles de compatibilité t'aident à choisir : ils ne voient pas tout et ne remplacent pas les fiches des fabricants. |
| `quad.pesee.aide` | Débranche et retire la batterie, puis pèse ton quad complet, avec ses hélices et tes divers. L'écart peut venir des câbles, des vis, de la soudure ou d'une pièce plus lourde qu'annoncé. |

**État, charge et suivi d'une batterie (25)**

| Clé | Texte exact |
|---|---|
| `bat.illisible.titre` | État illisible |
| `bat.etat.garder_gonflee` | Garder « Gonflée » |
| `bat.etat.echec` | Ton choix n'est pas enregistré. {{numero}} reste notée « {{etat}} ». Réessaie. |
| `bat.etat.echec_illisible` | Ton choix n'est pas enregistré. L'état de {{numero}} reste illisible. Réessaie. |
| `bat.liste.chargee_aujourdhui` | Chargée aujourd'hui |
| `bat.liste.chargee_sans_date` | Chargée, date à vérifier |
| `bat.liste.chargee_depuis_one` | Chargée depuis {{jours}} jour |
| `bat.liste.chargee_depuis_other` | Chargée depuis {{jours}} jours |
| `bat.charge.erreur` | La charge n'a pas été notée. Réessaie. |
| `bat.stockage.erreur` | La mise en stockage n'a pas été notée. Réessaie. |
| `bat.lot.stocker_aide` | Coche celles que tu as déjà mises à leur tension de stockage. |
| `bat.lot.illisibles_one` | {{n}} batterie à l'état illisible n'est pas proposée. Choisis d'abord son état. |
| `bat.lot.illisibles_other` | {{n}} batteries à l'état illisible ne sont pas proposées. Choisis d'abord leur état. |
| `bat.fiche.cycle_note_refus_plus_chargee` | Cycle {{n}} noté. La batterie n'est plus marquée chargée. Au cycle {{precedent}}, la valeur refusée n'a pas été enregistrée. |
| `bat.fiche.cycle_retire_chargee` | Cycle retiré. La batterie est de nouveau marquée chargée. |
| `bat.fiche.vol_deja_fait.aide_retiree` | Seulement pour un vol fait avant de la retirer. |
| `bat.fiche.tension_repos.aide` | Tension d'un seul élément, quelques minutes après le vol. Si ton testeur affiche chaque élément, note le plus bas. S'il affiche le total, divise par le nombre d'éléments. |
| `bat.fiche.tension_repos.erreur` | Valeur trop haute pour un seul élément. Entre par exemple 3,7 et non la tension de toute la batterie. |
| `bat.chimie.aide` | Il est écrit sur l'étiquette ou sur la fiche du fabricant. Dans le doute, laisse « Je ne sais pas ». |
| `bat.ajout.valeur_inhabituelle` | Cette valeur paraît inhabituelle. Vérifie le nombre d'éléments et la capacité. |
| `bat.planche.identiques` | Plusieurs étiquettes porteront le même texte : {{etiquettes}}. Change le numéro de ces batteries avant d'imprimer, pour ne pas les confondre. |
| `bat.modifier.numero_aide` | Le QR code reste valable, mais le numéro imprimé dessus ne change pas. |
| `bat.supprimer.refusee_aide` | Si tu ne t'en sers plus, passe-la en « Retirée ». |
| `quad.batteries.etat_inconnu` | État inconnu. Ouvre sa fiche et choisis son état avant de l'utiliser. |
| `quad.batteries.deja_aide` | Gonflées, retirées ou à l'état inconnu : tu peux seulement les enlever de ce quad. |

**Rappels et notifications (12)**

| Clé | Texte exact |
|---|---|
| `bat.rappel.demande.titre` | Un rappel si elle reste chargée ? |
| `bat.rappel.demande.texte_one` | L'appli peut t'envoyer une notification quand une batterie reste chargée {{jours}} jour, même sans réseau. Le téléphone peut la retarder ou la bloquer : garde aussi un œil sur tes batteries. |
| `bat.rappel.demande.texte_other` | L'appli peut t'envoyer une notification quand une batterie reste chargée {{jours}} jours, même sans réseau. Le téléphone peut la retarder ou la bloquer : garde aussi un œil sur tes batteries. |
| `bat.rappel.demande.erreur` | L'autorisation n'a pas pu être demandée. Réessaie depuis la liste de tes batteries. |
| `bat.rappel.refuse` | Rappels coupés : les notifications de l'appli ne sont pas autorisées. |
| `bat.rappel.erreur` | Les rappels n'ont pas pu être mis à jour. L'appli réessaiera à sa prochaine ouverture. |
| `bat.rappel.inconnu` | Rappels non vérifiés : l'appli n'arrive pas à savoir si les notifications sont autorisées. |
| `bat.rappel.reglage.illisible` | Ton délai de rappel n'a pas pu être relu. En attendant, l'appli compte {{jours}} jours : choisis-le à nouveau. |
| `bat.rappel.reglage.heure` | Le rappel est prévu entre 18 h et 21 h. Le téléphone peut le retarder. |
| `bat.rappel.reglage.erreur` | Impossible de lire ton délai de rappel. Réessaie. |
| `bat.rappel.reglage.erreur_ecriture` | Ton délai n'a pas été enregistré. Réessaie. |
| `sauvegarde.apres.notifications` | Les rappels de stockage ont besoin des notifications. |

**Scan (3)**

| Clé | Texte exact |
|---|---|
| `bat.scan.gonflee.lien` | Que faire de cette batterie ? |
| `bat.scan.inconnu` | Ce QR code ne correspond à aucune batterie de ton atelier. |
| `bat.scan.inconnu.aide` | Si tu as une sauvegarde de tes batteries, importe-la d'abord, dans Plus, puis Sauvegarde. L'import remplace tout ce qui est dans l'appli. |

**Import (5)**

| Clé | Texte exact |
|---|---|
| `sauvegarde.import.etat_autre` | Batterie {{nom}} : « {{ici}} » ici, mais « {{etat}} » dans le fichier. Elle restera « {{ici}} » après l'import. |
| `sauvegarde.apres.etat_autre` | Batterie {{nom}} : laissée « {{avant}} », alors que le fichier la dit « {{etat}} ». Vérifie que c'est toujours juste. |
| `sauvegarde.apres.refaire` | Fais une nouvelle sauvegarde : l'appli a gardé des informations sur tes batteries qui ne sont pas dans le fichier importé. |
| `sauvegarde.manque.batterie_double` | Batterie {{nom}} : elle était en double dans le fichier, une seule est gardée. Vérifie sa fiche et son état. |
| `sauvegarde.manque.pieces_build` | Build {{nom}} : une partie des pièces. Ses résultats et ses alertes peuvent être faux. Ouvre-le et vérifie chaque pièce. |

**Glossaire (10)**

| Clé | Texte exact |
|---|---|
| `glossaire.esc` | ESC : variateur. Il alimente les moteurs et règle leur vitesse. Il doit supporter le courant de chaque moteur et la tension de ta batterie. |
| `glossaire.kv` | KV : vitesse du moteur à vide, en tours par minute pour chaque volt. Plus la batterie a d'éléments ou plus l'hélice est grande, plus le KV conseillé est bas. |
| `glossaire.pas` | Pas d'une hélice : distance qu'elle parcourrait en un tour, en théorie. En général, un plus grand pas demande plus de courant. |
| `glossaire.poussee_poids` | Poussée / poids : poussée maximale des moteurs divisée par le poids du quad avec sa batterie. À 2 pour 1, les moteurs peuvent soulever deux fois ce poids. |
| `glossaire.tableau_poussee` | Tableau de poussée, ou essai : poussée et courant d'un moteur mesurés sur un banc, avec une hélice et une tension précises. |
| `glossaire.s` | S : nombre d'éléments d'une batterie, branchés en série. Une lipo 6S a six éléments, soit environ 22,2 V. |
| `glossaire.mah` | mAh : capacité de la batterie. À poids et nombre d'éléments égaux, plus elle est grande, plus tu voles longtemps. |
| `glossaire.c` | C : taux de décharge. Le courant annoncé est la capacité multipliée par le C : 1100 mAh à 100C, soit 1,1 × 100 = 110 A. Ce chiffre est souvent optimiste. |
| `glossaire.cycle` | Cycle : une utilisation de la batterie, soit un vol puis une recharge. Dans l'appli, note-le au retour du vol avec « +1 cycle ». |
| `glossaire.resistance_interne` | Résistance interne : ce qui freine le courant dans la batterie, en milliohms (mΩ). Elle monte en général quand la batterie s'use. |

**Saisie et réserves du catalogue (18)**

| Clé | Texte exact |
|---|---|
| `cat.champ.courant_continu_a` | Courant continu par moteur |
| `perso.champ.continu.aide` | Prends la valeur continue, pas la pointe (« burst »). |
| `perso.correction_ignoree` | Les caractéristiques que tu as corrigées ne peuvent pas être utilisées : l'appli prend celles du catalogue. Ton poids et ton prix, si tu les as changés, sont gardés. |
| `perso.correction_ignoree.aide` | Les caractéristiques que tu avais corrigées ne peuvent pas être utilisées : celles du catalogue sont affichées. Entre à nouveau tes valeurs si besoin. Enregistrer efface les anciennes. |
| `cat.champ.profil_3d.aide` | Faite pour pousser dans les deux sens, pour voler sur le dos. Coche seulement si le fabricant le dit. |
| `cat.reserve.pas_contradictoire` | Pas de l'hélice à vérifier : une autre valeur est aussi annoncée. |
| `cat.reserve.s_max_deduit` | Nombre d'éléments maximal déduit de l'essai ou de la batterie cités par le fabricant. |
| `cat.reserve.s_contradictoire` | Le fabricant annonce plusieurs nombres d'éléments pour cette pièce. Vérifie sur sa page avant de choisir ta batterie. |
| `cat.reserve.s_max_ambigu` | Nombre d'éléments maximal non indiqué : la fiche n'est pas claire. |
| `cat.reserve.helice_rapprochee` | Poussée : l'hélice d'essai n'est pas nommée en entier. L'appli la rapproche d'un modèle connu. |
| `cat.reserve.kv_contradictoire` | KV non indiqué : la page donne deux valeurs différentes. |
| `cat.reserve.courant_gamme` | Courant maximal non indiqué : il est publié pour toute la gamme, pas pour ce KV. |
| `cat.reserve.courant_bref` | Courant maximal annoncé pour une durée limitée. |
| `cat.reserve.courant_autre_essai` | Courant maximal annoncé pour une hélice ou une tension différentes de celles d'un quad de cette taille : chiffre approché. |
| `cat.reserve.alimentation` | Alimentation particulière : vérifie la tension demandée sur la page source. |
| `cat.reserve.courant_esc_ambigu` | Courant continu de l'ESC non indiqué : la page source n'est pas claire ou se contredit. N'entre une valeur que si elle est donnée comme continue, pour un seul moteur et sans contradiction. Dans le doute, laisse le champ vide. |
| `cat.reserve.decharge_max` | Taux de décharge (C) non indiqué : le fabricant ne publie qu'un maximum. Ne l'entre pas comme une valeur continue. |
| `cat.reserve.decharge_non_confirmee` | Taux de décharge (C) non indiqué : rien ne confirme que le chiffre annoncé est un taux continu. Ne l'entre pas comme une valeur continue. |

### Textes écartés : 893
Les 1120 textes de `fr.json` sont tous classés : 67 acceptés avant cette liste, 160 ci-dessus (53 acceptés, 107 pas relus), 893 écartés. Recherche par mots et par préfixe, puis lecture de tout ce qui restait.

| Clés | Nombre | Raison |
|---|---|---|
| `bat.lot.stocker`, `apropos.batteries.rappels` | 2 | mot pour mot un texte déjà accepté |
| `cal.entraxe*`, `cal.camera.*`, `cal.format_camera.*` | 21 | montage : au pire, la pièce ne se fixe pas |
| reste de `cal.*` | 139 | titres, unités, noms de pièces et de données, poids, prix, comptes ; « non calculé », sans chiffre ; étiquettes poussée/poids, tranches acceptées au 067 |
| reste de `glossaire.*` | 10 | titres, et définitions sans chiffre ni consigne (build, FC, VTX, pile, entraxe) |
| reste de `bat.*` | 167 | boutons, titres, champs, lecteur d'écran, impression des QR codes, confirmations simples et pannes sans consigne |
| reste de `cat.*` et `perso.*` | 157 | catalogue et saisie : poids, prix, noms, fixations, sources |
| reste de `build.*`, `quad.*`, `atelier.*` | 226 | choix des pièces, poids, photo, notes, historique |
| reste de `sauvegarde.*` | 124 | fichiers, données perdues, photos, rappel de sauvegarde : aucune consigne de batterie |
| `onglets`, `commun`, `plus`, `licences`, `reglages`, `apparence`, reste d'`apropos` | 47 | navigation, licences, vie privée, sources |

## Réalisation (2026-12-28)
**Documents** : `sources.md` (introduction et dernière colonne de 17 lignes), `besoins.md` (§6.6 et risques), `reprise.md`, `decoupage.md`, fiche 069 (statut, renvois). `catalogue.md` : aucune phrase devenue fausse. Aucun changement de code, de texte affiché ni de catalogue.

### Comment tester
1. `npx jest --maxWorkers=1 tests/outillage`
2. Compter les états dans la dernière colonne du registre.

### Points d'attention pour la revue
- Ligne 90 : « Type : LiPo » sans tension et charge incomplète à 4,2 V n'étaient pas sur la page. Classés « sans objet (070) », comme les autres règles de saisie. **Revue** : confirmé pour la première, pas pour la seconde (S3).
- Ligne 46 : 2 et 2,5 pouces n'ont pas eu d'exemple. Même calcul, dont les 300 W/kg et le bas à − 60 % sont déjà acceptés. **Revue** : pas couvert (S2).
- D'autres fiches (BUG-007, BUG-018, BUG-023, 024, 064) gardent des notes datées du 069 qui disent « à relire ». **Revue** : renvoi daté ajouté.

### Résultats
- Par script : les 14 règles et leurs propositions sont identiques à la fiche 069 ; les 23 textes sont identiques à `fr.json` et à la fiche 069, aux noms de valeurs près.
- Compte par script : 38 + 24 + 33 + 0 + 2 = 97.
- Exemples chiffrés : comparés à la sortie de la revue du 069, code inchangé depuis ; catalogue relu pour R4, R6, R8, R9 et R10.
- `tests/outillage`, `--maxWorkers=1` : 9 suites, 420 tests verts. Lint sans erreur.
- Pas vérifié : pages des fabricants. Suite complète, types, `expo-doctor` et export non lancés : aucun code changé, la CI les fera.

## Revue + QA (2026-12-28)
**Verdict : vert**, après les corrections ci-dessous. Documentation seulement. Le vert ne dit pas que tout est relu : S1 à S3 et 160 textes restent à présenter.

**Bloquant** : aucun.

**Important, corrigé en revue**
- **Ligne 76 (R4)** : marquée acceptée, alors que la page ne montrait pas le pire essai (+ 42 %, pas + 23 %). Repassée à relire pour les whoops.
- **Ligne 46** : 2 et 2,5 pouces repassés à relire. Les 300 W/kg et le bas à − 60 % sont acceptés, mais le porteur juge des temps, et aucun ne lui a été montré dans ces tailles.
- **Ligne 90** : « 4,2 V, charge incomplète » n'est pas sans objet. Une lipo notée LiHV serait chargée trop haut, et la page disait « 4,2 V : lipo ». À relire. « Type : LiPo » sans tension reste sans objet : une erreur ferait charger moins haut.
- **Textes** : la fiche ne citait que quelques textes restants. Liste complète ajoutée.

**Mineur, corrigé** : « Valeur retenue » de la ligne 83 ; renvoi daté dans BUG-007, BUG-018, BUG-023, 024 et 064, dont la dernière note disait encore « à relire » ; reste ajouté dans `besoins.md`, `reprise.md`, `decoupage.md` et la fiche 069.

### Relevé R8 : pas plus petit, courant plus fort
Tout le catalogue : 259 moteurs, 113 avec essais, 183 essais, 86 paires de même moteur et même S. Même diamètre, mêmes pales. « Seul essai » : ce que l'appli répondrait si seule l'hélice de la colonne « Pas plus grand » était essayée, sans autre chiffre. Les trois premières lignes sont exécutées, les deux P22.6.7 suivent le même calcul (× 1,2 et × 4) ; leur troisième essai, en 5,1 × 4,3, couvre en réalité les deux hélices.

| Moteur, 6S | Pas plus grand | Pas plus petit | Écart | ESC OK dès (seul essai) | Batterie OK dès, contre besoin réel |
|---|---|---|---|---|---|
| AF2207.5 1960KV | 5,1 × 4 : 38,59 A | 5,1 × 3,6 : 42,81 A | **+ 10,9 %** | 46,31 A, soit 8 % de marge réelle | 154,4 A contre 171,2 A |
| F40 Pro V 2306.8 1950KV | 5,1 × 4,3 : 50,4 A | 5,1 × 3,6 : 52,6 A | + 4,4 % | 60,48 A, 15 % | 201,6 A contre 210,4 A |
| F40 Pro V 2306.8 2150KV | 5,1 × 4,3 : 60,5 A | 5,1 × 3,6 : 63 A | + 4,1 % | 72,6 A, 15 % | 242 A contre 252 A |
| P22.6.7 1980KV | 5,1 × 2,9 : 40,7 A | 5,1 × 2,7 : 42 A | + 3,2 % | 48,84 A, 16 % | 162,8 A contre 168 A |
| P22.6.7 1880KV | 5,1 × 2,9 : 37 A | 5,1 × 2,7 : 37,9 A | + 2,4 % | 44,4 A, 17 % | 148 A contre 151,6 A |

- **L'écart montré au porteur reste le pire**, même sans exiger le même diamètre. Un seul cas s'ajoute alors : SLATTS 2306.3 2500KV, 4,9 × 3,7 contre 5,1 × 4,3, + 0,3 %. La ligne 83 reste relue.
- **Aujourd'hui, aucun faux OK sur ces hélices** : l'appli lit leur propre essai. Le risque concerne une hélice sans essai.
- Page inexacte sur le nombre de cas, pire cas présenté ; corrigé auprès du porteur le 2026-12-28, d'après le chef de projet.

### Relevé R4 : whoops, hélice plus grande
Même moteur, même S, hélice de départ de moins de 2 pouces, moteurs classés 65 ou 75 mm.

| Moteur | De | À | Écart |
|---|---|---|---|
| M1002 18000KV, 1S | 1,4 × 0,6, 3 pales : 3,1 A | 1,57 × 3,5, 3 pales : 4,4 A | **+ 42 %** |
| 1003 10000KV, 2S | 1,57 × 0,8 ou × 3,5, 3 pales : 5,7 A | 1,77 × 1,5, 3 pales : 7 A | + 23 % (page) |
| M0803 22000KV, 1S | 1,22 × 2, 3 pales : 4,56 A | 1,4 × 0,6, 4 pales : 5,46 A | + 20 % |
| M1002 18000KV, 1S | 1,4 × 0,6, 3 pales : 3,1 A | 1,57 × 1, 2 pales : 3,7 A | + 19 % |
| M0802 V2 22000KV, 1S | 1,22 × 2, 3 pales : 3,8 A | 1,4 × 0,6, 4 pales : 4,4 A | + 16 % |
| M0803 22000KV, 1S | 1,22 × 2, 3 pales : 4,56 A | 1,4 × 0,6, 3 pales : 5,28 A | + 16 % |
| M0803 22000KV, 1S | 1,22 × 2, 4 pales : 4,75 A | 1,4 × 0,6, 4 pales : 5,46 A | + 15 % |
| M0803 22000KV, 1S | 1,22 × 2, 4 pales : 4,75 A | 1,4 × 0,6, 3 pales : 5,28 A | + 11 % |
| M0802 V2 22000KV, 1S | 1,22 × 2, 3 pales : 3,8 A | 1,4 × 0,6, 3 pales : 4,1 A | + 8 % |

- **L'écart montré n'est pas le pire.** Traité comme un moteur sans essai dont la fiche donne le premier courant, le cas à + 42 % reçoit OK avec un ESC de 3,72 A pour 4,4 A réels ; celui de la page, 6,84 A pour 7 A.
- Le pas change aussi dans ce cas : l'écart ne vient pas du seul diamètre. Mais sans essai, l'appli ne regarde pas le pas (R5).
- Au catalogue, 9 moteurs de whoop n'ont pas d'essai mais ont un courant de fiche, donc un OK possible. 2 sont aussi vendus pour 65 mm (OK jusqu'à 1,8 pouce), 4 pour 2 pouces (jusqu'à 2,1). L'hélice de leur fiche n'est pas connue.

**Vérifié** : chaque cellule changée du registre comparée à la page réellement présentée ; R3 à R16 et T1 à T23 y sont, R1 et R2 non. Compte refait par script : 38 + 24 + 33 + 0 + 2 = 97. Ligne « Import » intacte. Ni nom ni donnée personnelle.

**Tests** : `tests/outillage`, `--maxWorkers=1` : 9 suites, 420 tests verts. Lint sans erreur. Les 160 textes de la liste comparés par script à `fr.json` : identiques.

**Pas vérifié** : la correction dite au porteur sur R8, rapportée par le chef de projet ; pages des fabricants ; affichage réel des 160 textes sur le téléphone. Suite complète, types, `expo-doctor` et export non lancés : aucun code changé, la CI les fera. Pas de contre-épreuve ni de changement dans `docs/tests.md` : aucun test ajouté. Les seuils ci-dessus viennent de deux tests temporaires, supprimés.
