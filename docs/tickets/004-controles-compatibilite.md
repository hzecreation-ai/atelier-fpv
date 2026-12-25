# 004 — Moteur : les 8 contrôles de compatibilité

- Taille : M — Écran : non
- US : CAL-5 (partie calcul). Dépend de : 002, 034. Débloque : 017.
- Branche : `feature/004-controles-compatibilite`
- Statut : **terminé** (2026-12-25), revue + QA verte ; P1 et P2 tranchés par le PO puis codés dans le 038
- Réalisé en local sans dépôt distant, sur décision du porteur du 2026-12-25 ; CI non exécutée.

## But
Dire au pilote, avant l'achat, quelles pièces de son build risquent de ne pas aller ensemble, sans jamais écrire « OK » quand une donnée manque ni l'empêcher d'enregistrer.

## Critères d'acceptation
1. `controlerCompatibilite(build)` rend toujours les 8 contrôles de CAL-5, chacun rouge, orange, non vérifié ou ok, avec une clé de message et ses valeurs.
2. Résultat trié rouge, orange, non vérifié, ok, puis dans l'ordre de CAL-5. Purement informatif : rien ne bloque l'enregistrement.
3. Tous les seuils et niveaux sont dans `parametres.ts`, avec leur origine.
4. Contrôles 3 et 5 sur les pièces physiques, 4 et 7 sur la pièce qui assure le rôle (ADR 0011).
5. Exemples du PO (ticket 005) pour les contrôles 1 et 7 repris en tests.
6. Donnée absente, `NaN`, négative ou d'un mauvais type : « non vérifié », donnée citée ; jamais « ok » ni alerte inventée.
7. Textes du PO repris mot pour mot, vérifiés par un test ; les autres sont listés ici, à relire.
8. Pour chaque contrôle : cas ok, chaque niveau, limite exacte des deux côtés, chaque donnée manquante. Un build complet du vrai catalogue. Couverture de `src/domaine` ≥ 95 %.

## Réalisation (2026-12-25)

### Fichiers
- `src/domaine/compatibilite/` : `controler.ts` (`controlerCompatibilite`), `mecanique.ts` (1, 2, 3, 7), `electrique.ts` (4, 5, 6, 8), `resultat.ts` (types et outils), et leurs tests.
- `src/domaine/calcul/courant-max.ts` : courant maximal d'un moteur (H3).
- `src/domaine/parametres.ts` et `src/i18n/fr.json` : ajouts en fin de fichier et en fin de bloc `cal`.
- `src/i18n/messages.ts` : `traduireMessage(t, message)`, pour l'écran 017.
- Tests : `tests/jeux/compatibilite.ts`, `tests/domaine/compatibilite-catalogue.test.ts`, `tests/i18n/textes-compatibilite.test.ts`.
- `docs/tests.md`, `docs/sources.md` (registre des règles).

### Règles appliquées
| # | Contrôle | Rouge | Orange | OK |
|---|---|---|---|---|
| 1 | Hélice / châssis, maximum annoncé | > + 3 % | jusqu'à + 3 % | ≤ maximum |
| 1 | Hélice / châssis, taille conseillée | > + 10 % | > + 3 % et jusqu'à + 10 % (jusqu'à + 3 % : non vérifié) | ≤ taille conseillée |
| 2 | Entraxe moteur | à plus de 0,5 mm de tous ceux du châssis | à 0,5 mm au plus, ou 16 × 19 sur 16 et 19 carrés | égal à l'un d'eux |
| 3 | Entraxe FC et ESC (VTX : simple remarque) | à plus de 0,5 mm de tous ceux du châssis | FC et ESC à plus de 0,5 mm l'un de l'autre | à 0,5 mm au plus d'un entraxe du châssis |
| 4 | Courant continu ESC / moteur | < 100 % | de 100 % à moins de 120 % | ≥ 120 % |
| 5 | S / ESC, FC, VTX, moteur | hors plage annoncée en S ; en volts, tension nominale (3,7 V) hors plage | VTX séparé hors plage ; moteur sous son minimum ; en volts, seule la pleine charge (4,2 V) ou la fin de vol (3,5 V) sort | dans la plage (remarque si seule une LiHV pleine, 4,35 V, dépasse) |
| 6 | KV | > haut de la plage + 25 % (valeurs du §7 bis) | > haut de la plage | ≤ haut de la plage |
| 7 | Caméra / châssis | plus large de plus de 1 mm | plus étroite, ou plus large de 1 mm au plus | format accepté |
| 8 | Capacité × C / 4 × courant moteur | – | inférieure | égale ou supérieure |

### Choix faits
- **Courant moteur (4 et 8)** : tableau de poussée seulement si l'hélice (diamètre, pas, pales) et le S sont **identiques** ; sinon la fiche, avec `cal.esc.source_fiche` en complément. Un tableau d'hélice proche n'est pas utilisé.
- **Plusieurs pièces en cause (3 et 5)** : la plus grave dans `message`, les autres dans `complements`. `manquants` peut être rempli même avec une alerte.
- **Plage de S** : pour chaque borne, le S annoncé l'emporte sur les volts. Une seule borne publiée suffit si elle est égale au S de la batterie (XING2 : « max 6S », batterie 6S) ; sinon non vérifié.
- **Liste du châssis en partie illisible** : ok si une valeur lisible convient, sinon non vérifié.
- **Maximum d'hélice illisible** : non vérifié, la taille conseillée ne le remplace pas.
- **KV** : diamètre des whoops arrondi au mm entier avant de choisir la ligne (35 mm = 1,38 pouce au catalogue).
- L'alimentation de la **caméra** (volts) n'est pas contrôlée : CAL-5 n° 5 ne cite que l'ESC, le FC, le VTX et le moteur.

### À trancher par le PO
1. **Entraxes** : égalité stricte. Un pilote qui saisit « 30 × 30 » pour 30,5 × 30,5 aura un rouge. Proposition : tolérance de 0,5 mm (`TOLERANCE_ENTRAXE_MM`).
2. **VTX dans le contrôle 3** : CAL-5 ne cite que FC et ESC. Choix fait : orange s'il est différent, et non vérifié si son entraxe n'est pas publié, donc souvent. Autre possibilité : ignorer un VTX sans entraxe.
3. **Plage en volts (contrôle 5)** : valeurs 3,5 / 3,7 / 4,2 V par élément, et orange ou rouge comme ci-dessus. Une LiHV pleine (4,35 V) n'est pas distinguée : le type de batterie n'est pas dans le modèle.
4. **VTX alimenté par une sortie régulée** : rouge si le S est hors plage, avec un complément qui le rappelle. Orange serait-il plus juste ?
5. **S minimum non publié** (fréquent pour les moteurs) : non vérifié si la batterie a moins d'éléments que le maximum. Faut-il l'accepter comme ok ?
6. **Contrôle 8** : orange seulement, même très en dessous. Faut-il un seuil rouge ?
7. **Tableau de poussée d'une hélice proche** (limites de 4 % et 15 %) : l'utiliser pour le courant quand la fiche ne donne rien ?
8. **FC et ESC d'entraxes différents**, tous deux acceptés par le châssis : ok aujourd'hui, car CAL-5 compare chaque carte au châssis, pas les cartes entre elles.

