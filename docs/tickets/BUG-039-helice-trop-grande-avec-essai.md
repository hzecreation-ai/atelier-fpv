# BUG-039 — Moteur avec essai : « ok » avec une hélice plus grande que sa taille annoncée

- Trouvé le 2026-12-27 pendant le 041-18 (question 2). Complète le BUG-023, précise le BUG-007.
- Taille : S — Écran : non (textes existants)
- Gravité : moyenne : faux « ok » de l'ESC et de la décharge. N'empêche jamais d'enregistrer.
- **Bloque la fusion du 041-18.**
- Statut : à faire

## Constat
La limite de diamètre du BUG-023 ne joue que sans essai. Dès qu'un essai existe, le BUG-007 calcule le courant de n'importe quelle hélice, même deux fois plus grande. Le 041-18 crée ainsi **5 246 « ok »** (4 294 ESC, 952 décharge) que le BUG-023 refusait. Le défaut existait déjà pour les moteurs qui avaient des essais.

Le cube du diamètre est une estimation, comparée à des hélices proches (de 1,57 à 1,77 pouce). Il ne prouve rien à + 67 %, et ne dit rien de la chauffe du moteur.

## Règle du PO (2026-12-27) [P]
Courant pris sur la fiche, au moins un essai retenu : jamais « ok » si le diamètre de l'hélice dépasse **à la fois** :
1. le diamètre maximal de la plus grande taille annoncée du moteur (`DIAMETRE_MAX_PAR_TAILLE_PO`, valeurs inchangées) ;
2. le plus grand diamètre des essais retenus.

Autrement dit, limite = la plus grande de ces deux valeurs, comprise.

- **Essai retenu** : sens du BUG-007 (S du build ou plus, courant lisible, même profil).
- **Aucune marge au-dessus de l'essai.** La limite par taille contient déjà 6 %.
- **Effet** : « non vérifié », pour l'ESC et la décharge, avec les textes existants `cal.esc.non_verifie_helice_grande` et `cal.decharge.non_verifie_helice_grande`. Ils restent vrais avec un essai. **Aucune clé nouvelle.**
- **Hélice jusqu'à la limite** : BUG-007 inchangé, même si elle dépasse un peu celle de l'essai.
- **Essai exact** (même hélice, même S) : inchangé, la limite ne joue pas.
- **Ordre des refus** : celui du BUG-023. Une dimension manquante est demandée d'abord, y compris le pas à la décharge (BUG-022). À l'ESC, un pas supposé n'évite pas la limite.
- **Moteur sans taille annoncée** : inchangé. Aucun au catalogue, et le pilote ne saisit pas d'essai.
- **Rouge et orange** : gardés. Le palier de la décharge (062) demande tout ce qu'un « ok » demande : au-dessus de la limite, son « non vérifié » **redevient orange**. C'est voulu.

## Exemples
Calculés à la main avec les données du catalogue ; à confirmer par les tests. F1204 : sans l'essai « HQ 3020 », retiré au 041-18 (réponse 6 du PO).

| Moteur, S | Hélice | Limite | Courant prudent | ESC | Avant | Après |
|---|---|---|---|---|---|---|
| F1204 5000KV, 2S | T5x2x3 | 3,1 | 30,03 A | 40 A | ok | **non vérifié** |
| Le même | T3.5x2x3 | 3,1 | 10,30 A | 15 A | ok | **non vérifié** |
| Le même | T3x2x3 (essai en 2,5 pouces) | 3,1 | 6,49 A | 8 A | ok | ok |
| F1303 5000KV, 3S | T3.5x2x3 | 3,1 | 13,14 A | 20 A | ok | **non vérifié** |
| DYH1408 3988KV, 4S | T3.5x2.5x3 | 3,1 | 40,63 A | 50 A | ok | **non vérifié** |
| Le même | HQ 3x3x3 (essai en 2,8 pouces) | 3,1 | 27,41 A | 35 A | ok | ok |
| Le même | HQ 3x3x3 | 3,1 | 27,41 A | 30 A | non vérifié, `non_verifie_helice` | inchangé |
| C224 1900KV, 6S (essai ancien) | T5x2x3 | 3,7 | 46,94 A | 60 A | ok | **non vérifié** |
| Le même | DT90MMX4 | 3,7 | 19,32 A | 35 A | ok | ok |
| M1002 18000KV, 1S (essai ancien) | Hurricane 2009-3 | 1,8 | 10,67 A | 20 A | ok | **non vérifié** |
| 0702 Champion, 1S (essai ancien) | Gemfan 1609-4 | 1,4 | 22,92 A | 30 A | ok | **non vérifié** |

