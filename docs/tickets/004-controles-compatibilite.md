# 004 — Moteur : les 8 contrôles de compatibilité

- Taille : M — Écran : non
- US : CAL-5 (partie calcul). Dépend de : 002, 034. Débloque : 017.
- Branche : `feature/004-controles-compatibilite`
- Statut : **en revue**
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
