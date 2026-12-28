# 048 — Hélices de vol 3D

- Taille : S — Écran : petit ajout (fiche et formulaire d'une hélice) — US : CAT-1, CAL-3, CAL-4, CAL-5
- Dépend de : 041-6, 014 (formulaire). **Pas en même temps que le 041-14b** : mêmes fichiers de calcul.
- Statut : **terminé** (2026-12-26), revue + QA verte, validé par le porteur — **Non vérifié sur appareil**
- Porteur : rien à trancher. Règles et textes [P], à faire relire par un pilote expérimenté avant la publication. **2026-12-28 (069)** : une hélice 3D comparée seulement à une hélice 3D, accepté ; suites sans essai 3D : sans objet pour un pilote, jamais OK.

## But
Proposer les hélices de vol 3D sans leur attribuer la poussée mesurée avec une hélice classique.

## Pourquoi
Une hélice de vol 3D est faite pour pousser dans les deux sens. Son profil est différent, donc un essai fait avec une hélice classique de mêmes dimensions ne vaut pas pour elle. Elle pousse sans doute moins, mais aucune mesure trouvée ne le chiffre : aucune correction à appliquer, donc « donnée manquante ». [P]

## Règles [P]
1. **Champ `profil_3d`** : `true` ou absent (absent = classique). Sur la pièce hélice et sur l'hélice d'un tableau d'essai (`poussee[].helice`). Rangé dans les caractéristiques (JSON) : ni migration, ni changement du format de sauvegarde.
2. **Jamais déduit par l'appli.** Il est rempli d'après la page du fabricant ; seule exception, la 513D-3, avec sa remarque.
3. **Une hélice ne se compare qu'à un essai de même profil**, dans les deux sens. Les limites habituelles (diamètre, pas, pales, S) s'appliquent ensuite.
4. **Hélice 3D sans essai 3D utilisable** :

| Sujet | Résultat |
|---|---|
| Poussée, poussée/poids | « donnée manquante » ; la poussée saisie par le pilote reste possible |
| Temps de vol | repli, « très approximative », marges habituelles du repli ; texte `cal.temps_vol.repli` |
| Contrôles 4 et 8 (courant) | alerte possible, jamais « ok » : `cal.helice.non_comparable_3d` |
| Châssis, KV, poids, prix | inchangés |

5. **Contrôles 4 et 8, en détail**
   - Un essai d'un autre profil compte comme un essai avec une autre hélice : il peut relever le courant de la fiche, jamais donner un « ok » à lui seul.
   - Le calcul prudent (BUG-007) n'utilise que les essais de même profil. Hélice 3D et aucun essai 3D retenu, ou moteur sans aucun essai : pas de « ok ».
   - Hélice classique et essais seulement 3D : comme un moteur sans essai.
   - Les refus déjà prévus passent avant (S inconnu, hélice à choisir, courant incertain). Une dimension manquante passe **après** la règle 3D : la remplir ne suffirait pas.
6. **`cal.poussee.manquante_3d`** seulement si un essai du moteur aurait servi sans la règle 3. Sinon : `cal.poussee.manquante`. Hélice classique et essai 3D : `cal.poussee.manquante`.

## Pièces à ajouter
Valeurs lues et contrôlées au 041-6 (section « Hélices de vol 3D ») :

| Pièce | Classe | Poids (g) | Diamètre (po) | Pas (po) | Pales |
|---|---|---|---|---|---|
| [Gemfan 353D](https://www.gfprops.com/products/gemfan353dprops.html) | `3.5po` | 2,4 | 3,5 | 2,5 | 3 |
| [Gemfan 493D](https://www.gfprops.com/products/gemfan493dpropellersforsmall-sizeddual-rotorfreestyleracingdrones.html) | `5po` | 4,4 | 4,9 | 3,2 | 3 |
| [Gemfan 513D-3](https://www.gfprops.com/products/gemfan-513d3.html) | `5po` | 4,4 | 5,1 | 3,5 | 3 |
| [HQProp 3D 5x3.5x3](https://hqprop.com/hqprop-3d-5x35x3-grey-2cw2ccw-poly-carbonate-p0282.html) | `5po` | 4,77 | 5 | 3,5 | 3 |

- `profil_3d: true` sur les quatre. Vérifiées le 2026-12-25.
- 353D, 493D et HQProp : « 3D » est écrit sur la page [F].
- 513D-3 [P], remarque : « Vol 3D d'après le nom, non écrit sur la page. »
- Aucune réserve affichée. La Gemfan D90S-5 reste classique : sa page ne l'annonce pas comme 3D.

## Textes

| Clé | Texte |
|---|---|
| `cal.poussee.manquante_3d` | Poussée inconnue : ton hélice est faite pour le vol 3D, et les essais de ce moteur utilisent des hélices classiques. Si tu trouves un essai avec ton hélice et ta tension, tu peux saisir la poussée à plein gaz d'un seul moteur. |
| `cal.helice.non_comparable_3d` | Contrôle non vérifié : ton hélice est faite pour le vol 3D. L'appli ne peut pas dire si elle demande plus de courant que l'hélice classique qui a servi à mesurer ton moteur. |
| `cat.champ.profil_3d` | Hélice de vol 3D |
| `cat.champ.profil_3d.aide` | Faite pour pousser dans les deux sens, pour voler sur le dos. Coche seulement si le fabricant le dit. |

Si `cat.champ.profil_3d` ne peut pas être à la fois un texte et un groupe dans `fr.json`, garder les textes et suivre l'usage du fichier pour les clés.

## Critères d'acceptation

### Vérifiés par des tests
- [x] Même moteur, même S, hélice de mêmes dimensions que l'essai : poussée « exacte » en classique, « manquante » avec `cal.poussee.manquante_3d` en 3D.
- [x] Essai 3D et hélice 3D identiques : « exacte ». Un peu différentes, dans les limites : « approchée ».
- [x] Essai 3D seul et hélice classique : « manquante », `cal.poussee.manquante`.
- [x] Hélice 3D trop différente de tous les essais, même sans la règle 3D : `cal.poussee.manquante`.
- [x] Hélice 3D et poussée saisie : « saisie », rapport calculé.
- [x] Hélice 3D sans essai 3D : temps de vol égal au repli, « très approximative ».
- [x] Hélice 3D sans essai 3D, ESC et batterie très larges : contrôles 4 et 8 « non vérifiés », `cal.helice.non_comparable_3d`. Même résultat pour un moteur sans aucun essai, et si le pas de l'hélice manque.
- [x] Même build, ESC sous le courant du moteur : l'alerte rouge reste. Batterie trop faible : l'alerte orange reste.
- [x] Essai 3D exact et ESC assez large : « ok » possible.
- [x] Hélices classiques : aucun résultat ne change sur le catalogue d'avant.
- [x] `profil_3d: false` ou un champ mal écrit : refusés dans le catalogue.
- [x] Les quatre pièces sont au catalogue, avec les valeurs ci-dessus ; contrôle du catalogue vert.
- [x] Hélice ajoutée ou corrigée par le pilote : la case se coche, se décoche, et se retrouve après fermeture, puis après export et import.
- [x] Case lue « cochée » ou « non cochée » ; zones tactiles ≥ 48 × 48 ; aucun texte en dur ; `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Fiche de la 353D et formulaire d'une hélice, nuit et terrain : captures pour le porteur.

## Technique
- Schéma : `src/catalogue/schema.ts`, `z.literal(true).optional()` aux deux endroits.
- Calcul : `poussee.ts` (choix du tableau), `courant-max.ts` (comparaison des hélices), `courant-prudent.ts`, et `refuserOk` dans `compatibilite/electrique.ts`.
- Mettre à jour `docs/besoins.md` (poussée approchée, contrôles 4 et 8) et `docs/catalogue.md` (quand remplir le champ). La ligne [P] de `docs/sources.md` est écrite.

## Hors périmètre
Réglages de l'ESC pour le vol 3D, estimation d'une poussée 3D, filtre « vol 3D » dans le catalogue, autres hélices 3D.

## Réalisation (2026-12-25)

**Fait** : règles 1 à 6, quatre hélices au catalogue (130 au total), case à cocher dans le formulaire d'une hélice, ligne dans sa fiche. `versionCatalogue` inchangé, aucune bibliothèque, aucune migration.

| Partie | Fichiers |
|---|---|
| Schéma et types | `src/catalogue/schema.ts`, `src/domaine/modele/piece.ts` |
| Calcul | `src/domaine/calcul/profil-helice.ts` (nouveau : comparaison des profils), `poussee.ts`, `courant-max.ts`, `courant-prudent.ts`, `src/domaine/compatibilite/electrique.ts` |
| Écran | `src/ui/catalogue/caracteristiques.ts`, `FichePiece.tsx`, `src/ui/pieces/saisie.ts`, `SaisieLigne.tsx`, `Formulaire.tsx`, `src/i18n/fr.json` |
| Correction et sauvegarde | `src/pieces/correction.ts`, `src/sauvegarde/format.ts` |
| Tests | `tests/domaine/helices-vol-3d.test.ts`, `tests/ui/helices-vol-3d.test.tsx`, et six fichiers complétés (`docs/tests.md`) |

**Aucun autre résultat ne change.** Ancien et nouveau code comparés sur le catalogue d'avant : 87 moteurs × 126 hélices × 7 nombres d'éléments × 4 couples ESC et batterie. 613 872 résultats (poussée, temps de vol, courant maximal, courant prudent, les 8 contrôles) : aucun écart. Les 126 hélices d'avant sont inchangées dans `helice.json`. Script non gardé : il a besoin de l'ancien code.

### Points d'attention pour la revue
- **Deux textes à valider par le PO** : `commun.oui` « Oui » et `commun.non` « Non ». La fiche affiche « Hélice de vol 3D : Oui », et après une correction « Non », avec « Catalogue : Oui ». La fiche du ticket ne prévoyait pas de valeur. Une hélice classique n'a pas de ligne.
- **Case décochée sur une hélice 3D du catalogue** : dans le formulaire, un champ vidé reprend la valeur du catalogue, donc décocher n'aurait rien fait. La correction garde `profil_3d: false`, et la pièce obtenue n'a plus le champ. `false` reste refusé au catalogue et dans une pièce ajoutée ; l'import d'une sauvegarde l'accepte seulement dans une correction d'hélice. Le format de la sauvegarde et son numéro ne changent pas.
- **Case toujours visible** dans le formulaire, sans « Ajouter » à toucher d'abord.
- **Fiche valable pour le S du build (BUG-008)** : les essais d'un autre profil n'y comptent plus. Sans cela, un essai 3D en 6S aurait permis un « ok » à une hélice classique, sur un moteur essayé seulement en 4S avec des classiques. Conséquence pour une hélice 3D et des essais classiques à moins de S : le refus dit « vol 3D » plutôt que « courant incertain ».
- **Hors périmètre, corrigé pour partir au vert** : trois appels `ouvrir` devenus `ouvrirEcran` dans `tests/ui/catalogue.test.tsx`. La réunion du 014 et du 041-11 les avait laissés ; les types et trois tests échouaient avant ce ticket.

### Comment tester
Catalogue, Hélices, « 353D (vol 3D) » : la ligne « Hélice de vol 3D » est là. « Corriger cette pièce » montre la case. Même case en ajoutant une hélice.

### Vérifications
Types, lint et export Android + iOS : verts. `expo-doctor` : 20/20. `npm test` : 94 suites, 4 442 tests verts.

**Non vérifié sur appareil** : captures de la fiche 353D et du formulaire, nuit et terrain, à faire avant la PR.

## Revue + QA (2026-12-25)

**Verdict : vert.** Commit relu : 226ba07, réuni avec `develop` (020a compris).

| Contrôle | Résultat |
|---|---|
| Tests | 96 suites, 4 548 tests verts, dont 3 ajoutés par la QA |
| Types, lint | verts |
| Export Android + iOS, `expo-doctor` | verts ; lancés avant l'ajout des 3 tests, le code n'a pas changé depuis |
| Comparaison avant / après, refaite par la QA | 87 moteurs × 126 hélices × 6 nombres d'éléments × 4 couples ESC et batterie : 263 088 builds, aucun écart (poussée, rapport, temps dans deux styles, courant maximal, 8 contrôles) |
| Quatre hélices 3D sur ces mêmes builds | 8 352 builds : aucune poussée, aucun rapport, aucun « ok » aux contrôles 4 et 8 ; temps « très approximative » ou manquant |
| Pièces | les quatre hélices sont conformes au tableau de cette fiche et au 041-6 |
| Textes | les quatre textes sont ceux du PO, mot pour mot |
| Sauvegarde | fichier de version 1 toujours lu ; `false` accepté seulement dans la correction d'une hélice |

**Tests ajoutés** : 200 moteurs tirés au hasard (sans essai 3D : ni poussée ni « ok » ; mêmes essais passés en 3D : poussée et courant de l'hélice classique) ; profil dans une sauvegarde de version 1, accepté ou refusé selon la pièce.

**Contre-épreuves**, code rétabli après chacune :

| Code cassé | Tests en échec |
|---|---|
| `poussee.ts` : profil ignoré | 8 |
| `courant-max.ts` : essais d'un autre profil comptés (BUG-008) | 1 |
| `courant-prudent.ts` : sans le refus 3D | 7 |
| `format.ts` : `false` refusé dans une correction | 2 |
| `correction.ts` : `false` laissé dans la pièce | 2 |

**Règle du BUG-008** : le changement est juste. Il ne retire un « ok » ou n'en permet un que si le moteur a un essai 3D, ou si l'hélice est 3D ; aucun moteur du catalogue n'a d'essai 3D aujourd'hui.

**Captures** (version web, nuit et terrain, 412 et 320 de large, et 320 avec police × 2) : fiche de la 353D, fiche corrigée, formulaires de correction et d'ajout. Aucun débordement mesuré ; ligne de la case haute de 56 au moins.

**Remarques** : aucune bloquante ni importante.
- Mineur, pour le PO : « Oui » et « Non » (`commun.oui`, `commun.non`) ne sont pas encore validés.

**Non vérifié** : essai sur le Galaxy S25 Ultra, lecture par TalkBack, CI. Les pages des fabricants n'ont pas été relues pendant cette passe : valeurs comparées au relevé du 041-6.