### Textes à relire par le PO
Écrits par le développeur. `cal.camera.non_verifie` vient du design D1 §8, sans changement.

| Clé | Texte |
|---|---|
| `cal.helice.ok` | Tes hélices ({{helice, number}} pouces) ne dépassent pas la taille annoncée pour ce châssis ({{chassis, number}} pouces). |
| `cal.entraxe_moteur.ok` | Les trous de tes moteurs ({{moteur}}) correspondent à un entraxe annoncé pour les bras de ce châssis. |
| `cal.entraxe_moteur.different` | Les trous de tes moteurs ({{moteur}}) ne correspondent pas aux bras de ce châssis ({{chassis}}). Tu risques de ne pas pouvoir les visser. Choisis des moteurs ou un châssis avec le même entraxe, ou vérifie les deux fiches. |
| `cal.entraxe_moteur.non_verifie` | Donnée manquante : entraxe des trous du moteur ou des bras du châssis. Contrôle non vérifié. |
| `cal.entraxe_pile.ok` | Les trous de tes cartes correspondent à un entraxe annoncé pour ce châssis. |
| `cal.entraxe_pile.different` | Les trous de « {{piece}} » ({{entraxe}}) ne correspondent pas aux fixations de ce châssis ({{chassis}}). Tu risques de ne pas pouvoir la visser. Choisis une carte ou un châssis avec le même entraxe, ou vérifie s'il existe un adaptateur. |
| `cal.entraxe_pile.vtx_different` | Les trous du VTX « {{piece}} » ({{entraxe}}) ne correspondent pas aux fixations de ce châssis ({{chassis}}). Il faudra sans doute le fixer autrement : vérifie qu'il a sa place. |
| `cal.entraxe_pile.non_verifie` | Donnée manquante : entraxe des cartes ou des fixations du châssis. Contrôle non vérifié. |
| `cal.esc.ok` | Le courant continu de l'ESC ({{esc, number}} A) laisse au moins 20 % de marge au-dessus du courant maximal du moteur ({{moteur, number}} A). |
| `cal.esc.non_verifie` | Donnée manquante : courant continu de l'ESC ou courant maximal du moteur. Contrôle non vérifié. |
| `cal.elements.ok` | D'après les fiches, l'ESC, le FC, le VTX et les moteurs acceptent une batterie {{s}}S. |
| `cal.elements.trop` | Ta batterie {{s}}S dépasse ce que « {{piece}} » accepte ({{plage}}). Risque de surchauffe ou de casse. Choisis une batterie avec moins d'éléments ou une autre pièce. |
| `cal.elements.pas_assez` | Ta batterie {{s}}S est en dessous de ce que « {{piece}} » accepte ({{plage}}). Cette pièce risque de ne pas démarrer ou de mal fonctionner. Choisis une batterie avec plus d'éléments ou une autre pièce. |
| `cal.elements.limite` | Pleine ou en fin de vol, ta batterie {{s}}S sort un peu de ce que « {{piece}} » accepte ({{plage}}). Vérifie sur la fiche du fabricant que cette pièce est prévue pour une batterie {{s}}S. |
| `cal.elements.vtx_regule` | Si ton VTX est alimenté par une sortie régulée du FC, et non par la batterie, compare plutôt sa plage à la tension de cette sortie. |
| `cal.elements.non_verifie` | Donnée manquante : nombre d'éléments de la batterie, ou nombre accepté par l'ESC, le FC, le VTX ou les moteurs. Contrôle non vérifié. |
| `cal.kv.ok` | Le KV de tes moteurs ne dépasse pas le repère courant pour des hélices de {{taille}} en {{s}}S ({{min, number}}–{{max, number}} KV). |
| `cal.kv.donnee_manquante` | Donnée manquante : KV du moteur, diamètre de l'hélice ou nombre d'éléments de la batterie. Contrôle non vérifié. |
| `cal.camera.ok` | Le châssis est annoncé pour une caméra {{camera}}. |
| `cal.decharge.ok` | Ta batterie annonce environ {{batterie_a, number}} A ({{capacite_mah, number}} mAh × {{c, number}}C), au moins autant que le courant maximal estimé des {{nombre}} moteurs ({{moteurs_a, number}} A). |
| `cal.decharge.insuffisante` | Ta batterie annonce environ {{batterie_a, number}} A ({{capacite_mah, number}} mAh × {{c, number}}C), moins que le courant maximal estimé des {{nombre}} moteurs ({{moteurs_a, number}} A). À plein gaz, elle risque de chauffer, de s'user plus vite et de gonfler. Choisis une batterie avec plus de capacité ou un C plus élevé, et suis les consignes du fabricant. |
| `cal.decharge.non_verifie` | Donnée manquante : capacité ou C de la batterie, ou courant maximal du moteur. Contrôle non vérifié. |
| `cal.entraxe` | {{largeur_mm, number}} × {{longueur_mm, number}} mm |
| `cal.taille_helice.*` | `mm` {{taille, number}} mm ; `po` {{taille, number}} pouces |
| `cal.plage.*` | `s` {{min}}S à {{max}}S ; `s_seule` {{valeur}}S seulement ; `s_min` à partir de {{min}}S ; `s_max` jusqu'à {{max}}S ; `v` {{min, number}} à {{max, number}} V ; `v_seule` {{valeur, number}} V seulement ; `v_min` à partir de {{min, number}} V ; `v_max` jusqu'à {{max, number}} V |
| `cal.donnee.*` | `piece` pièce non choisie ; `taille_helice` taille d'hélice acceptée ; `diametre_po` diamètre de l'hélice ; `entraxe_moteur_mm` entraxe des trous moteur ; `entraxes_pile_mm` entraxe de la pile FC/ESC ; `entraxe_mm` entraxe des trous de fixation ; `courant_continu_a` courant continu de l'ESC ; `courant_max_a` courant maximal du moteur ; `s` nombre d'éléments (S) ; `plage_s` nombre d'éléments accepté (S) ; `kv` KV ; `format` taille de la caméra ; `formats_camera` taille de caméra acceptée ; `capacite_mah` capacité (mAh) ; `c` C |

### Réponses du PO (2026-12-25)