Décharge :
- F1204 5000KV en 2S, T5x2x3 (4 × 30,03 = 120,1 A), 1 300 mAh 100C (130 A) : ok → **non vérifié**.
- F1303 5000KV en 2S, T3.5x2x3 (fiche : 29,8 A ; prudent : 35,1 A), 580 mAh 50C (29 A) : non vérifié (062) → **orange**.

Moteur inventé, 3 pouces, fiche 20 A, essai 3,5 × 2 à 3 pales, 20 A en 4S. Build en 4S, ESC de 40 A : 3,5 × 2,5 à 3 pales → ok ; 3,6 × 2 à 3 pales → **non vérifié**.

## Critères
- [ ] Exemples ci-dessus en tests, texte compris.
- [ ] Au-dessus de la limite, courant pris sur la fiche : zéro « ok » ESC et zéro « ok » décharge, sur tout le catalogue.
- [ ] Jusqu'à la limite, bord compris : niveau, texte et `manquants` identiques à avant.
- [ ] À données égales, les nouveaux « ok » du second tableau du 041-18 (hélices trop grandes, 5 246) disparaissent tous ; ceux du premier (jusqu'au diamètre maximal, 225 ESC et 910 décharge) restent. Ces comptes sont à refaire après les réponses 1 et 6 du PO au 041-18.
- [ ] Seuls changements de niveau : « ok » → « non vérifié », et « non vérifié » du palier 062 → orange. Aucun nouvel « ok », aucun rouge ajouté ni perdu, aucun orange perdu.
- [ ] Moteurs sans essai retenu et moteurs annoncés 5 pouces : aucun changement.
- [ ] Règle réécrite à part dans `compatibilite-regles.test.ts`, essai plus grand que la taille annoncée compris.
- [ ] Contre-épreuves : limite exclue, essai ignoré dans la limite, essai à moins de S compté, règle oubliée à la décharge. Chacune fait échouer un test.
- [ ] `docs/besoins.md` (contrôles 4 et 8), `docs/tests.md` et le commentaire de `DIAMETRE_MAX_PAR_TAILLE_PO` à jour.

## À mesurer
Tout le catalogue, avant et après, avec et sans les données du 041-18, unités du BUG-023. Séparer les moteurs qui avaient déjà des essais, par plus grande taille annoncée. Noter les « ok » perdus, les « ok » gardés et les retours à l'orange.

**Pas de plafond sur le total** : au-dessus de la limite, chaque « ok » perdu était sans fondement. À titre de repère, la Gemfan 1609-4 devrait perdre environ 574 « ok » ESC sur sept moteurs de 65 mm, d'après le tableau du BUG-022 : les comptes de cette fiche-là ne valent plus.

**Revenir vers le PO dès le premier cas** où un « ok » est perdu :
- avec une hélice qui partage une taille annoncée avec le moteur ;
- avec une hélice au plus aussi grande qu'un essai retenu ;
- avec un moteur annoncé 5 pouces.

Lui donner aussi la liste des hélices qui dépassent la limite de moins de 5 %, s'il y en a.

## Où regarder
- `src/domaine/calcul/courant-prudent.ts` : `comparerAuMoteur` n'est appelé que si `essais.length === 0`. `heliceTropGrande` existe déjà.
- `src/domaine/compatibilite/electrique.ts` : `refuserOk` (ordre), `comparerDecharge` (palier 062).
- Tests : `helice-trop-grande`, `helice-gourmande`, `pas-inconnu-revue` (décharge inchangée, ESC à adapter pour les 65 mm), `compatibilite-regles`, `catalogue-poussee-2-3-pouces-041-18`.

La règle ne dépend pas des données du 041-18 : elle peut être faite et fusionnée avant lui.
