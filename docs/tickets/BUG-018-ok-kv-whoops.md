# BUG-018 — KV des whoops : des « ok » sans repère publié

- Trouvé le 2026-12-26 pendant le BUG-016. Antérieur, mais étendu par lui aux hélices écrites « 1,8 pouce ».
- Gravité : moyenne. « ok » non fondé. N'empêche jamais d'enregistrer.
- Statut : **terminé** (2026-12-26), revue + QA verte — **Non vérifié sur appareil** (aucun écran ne montre encore ces contrôles)

## Constat
Les plages KV publiées pour les whoops ne couvrent que les hélices de 31 et 40 mm. Le contrôle appliquait celle des 31 mm jusqu'à 35 mm, et celle des 40 mm jusqu'à 45 mm. Il disait donc « ok » pour une hélice plus grande que celle du repère. Exemple : une 45 mm en 1S avec un 0702 de 25000KV.

Il ne regardait pas non plus la taille du moteur : un 0702 avec une 40 mm était « ok ».

## Réponse du PO (2026-12-26) [P]
**A. Pas de « ok » tiré d'une hélice plus petite.** Une alerte reste vraie pour une hélice plus grande, un « ok » non. De 40 à 45 mm, le courant à plein gaz d'un GTS V3 1003 monte d'environ 23 % [F].

| Hélice | KV | Résultat |
|---|---|---|
| 41 à 45 mm, 1S, 2S, 3S | jusqu'au haut de la plage des 40 mm | non vérifié au lieu de « ok » |
| | au-dessus | orange ou rouge, seuils inchangés |
| 32 à 35 mm, 1S | jusqu'à 25 000 | ok : permis même en 40 mm, plus exigeante |
| | de 25 001 à 30 000 | non vérifié au lieu de « ok » |
| | au-dessus | orange ou rouge, seuils inchangés |
| 31 mm ou moins, 36 à 40 mm, à partir de 1,9 pouce | tous | inchangé |

La ligne 32 à 35 mm remplace l'attendu « ok » du BUG-016 pour les moteurs de plus de 25 000 KV.

