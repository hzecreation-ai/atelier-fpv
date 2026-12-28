# 071 — Moteur de whoop sans essai : plus de OK au-dessus de la plus petite taille annoncée

- Taille : S — Écran : non (textes existants) — US : CAL-5
- Dépend de : 070 (S1), BUG-023, BUG-039. Branche : `feature/071-whoop-helice-plus-grande`
- Statut : **fusionné** (2026-12-28), revue + QA verte — **Non vérifié sur appareil**

## Décision du porteur, pilote (2026-12-28)
Il a vu la page des points S1 à S3 et répondu « Tout me va ». Proposition de S1 : « ne plus dire OK, mais « non vérifié », au-dessus de la plus petite taille annoncée ». Le relecteur est le porteur du projet : ce n'est pas une relecture indépendante. Portée complète de sa réponse : fiche 070, « Suite ».

## Règle [P]
Moteur annoncé en 65 ou 75 mm, **sans essai utilisable**, courant pris sur sa fiche : ESC et batterie OK seulement si l'hélice ne dépasse pas la plus petite taille annoncée. Au-dessus : « non vérifié ».

| Moteur annoncé | OK jusqu'à | « Non vérifié », hélice plus gourmande | « Non vérifié », hélice trop grande (inchangé) |
|---|---|---|---|
| 65 mm | 1,221 pouce | jusqu'à 1,4 | au-dessus |
| 65 et 75 mm | 1,221 | jusqu'à 1,8 | au-dessus |
| 75 mm | 1,6 | jusqu'à 1,8 | au-dessus |
| 75 mm et 2 pouces | 1,6 | jusqu'à 2,1 | au-dessus |

Inchangés : orange et rouge, essai utilisable, moteur annoncé seulement à partir de 2 pouces, moteur sans taille annoncée (R6).

### Tranché au plus prudent
- **Taille réelle.** 65 mm : 31 mm font 1,2205 pouce, arrondi à 1,221 ; tolérance de 0,01 mm. Les hélices de 31 mm du catalogue font 1,2 ou 1,22 pouce (30,48 et 30,99 mm). 75 mm : les hélices de 40 mm font 1,57 ou 1,6 pouce (39,88 et 40,64 mm), donc 0,64 mm de tolérance : + 1,6 % de diamètre, environ + 5 % de courant. Les hélices suivantes, 1,38 et 1,77 pouce, sont loin. Une hélice saisie à 1,23 pouce donne « non vérifié » avec un moteur de 65 mm.
- **75 mm et 2 pouces** : la plus petite taille est 75 mm. Une hélice de 2 pouces n'a donc plus de OK avec ces moteurs. La page citait ce cas. « Rien ne change dès 2 pouces » vaut pour les moteurs qui ne sont annoncés qu'à partir de 2 pouces.
- **Diamètre de l'hélice inconnu** : sa taille annoncée ne suffit plus, une « 65 mm » peut faire 31 ou 35 mm. Le diamètre est demandé (`cal.helice.non_comparable`). Aucun cas au catalogue.
- **Palier de la décharge (062)** : de 80 à 100 %, une hélice de 2 pouces garde « non vérifié ». Appliquer la règle au palier aurait changé 169 montages du catalogue en orange : une alerte de plus, que le porteur n'a pas acceptée.

### Textes : aucun nouveau
`cal.esc.non_verifie_helice` et `cal.decharge.non_verifie_helice`, acceptés le même jour (A11, A19). Vrais ici : l'hélice « demande peut-être plus de courant que celle qui a servi à mesurer ton moteur ». Les textes « grande » seraient faux : une 40 mm est prévue pour un moteur annoncé en 65 et 75 mm. Leur conseil « prévois un ESC avec plus de marge » reste juste, mais **aucun ESC ni aucune batterie ne ramène le OK** dans ce cas : seul un essai le peut, et le pilote ne peut pas en saisir un dans l'appli.

## À dire au porteur : le pire exemple de S1 n'est pas couvert
Vérifié en exécutant le code. S1 citait un moteur de 75 mm : 3,1 A en 1,4 pouce, 4,4 A en 1,57, soit + 42 %. Or 1,57 pouce **est** la taille annoncée de ce moteur.

| Cas, sans essai | Fiche | Hélice | ESC et batterie | Réel | Avant | Après |
|---|---|---|---|---|---|---|
| **S1, 75 mm seul** | 3,1 A | 1,57 | 3,72 A et 12,4 A | 4,4 A et 17,6 A | OK | **OK, inchangé** |
| Le même, annoncé 65 et 75 mm | 3,1 A | 1,57 | 3,72 A et 12,4 A | 4,4 A et 17,6 A | OK | non vérifié |
| Page R4, 75 mm (+ 23 %) | 5,7 A | 1,77 | 6,84 A et 22,8 A | 7 A et 28 A | OK | non vérifié |
| 65 mm (+ 20 % au plus) | 4,56 A | 1,4 | 5,5 A et 19 A | 5,46 A et 21,8 A | OK | non vérifié |