Elles remplacent les questions, le tableau des textes et les règles ci-dessus quand ils diffèrent. Règles et textes nouveaux aussi dans `docs/besoins.md` (CAL-5). Seuils et niveaux : choix du projet [P], sauf mention [F].

**1. Entraxes : tolérance de 0,5 mm sur chaque dimension, limite comprise.**
- **FC et ESC (contrôle 3)** : jusqu'à 0,5 mm d'écart → ok. « 30 × 30 » est l'écriture courante de 30,5 × 30,5. Les entraxes courants de cartes sont 30,5, 25,5 et 20 mm [F] : aucun risque de les confondre.
- **Moteur (contrôle 2)** : égalité → ok ; écart de 0,5 mm au plus → **orange** `cal.entraxe_moteur.proche`, pas ok, car sur les petits moteurs quelques dixièmes comptent ; au-delà → rouge.
- **Moteur 16 × 19 sur un châssis qui annonce 16 × 16 et 19 × 19** : orange `cal.entraxe_moteur.proche`, pas rouge. Chaque dimension existe sur le châssis, le montage est probable sans être annoncé. Règle : chaque dimension du moteur est celle d'un entraxe carré du châssis.

**2. VTX : il sort du calcul du niveau.** CAL-5 ne parle que du FC et de l'ESC, et un VTX se fixe souvent ailleurs. Sans entraxe publié : rien, pas de « non vérifié ». Entraxe publié et différent (plus de 0,5 mm) : `cal.entraxe_pile.vtx_different` en complément, sans changer le niveau. `NIVEAUX_COMPATIBILITE.entraxe_vtx` disparaît.

**3. Volts : 3,5 / 3,7 / 4,2 V par élément et niveaux confirmés.** 3,7 V est la tension nominale [F]. Beaucoup de fiches écrivent une plage en tension nominale : un rouge dès la pleine charge serait souvent faux. **LiHV** (4,35 V par élément une fois pleine [F]) : le type de batterie étant inconnu, le niveau ne change pas, mais si 4,2 × S tient dans la plage et 4,35 × S la dépasse, ajouter le complément `cal.elements.lihv`.

**4. VTX hors plage : orange**, que la plage soit en S ou en volts, trop haut comme trop bas. En 6S, il est souvent alimenté par une sortie régulée du FC [F] : un rouge serait souvent faux. Textes dédiés `cal.elements.vtx_trop` et `cal.elements.vtx_pas_assez`, qui disent le risque en branchement direct. `cal.elements.vtx_regule` ne sert plus qu'en complément de `cal.elements.limite`. Un VTX intégré au FC suit la plage de la carte, donc rouge.

**5. S minimum non publié.**
- **Moteur** : ok si le maximum est respecté. Un moteur n'a pas de minimum de fonctionnement : cette donnée ne manque pas.
- **Moteur, batterie sous le minimum publié** : **orange** `cal.elements.moteur_pas_assez` et non rouge. Rien ne casse, il pousse moins.
- **ESC, FC, VTX** : reste « non vérifié » ; sous leur minimum, ils peuvent ne pas démarrer.
- Maximum inconnu : reste « non vérifié » pour toutes les pièces, sauf si le minimum est égal au S de la batterie.

**6. Contrôle 8 : orange seulement, confirmé.** Le plein gaz des quatre moteurs ne dure pas, et un build Li-ion longue distance serait rouge à tort. À l'inverse, le C annoncé est souvent exagéré [F] : le texte ok le dit.

**7. Hélice proche : non.** Le courant change fortement avec le diamètre ; une hélice à 4 % près peut consommer toute la marge de 20 %. Rien sur la fiche → « non vérifié ». Rien à changer.

**8. FC et ESC d'entraxes différents : orange** `cal.entraxe_pile.cartes_differentes`, même si le châssis accepte les deux ou n'annonce rien. Deux cartes aux trous différents ne s'empilent pas sans adaptateur. Seulement si le FC et l'ESC sont deux cartes séparées, d'entraxes connus, à plus de 0,5 mm d'écart, et si aucune n'est déjà rouge.

#### Exemples à reprendre en tests
| # | Cas | Attendu |
|---|---|---|
| 3 | FC et ESC 30 × 30, châssis 30,5 × 30,5 | ok |
| 3 | FC et ESC 25,5 × 25,5, châssis 26 × 26 | ok (limite) |
| 3 | FC et ESC 25,5 × 25,5, châssis 26,1 × 26,1 | rouge |
| 3 | FC et ESC 20 × 20, châssis 30,5 × 30,5 | rouge |
| 3 | FC 20 × 20, ESC 30,5 × 30,5, châssis acceptant les deux | orange `cartes_differentes` |
| 3 | FC 20 × 20, ESC 30,5 × 30,5, châssis 30,5 seulement | rouge pour le FC, sans `cartes_differentes` |
| 3 | FC 20 × 20, ESC 30,5 × 30,5, châssis sans entraxe | orange `cartes_differentes`, donnée du châssis dans `manquants` |
| 3 | FC et ESC 30,5, VTX sans entraxe | ok, rien dans `manquants` |
| 3 | FC et ESC 30,5, VTX 25,5, châssis 30,5 | ok, complément `vtx_different` |
| 2 | moteur 16 × 16, châssis 16 × 16 | ok |
| 2 | moteur 16 × 16, châssis 16,5 × 16,5 | orange `proche` |
| 2 | moteur 16 × 16, châssis 16,6 × 16,6 | rouge |
| 2 | moteur 16 × 19, châssis 16 × 16 et 19 × 19 | orange `proche` |
| 2 | moteur 16 × 19, châssis 16 × 16 seulement | rouge |
| 5 | 6S, ESC 6 à 25,2 V | ok, complément `lihv` (26,1 V) |
| 5 | 6S, ESC 6 à 26,1 V | ok, sans complément |
| 5 | 6S, ESC 6 à 24 V | orange `limite` (25,2 V) |
| 5 | 6S, ESC 6 à 22 V | rouge (22,2 V) |
| 5 | 6S, VTX 7 à 13 V | orange `vtx_trop` |
| 5 | 6S, VTX 2S à 4S | orange `vtx_trop` |
| 5 | 1S, VTX 7 à 26 V | orange `vtx_pas_assez` |
| 5 | 4S, moteur « max 6S » sans minimum, autres pièces 3S à 6S | ok |
| 5 | 4S, moteur 6S seulement, autres pièces 3S à 6S | orange `moteur_pas_assez` |
| 5 | 6S, moteur 3S à 4S | rouge |
| 5 | 4S, ESC « max 6S » sans minimum | non vérifié |
| 8 | 3000 mAh × 10C = 30 A, 4 × 35 A = 140 A | orange |

#### 9. Textes exacts
**Gardés sans changement** : tous ceux du tableau « Textes à relire par le PO » qui ne figurent pas ci-dessous.

