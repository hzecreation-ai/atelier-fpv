# BUG-023 — Moteur sans essai : « ok » avec une hélice plus grande que sa taille annoncée

- Trouvé le 2026-12-26 pendant la revue + QA du BUG-021 (point B1). Règle à préciser : BUG-007.
- Gravité : moyenne : faux « ok » de l'ESC et de la décharge. N'empêche jamais d'enregistrer.
- Branche : `fix/BUG-023-helice-trop-grande` (contient le BUG-021 et les écrans 016, 017, 018, 024b, 031d).
- Statut : **terminé** (2026-12-26), revue + QA verte, fusion acceptée par le porteur — **Résultat de l'essai sur Galaxy S25 non précisé** : critères d'appareil encore ouverts

## Constat
Sans essai, la règle du BUG-007 ne regardait que les pales. Un moteur de whoop avec une hélice de 5,1 pouces et une carte de 12 A pouvait être « ok », d'après un courant mesuré avec une petite hélice.

## Règle du PO (2026-12-26) [P]
Aucun essai utilisable et hélice au-dessus du diamètre maximal du moteur : « non vérifié » au lieu de « ok », pour l'ESC et la décharge. Jamais une nouvelle alerte ; un rouge ou un orange reste.

| Plus grande taille du moteur | 65 mm | 75 mm | 2 po | 2,5 po | 3 po | 3,5 po | 5 po |
|---|---|---|---|---|---|---|---|
| Diamètre maximal, compris (pouces) | 1,4 | 1,8 | 2,1 | 2,6 | 3,1 | 3,7 | 5,3 |

- **Complété par le BUG-039** (2026-12-27) : la limite vaut aussi pour un moteur avec essai, sauf si un essai retenu atteint le diamètre de l'hélice.
- **Origine** : taille × 1,06, car 6 % de diamètre en plus demandent 19 % de courant, ce que couvre la marge de 20 % de l'ESC. Whoops : plus grandes tailles vendues. La décharge n'a pas cette marge : même limite quand même, à faire relire par le pilote expérimenté. **2026-12-28 (069)** : environ 6 % accepté en 3,5, 5 et 7 pouces ; whoops, environ 15 %, à relire. **2026-12-28 (070)** : whoops acceptés sur une page inexacte, à présenter de nouveau. **2026-12-28 (071)** : moteur de whoop, plus de « ok » au-dessus de sa plus petite taille annoncée ; un diamètre d'hélice inconnu y est demandé.
- **Hélice sans diamètre connu** : ses tailles le remplacent. Une seule qui convient suffit ; toutes trop grandes, « non vérifié ». Aucune taille connue (hélice du pilote) : `cal.helice.non_comparable`, le diamètre est demandé.
- **Moteur sans taille** (pièce du pilote) : « ok » gardé, avec une remarque visible sous les OK. Un faux « ok » reste possible, mais plus sans avertissement.
- **Ordre des refus** : S inconnu, pas d'hélice, courant incertain, vol 3D, pales inconnues, **hélice trop grande**, puis courant prudent.

### Textes
| Clé | Texte |
|---|---|
| `cal.esc.non_verifie_helice_grande` | Contrôle non vérifié : ton hélice est plus grande que celles prévues pour ton moteur, et demande peut-être plus de courant que le chiffre annoncé. Le moteur peut aussi trop chauffer. L'ESC ({{esc, number}} A) convient au courant annoncé ({{moteur, number}} A), mais sa marge n'est pas sûre avec ton hélice. Choisis une hélice prévue pour ton moteur, ou cherche un essai de ce moteur avec la tienne. |
| `cal.decharge.non_verifie_helice_grande` | Contrôle non vérifié : ton hélice est plus grande que celles prévues pour ton moteur, et demande peut-être plus de courant que le chiffre annoncé. Ta batterie risque alors de trop chauffer. Elle annonce environ {{batterie_a, number}} A, assez pour le courant annoncé des {{nombre}} moteurs ({{moteurs_a, number}} A), mais peut-être pas avec ton hélice. Choisis une hélice prévue pour ton moteur, ou cherche un essai de ce moteur avec la tienne. |
| `cal.esc.source_fiche_sans_taille` | Courant moteur pris sur la fiche du moteur : chiffre approché. L'appli ne sait pas pour quelle taille d'hélice ce moteur est prévu. Vérifie que la tienne convient : une hélice trop grande demande plus de courant. |