- Sur les 9 paires d'essais du relevé R4 (fiche 070), 7 sont couvertes. Les 2 autres sont celles du M1002, annoncé 75 mm seul : + 42 et + 19 %.
- Le M1002 lui-même a des essais : l'appli lit le bon courant. Le risque concerne un moteur sans essai dont la fiche viendrait d'une hélice plus petite que 40 mm. Au catalogue, 7 moteurs gardent ainsi un OK avec les 15 hélices de 1,57 et 1,6 pouce, et le catalogue ne note pas l'hélice de leur fiche. **Précisé en revue** : 6 au plus sont exposés, dont 2 sans aucun indice, voir « Revue + QA ».
- La règle n'est pas étendue : le porteur n'a pas accepté plus. S'il veut couvrir ce cas, il faudrait par exemple ne jamais dire OK sans essai en whoop, ou ajouter une marge.

## Avant et après, tout le catalogue
Ancien et nouveau code côte à côte, réponses comparées en entier. 259 moteurs × 214 hélices ; ESC : 100 cartes, de 1S à 6S ; décharge : 264 batteries.

| Moteurs | Nombre | ESC, OK avant → après | Décharge, OK avant → après |
|---|---|---|---|
| Whoop, sans essai, courant connu | 9 | 42 321 → **29 357** (− 12 964) | 10 622 → **7 024** (− 3 598) |
| Whoop, avec essai | 17 | 40 940, inchangé | 12 103, inchangé |
| Whoop, sans essai ni courant | 23 | aucun OK | aucun OK |
| Tous les autres | 210 | 5 943 402, inchangé | 903 663, inchangé |

- **Seul changement : OK → « non vérifié »**, 16 562 fois. Aucune autre réponse ne change, texte et données manquantes compris, sur 47 888 064 comparaisons.
- Couples moteur et hélice qui peuvent donner OK : 446 → 305, avec 38 hélices touchées.

| Moteur | Annoncé | Hélices avec un OK possible |
|---|---|---|
| iFlight XING Nano 0803 17000KV et 22000KV | 65 et 75 mm | 46 → 16 chacun |
| iFlight XING 1002 19000KV et 22000KV, VCI 0802 Pro 25666KV | 75 mm | 46 → 39 chacun |
| GEPRC SpeedX2 1002 18000KV et 25000KV, 1003 14800KV, 1102 10000KV | 75 mm et 2 pouces | 54 → 39 chacun |

## Réalisation (2026-12-28)
- `src/domaine/parametres.ts` : `DIAMETRE_WHOOP_SANS_ESSAI_PO`.
- `src/domaine/calcul/courant-prudent.ts` : `whoopPlusGrande`, et diamètre demandé.
- `src/domaine/compatibilite/electrique.ts` : refus du OK, sauf pour le palier.
- Tests : `whoop-helice-plus-grande.test.ts`, écrit d'abord (11 échecs sur 16 avant le code). `helice-trop-grande.test.ts` et `compatibilite-regles.test.ts` attendaient l'ancien OK des whoops : ils attendent maintenant la règle acceptée, avec un cas de plus chacun. Aucune autre attente changée.
- Réponse du porteur inscrite : fiche 070, `sources.md` (lignes 46, 76 et 90, introduction), `besoins.md`, `reprise.md`, `decoupage.md`, `tests.md`, et une note dans les fiches 069 et BUG-023. Ligne « Import d'une sauvegarde » intacte.
- Registre, compté par script : 38 relues, 24 en partie, 33 sans objet, 2 sources à ouvrir, soit 97, inchangé. La ligne 76 reste « en partie », pour l'exemple non couvert.

### Comment tester
Sur le téléphone, builds en 1S avec un moteur iFlight XING Nano 0803 22000KV, une carte et une batterie qui donnent OK :
1. hélice Gemfan 1219-3 (31 mm) : ESC et batterie « OK » ;
2. hélice Gemfan 1635-3 (40 mm) : les deux « Non vérifié », texte « ton hélice demande peut-être plus de courant » ;
3. moteur XING 1002 22000KV avec la même 40 mm : « OK » ; avec la Gemfan 45mm-3 : « Non vérifié ».

### Points d'attention pour la revue
- L'exemple de S1 non couvert est tenu par un test : il échouera si la règle change.
- Palier 062 laissé de côté exprès ; `decharge-palier-revue` ne regarde que 4S et 6S, il ne voit pas cette exception.

### Résultats
- Jest, `--maxWorkers=1` : domaine, catalogue et alertes à l'écran, 99 suites, 5 455 tests verts ; outillage et textes, 20 suites, 1 100 verts ; écrans des builds, 12 suites, 254 verts (quelques suites comptées deux fois). Types et lint sans erreur.
- Contre-épreuves : six erreurs mises exprès, six échecs, annulées : plus grande taille au lieu de la plus petite ; limite exclue ; 0,8 mm de tolérance en 65 mm ; diamètre inconnu accepté ; règle appliquée au palier ; règle oubliée.
- **Non vérifié sur appareil.** Suite complète, `expo-doctor` et export non lancés, sur consigne. Pages des fabricants non rouvertes.