| Clé | | Texte exact |
|---|---|---|
| `cal.entraxe_moteur.proche` | nouveau | Les trous de tes moteurs ({{moteur}}) sont proches de ceux annoncés pour ce châssis ({{chassis}}), mais pas identiques. Tu risques de ne pas pouvoir les visser : vérifie les deux fiches. |
| `cal.entraxe_pile.ok` | corrigé | Les trous du FC et de l'ESC correspondent à ce que le châssis annonce. |
| `cal.entraxe_pile.cartes_differentes` | nouveau | Ton FC ({{fc}}) et ton ESC ({{esc}}) n'ont pas le même entraxe. Ils risquent de ne pas s'empiler sans adaptateur. Vérifie que le châssis a une place pour chacun. |
| `cal.entraxe_pile.vtx_different` | corrigé | Les trous du VTX « {{piece}} » ({{entraxe}}) ne correspondent pas aux fixations annoncées pour ce châssis ({{chassis}}). Il se fixe peut-être ailleurs : vérifie qu'il a sa place. |
| `cal.entraxe_pile.non_verifie` | corrigé | Donnée manquante : entraxe du FC, de l'ESC ou des fixations du châssis. Contrôle non vérifié. |
| `cal.elements.limite` | corrigé | Pleine ou en fin de vol, ta batterie {{s}}S sort un peu de ce que « {{piece}} » accepte ({{plage}}). Cette pièce risque de s'abîmer ou de s'éteindre. Vérifie sur la fiche du fabricant qu'elle est prévue pour une batterie {{s}}S. |
| `cal.elements.vtx_trop` | nouveau | Ta batterie {{s}}S dépasse ce que le VTX « {{piece}} » accepte ({{plage}}). Branché directement sur la batterie, il risque de casser. Alimente-le par une sortie régulée du FC dont la tension lui convient, ou choisis un autre VTX. |
| `cal.elements.vtx_pas_assez` | nouveau | Ta batterie {{s}}S est en dessous de ce que le VTX « {{piece}} » accepte ({{plage}}). Branché directement sur la batterie, il risque de ne pas démarrer ou de s'éteindre en vol. Vérifie comment l'alimenter, ou choisis un autre VTX. |
| `cal.elements.moteur_pas_assez` | nouveau | Ta batterie {{s}}S est en dessous de ce qui est annoncé pour « {{piece}} » ({{plage}}). Tes moteurs tourneront moins vite et pousseront moins. Vérifie le rapport poussée/poids, ou choisis une batterie avec plus d'éléments. |
| `cal.elements.lihv` | nouveau, complément | Si ta batterie est une LiHV chargée à 4,35 V par élément, elle dépasse un peu ce que « {{piece}} » accepte ({{plage}}). Vérifie sur la fiche du fabricant que cette pièce est prévue pour une LiHV. |
| `cal.decharge.ok` | corrigé | Ta batterie annonce environ {{batterie_a, number}} A ({{capacite_mah, number}} mAh × {{c, number}}C), au moins autant que le courant maximal estimé des {{nombre}} moteurs ({{moteurs_a, number}} A). Le C annoncé est souvent optimiste : garde de la marge. |
| `cal.donnee.c` | corrigé | taux de décharge (C) |

Pour le 017, titres qui manquent au design D1 §8 : `cal.sujet.helice` « Taille des hélices » ; `cal.sujet.entraxe_moteur` « Fixation des moteurs » ; `cal.sujet.entraxe_pile` « Fixation du FC et de l'ESC » ; `cal.sujet.elements` « Tension de la batterie » ; `cal.sujet.decharge` « Courant de la batterie ». Un complément sur un contrôle ok doit rester visible sans déplier la ligne des contrôles OK.

### Réponses du PO appliquées (2026-12-25)
- Règles 1 à 8 dans `mecanique.ts`, `electrique.ts` et `parametres.ts` ; tableau « Règles appliquées » mis à jour. Les 26 exemples tombent juste, sans ajustement.
- Les 12 textes sont recopiés par script depuis cette fiche, et un test les y compare.
- Une seule tension nominale, `TENSION_NOMINALE_ELEMENT_V` (003) ; les autres tensions sont dans `TENSIONS_ELEMENT_V`.
- Lectures retenues là où la réponse ne dit rien :
  - la remarque LiHV ne s'affiche pas si la pièce annonce un maximum en S, car le S l'emporte sur les volts ;
  - 16 × 19 sur 16 × 16 et 19 × 19 : chaque dimension doit être **exactement** celle d'un entraxe carré, sans tolérance ;
  - liste d'entraxes du châssis en partie illisible : un moteur « proche » reste non vérifié ; un VTX n'a pas de remarque ;
  - S minimum d'un moteur illisible (`NaN`, négatif), et non absent : non vérifié.

### Comment tester
`npx jest src/domaine/compatibilite src/domaine/calcul/courant-max tests/domaine/compatibilite tests/i18n`

### Résultats après les réponses du PO (2026-12-25, Windows)
- `npm run verifier` : passe entièrement. Types et lint 0 erreur, **45 suites, 1301 tests verts**, 10 désactivés (BUG-002 et BUG-003, hors de ce ticket), expo-doctor 20/20.
- Couverture de `src/domaine` : 100 % des lignes ; `compatibilite` 99,59 % des branches.
- Contre-épreuves : 12 modifications du code. 10 détectées ; le retrait de `sansBruit` a demandé un cas de test en plus (15,6 et 16,1 mm) et est détecté depuis ; une tolérance portée à 0,505 mm ne l'est pas, les tests s'arrêtant au centième (0,51 mm refusé). Code restauré.
- **Non vérifié sur appareil** (aucun écran) ; CI non exécutée ; `expo export` non lancé.

### Résultats de la première version (2026-12-25, Windows)
- `npm run verifier` : passe entièrement. Types et lint 0 erreur, **38 suites, 1051 tests verts**, expo-doctor 20/20.
- Couverture de `src/domaine` : 100 % des lignes ; `compatibilite` 99,09 % des branches.
- Contre-épreuves : 25 modifications du code, une par une. 24 détectées ; la dernière (seuil de 3 % porté à 3,1 %) a fait resserrer un cas de test, et est détectée depuis. Code restauré.

### Points d'attention pour la revue
- Le ticket 003 modifie les types de données manquantes : ce ticket a les siens (`DonneeControle`, textes `cal.donnee.*`) pour éviter le conflit.
- Titres des contrôles et niveaux (`cal.sujet.*`, `cal.niveau.*`, design D1 §8) : à ajouter par le 017, avec l'écran.
- Conditions de vérification : aucun écran, donc thème, police et petit écran sans objet ; hors ligne : aucun accès réseau. **Non vérifié sur appareil.** Construction (`expo export`) non lancée.

