# 039 — Catalogue : moteurs essayés avec une hélice « 51466 » sans marque

- Taille : S — Écran : non — US : CAT-1
- Dépend de : 006, 007, 008 (mêmes fichiers de données).
- Statut : **en revue** (2026-12-25)

## But
Ajouter les moteurs 5 pouces écartés au 006 parce que leur tableau de poussée cite « 51466 » sans marque.

## Règle du PO (2026-12-25) [P]
- « 51466 » est accepté comme la Gemfan 51466-3, **seulement si** la page du moteur ne cite pas une autre marque pour cette hélice.
- `source.remarque` : « Hélice notée « 51466 » sans marque, rapprochée de la Gemfan 51466-3. »
- Exception limitée à ce code, à écrire dans `docs/catalogue.md`. « 5140 » et « BB4943.5 » restent refusés.
- Les tableaux qui se contredisent (AF2306-X, AF2207.5-X) restent écartés.

## Critères d'acceptation
- [x] **Avant toute saisie**, l'indice du PO est vérifié : il vient d'un résumé de recherche (« GF 51466 V2 » cité pour l'AF2207.5), la page n'a pas été ouverte. S'il ne se confirme pas, le ticket est abandonné et la règle reste « non ».
- [x] Chaque tableau ajouté est relu une seconde fois point par point à sa source.
- [x] `npm run verifier` passe entièrement.

## Réalisation (2026-12-25)

### Indice du PO : confirmé
Pages et images ouvertes, `robots.txt` d'axisflying.com lu avant (seuls `/ajax/`, `/cdn-cgi/` et `/v-code/` sont interdits) ; l'hébergeur des images, ueeshop.ly200-cdn.com, n'a pas de `robots.txt` (404).

| Page | Ce qui est écrit |
|---|---|
| [AF2207.5](https://www.axisflying.com/products/5-inch-brushless-motor) | « GF 51466 V2 » dans les tableaux des 1860 et 1960KV |
| [AE2207 V2](https://www.axisflying.com/products/5inch-brushless-economic-fpv-motor-ae2207-v2) | « 51466 » pour quatre KV, « **GF 51466** » pour le 2050KV |
| [AE2306.5 V2](https://www.axisflying.com/products/5inch-brushless-economic-fpv-motor-ae23065-v2) | « 51466 », sans marque |
| [AE2505](https://www.axisflying.com/products/ae2505-ae-series-motors), [AF2406-X](https://www.axisflying.com/products/modular-motor-af2406-4-6s) | « 51466 V2 », sans marque |

Aucune de ces pages ne donne une autre marque à la 51466 : « HQ » n'y désigne que d'autres hélices. Dimensions relues chez [Gemfan](https://www.gfprops.com/products/gemfan-hurricane-mck-51466-3.html) (129,5 mm, pas 3,6) et, pour la V2, chez [TBS](https://team-blacksheep.com/products/product:3843) (5,1 pouces, pas 3,6, 3 pales).

### Pièces ajoutées : 10 moteurs, dont 9 avec tableau
| Moteur | KV | Tableau |
|---|---|---|
| AE2207 V2 | 1750, 1860, 1960, 2100 | oui |
| AE2306.5 V2 | 1860 | oui |
| AE2306.5 V2 | 1960 | **non**, voir ci-dessous |
| AE2505 | 1750, 2050 | oui |
| AF2406-X | 1860, 2080 | oui |

72 points relus une seconde fois sur les images agrandies : aucun écart. Contrôle par calcul : tension × courant = puissance publiée à 0,6 % près, poussée ÷ puissance = rendement publié à 0,03 g/W près (0,06 pour l'AF2406-X, imprimé avec une seule décimale).

### Écarté
- **Tableau de l'AE2306.5 V2 1960KV** : de 30 à 90 %, mêmes courants, régimes, puissances et température que l'AE2207 V2 1960KV, puis saut de 30,96 à 44,54 A à 100 %. Mesures recopiées par le fabricant. Elles sont gardées pour l'AE2207 V2, où le point à 100 % suit la courbe et la fiche ; ce choix est une déduction.
- AF2306-X, AF2207.5-X : tableaux contradictoires (règle du PO), non rouverts en détail.
- Bando 2207.5 : « BB4943.5 » seulement. Tableaux « BB4943.5 », « BB39 », « HQ MCK » et « 51366 » sans marque : refusés.
- « HQ 6*3*3 » (AE2505 1750KV) : hélice de 6 pouces, hors catalogue.

### Fichiers
- `src/catalogue/donnees/moteur.json` : 10 pièces ajoutées, aucune modifiée. `versionCatalogue` inchangé, à changer à la fusion.
- `docs/catalogue.md` : exception « 51466 », et piège des mesures répétées.

### Points d'attention pour la revue
- **« 51466 V2 » sans marque** (AE2505, AF2406-X) : la règle du PO ne cite que « 51466 ». Je l'ai appliquée aussi à la V2, de mêmes dimensions, avec une remarque adaptée. **À confirmer par le PO** ; sinon, retirer 4 tableaux et la mention « V2 » de `docs/catalogue.md`.
- AE2505 : titre de page « 4-6S » et « 1800KV », fiche « 6S », 1750 et 2050KV. Fiche retenue, code `s_contradictoire` comme pour le C227.
- AE2505 1750KV : courant maximal de 39,82 A annoncé avec une hélice de 6 pouces, code `courant_autre_essai`. Avec la 51466 V2, la fiche dit 32,68 A et le tableau 35,68 A ; la puissance publiée confirme le tableau.
- AF2406-X : poids total de 35,10 g avec fils ; corps seul 32 g. Le texte dit le socle vendu à part, l'image du contenu le montre. **Pas de code de réserve pour ce cas : au PO de dire s'il en faut un.**
- AE2207 V2 1860KV : le texte de la page donne les valeurs du 1960KV ; celles des images sont retenues.
- Comme au 006, les bancs d'essai diffèrent : à plein gaz, l'AE2505 1750KV donne 1 232 g et l'AE2207 V2 1750KV 1 634 g. Saisie fidèle, comparaison entre moteurs peu sûre.

### Comment tester
`npx jest src/catalogue`, puis `npm run verifier`.

### Résultats
Types et lint sans erreur ; 70 suites, 3 273 tests verts ; `expo-doctor` 20/20 ; construction Android et iOS réussie. Non vérifié sur appareil : aucun écran dans ce ticket.

## Réponses du PO (2026-12-25) [P]

1. **« 51466 V2 » sans marque : accepté.** Les 4 tableaux (AE2505 1750 et 2050KV, AF2406-X 1860 et 2080KV) restent, avec `helice_rapprochee`, et la mention « V2 » reste dans `docs/catalogue.md`. Raisons : le même fabricant écrit « GF 51466 V2 » sur la page AF2207.5, aucune page lue ne donne une autre marque, mêmes dimensions (5,1 × 3,6, 3 pales). Cela reste une déduction ; la règle ne s'étend à aucun autre code ni à une autre version.
2. **AF2406-X : réserve affichée**, code `socle_a_verifier`, moteur seulement, posé sur les 1860 et 2080KV et aucune autre pièce, après `helice_rapprochee`. Texte exact :
   « Moteur démontable : la page source ne dit pas clairement si le socle est compris. Vérifie-le avant de choisir ce moteur, et pèse le moteur complet si tu peux. »
   - Le PO avait écrit « avant d'acheter » : reformulé, car D20 du porteur exclut le mot « acheter ».
   - Poids de 35,1 g gardé : c'est le « poids total » publié et le plus élevé des deux. Il peut être trop bas si le socle n'est pas compris.

**Correction du développeur, à relire par le PO** : sa réponse disait le poids du socle non publié. Il l'est, sur l'[image 11 de la page](https://ueeshop.ly200-cdn.com/u_file/UPBG/UPBG828/2612/15/photo/-AF2406-X-11.jpg) : « Base Cap Weight 2.1g (excluding motor wires) », oublié dans le premier rapport. La remarque interne donne donc ce chiffre au lieu de « non publié ». Il ne dit pas si les 35,1 g comprennent le socle : la réserve et le poids restent valables. Si le socle n'est pas compris, il manque 2,1 g par moteur, soit 8,4 g par quad.

- [x] Code dans `schema.ts` et `verification.ts`, refusé hors moteur, avec ses tests.
- [x] Texte mot pour mot dans `fr.json` et au §8 des maquettes 013-015 ; code dans `docs/catalogue.md`.
- [x] Code posé sur les deux AF2406-X seulement ; un test le vérifie.

Vérifications : types et lint sans erreur, 70 suites, 3 276 tests verts, `expo-doctor` 20/20, construction Android et iOS réussie. Premier passage, lancé en même temps que la construction : un test de `tests/ui/appli.test.tsx` a dépassé son délai de 5 s ; vert rejoué seul, puis dans la suite complète.

### Complément du PO (2026-12-25) [P]
- **Socle de l'AF2406-X : confirmé.** Réserve, code et poids de 35,1 g gardés, le poids du socle étant bien publié (2,1 g). L'écart possible, 8,4 g par quad, reste sous notre seuil de 10 g : c'est le montage qui justifie la réserve. Ne pas ajouter 2,1 g à 35,1 g, le socle y est peut-être déjà compté.
- **Mot « acheter » (D20)** : `cat.reserve.piece_arretee` devient « Marquée comme arrêtée sur le site du fabricant, sans autre précision. Si tu ne l'as pas déjà, vérifie d'abord qu'elle se trouve encore. » C'était le seul texte de l'appli concerné ; `cal.prix.*` vise le prix saisi par le pilote et ne change pas.
