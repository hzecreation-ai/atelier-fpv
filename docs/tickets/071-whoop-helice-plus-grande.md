# 071 — Moteur de whoop sans essai : plus de OK au-dessus de la plus petite taille annoncée

- Taille : S — Écran : non (textes existants) — US : CAL-5
- Dépend de : 070 (S1), BUG-023, BUG-039. Branche : `feature/071-whoop-helice-plus-grande`
- Statut : **en revue** (2026-12-28) — **Non vérifié sur appareil**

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
`cal.esc.non_verifie_helice` et `cal.decharge.non_verifie_helice`, acceptés le même jour (A11, A19). Vrais ici : l'hélice « demande peut-être plus de courant que celle qui a servi à mesurer ton moteur ». Les textes « grande » seraient faux : une 40 mm est prévue pour un moteur annoncé en 65 et 75 mm. Leur conseil « prévois un ESC avec plus de marge » reste juste, mais **aucun ESC ne ramène le OK** dans ce cas : seul un essai le peut.

## À dire au porteur : le pire exemple de S1 n'est pas couvert
Vérifié en exécutant le code. S1 citait un moteur de 75 mm : 3,1 A en 1,4 pouce, 4,4 A en 1,57, soit + 42 %. Or 1,57 pouce **est** la taille annoncée de ce moteur.

| Cas, sans essai | Fiche | Hélice | ESC et batterie | Réel | Avant | Après |
|---|---|---|---|---|---|---|
| **S1, 75 mm seul** | 3,1 A | 1,57 | 3,72 A et 12,4 A | 4,4 A et 17,6 A | OK | **OK, inchangé** |
| Le même, annoncé 65 et 75 mm | 3,1 A | 1,57 | 3,72 A et 12,4 A | 4,4 A et 17,6 A | OK | non vérifié |
| Page R4, 75 mm (+ 23 %) | 5,7 A | 1,77 | 6,84 A et 22,8 A | 7 A et 28 A | OK | non vérifié |
| 65 mm (+ 20 % au plus) | 4,56 A | 1,4 | 5,5 A et 19 A | 5,46 A et 21,8 A | OK | non vérifié |

- Sur les 9 paires d'essais du relevé R4 (fiche 070), 7 sont couvertes. Les 2 autres sont celles du M1002, annoncé 75 mm seul : + 42 et + 19 %.
- Le M1002 lui-même a des essais : l'appli lit le bon courant. Le risque concerne un moteur sans essai dont la fiche viendrait d'une hélice plus petite que 40 mm. Au catalogue, 7 moteurs gardent ainsi un OK avec les 15 hélices de 1,57 et 1,6 pouce, et l'hélice de leur fiche n'est pas connue.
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