## Revue + QA (2026-12-25)

**Verdict : rouge**, remplacé par le vert de la contre-vérification, en fin de fiche. Un faux « ok » reproduit (B1). Le reste est conforme. Passe faite sur `qa/004-controles-compatibilite`, commit relu : e0432b1. Code de production non modifié.

### Bloquant
- **B1 : plusieurs batteries, faux « ok »** (`electrique.ts`). La quantité de la ligne batterie n'est pas lue. Avec 2 batteries 6S, les 8 contrôles sont « ok » ; branchées en série, elles font 12S sur un ESC 6S. La base accepte une quantité supérieure à 1, et le PO a déjà tranché au 003 : « série ou parallèle, le modèle ne le dit pas ».
  - Attendu, quantité différente de 1 ou illisible : une batterie déjà trop haute à elle seule reste en alerte (vrai en série comme en parallèle) ; un « ok » du contrôle 5 ou 6 devient « non vérifié ». Contrôles 4 et 8 : ne pas lire le tableau de poussée au S d'une seule batterie ; « insuffisante » au contrôle 8 n'est plus certain en parallèle.
  - Règle exacte et texte à confirmer par le PO : `cal.elements.non_verifie` ne dit pas pourquoi. Proposition : un texte proche de `cal.temps_vol.plusieurs_batteries`.
  - Test prêt en `it.failing`.

### Important
- **I1 : tableau sans mesure à plein gaz** (`courant-max.ts`). Même hélice et même S, 50 A mesurés à 90 % de gaz, fiche à 30 A, ESC 45 A : « ok ». La mesure prouve pourtant que l'ESC est dépassé. Même effet si le point à 100 % est illisible. La règle H3 est suivie à la lettre, d'où « important » ; cas rare, un tableau allant d'habitude jusqu'à 100 %. Proposition au PO : sans plein gaz lisible, prendre le plus élevé entre la fiche et les mesures lisibles de ce tableau. Test prêt en `it.failing`.

### Mineur
- **M1** : maximum en S illisible (`NaN`) et volts lisibles hors plage : « non vérifié », alors que les volts prouvent l'alerte (VTX 7–13 V en 6S). Jamais « ok » ; valeur impossible par une saisie normale.
- **M2** : diamètre d'hélice absurde mais positif (0,01 pouce) : classé en whoop, KV « ok » possible en 1S. À borner à la saisie (014).

### Les 4 lectures du développeur
| Lecture | Faux « ok » ? | Fausse alerte ? |
|---|---|---|
| Pas de remarque LiHV si un maximum en S est publié | non : le fabricant annonce ce S ; au pire une remarque en moins | non |
| 16 × 19 sur 16 et 19 carrés : dimensions exactes | non | possible mais improbable : rouge au lieu d'orange pour un châssis noté 19,1. Conforme au texte du PO |
| Liste du châssis en partie illisible | non | non |
| S minimum d'un moteur illisible : non vérifié | non | non |

### Critères d'acceptation
1. [x] 8 contrôles toujours rendus, avec clé et valeurs.
2. [x] Tri par gravité puis ordre de CAL-5 ; rien ne bloque l'enregistrement.
3. [x] Seuils et niveaux dans `parametres.ts`, avec origine ; tableau KV identique aux besoins §7 bis.
4. [x] Pièces physiques (3 et 5), pièce qui assure le rôle (4 et 7) ; ESC et caméra posés à part prioritaires.
5. [x] Exemples du PO repris ; les 26 exemples des contrôles 2, 3, 5 et 8 aussi.
6. [ ] Donnée douteuse jamais « ok » : tenu pour chaque champ de pièce, pas pour la quantité de batteries (B1).
7. [x] Textes identiques à la fiche et aux besoins, vérifiés par script, y compris les 42 textes gardés sans changement (test ajouté). Aucun trou ; un nom de pièce contenant `{{s}}` ou `$t(...)` s'affiche tel quel.
8. [x] Cas et limites des deux côtés ; vrai catalogue ; couverture 100 % des lignes.

Réponses 1 à 8 du PO : appliquées. ADR 0004 et 0011 respectés. Rien hors périmètre.

### Recalculs à la main
| Build | Résultat |
|---|---|
| 5 pouces du catalogue, 6S | 8 ok : hélice 5,1 pour 5,1 ; ESC 55 A pour 35,08 × 1,2 = 42,1 A ; KV 1 855 ≤ 2 100 ; 208 A pour 140,32 A |
| 3,5 pouces 4S | hélice + 2,86 % sur taille conseillée : non vérifié ; pile 25,5 sur 26 : ok ; ESC 35 A pour 30 A : orange ; VTX 7–17 V : ok et remarque LiHV (17,4 V) ; caméra + 1 mm : orange ; 63,75 A pour 120 A : orange |
| Whoop 1S, carte tout-en-un | 8 ok : 5 A pour 4,32 A ; 22,5 A pour 14,4 A. Avec un ESC séparé de 3,5 A : rouge, malgré les 5 A de la carte |
| Build mauvais | 7 rouges et 1 orange (décharge, 30 A pour 180 A) |

Le moteur donne les mêmes niveaux. Affichage : au plus 3 décimales, aucun pourcentage calculé, donc pas de « 120 % » à côté d'une alerte.

### Tests et contre-épreuves
- Types et lint : 0 erreur. **46 suites, 1383 tests verts, 10 désactivés** (BUG-002, BUG-003) ; 82 ajoutés, dont 2 `it.failing` comptés verts. `expo-doctor` 20/20. `expo export` Android + iOS : OK, `dist-verif` supprimé.
- Règles réécrites à part, en nombres entiers, puis comparées sur **60 000 builds différents** tirés au hasard (graine fixe, 10 s) : aucun écart de niveau ni de tri. Script non gardé. Il ne tire ni quantité, ni tableau sans plein gaz (B1 et I1 trouvés à la relecture).
- **29 modifications du code, une par une : 28 détectées.** La 29e, tolérance portée à 0,505 mm, passait ; test ajouté (0,501 mm refusé), détectée depuis. Code restauré, aucune différence dans `src/`.

### Réponses du PO à la revue (2026-12-25)

Choix du projet [P], repris dans `docs/besoins.md` (CAL-5 et H3).

**B1. Quantité de batteries différente de 1, ou illisible.** Principe : une alerte vraie en série **comme** en parallèle reste ; tout le reste devient « non vérifié ». En série la tension monte, en parallèle c'est la capacité ; l'appli ne sait pas lequel, ni si ce sont des batteries de rechange.