## Revue + QA (2026-12-28)
**Verdict : vert.** La règle codée est celle acceptée, ni plus ni moins. **Non vérifié sur appareil.**

**Bloquant** : aucun. **Important** : aucun.

**Mineur, corrigé en revue**
- Fiche 070 : A1 à A53 ne sont pas les « cinq premiers groupes » de la liste ; « Temps de vol et poussée », pas relu, est placé avant « Hélices et châssis ». Comparé à la page : 53 textes A dans les cinq groupes nommés, 107 B dans les huit autres.
- Cette fiche : le conseil sur la batterie ne ramène pas non plus le OK.
- Aucun test ne montrait ce cas à l'écran : ajouté dans `tests/ui/helice-trop-grande.test.tsx`.

### Exemple non couvert : combien de moteurs
7 moteurs sans essai gardent un OK à 1,57 et 1,6 pouce. Le catalogue ne note l'hélice de la fiche pour aucun des 9. Pages rouvertes en revue, texte seulement :

| Moteurs | Ce que dit la page | Exposé à une hélice plus petite que 40 mm |
|---|---|---|
| VCI 0802 Pro 25666KV | 7,24 A au plus ; 6,7 A avec la GF 1610-2, 7,2 A avec la GF 1614-3, deux hélices de 40 mm | **non** |
| 4 GEPRC SpeedX2 | annoncés de 1,6 à 2 pouces, hélice d'essai non écrite | peu probable, pas prouvé |
| 2 iFlight XING 1002 | hélice non écrite dans le texte, essais en image | **pas exclu, aucun indice** |

- Donc 6 exposés au plus. À lire par une personne : l'image des essais du XING 1002.
- S'y ajoutent 11 moteurs annoncés 75 mm (8 seuls, 3 avec 2 pouces), sans courant au catalogue : aucun OK aujourd'hui, même limite si le pilote saisit leur courant.
- Le pas reste ignoré sans essai (R5, accepté) : le 7,24 A du VCI vient d'hélices au pas de 1 et 1,4 ; une 1635-3, au pas de 3,5, demande sans doute plus.

### Vérifié
- **Bornes**, ancien et nouveau code : 31 mm, 1,221 et 1,2211 ; 1,6 et 1,6001 ; 65 et 75 mm, 75 mm et 2 pouces, trois tailles dans le désordre ; limites hautes 1,4, 1,8 et 2,1 inchangées. Moteur du pilote sans taille, deux batteries, hélice 3D : inchangés. Essai 3D seul avec une hélice classique : compté sans essai, donc « non vérifié ».
- **Alertes** : rouge et orange identiques. Moteur 75 mm et 2 pouces, hélice de 2 pouces, 20 A demandés : 15,9 A orange ; 16 à 19,9 A « non vérifié », `proche` ; 20 A et plus « non vérifié », `non_verifie_helice`. Cohérent : plus de batterie ne donne jamais un niveau pire, seule la raison change. Sans l'exception du palier, 169 montages passeraient bien à l'orange.
- **Textes** : aucun changé. A11 et A19 sont vrais ici, conseil compris : « peut-être » couvre l'hélice de mesure inconnue.
- **Avant et après, refait par un script à part** (46 s) : les 9 moteurs en entier, un cas sur 3 des autres whoops et un sur 23 du reste, soit 5 736 728 comparaisons. Mêmes comptes : ESC 42 321 → 29 357, décharge 10 622 → 7 024, couples 446 → 305, 38 hélices. Aucun changement hors de la règle.
- **Tests modifiés** : seules les attentes des whoops sans essai changent.
- **Registre**, compté par script : 38 + 24 + 33 + 2 = 97. Les 160 textes de la fiche 070 sont identiques à `fr.json`.

### Contre-épreuves
Douze, toutes détectées, puis annulées (`git diff` vide sur `src`) : 65 mm à 1,22 et 1,23 ; 75 mm à 1,59 et 1,61 ; limite ajoutée au 2 pouces ; plus grande taille ; première taille ; limite exclue ; diamètre inconnu accepté ; règle au palier ; règle retirée, aussi avec le nouveau test d'écran.

### Résultats
- Suite complète, en dix parties : 285 suites, 10 792 tests verts, avant l'ajout du test d'écran ; ce fichier rejoué ensuite, 6 verts.
- Types et lint sans erreur. Export Android et iOS réussi.
- `expo-doctor` : 18 contrôles sur 20 ; les 2 autres demandent un accès réseau refusé ici. À confirmer par la CI.

**Pas vérifié** : appareil ; essais publiés en image ; les 2 contrôles d'`expo-doctor`.

## Décision du chef de projet (2026-12-28)
L'exemple à + 42 % reste une **limite connue**, dite au porteur le même jour ; il n'a pas eu à la valider. Aller plus loin retirerait le « ok » à un moteur monté avec sa taille normale, ce que le porteur n'a pas accepté. La ligne 76 du registre reste « en partie ». À revoir si une page montre un courant mesuré avec une hélice plus petite que la taille annoncée (essais du XING 1002, en image : à lire par une personne).
