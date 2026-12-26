# BUG-016 — Repère KV : une hélice de 35 mm écrite « 1.4 inch » est jugée comme une 36 mm

- Trouvé le 2026-12-25 pendant la revue + QA du 041-10. Antérieur à ce lot.
- Gravité : moyenne. Fausses alertes en 1S, et quelques faux « ok » en 2S. N'empêche jamais d'enregistrer.
- Statut : en revue.

## Constat
Le contrôle KV arrondit le diamètre au millimètre entier, puis choisit la ligne : jusqu'à 35 mm, ou de 36 à 45 mm (ticket 004). Une page qui écrit « 1.4 inch (35mm) » est saisie 1,4 pouce : sous 3 pouces, `docs/catalogue.md` garde les pouces publiés. Or 1,4 pouce donne 35,56 mm, arrondi à 36. L'hélice passe dans la ligne des 40 mm, et l'écran écrit « 36 mm ».

Hélices touchées : Gemfan 35mm-3 et 35mm-4 (déjà au catalogue), HQProp 1.4x1x2, 1.4x0.9x3 et 1.4x1.1x3 (041-10). Les 35 mm saisies 1,38 pouce ne le sont pas.

Avec les 27 moteurs whoop du catalogue, pour chacune de ces hélices :

| Batterie | Affiché | Attendu pour 35 mm | Moteurs |
|---|---|---|---|
| 1S | orange | ok | 7, dont les 0702 de 27000 et 30000KV |
| 1S | rouge | orange | 1 (0702 Champion 2026, 36000KV) |
| 2S | rouge | non vérifié, aucun repère publié | 25 |
| 2S | **ok** | non vérifié | 2 (GTS V3 1002 14000KV et 1003 10000KV) |

## Attendu
- [x] Une hélice publiée à 35 mm suit la ligne « jusqu'à 35 mm », quelle que soit l'écriture des pouces.
- [x] La taille affichée est celle de la page (35 mm).
- [x] Une hélice de 36 mm garde la ligne actuelle.

## Pistes proposées au PO (aucune retenue)
1. Sous 3 pouces, quand la page donne aussi les millimètres, saisir les mm convertis (1,38). Ne change que cinq pièces ; le code ne bouge pas. Proposition.
2. Déplacer la borne du contrôle. À éviter : 1,42 pouce (36 mm) est testé de l'autre côté.

## Test reproducteur
`tests/domaine/catalogue-whoops-041-10.test.ts`, « BUG-016 » : l'`it.failing` est devenu un test normal.

## Réponse du PO (2026-12-26) [P]
Corriger le calcul, pas les données ni les limites. Pour le contrôle KV, un diamètre à 0,8 mm au plus de 31, 35, 40 ou 45 mm est lu comme cette taille ; sinon, arrondi au mm entier comme avant. Lignes, KV et textes inchangés. La fiche de la pièce garde les pouces publiés.

Le défaut touchait aussi « 1,8 pouce » (45,72 mm, lu 46 mm) : aucun repère, donc « non vérifié » à tort. « 1,2 » s'affichait 30 mm et « 1,6 » 41 mm.

- [x] 1,4 et 1,38 pouce : même résultat KV, « 35 mm », pour le catalogue comme pour « Mes pièces » (même calcul).
- [x] 1,2 et 1,22 : « 31 mm » ; 1,57 et 1,6 : « 40 mm » ; 1,77 et 1,8 : « 45 mm ».
- [x] 1,8 pouce suit la ligne 36 à 45 mm en 1S, 2S et 3S.
- [x] 1,42 reste à 36 mm ; 1,81 reste sans repère ; 1,9 reste en ligne 2 pouces.
- [x] 35 mm en 2S : « non vérifié », jamais « ok ».
- [x] Tests de bornes existants non modifiés ; `helice.json` inchangé.

## Réalisation
- `src/domaine/parametres.ts` : `TAILLES_WHOOP_MM` et `TOLERANCE_TAILLE_WHOOP_MM`.
- `src/domaine/compatibilite/electrique.ts` : `tailleHelice_mm`, utilisée par le contrôle KV seulement.
- Tests : `electrique.test.ts` (tailles, bornes à 0,8 mm, lignes), `catalogue-whoops-041-10.test.ts` (35 et 45 mm avec de vraies pièces).
- `tests/domaine/reference-avant-041-11.json` : trois lignes sur 270 changent, 1,8 pouce en 1S, 2S et 3S. C'est la règle du PO.
- Docs : `besoins.md` §7 bis, `sources.md`, `tests.md`. Fiche BUG-017 ouverte.