| Contrôle | Reste en alerte, même niveau | Devient non vérifié |
|---|---|---|
| 4, ESC | rouge et orange : en série, le courant ne peut que monter | ok |
| 5, nombre d'éléments | batterie trop haute à elle seule : `trop`, `vtx_trop`, et `limite` par la pleine charge | ok ; tout ce qui est trop bas : `pas_assez`, `vtx_pas_assez`, `moteur_pas_assez`, et `limite` par la fin de vol |
| 6, KV | rouge et orange | ok |
| 8, décharge | rien | toujours : faux possible dans les deux sens |

- Écart avec la proposition de la QA : le contrôle 4 **continue de lire** le tableau au S d'une seule batterie. Il prouve une alerte, jamais un ok.
- Contrôles 1, 2, 3 et 7 : inchangés.
- Contrôle non vérifié : le message est `cal.batteries.non_verifie`, même si une donnée manque aussi ; elle reste dans `manquants`.
- Alerte gardée : ajouter `cal.batteries.alerte` en complément, une fois par contrôle.
- Aucune batterie choisie : inchangé, pièce manquante.

**I1. Tableau de la même hélice et du même S, sans plein gaz lisible : d'accord, avec une limite.** *(Remplacée le même jour par la règle générale du courant moteur, dans « Corrections après revue ».)*
- Plein gaz (100 %) lisible : inchangé, le tableau l'emporte sur la fiche.
- Sinon, courant = le plus élevé entre la fiche et les mesures lisibles de ce tableau.
- **Si une mesure dépasse la fiche, ou si la fiche ne dit rien**, cette mesure n'est qu'un minimum : le vrai plein gaz est plus haut. Elle peut donner une alerte, **jamais un ok** ; à la place d'un ok : « non vérifié », texte habituel du contrôle, `courant_max_a` dans `manquants`.
- Si la fiche est au moins égale aux mesures : la fiche compte, ok possible, avec `cal.esc.source_fiche`.
- **Contrôle 8 : même règle.** `insuffisante` possible avec un courant minimum, ok non.
- Alerte tirée d'une mesure partielle : complément `cal.esc.source_partielle` au lieu de `cal.esc.source_fiche`.

| Clé, nouvelle | Texte exact |
|---|---|
| `cal.batteries.non_verifie` | Contrôle non vérifié : l'appli ne sait le faire qu'avec une seule batterie dans le build, car un branchement en série ou en parallèle change le résultat. N'y compte pas tes batteries de rechange. |
| `cal.batteries.alerte` | Contrôle fait avec une seule de tes batteries. Si tu en branches plusieurs en série, la tension monte et le risque aussi. |
| `cal.esc.source_partielle` | Courant moteur pris sur la plus forte mesure lisible du tableau de poussée avec ton hélice. Il manque la mesure à plein gaz : le vrai maximum est sans doute plus élevé. |

#### Exemples à reprendre en tests
Build du catalogue (5 pouces, moteur 35,08 A à plein gaz, 1 855 KV), sauf mention.

| # | Cas | Attendu |
|---|---|---|
| 4, 5, 6, 8 | 2 batteries 6S 1300 mAh | non vérifié, `cal.batteries.non_verifie` ; les 4 autres contrôles ok |
| 4, 5, 6, 8 | quantité 0, 1,5 ou `NaN` | comme 2 batteries |
| 4, 5, 6, 8 | quantité 1 | inchangé, ok |
| 4 | 2 × 6S, ESC 30 A | rouge, complément `cal.batteries.alerte` |
| 4 | 2 × 6S, ESC 40 A (moins de 42,1 A) | orange, même complément |
| 5 | 2 × 6S, ESC 3S à 4S | rouge `trop` |
| 5 | 2 × 6S, ESC 6 à 24 V | orange `limite` (25,2 V pour une seule) |
| 5 | 2 × 6S, VTX 7 à 13 V | orange `vtx_trop` |
| 5 | 2 × 3S, ESC 4S à 6S | non vérifié, pas de `pas_assez` |
| 5 | 2 × 4S, moteur 6S seulement, autres pièces 3S à 6S | non vérifié |
| 6 | 2 × 6S, 2 500 KV | orange |
| 6 | 2 × 6S, 2 700 KV | rouge |
| 8 | 2 × 6S 1300 mAh 20C (26 A chacune) | non vérifié, pas de `insuffisante` |
| 4 | 50 A à 90 %, fiche 30 A, ESC 45 A | rouge, complément `cal.esc.source_partielle` |
| 4 | même moteur, ESC 55 A | orange (moins de 60 A) |
| 4 | même moteur, ESC 65 A | non vérifié |
| 4 | 50 A à 90 %, fiche 60 A, ESC 75 A | ok (72 A), `cal.esc.source_fiche` |
| 4 | 50 A à 90 %, sans fiche, ESC 45 A / 65 A | rouge / non vérifié |
| 4 | 50 A à 90 %, 100 % illisible, fiche 30 A, ESC 45 A | rouge |
| 4 | 50 A à 100 %, fiche 60 A, ESC 60 A | ok, tableau (60 A demandés) |
| 8 | 50 A à 90 %, fiche 30 A, batterie 150 A / 250 A | orange (200 A) / non vérifié |

Lectures du développeur et remarques M1 et M2 : acceptées telles quelles. M2 est à traiter à la saisie (014).

### Non vérifié
- CI (pas de dépôt distant).
- Non vérifié sur appareil : aucun écran dans ce ticket.
- Justesse des valeurs [P] ; sources web du PO non rouvertes.
- Structures abîmées : BUG-003, ticket 038.

## Corrections après revue (2026-12-25)
- **B1** (`electrique.ts`) : plusieurs batteries, quantité illisible ou deux lignes de batterie → seules les alertes vraies en série comme en parallèle restent, avec `cal.batteries.alerte` ; tout le reste est non vérifié, `cal.batteries.non_verifie`. Contrôle 8 toujours non vérifié.
- **I1** (`courant-max.ts`) : source `tableau_partiel` quand une mesure dépasse la fiche sans plein gaz lisible. C'est un minimum : alerte possible, jamais ok, aux contrôles 4 et 8.
- 3 textes recopiés par script et comparés à cette fiche par un test. Tous les exemples du PO tombent juste. Les deux `it.failing` sont devenus des `it`.
- Lectures retenues là où la réponse ne dit rien :
  - deux tableaux de la même hélice et du même S, l'un avec plein gaz, l'autre sans : si l'autre montre un courant plus élevé, il l'emporte, comme minimum ;
  - une mesure dont le courant est lisible compte, même si son pourcentage de gaz ne l'est pas ;
  - contrôle rendu non vérifié par la quantité de batteries : aucun complément.

