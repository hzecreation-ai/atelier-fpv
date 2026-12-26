# BUG-023 — Moteur sans essai : « ok » avec une hélice plus grande que sa taille annoncée

- Trouvé le 2026-12-26 pendant la revue + QA du BUG-021 (point B1). Règle à préciser : BUG-007.
- Gravité : moyenne : faux « ok » de l'ESC et de la décharge. N'empêche jamais d'enregistrer. **Priorité moyenne.**
- Statut : à faire ; **comptes et textes à valider par le PO avant de coder**

## Constat
Sans essai, la règle du BUG-007 ne regarde que les pales. Un moteur de whoop avec une hélice de 5,1 pouces et une carte de 12 A pouvait être « ok », d'après un courant mesuré avec une petite hélice.

## Règle proposée par le PO [P]
Sans essai utilisable, pas de « ok » si le diamètre de l'hélice dépasse celui de la plus grande taille annoncée pour le moteur : « non vérifié » à la place. Jamais une nouvelle alerte.

## Comptes (catalogue du 2026-12-26, BUG-021 compris)
71 moteurs ont un courant maximal et aucun essai ; **54 sont touchés**. ESC : un cas = moteur + hélice + S (1, 2, 4 ou 6) + carte, 100 cartes. Décharge : moteur + hélice + batterie. Le diamètre maximal est celui de la plus grande hélice du catalogue dans cette taille ; pour 2, 2,5 et 3 pouces, sans hélice au catalogue, la taille elle-même.

| Plus grande taille du moteur | Moteurs touchés | ESC « ok » perdus | dont KV sans alerte | ESC « ok » gardés | Décharge « ok » perdus | Décharge « ok » gardés |
|---|---|---|---|---|---|---|
| 75 mm | 5 | 42 346 | 42 346 | 19 888 | 14 385 | 6 692 |
| 2 pouces | 4 | 56 950 | 56 950 | 26 762 | 7 432 | 3 450 |
| 2,5 pouces | 9 | 190 138 | 150 284 | 89 076 | 54 733 | 25 588 |
| 3 pouces | 17 | 390 007 | 296 804 | 183 520 | 101 374 | 47 238 |
| 3,5 pouces | 19 | 395 930 | 285 435 | 325 078 | 97 763 | 79 466 |
| 5 pouces | 0 | 0 | 0 | 478 641 | 0 | 116 866 |
| **Total** | 54 | 1 075 371 | 831 819 | 1 122 965 | 275 687 | 279 300 |

- **Moteurs annoncés 5 pouces : aucun « ok » perdu.**
- **Trois quarts des « ok » ESC perdus n'ont aucune alerte du contrôle KV** (« ok » ou « non vérifié ») : rien d'autre ne prévient le pilote.
- Les « ok » gardés comptent aussi des hélices bien plus petites que la taille du moteur.
- Aucun moteur avec essais n'est dans ce cas : dès qu'il est jugé sur sa fiche, il a un essai au S du build ou plus.
- Le catalogue n'a aucune hélice entre 1,8 et 3,5 pouces. Les montages normaux des moteurs de 2 à 3 pouces ne sont donc pas mesurables, sauf avec une hélice saisie par le pilote.

### Points à trancher
1. **Diamètre maximal par taille.** Proposition : 1,4 pouce en 65 mm, 1,8 en 75 mm, 2, 2,5 et 3 pour ces tailles, 3,6 en 3,5 pouces, 5,3 en 5 pouces. Pris au mot, 3,5 et 5,1 feraient perdre leur « ok » à des montages courants : 10 256 cas ESC avec une hélice de 3,6, et 10 749 avec une de 5,15 à 5,3.
2. **Moteur annoncé 3 pouces, hélice de 3,5** : 77 956 cas ESC perdus. Proposition : oui, la taille n'est pas annoncée. À vérifier sur un ou deux montages connus.
3. **Taille du moteur inconnue.** Une pièce du pilote n'a jamais de taille : le formulaire ne la demande pas. Proposition : ne rien changer pour elle, sinon toutes les pièces saisies perdraient leur « ok ». Reste alors un faux « ok » possible.

### Textes proposés, à valider
Repris de `cal.esc.non_verifie_helice` et `cal.decharge.non_verifie_helice`. Seul le début change : leur phrase actuelle parle d'un essai, alors qu'il n'y en a pas ici.

`cal.esc.non_verifie_helice_grande` :
> Contrôle non vérifié : ton hélice est plus grande que celles prévues pour ton moteur, et demande peut-être plus de courant que le chiffre annoncé. L'ESC ({{esc, number}} A) convient au courant annoncé ({{moteur, number}} A), mais sa marge n'est pas sûre avec ton hélice. Cherche un essai de ce moteur avec ton hélice, ou prévois un ESC avec plus de marge.

`cal.decharge.non_verifie_helice_grande` :
> Contrôle non vérifié : ton hélice est plus grande que celles prévues pour ton moteur, et demande peut-être plus de courant que le chiffre annoncé. Ta batterie annonce environ {{batterie_a, number}} A, assez pour le courant annoncé des {{nombre}} moteurs ({{moteurs_a, number}} A), mais peut-être pas avec ton hélice. Cherche un essai de ce moteur avec ton hélice, ou prévois une batterie avec plus de capacité ou un C plus élevé.

## Critères
- [ ] Moteur sans essai utilisable, hélice au-dessus du diamètre maximal de sa plus grande taille : jamais « ok » pour l'ESC ni la décharge, avec le nouveau texte.
- [ ] Rouge et orange inchangés ; aucune nouvelle alerte.
- [ ] Moteurs annoncés 5 pouces : tous les « ok » gardés. Hélice dans la taille du moteur : résultat inchangé.
- [ ] Moteur avec un essai utilisable, ou sans taille : selon la réponse au point 3, testé.
- [ ] Vérifié par un test sur tout le catalogue, toutes tailles d'hélice ; comptes avant et après dans cette fiche.
- [ ] Diamètres dans `parametres.ts` ; `docs/besoins.md` et `docs/sources.md` à jour.

## Où regarder
`src/domaine/calcul/courant-prudent.ts` (cas « aucun essai retenu »), `refuserOk` dans `src/domaine/compatibilite/electrique.ts`, `classes` dans `src/domaine/modele/piece.ts`.