Comment tester : `npx jest src/domaine/compatibilite tests/domaine/catalogue-whoops tests/domaine/regles-2-3`.

Résultats : 113 suites, 5 072 tests verts ; types, lint et export Android et iPhone sans erreur.

### Avant et après sur tout le catalogue
Chaque moteur avec chaque hélice, en 1S à 6S et 8S, catalogue 2026.12.16. Seules les hélices de 1,4 et 1,8 pouce changent de résultat, en 1S, 2S et 3S. Les cinq de chaque taille donnent le même résultat :
- 1,4 : Gemfan 35mm-3 et 35mm-4, HQProp 1.4x1x2, 1.4x0.9x3, 1.4x1.1x3 ;
- 1,8 : HQProp 1.8x1.1x3, 1.8x1.4x2, 1.8x1.2x3, 1.8x1.3x3, 1.8x1.1x4.

Les 27 moteurs whoop :

| Moteurs | 1,4 en 1S | 1,4 en 2S | 1,4 en 3S | 1,8 en 1S | 1,8 en 2S | 1,8 en 3S |
|---|---|---|---|---|---|---|
| RCinPower GTS V3 1003 10000KV | ok, inchangé | ok → non vérifié | ok → non vérifié | non vérifié → ok | non vérifié → ok | non vérifié → ok |
| RCinPower GTS V3 1002 14000KV | ok, inchangé | ok → non vérifié | rouge → non vérifié | non vérifié → ok | non vérifié → ok | non vérifié → **rouge** |
| 17 moteurs de 18000 à 25000KV (liste A) | ok, inchangé | rouge → non vérifié | rouge → non vérifié | non vérifié → ok | non vérifié → **rouge** | non vérifié → **rouge** |
| 7 moteurs de 26000 à 30000KV (liste B) | orange → ok | rouge → non vérifié | rouge → non vérifié | non vérifié → **orange** | non vérifié → **rouge** | non vérifié → **rouge** |
| BETAFPV 0702 Champion 2026 36000KV | rouge → orange | rouge → non vérifié | rouge → non vérifié | non vérifié → **rouge** | non vérifié → **rouge** | non vérifié → **rouge** |

- Liste A : RCinPower GTS V3 1003 18000 et 22000KV, GTS V3 1002 19000 et 22000KV, GTS V3 0802 22000 et 25000KV ; T-Motor M1002 18000KV, M0703 19000KV, M0802 V2 22000KV ; Happymodel EX0802 19000KV, EX1002 20000KV, RS0802 20000KV ; BETAFPV 1102 Freestyle 2026 21000KV, 0802 Freestyle 2026 22000KV, 0702 Freestyle 2026 25000KV, 0802 Racing 2026 25000KV ; VCI 0702 Pro DB 23000KV.
- Liste B : Happymodel SE0702 26000KV ; RCinPower GTS V3 0802 27000KV ; VCI 0702 Pro DB 27000 et 30000KV ; BETAFPV 0802 Champion 2026 28000KV, 0702 II 30000KV, 0702 Racing 2026 30000KV.

Les 104 moteurs de 3,5 et 5 pouces du catalogue (1700 à 6000KV) changent aussi, tous de la même façon : 1,4 pouce, « ok » → « non vérifié » en 2S et 3S ; 1,8 pouce, « non vérifié » → « ok » en 1S, 2S et 3S.

### Points d'attention
- **« ok » douteux, petits moteurs avec une 45 mm en 1S** : 0702 Pro DB 23000KV, 0702 Freestyle 25000KV, M0703 19000KV, EX0802 19000KV, tous classés 65 mm. La ligne vient des 40 mm, et une 45 mm demande plus de couple. Le contrôle ne regarde pas la taille du moteur. À faire relire par le pilote expérimenté.
- **« ok » douteux, juste à la limite** : GTS V3 1002 14000KV en 2S avec une 45 mm est exactement au haut de la plage des 40 mm.
- **« ok » sans intérêt** : un moteur de 5 pouces avec une hélice de whoop. C'est la règle « KV plus bas : pas d'alerte », déjà vraie pour toutes les tailles ; elle s'étend aux 1,8 pouce.
- **35 mm en 2S, le rouge KV disparaît** : le contrôle des éléments signale toujours en rouge les moteurs annoncés 1S (test ajouté).
- Contrôle du châssis non corrigé : BUG-017.
- Non vérifié sur appareil.