Phrases visibles sans appui : 2, 2 et texte entier.

## Critères
- [x] Au-dessus du diamètre maximal : zéro « ok » ESC, zéro « ok » décharge, avec le nouveau texte.
- [x] Jusqu'au diamètre maximal : niveau et texte identiques à avant.
- [x] Chaque taille : la valeur exacte passe, 0,1 pouce de plus est refusé.
- [x] Aucun nouvel « ok », rouge ou orange ; aucun rouge ni orange perdu.
- [x] Moteurs annoncés 5 pouces : zéro « ok » perdu, Sbang 4934-3 comprise.
- [x] D90S : « ok » avec un moteur de 3,5 pouces, refusé avec un moteur de 3 pouces.
- [x] Plusieurs tailles : seule la plus grande du moteur compte.
- [x] Moteurs avec un essai utilisable : résultats identiques.
- [x] Moteur du pilote : remarque visible une seule fois ; en rouge ou en orange, `cal.esc.source_fiche`.
- [x] Pièce du catalogue corrigée par le pilote : la règle s'applique.
- [x] Moteur sans taille ni essai utilisable, hélice à 3 pales : même niveau et même remarque, que le diamètre soit connu ou non, pour l'ESC et la décharge. Pales inconnues : toujours « non vérifié » (complément du PO, 2026-12-26).
- [x] Un test échoue si une taille du catalogue n'a pas de diamètre maximal.
- [x] Les trois clés sont dans `PHRASES_VISIBLES`.
- [x] `docs/besoins.md`, `docs/sources.md`, `parametres.ts` et captures.

## Avant / après
Tout le catalogue, ancien et nouveau code : 229 moteurs, 151 hélices, 100 cartes en 1S, 2S, 4S et 6S, 236 batteries, soit 21 992 244 contrôles. ESC : un cas = moteur + hélice + S + carte. Décharge : moteur + hélice + batterie.

| Plus grande taille du moteur | Moteurs touchés | ESC « ok » perdus | ESC « ok » gardés | Décharge « ok » perdus | Décharge « ok » gardés |
|---|---|---|---|---|---|
| 75 mm | 5 | 43 212 | 19 888 | 14 689 | 6 692 |
| 2 pouces | 4 | 58 114 | 26 762 | 7 592 | 3 450 |
| 2,5 pouces | 9 | 194 030 | 89 076 | 55 879 | 25 588 |
| 3 pouces | 17 | 398 037 | 183 520 | 103 510 | 47 238 |
| 3,5 pouces | 19 | 401 058 | 330 206 | 99 035 | 80 738 |
| 5 pouces | 0 | 0 | 485 807 | 0 | 118 592 |
| **Total** | 54 | **1 094 451** | 1 135 259 | **280 705** | 282 298 |

- **Écart avec les premiers comptes** (1 075 371 et 275 687) : 19 080 cas ESC et 5 018 cas décharge, dus **uniquement** aux deux hélices sans diamètre, laissées de côté alors. Sbang 4934-3 : 12 104 et 3 145. D90S : 6 976 et 1 873.
- Seuls des « ok » reculent. 8 261 cas ESC et 7 083 cas décharge, déjà « non vérifié » à cause des pales, changent seulement de texte.
- Aucun moteur avec essais ne change.
- Pour les trois quarts des « ok » ESC perdus, le contrôle KV n'alertait pas non plus.
- Le catalogue n'a aucune hélice entre 1,8 et 3,5 pouces : les montages normaux des moteurs de 2 à 3 pouces ne sont pas mesurés ici.