**B. Moteur 06xx ou 07xx avec une hélice de 36 à 40 mm** : jamais « ok », « non vérifié ». Les alertes ne changent pas. Taille du moteur absente ou illisible : « non vérifié » aussi, depuis le [BUG-019](BUG-019-faux-ok-pieces-saisies.md) (résultat inchangé à l'origine).

**C. Gros moteur avec une petite hélice** : « ok » gardé, il est vrai pour le KV.

**D. Hélice de 31 à 35 mm en 2S ou 3S, KV très élevé** (ajout du PO, même jour) : orange au-dessus du seuil rouge des 40 mm pour la même tension, soit 17 500 KV en 2S et 13 800 en 3S. Sinon « non vérifié ». Jamais « ok », jamais rouge : aucun repère n'est publié, c'est une déduction. Origine : la QA du BUG-016 a vu qu'un moteur sans nombre de S publié (Flow 0702 29000KV) n'avait plus aucune alerte en 2S.

Textes exacts : `docs/besoins.md` §7 bis.

## Critères
- [x] 45 mm en 1S : 0702 Pro DB 23000KV, 0702 Freestyle 25000KV, M0703 19000KV, EX0802 19000KV et 1102 21000KV « non vérifié ».
- [x] 45 mm en 2S : GTS V3 1002 14000KV et 1003 10000KV « non vérifié ».
- [x] 45 mm en 1S : 25 001 KV orange, 31 301 KV rouge.
- [x] 35 mm en 1S : 25 000 ok, 25 001 et 30 000 non vérifié, 30 001 orange, 37 501 rouge.
- [x] 40 mm en 1S : 0702 Pro DB 23000KV et M0703 19000KV « non vérifié » ; EX0802 19000KV « ok ».
- [x] 31 et 40 mm avec un 08xx ou plus gros, et toutes les tailles à partir de 1,9 pouce : inchangés.
- [x] Aucun texte n'annonce un repère de 35 ou 45 mm.
- [x] Flow 0702 29000KV et Flow 0802 27000KV, hélice de 31 ou 35 mm, en 2S et 3S : orange. 1,2 comme 1,22 pouce, 1,4 comme 1,38.
- [x] 31 à 35 mm : 17 500 non vérifié et 17 501 orange en 2S ; 13 800 non vérifié et 13 801 orange en 3S.
- [x] GTS V3 1002 14000KV et 1003 10000KV en 2S avec une 35 mm : « non vérifié ».
- [x] Moteur annoncé 1S en 2S : le contrôle des éléments reste rouge.
- [x] Seuils de la décision D lus sur la ligne des 40 mm.
- [x] Tous les changements sur le catalogue sont listés ; aucune alerte ne disparaît.
- [x] `besoins.md` §7 bis et `sources.md` à jour.

## Réalisation
- `src/domaine/parametres.ts` : `taille_publiee_mm` dans `REPERES_KV`, et `PETIT_MOTEUR_KV`.
- `src/domaine/compatibilite/electrique.ts` : `comparerKv` et `estTropPetit`.
- `src/i18n/fr.json` : les six textes du PO, mot pour mot (vérifié par `textes-compatibilite.test.ts`).
- Tests : `electrique.test.ts`, `catalogue-whoops-041-10.test.ts`, `textes-compatibilite.test.ts`.
- **Tests existants modifiés**, car la règle change : bornes à 1,38 et 1,77 pouce, trois attendus « ok » du BUG-016, le build témoin de 45 mm en 2S (`catalogue-builds.test.ts`), deux tests de revue du BUG-016 (`kv-whoops-revue.test.ts`) et 11 lignes sur 270 de `reference-avant-041-11.json` (KV de 1,2 pouce en 2S et 3S, de 1,38, 1,77 et 1,8 pouce en 1S, 2S et 3S).

**Taille du moteur** : lue dans le champ `taille`, dont le schéma impose la forme (« 0702 »), pas dans le nom. Dans le catalogue, il manque à cinq moteurs, tous de 5 pouces. Dans « Mes pièces », il est facultatif : un 0702 saisi sans taille gardait son « ok » avec une 40 mm, jusqu'au BUG-019.

Comment tester : `npx jest src/domaine/compatibilite tests/domaine/catalogue-whoops tests/i18n/textes-compatibilite`.

Résultats : 115 suites, 5 226 tests verts ; types, lint et export Android et iPhone sans erreur.

### Avant et après sur tout le catalogue
174 moteurs, dont ceux du 041-9, avec 146 hélices, en 1S à 6S et 8S : 177 828 cas, catalogue 2026.12.17.

| Avant | Après | Cas |
|---|---|---|
| rouge | rouge | 15 276 (tous) |
| orange | orange | 3 524 (tous) |
| non vérifié | non vérifié | 127 002 |
| non vérifié | orange | 2 040 (décision D) |
| ok | ok | 26 920 |
| ok | non vérifié | 3 066 |

Aucune alerte ne disparaît, et aucun résultat ne devient « ok ». Les 3 066 « ok » retirés, par taille d'hélice :

| Hélices | Batterie | Moteurs qui passent de « ok » à « non vérifié » |
|---|---|---|
| 35 mm (3 écrites 1,38 et 5 écrites 1,4) | 1S | 11, liste A |
| 40 mm (11 écrites 1,57 et 4 écrites 1,6) | 1S | 3 : T-Motor M0703 19000KV, VCI 0702 Pro DB 23000KV, BETAFPV 0702 Freestyle 2026 25000KV |
| 45 mm (2 écrites 1,77 et 5 écrites 1,8) | 1S | 35 moteurs whoop, liste B, et les 126 moteurs de 3,5 et 5 pouces |
| 45 mm | 2S | RCinPower GTS V3 1003 10000KV et 1002 14000KV, GEPRC SPEEDX2 0803 11000KV, Sub250 M2 1002 14000KV, et les 126 gros |
| 45 mm | 3S | RCinPower GTS V3 1003 10000KV, GEPRC SPEEDX2 0803 11000KV, et les 126 gros |

- Liste A : VCI 0802 Pro 25666KV, 0702 Pro DB 27000 et 30000KV ; Happymodel SE0702 26000KV ; NewBeeDrone Flow 0802 27000KV et 0702 29000KV ; RCinPower GTS V3 0802 27000KV ; T-Motor M0802 27000KV ; BETAFPV 0802 Champion 2026 28000KV, 0702 II 30000KV, 0702 Racing 2026 30000KV.
- Liste B : RCinPower GTS V3 1003 10000, 18000 et 22000KV, GTS V3 1002 14000, 19000 et 22000KV, GTS V3 0802 22000 et 25000KV, EVO 0802 25000KV ; GEPRC SPEEDX2 0803 11000KV, 0802 17000 et 22000KV, 1003 14800KV, 1002 18000 et 25000KV ; Sub250 M1 0803 19000KV, M2 1002 14000 et 21000KV ; iFlight XING NANO 0803 17000 et 22000KV, XING 1002 19000 et 22000KV ; T-Motor M1002 18000KV, M0703 19000KV, M0802 V2 22000KV, M0803 22000KV ; Happymodel EX0802 19000KV, RS0802 20000KV, EX1002 20000KV, SE0802 25000KV ; BETAFPV 1102 Freestyle 2026 21000KV, 0802 Freestyle 2026 22000KV, 0702 Freestyle 2026 25000KV, 0802 Racing 2026 25000KV ; VCI 0702 Pro DB 23000KV.

Les 2 040 alertes orange ajoutées par la décision D touchent les 24 hélices de 31 et 35 mm. Le catalogue a 47 moteurs whoop :
- **en 2S, 40 moteurs** : tous sauf RCinPower GTS V3 1003 10000KV et 1002 14000KV, Sub250 M2 1002 14000KV, GEPRC SPEEDX2 0803 11000KV, 1003 14800KV et 0802 17000KV, iFlight XING NANO 0803 17000KV ;
- **en 3S, 45 moteurs** : tous sauf RCinPower GTS V3 1003 10000KV et GEPRC SPEEDX2 0803 11000KV.

Le contrôle hélice et châssis ne change pas (tous les couples comparés).

### Points d'attention
- Coût accepté par le PO : un build courant en 45 mm (1102 21000KV en 1S) perd son « ok » KV.
- Questions au pilote expérimenté, dont la plage KV en 2S : `docs/sources.md`. Le 2026-12-28 (067), le porteur, pilote, a validé le seul seuil de 17 500 KV en 2S avec une 31 ou 35 mm ; la 3S et la plage des 40 mm restent ouvertes. Au second lot (068), il accepte aussi 13 800 KV en 3S pour ces deux tailles ; la plage des 40 mm reste ouverte. **2026-12-28 (069)** : plage des 40 mm en 2S gardée à 12 000 – 14 000, 45 mm jamais « ok », 06xx et 07xx jamais « ok » avec une 36 à 40 mm : acceptés. Seuils orange et rouge des whoops à relire. **2026-12-28 (070)** : seuils orange et rouge des whoops acceptés.
- Rien à voir sur appareil : aucun écran n'affiche encore ces phrases (précisé en revue).

## Revue + QA (2026-12-26)
**Verdict : vert.** Aucun point bloquant ni important. Une question au PO.

- **Suite complète** (avec le BUG-017) : 116 suites, 5 243 tests verts ; types, lint, export Android et iPhone sans erreur.
- **Avant et après, refait avec l'ancien contrôle** : 177 828 cas, mêmes six chiffres que le tableau ci-dessus. Aucune alerte perdue, aucun nouvel « ok ». Nombre de moteurs par taille et par tension confirmé, décision D comprise (40 en 2S, 45 en 3S, 24 hélices).
- **Textes** : les six sont ceux du PO, mot pour mot. Seuls des repères de 31 et 40 mm sont annoncés.
- **Tests existants modifiés** : seulement ce que la règle impose, aucun affaibli. Les 11 lignes de référence correspondent aux décisions A et D ; celles de 1,8 pouce comprennent aussi le BUG-016.
- **Test ajouté** : `tests/domaine/whoops-regles-revue.test.ts`, la règle réécrite d'après le PO, comparée au centième de pouce de 0,8 à 1,81, en 1S à 6S, autour de chaque seuil. Contre-épreuves : 6 sur 6 détectées.

Question au PO (mineur) : un 0702 saisi dans « Mes pièces » sans sa taille garde son « ok » avec une 40 mm. C'est conforme à sa réponse, et la phrase affichée reste vraie, car elle ne parle que du KV. Mais une donnée manquante cache ici une réserve, ce que les règles produit évitent. Proposition : taille absente ou illisible avec une hélice de 36 à 40 mm, afficher « non vérifié » et demander la taille du moteur. Aucun moteur whoop du catalogue n'est concerné. Accepté par le PO : BUG-019.

Aucun écran n'appelle encore ce contrôle : pas d'essai sur appareil possible.