### Autres chemins vers un faux « ok », cherchés un par un
| Chemin | Constat |
|---|---|
| **Tableau de la même hélice mesuré avec moins de S** | **Faux « ok » possible, non corrigé, à trancher par le PO.** Ex. : 80 A mesurés en 4S, fiche à 30 A, build 6S, ESC 60 A → ok. Le courant monte avec la tension : cette mesure est aussi un minimum. Proposition : la traiter comme un tableau partiel. |
| Même tableau, 80 A à 90 % et 30 A à 100 % | ok sur 30 A, car « plein gaz lisible : inchangé ». Données contradictoires. Proposition : prendre la plus forte mesure du tableau. |
| Deux lignes pour le même rôle (hors batterie) | Le moteur lit la première seulement. Impossible en base : index unique `idx_build_piece_role` et `idx_quad_piece_role`. |
| Quantité des autres lignes | Sans effet : moteurs et hélices valent toujours 4 (CAL-2) ; une seconde pièce identique ne change ni sa plage, ni son entraxe, ni le courant par moteur. |
| Alimentation de la caméra (volts) | Non lue, choix déjà noté : CAL-5 n° 5 et son texte ok ne citent pas la caméra. |

### Réponse du PO : règle générale du courant moteur (2026-12-25)

Choix du projet [P]. **Remplace la réponse I1** et la réponse 7 pour les contrôles 4 et 8. Principe : une alerte peut s'appuyer sur un minimum, un ok jamais.

« Mesure » = courant lisible d'un tableau du moteur, à n'importe quel pourcentage de gaz. « Même hélice » = diamètre, pas et pales identiques.

1. **Valeur de départ**
   - **Tableau exact** : même hélice, même S, 100 % de gaz lisible → la plus forte de ces valeurs. ok possible.
   - Sinon, **fiche** : le plus élevé entre `courant_max_a` et les mesures faites avec une **autre** hélice, au même S ou moins. Chiffre approché, ok possible, `cal.esc.source_fiche`. Une fiche dépassée par ses propres essais n'est pas un maximum.
   - Ni l'un ni l'autre : pas de valeur de départ. Une autre hélice seule ne suffit pas, comme avant.
2. **La fiche ne couvre pas le S du build** : S du build supérieur au `s_max` du moteur ; ou `s_max` inconnu et tous les tableaux du moteur faits avec moins de S. La valeur de la fiche n'est alors qu'un **minimum**.
3. **Mesure plus forte dans des conditions moins exigeantes** : même hélice, même S ou moins. La plus forte remplace la valeur de départ et n'est qu'un **minimum** si elle dépasse le tableau exact, si elle **atteint ou dépasse** la fiche, ou s'il n'y a pas de valeur de départ.
4. **Minimum** : rouge et orange possibles, jamais ok. À la place d'un ok : non vérifié, `courant_max_a` dans `manquants`. Même règle au contrôle 8.
5. **S du build ou d'un tableau absent ou illisible** : ses mesures ne prouvent aucune alerte, mais si l'une dépasse la valeur retenue, ok devient non vérifié.

**Hélice plus petite : non, elle ne compte pas comme moins exigeante.** Le pas annoncé ne suffit pas à classer les hélices : sur l'AF2207.5 1960KV du catalogue (ticket 006), la 5,1 × 4 consomme 38,59 A et la 5,1 × 3,6 consomme 42,81 A. Une autre hélice sert seulement à relever une fiche trop basse (point 1).

**Tableau avec plus de S : d'accord, il ne prouve rien.** Une hélice plus grande au même S non plus, sauf pour relever la fiche.

**Texte corrigé**, valable pour tout minimum :

| Clé | Texte exact |
|---|---|
| `cal.esc.source_partielle` | Ce courant moteur est un minimum : les chiffres publiés sont mesurés avec moins de gaz ou moins d'éléments que ton build, ou se contredisent. Le vrai maximum est sans doute plus élevé. |