## Réalisation
- `src/domaine/parametres.ts` : `DIAMETRE_MAX_PAR_TAILLE_PO`.
- `src/domaine/calcul/courant-prudent.ts` : `comparerAuMoteur`, cas « aucun essai retenu ».
- `src/domaine/compatibilite/electrique.ts` : refus et remarque. `src/i18n/fr.json` : trois textes.
- `src/ui/builds/compatibilite.ts` : découpage. **En plus** : `cal.decharge.insuffisante_li_ion` (041-14b) y manquait depuis la réunion avec le 017, et deux tests échouaient. Texte de sécurité, laissé entier.
- La comparaison (018) suit sans changement : les deux contrôles comptent dans les non vérifiés.
- Tests : `tests/domaine/helice-trop-grande.test.ts`, `tests/ui/helice-trop-grande.test.tsx` ; règle réécrite à part dans `compatibilite-regles.test.ts` ; textes. `helice-gourmande` et `robustesse-moteur` : leurs moteurs n'ont pas de taille, leurs « ok » portent la nouvelle remarque.
- **Contre-épreuves** : sept erreurs mises exprès (plus petite taille du moteur, limite exclue, refus oublié, remarque aussi en alerte, 3 pouces acceptant 3,5, toutes les tailles de l'hélice exigées, risque replié). Toutes font échouer un test. Annulées.
- **Captures** web à 412 et à 320 police × 2, nuit et terrain : aucun débordement.

Comment tester : résultats d'un build VYRO 2006 2500KV, hélices de 5,1 pouces, 4S, ESC 55 A : deux « Non vérifié ». Puis un moteur saisi par le pilote : remarque sous les OK.

Résultats : 164 suites, 6 961 tests verts ; types, lint, export Android et iPhone sans erreur. `expo-doctor` non relancé, dépendances inchangées.

### Points d'attention pour la revue
- Moteur sans taille **et** hélice sans diamètre : « ok » avec la remarque. **Accepté par le PO le 2026-12-26** : sans taille de moteur, le diamètre ne pourrait être comparé à rien.
- Champ « Taille d'hélice prévue » dans le formulaire du moteur : à proposer au porteur, hors ticket.

## Revue + QA (2026-12-26)
**Verdict : VERT.** Rien de bloquant ni d'important. Relu : 1027f57 et sa réunion avec les écrans et le catalogue 2026.12.23.

### Vérifié
- **Calcul refait à part**, ancien et nouveau code côte à côte, règle réécrite : 229 moteurs, 151 hélices, 13 831 600 cas ESC et 8 160 644 cas décharge. **Aucun écart.**
  - Seuls des « ok » deviennent « non vérifié » : 1 094 451 pour l'ESC, 280 705 pour la décharge. Aucun nouvel « ok », aucune alerte perdue ni ajoutée.
  - Comptes de la fiche exacts pour chaque taille, « gardés » et « texte seul » compris.
  - Moteurs avec essais et moteurs annoncés 5 pouces : résultats identiques, texte compris.
- **Bords des sept diamètres** : 0,01 pouce au-dessous et la valeur exacte passent, 0,01 au-dessus est refusé. Valeurs converties des millimètres aussi. 35 mm passe en 65 mm ; 45 mm passe en 75 mm seulement.
- **Sbang 4934-3 et D90S** : conformes. Moteur à plusieurs tailles : la plus grande compte. Moteur du catalogue corrigé par le pilote : il garde sa taille.
- **Moteur sans taille** : remarque visible une seule fois, lue une seule fois par le lecteur d'écran. Complément du PO tenu et testé.
- **Textes** : identiques mot pour mot à la réponse du PO. Risque visible et lu, ligne repliée ; conseil et chiffres au dépliage.
- **Comparaison (018)** : les deux contrôles comptent dans les non vérifiés.
- **Tests modifiés** : pas affaiblis. `compatibilite-regles` couvre plus de cas ; dans les deux autres, seule la remarque attendue change.
- **Réunion** : `cal.decharge.insuffisante_li_ion` n'est plus qu'une fois, texte entier. `src/domaine` identique à 1027f57.
- **Captures** : huit regardées sur seize, nuit et terrain, 412 et 320 police × 2. Rien de coupé ni de débordant.

### Tests ajoutés
Bords au centième et en millimètres, whoops de 35 et 45 mm, complément du PO, lecteur d'écran.

### Contre-épreuves
Six erreurs mises exprès, six échecs, annulées : limite exclue ; bruit des décimales non effacé ; limite relevée de 0,05 ; diamètre exigé pour un moteur sans taille ; règle appliquée aussi avec essais ; risque de l'ESC replié. L'avant-dernière n'est vue que par `compatibilite-regles`.

### Tests
165 suites, 6 985 tests verts ; types, lint, export Android et iPhone sans erreur.

### Non vérifié
Essai sur appareil ; lecteur d'écran réel ; CI.