**Les trois lectures du développeur sont confirmées** : deux tableaux de la même hélice (la mesure la plus forte l'emporte, comme minimum) ; mesure comptée même si son pourcentage de gaz est illisible ; aucun complément quand la quantité de batteries rend le contrôle non vérifié.

#### Contrôle sur le catalogue (moteurs du ticket 006)
Les 20 moteurs avec tableau ont tous un point à 100 %, le plus élevé du tableau : avec l'hélice et le S de l'essai, **rien ne change**.

| Moteur, build | Courant retenu | ESC 55 A |
|---|---|---|
| XING2 2207 1855KV, 6S, 5,1 × 3,6 | 35,08 A, tableau exact | ok (42,1 A), inchangé |
| XING-E Pro 2207 1800KV, 6S, 5,1 × 3,6 (essai fait en 5,1 × 3,1) | 35,22 A, fiche | ok (42,3 A), inchangé |
| SPEEDX2 2207E 1960KV, 6S, sans tableau | 44,57 A, fiche | ok (53,5 A), inchangé |
| C246 2406 2050KV, 6S, 5,1 × 4 (fiche « environ 45 A », 46,57 A mesurés en 5,1 × 3,6) | 46,57 A, fiche relevée | orange (55,9 A) au lieu de ok ; ok avec 60 A |
| XING2 2207 2755KV, prévu pour 4S, monté en 6S | 40,35 A, minimum | non vérifié au lieu d'un **faux ok** |

#### Exemples à reprendre en tests
Même hélice que le build et contrôle 4, sauf mention.

| Cas | Attendu |
|---|---|
| 6S ; 80 A en 4S ; fiche 30 A ; ESC 60 A / 90 A / 100 A | rouge / orange / non vérifié |
| 6S ; tableau 6S 80 A à 90 % et 30 A à 100 % ; ESC 60 A / 100 A | rouge / non vérifié |
| 6S ; tableau 6S 50 A à 100 % ; tableau 4S 40 A ; ESC 60 A | ok, tableau exact |
| 6S ; tableau 6S 50 A à 100 % ; tableau 4S 70 A ; ESC 60 A / 90 A | rouge / non vérifié |
| 6S ; 50 A à 90 % ; fiche 50 A ; ESC 65 A | non vérifié (la fiche est seulement atteinte) |
| 6S ; 50 A à 90 % ; fiche 60 A ; ESC 75 A | ok, `source_fiche` |
| 4S ; 80 A en 6S ; fiche 30 A ; ESC 40 A | ok, `source_fiche` |
| 6S ; autre hélice, 80 A en 6S ; fiche 30 A ; ESC 60 A / 100 A | rouge / ok, `source_fiche` |
| 6S ; autre hélice, 80 A en 6S ; sans fiche | non vérifié |
| 6S ; moteur `s_max` 4, fiche 40 A, sans tableau ; ESC 35 A / 45 A / 60 A | rouge / orange / non vérifié |
| 6S ; `s_max` inconnu, autre hélice en 4S seulement (30 A), fiche 40 A ; ESC 60 A | non vérifié |
| S du tableau illisible, 80 A ; fiche 30 A ; ESC 60 A | non vérifié |
| Contrôle 8, 6S ; 80 A en 4S ; fiche 30 A ; batterie 300 A / 400 A | orange (320 A) / non vérifié |

### Résultats (Windows)
- `npm run verifier` : passe entièrement. Types et lint 0 erreur, **47 suites, 1483 tests verts**, 7 désactivés (BUG-003 et BUG-005, hors de ce ticket), `expo-doctor` 20/20.
- Couverture de `src/domaine` : 100 % des lignes ; `compatibilite` 99,63 % des branches.
- Contre-épreuves : 13 modifications du code, 13 détectées. Code restauré.
- **Non vérifié sur appareil** (aucun écran) ; CI non exécutée ; `expo export` non relancé.

## Règle générale du courant moteur appliquée (2026-12-25)
- `courant-max.ts` réécrit selon les cinq points du PO. Il rend le courant, sa source (`tableau`, `fiche`, `minimum`) et `okPossible`, lu par les contrôles 4 et 8.
- Les 13 lignes d'exemples tombent juste ; les exemples de I1 passent sans changement. Les 5 moteurs du « Contrôle sur le catalogue » recoupés avec les données de la branche 006 : mêmes courants et mêmes sources (contrôle ponctuel, non gardé en test).
- **Test de la revue modifié** : « build volontairement mauvais » (moteur 4S monté en 6S) garde ses niveaux, mais son complément devient `source_partielle`, conséquence du point 2.
- Tirages au hasard : 2 × 20 000 builds, graine fixe, environ 4 s ; aucun faux « ok », aucun « non vérifié » à tort.
- Lectures retenues là où la règle ne dit rien, à confirmer :
  - deux valeurs à 100 % dans un même tableau, dont une illisible : le tableau n'est pas exact, ses mesures lisibles comptent selon le point 3 ;
  - `s_max` inconnu : les essais au S illisible sont laissés de côté pour savoir si « tous » ont moins de S ; sans aucun essai, la fiche reste valable ;
  - hélice du build ou de l'essai incomplète : comptée comme une autre hélice, elle ne fait que relever la fiche ;
  - S de la batterie illisible : le point 2 n'est pas vérifiable, la fiche reste valable au contrôle 4 (le contrôle 5, lui, est non vérifié).

### Résultats (Windows)
- `npm run verifier` : passe entièrement. Types et lint 0 erreur, **48 suites, 1525 tests verts**, 6 désactivés (BUG-003, hors de ce ticket), `expo-doctor` 20/20.
- Couverture de `src/domaine` : 100 % des lignes ; `compatibilite` 99,63 % des branches.
- Contre-épreuves : 15 modifications du code, 15 détectées. Code restauré.
- **Non vérifié sur appareil** (aucun écran) ; CI non exécutée ; `expo export` non relancé.

## Contre-vérification (2026-12-25)

**Verdict : vert.** B1 et I1 sont corrigés, la règle générale du courant moteur est appliquée telle que le PO l'a écrite. Commit relu : f592c25. Limité à ce qui a changé depuis le verdict rouge ; code de production non modifié. Deux faux « ok » restent possibles là où la règle ne dit rien (P1 et P2) : à trancher par le PO **avant l'écran 017**.

### Questions au PO (important, non bloquant)
- **P1, lecture n° 4 : S de la batterie inconnu.** Moteur « max 4S », fiche 40 A, ESC 60 A : non vérifié avec une 6S, mais **ok** dès que le S est effacé. Pour une batterie choisie sans S (champ facultatif, CAT-2), le contrôle **8** est ok aussi, pas seulement le 4. Sans aucune batterie : contrôle 4 ok, contrôle 8 non vérifié. Atténué par les contrôles 5 et 6, non vérifiés, qui citent la batterie. Proposition : S inconnu = la fiche n'est qu'un minimum, avec ou sans batterie ; une ligne à changer (`ficheCouvre` rend faux). Conséquence : sans batterie, le contrôle 4 donne une alerte ou « non vérifié », jamais ok.
- **P2, lecture n° 3 : hélice incomplète.** 45 A mesurés à 90 % en 6S, fiche 30 A, ESC 60 A : non vérifié avec l'hélice complète, mais **ok** si son pas est effacé, car l'essai compte alors comme une autre hélice et relève la fiche à 45 A. Rare : il faut une fiche dépassée par un essai partiel. Proposition : si l'hélice ne peut pas être comparée, l'essai relève la fiche mais empêche un ok s'il l'atteint, comme au point 5.

### Lectures à confirmer
| Lecture | Faux « ok » possible ? |
|---|---|
| 1. Deux valeurs à 100 %, dont une illisible | non : la fiche reprend la main, et une mesure qui l'atteint interdit l'ok |
| 2. `s_max` inconnu, essais au S illisible laissés de côté | pas plus qu'avec une fiche seule ; le contrôle 5 est alors non vérifié |
| 3. Hélice incomplète | oui, rare : P2 |
| 4. S de batterie illisible | oui : P1 |

### Vérifié
- **B1** : quantité 2, 0, 1,5, `NaN` ou `null`, et deux lignes de batterie. Contrôles 4, 5 et 6 : seules les alertes vraies en série comme en parallèle restent, avec `cal.batteries.alerte` ; contrôle 8 toujours non vérifié ; 1, 2, 3 et 7 inchangés.
- **Règle du courant** : comparaison avec des règles réécrites à part sur 40 000 builds (graine fixe, environ 3 s), aucun écart de niveau, de source ni de rappel. Gardée : `tests/domaine/compatibilite-regles.test.ts`. Elle suit les lectures du développeur pour P1 et P2, à adapter si le PO change la règle.
- **Test « build volontairement mauvais »** : modification justifiée. Moteur 4S monté en 6S, donc sa fiche est un minimum (point 2). Niveaux inchangés, seul le complément change.
- **Contre-épreuves** : 19 modifications des nouvelles règles, 19 détectées, chacune aussi par le nouveau test seul. Code restauré.
- Types et lint : 0 erreur. **49 suites, 1526 tests verts, 6 désactivés** (BUG-003). Couverture de `src/domaine` : 100 % des lignes. `expo-doctor` 20/20. `expo export` Android + iOS : OK, `dist-verif` supprimé.

### Lisibilité
`courant-max.ts` reste lisible : essais relus d'abord, puis une règle par étape, avec les points du PO en commentaire. Simplification possible, non bloquante : sortir le choix de la valeur de départ (points 1 à 3) dans une fonction, pour que `courantMaxMoteur` ne garde que la lecture et le point 5.

### Non vérifié
- CI (pas de dépôt distant). Non vérifié sur appareil : aucun écran.
- Les 5 moteurs de la branche 006 cités par le PO : non rejoués ici.
