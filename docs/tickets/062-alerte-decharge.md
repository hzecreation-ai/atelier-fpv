# 062 — Alerte « Courant de la batterie » trop fréquente, et silence sur la fiche du quad

- Taille : S (062a) + S (062b) — Écran : oui — Priorité : avant de donner l'appli à d'autres pilotes
- US : CAL-5, QUAD-1. Dépend de : 004, 017, 020 (faits).
- Statut : **terminé** (2026-12-26), revue + QA verte, fusionné dans `develop` en local — **Non vérifié sur appareil** : critères du Galaxy encore ouverts

| Partie | Contenu | Dépend de |
|---|---|---|
| 062a | un palier « non vérifié » entre l'OK et l'orange | rien |
| 062b | une phrase sur la fiche du quad | maquette légère |

## Retour du porteur (2026-12-26)
« quand j'ai mis une batterie de 120c ou 160c dans mon build, j'ai eu le msg que c'est pas suffisant pour les moteur. alors que normalement ça doit être bon ! mais là quand j'accede au drone j'ai plus ce msg »

Ses pièces ne sont pas connues.

**A-t-il raison ?** En partie.
- **120C** : l'alerte est juste sur le papier, mais elle sort sur la majorité des moteurs 5 pouces, souvent pour un petit écart. Elle ne trie plus rien.
- **160C** : avec 1300 mAh, elle ne touche que 5 moteurs sur 64. S'il l'a vue, sa batterie est plus petite, son moteur est très gourmand, ou une valeur est fausse. Rien ne permet de lui dire que son montage est bon.

## Ce que disent les sources

### Établi [F]
- **La règle est celle d'un fabricant de moteurs** : la capacité × C doit dépasser le courant de tous les moteurs à plein gaz, « avec une marge », sans la chiffrer [1]. Tolérer un écart est donc **moins strict** que ce conseil.
- **Le C imprimé ne suffit pas à classer deux batteries** : dans l'essai d'un fabricant de batteries, une 160C tient mieux sa tension que des 180C et une 200C [2]. Il parle de ses propres produits.
- **Le courant à plein gaz de nos fiches est mesuré sur banc**, souvent à 24 V ou plus pour un 6S (tableaux du catalogue).

### Avis publié, sans mesure
- Un article donne comme « normal » qu'un 5 pouces demande plus que ce qu'annonce sa 1300 mAh 100C (140 A contre 130 A), car le plein gaz est court [3]. C'est l'avis d'un auteur.

### Supposé [P]
- **En vol, le courant est plus faible que sur banc** : la batterie baisse de tension à fort courant. Si le courant suit le carré de la tension, passer de 24 à 21 V le réduit d'environ 23 %. Calcul du projet, aucune mesure en vol trouvée.
- **Le C réel est souvent plus bas que l'annoncé** : répété partout, sans mesure fiable lue. Les facteurs trouvés (35 à 60 %) viennent d'un seul blog qui se contredit : non retenus.
- Ces deux erreurs vont en **sens contraire**. L'appli ne peut donc pas trancher un petit écart, ni dans un sens ni dans l'autre.

## Options chiffrées
Nombre de moteurs 5 pouces en 6S, sur 64, qui donnent l'orange.

| Batterie | Annonce | Aujourd'hui (100 %) | Sous 90 % | **Sous 80 %** | Sous 67 % | Orange avec la règle retenue |
|---|---|---|---|---|---|---|
| 1100 mAh 120C | 132 A | 61 | 48 | **36** | 11 | **37** |
| 1300 mAh 120C | 156 A | 41 | 28 | **11** | 2 | **12** |
| 1100 mAh 160C | 176 A | 27 | 11 | **3** | 0 | **3** |
| 1500 mAh 120C | 180 A | 22 | 9 | **2** | 0 | **2** |
| 1300 mAh 160C | 208 A | 5 | 2 | **0** | 0 | **0** |

Recompté avec le vrai code le 2026-12-26 : 64 moteurs 5 pouces au courant connu, hélice Gemfan Hurricane MCK 51466, 6S lipo. La dernière colonne compte en plus un moteur dont le courant n'est qu'un minimum : il reste orange dès moins de 100 %. Avec une hélice de pas 3,5 (61 moteurs au courant connu) : 32, 12, 4, 2 et 1.

| Option | Avis |
|---|---|
| Ne rien changer | Non : une alerte vue sur 6 moteurs sur 10 avec une batterie courante finit ignorée, avec les autres |
| Changer seulement le texte | Insuffisant : le nombre d'alertes reste le même |
| Tolérer l'écart et dire « OK » | **Non** : OK trompeur, contraire à [1] |
| **Palier « non vérifié » de 80 à 100 %** | **Retenu** : moins d'orange, et aucun OK de plus |
| Palier jusqu'à 67 % | Trop large : rien ne justifie un tel écart |

## 062a — Règle retenue [P]

| Capacité × C, comparée à 4 × courant du moteur | Niveau | Texte |
|---|---|---|
| 100 % ou plus | OK, ou les refus d'aujourd'hui | inchangés |
| de 80 % à moins de 100 % | **non vérifié** | `cal.decharge.proche` |
| moins de 80 % | orange | `cal.decharge.insuffisante`, inchangé |

**Le palier ne s'applique pas, l'orange reste dès moins de 100 %, si :**
1. la batterie est une **Li-ion** : sa tension baisse plus à fort courant ;
2. l'hélice fait **moins de 2 pouces**, ou son diamètre manque : les chiffres ci-dessus ne valent que pour le 5 pouces, et la marge des whoops est déjà une question ouverte (BUG-022) ;
3. le courant du moteur n'est pas assez sûr pour un OK : simple minimum, S inconnu, hélice absente, trop grande, impossible à comparer ou de vol 3D ;
4. le courant prudent de l'hélice (BUG-007) dépasse le palier : capacité × C sous 80 % de 4 × ce courant.

En clair : le palier demande tout ce qu'un OK demande, avec 80 % à la place de 100 %. Plusieurs batteries : inchangé, toujours non vérifié.

Seuil dans `parametres.ts`. Pas de nouveau niveau ni de nouvelle couleur.

### Texte exact

| Clé | Texte |
|---|---|
| `cal.decharge.proche` (nouveau) | Contrôle non vérifié : ta batterie annonce environ {{batterie_a, number}} A ({{capacite_mah, number}} mAh × {{c, number}}C), un peu moins que le courant maximal estimé des {{nombre}} moteurs ({{moteurs_a, number}} A). L'écart est trop petit pour trancher : ces chiffres sont approchés, et le C annoncé est souvent optimiste. Évite les longs pleins gaz. Si ta batterie chauffe plus que d'habitude, choisis-en une avec plus de capacité ou un C plus élevé. Si elle gonfle, ne la recharge plus. |

- Toujours affiché en entier, comme `cal.decharge.insuffisante` : c'est la sécurité de la batterie. Les remarques sur la source du courant restent ; moteur sans taille annoncée : `cal.esc.source_fiche_sans_taille`, comme avec un OK (chef de projet, 2026-12-26).
- **Aucun texte existant ne change**, ni au §6.6 des besoins ni ailleurs. Le nouveau texte parle de gonflement : l'ajouter au tableau du §6.6 et au test qui le compare.

### Critères
- [x] Moteur à 40 A (160 A en tout), 6S, 5 pouces, lipo : 160 A OK ; 159 A et 128 A non vérifié, `proche` ; 127 A orange.
- [x] Même build en LiHV ou sans type de batterie : pareil. En Li-ion : orange à 159 A.
- [x] Hélice de moins de 2 pouces, ou sans diamètre : orange à 159 A. Hélice de 2 pouces : non vérifié.
- [x] Un test par cas du point 3 et un pour le point 4 : orange à 159 A.
- [x] Sur tout le catalogue : **aucun build ne passe à OK** ; les seuls changements sont orange vers non vérifié.
- [x] Non vérifié compté comme tel dans le résumé, la validation et la comparaison, jamais en vert.
- [x] Tableau des options recompté.
- [x] `docs/sources.md` (ligne « Décharge de la batterie ») et `docs/besoins.md` mis à jour.
- [x] Captures nuit et terrain, 412 et 320 police × 2.

## 062b — Fiche du quad
La fiche ne contrôle rien (020), et rien ne le dit. Le porteur a cru le problème réglé : **un silence se lit comme un OK**.

**Minimum retenu** : une phrase sous le titre « Pièces », toujours visible, en texte secondaire.

| Clé | Texte |
|---|---|
| `quad.pieces.sans_controle` (nouveau) | La compatibilité de ces pièces n'est pas contrôlée ici. Une alerte vue dans un build compte toujours, sauf si tu as changé la pièce en cause. |

- **Pas de lien vers le build** : il a pu changer ou être supprimé, et ses alertes ne seraient plus celles du quad.
- Le contrôle du nombre d'éléments des batteries du quad (029) garde son propre texte.

### Critères
- [x] Phrase visible sans appui sur toute fiche, avec ou sans build d'origine, pièces illisibles comprises.
- [x] Aucun mot « OK », aucune couleur d'état.
- [x] 320 en police × 2 : entière.

### Suite possible, à décider après essai
Afficher les vrais contrôles, calculés sur les pièces **montées** : « Compatibilité : 1 à vérifier », qui ouvre la liste. Plus utile, surtout après un remplacement, et `quadResolu` donne déjà les pièces sous la bonne forme. Mais cela revient sur la décision du 020 et demande une maquette : ticket à part, taille M.

## Question unique au porteur
« Peux-tu rouvrir ce build et m'envoyer une capture de l'alerte en entier ? »

Elle montre la capacité, le C et le courant des moteurs, donc :

| Sur la capture | Suite |
|---|---|
| Écart de moins de 20 % | Le 062a répond à son cas |
| Écart plus grand, valeurs justes | L'alerte est fondée : le lui dire |
| Capacité, C ou courant faux | Bug de donnée ou de saisie |
| L'alerte parle de l'ESC | Autre contrôle : ce ticket ne la change pas |

La réponse ne bloque pas le 062a.

## Question au pilote expérimenté
« Un 5 pouces en 6S dont la batterie annonce 10 à 20 % de moins que le plein gaz des quatre moteurs : tu le voles sans souci, ou tu prends plus gros ? » Il valide aussi les 80 %.

**2026-12-28 (067)** : le porteur, pilote, valide les 80 %, le palier « non vérifié » et l'orange sous 100 % en Li-ion. Restent à relire : les hélices de moins de 2 pouces ou sans diamètre, le courant trop peu sûr, l'« OK » à 100 % tout juste et le taux maximal du 065.

**2026-12-28 (068)** : « OK » à 100 % tout juste accepté. Le reste attend le troisième lot.

**2026-12-28 (069)** : hélices de moins de 2 pouces, taux maximal du 065 et texte `cal.decharge.proche` acceptés. Hélice sans diamètre et courant trop peu sûr : sans objet pour un pilote.

## Pages à lire par le porteur
Rien n'en a été repris.
- https://intofpv.com/t-amp-draw-on-2207-motors : courant relevé par des pilotes. Le site refuse les robots.
- https://www.grepow.com/blog/how-to-choose-lipo-battery-for-drone.html : choix du C par un fabricant de batteries. Page en panne le jour de la lecture.
- Le plus utile : un journal de vol avec le courant total pendant un plein gaz, sur un quad à lui.

## Sources, lues le 2026-12-26 par un outil de résumé, à relire par une personne
1. T-Motor, guide des moteurs : https://www.ligpower.com/blog/multirotor-motor-buyer-guide.html
2. Tattu, C annoncé et essais : https://www.tattuworld.com/resources/fpv-battery-c-rating-why-higher-isn-t-always-better.html
3. DIY Drones, article d'un auteur : https://diydrones.com/profiles/blogs/how-to-match-fpv-motors-escs-and-batteries

## Décision du chef de projet (2026-12-26)
Relevé des quads vendus tout montés, demandé par le porteur : `062-quads-du-commerce.md`. Aucun quad 5 pouces lu ne publie le C de sa batterie conseillée. Avec 120C supposé, 6 montages sur 13 alertent à la plus petite capacité conseillée, 2 à la plus grande ; le palier ramène 6 à 3. Le relevé ne prouve ni que la règle est fausse, ni que le seuil est juste.
- **062a retenu**, seuil de 80 % [P], à faire valider par un pilote expérimenté avant la publication.
- **062b retenu** : la phrase seule, sans maquette à part ; captures à la livraison.

## Réalisation (2026-12-26)
**Non vérifié sur appareil.**

### Fait
- **062a** : `PALIER_DECHARGE` (80 %, hélice de 2 pouces) dans `parametres.ts`, règle dans `electrique.ts`. Le palier passe par le même refus que l'OK, avec 80 % à la place de 100 %. Bornes exactes : une batterie à 128 A pour 160 A est « non vérifié », à 127,999 A orange.
- Texte `cal.decharge.proche`, toujours entier, ajouté au tableau du §6.6 et à son test. Règle écrite dans `besoins.md` (CAL-5) et `sources.md`.
- Résultats, résumé du build, comparaison et validation en quad lisent tous le niveau du moteur : aucun code à changer, un test vérifie leurs comptes.
- **062b** : `quad.pieces.sans_controle` sous « Pièces », ajouté aussi à la maquette 020, que le test des textes compare.

### Vérifié sur le catalogue, ancien et nouveau code côte à côte
6 193 992 montages (229 moteurs, toutes les hélices, 184 batteries différentes) : **107 615 passent d'orange à non vérifié, aucun ne devient OK**, et rien d'autre ne change.

### Relevé du commerce, repassé dans le vrai code
Les comptes d'alertes sont confirmés à 100C, 120C et 150C (9, 6 et 3 à la plus petite capacité ; 4, 2 et 0 à la plus grande). Sous le palier : 6, 3 et 0, puis 2, 0 et 0. Écarts notés :
- **Manta 5 SE, Squashed X, 1050 mAh 120C (0,82)** : non vérifié avec la R29, mais **orange avec la BB39**, si son pas est de 3,9 pouces (supposé : elle est absente du catalogue). Le courant prudent (point 4) l'écarte. Il resterait alors 4 alertes à 120C, et non 3.
- **Au-dessus de 1, sans être OK** : Manta 5 Pro en 1800 mAh 100C, et Squashed X avec la BB39 en 1550 mAh 100C ou 1050 mAh 150C. Non vérifié à cause de l'hélice, comme avant.

### Résultats de référence changés
- Cinewhoop AIO du 007 : 68 A pour 79,6 A, soit 85 %. Orange avant, non vérifié maintenant.
- `structure-abimee` : un essai de moteur illisible laisse l'orange, alors que sans essai le palier s'applique. C'est le point 3.
- `reference-v1.json` n'est pas touché.

### Comment tester
Moteur XING2 2207 1855KV, hélice MCK 51466, batterie R-Line V3 6S 1050 mAh 120C : 126 A pour 140,32 A, « 1 non vérifié ». Puis « Valider en quad » et lire la phrase sous « Pièces ».

### Vérifications
- Types et lint verts. Suite complète en 10 parts : 9 629 tests, 9 621 verts.
- **8 échecs, sans lien avec ce ticket** : `charge-rappels.test.tsx` (7) et `charge-rappels-revue.test.tsx` (1). Les 8 mêmes échecs sortent avec le code de `develop` à la même heure. Ils dépendent de l'heure : lancés après 21 h, heure limite qui reporte le rappel au lendemain. Avec l'horloge réglée à 15 h, les 108 tests des deux fichiers sont verts. Tests à corriger dans une fiche à part.
- Contre-épreuve : 13 défauts introduits un par un, chacun fait échouer un test.
- Captures dans un navigateur, nuit et terrain, 412 et 320 police × 2 : fiche, fiche avec pièce illisible, résultats, build, validation. Rien de coupé ; le nom du quad défile dans son champ de saisie, comme avant.
- Non lancés : `expo-doctor` et export Android + iOS (aucune dépendance changée).

### Points d'attention pour la revue
- **Moteur du pilote, sans taille annoncée** : sous le palier, la remarque reste celle de l'orange (`cal.esc.source_fiche`). La mise en garde sur une hélice trop grande ne sort qu'avec un OK. **Changé ensuite** : voir « Corrections après la revue ».
- À 320 police × 2, le nouveau texte prend plus d'un écran de haut. Il reste entier, comme demandé.

## Revue + QA (2026-12-26)

**Verdict : vert**, avec deux textes à faire trancher par le PO avant la fusion (« Important »). **Non vérifié sur appareil**, ni avec TalkBack.

| Vérifié | Résultat |
|---|---|
| Catalogue entier, règle de `develop` et nouvelle règle côte à côte, script réécrit | 6 193 992 montages : 107 615 passent d'orange à non vérifié, tous entre 80 et 100 % avec une hélice de 2 pouces ou plus ; aucun OK de plus, rien d'autre ne change |
| Tableau des options | retrouvé à l'identique, toutes les colonnes, et la ligne sur le pas de 3,5 aussi. Les 64 moteurs sont ceux de 5 pouces au courant connu, sans ceux annoncés pour moins de 6S |
| Bornes 80 et 100 % | exactes, bruit des décimales compris |
| Chiffres affichés | capacité et C entiers : jamais deux fois le même courant sans « OK » |
| Li-ion, moins de 2 pouces, minimum, hélice gourmande ou inconnue, donnée aberrante | l'orange reste, ou « donnée manquante » ; jamais « proche » |
| Texte `cal.decharge.proche` | identique dans `fr.json`, `besoins.md` et cette fiche ; toujours entier |
| Comptes | « 1 non vérifié » dans les résultats, le build, la comparaison et la validation, avec « 7 contrôles OK » à part ; jamais présenté comme tout bon |
| Cinewhoop AIO du 007 | 68 A pour 79,6 A, soit 85 %, hélice de 3,5 pouces : changement voulu par la règle |
| `reference-v1.json` | intact |
| Captures dans un navigateur, nuit et terrain, 412 et 320 police × 2 | fiche avec, sans pièce et avec batteries associées, résultats, build, validation, comparaison : rien de coupé dans les nouveaux textes |

**Bloquant** : aucun.

**Important, au PO**
1. **La phrase de la fiche quad n'est pas vraie dans tous les cas.**
   - Avec une batterie associée d'un mauvais S, la même fiche affiche « Bloquant probable » plus bas, puis « Ici, l'appli ne contrôle que le nombre d'éléments (S) » : cela contredit « n'est pas contrôlée sur cette fiche ».
   - Après le remplacement de la pièce en cause, l'alerte du build ne « compte » plus « toujours ». L'erreur va dans le sens prudent.
   - Quad sans build : « ton build » ne désigne rien.
   - Proposition : « La compatibilité de ces pièces n'est pas contrôlée ici. Une alerte vue dans un build compte toujours, sauf si tu as changé la pièce en cause. »
2. **Moteur du pilote sans taille annoncée** (question du développeur). À 100 %, l'OK prévient qu'une hélice trop grande demande plus de courant ; à 99 %, cet avertissement disparaît. Le palier demande tout ce qu'un OK demande : il devrait garder la même remarque. Proposition : `cal.esc.source_fiche_sans_taille` aussi avec « proche ». Une ligne dans `sourceCourant`, et le test « remarque sur le courant » à changer.

**Mineur**
- Hélice plus gourmande que les essais, mais dans les 80 % : le texte dit « un peu moins » sans citer l'hélice. Conforme au point 4.
- À 81 %, « un peu moins » et « trop petit pour trancher » couvrent un écart de 19 % : à relire avec le seuil par le pilote expérimenté.
- Une Li-ion saisie sans son type profite du palier. Conforme au critère « sans type de batterie : pareil ».

**Tests**
- `tests/ui` en 10 parts : 2 120 tests, 2 112 verts. Les 8 échecs sont les 8 connus de `charge-rappels` (7) et `charge-rappels-revue` (1), lancés après 21 h ; verts avec l'horloge à 15 h.
- Domaine, textes, outillage et sauvegarde ciblés : 2 594 verts. Types, lint, `expo-doctor` (20 sur 20), export Android et iOS : verts. Suite complète non relancée.
- Ajouté : `tests/domaine/decharge-palier-revue.test.ts`, 50 tests. Les deux fichiers du palier manquaient dans `docs/tests.md` : ajoutés.
- Contre-épreuve, 8 défauts, tous détectés : refus ignoré, hélice ignorée, Li-ion admise, « proche » rendu OK, seuil à 79 %, borne stricte, phrase retirée, texte replié. Code remis, `git diff` vide.

## Corrections après la revue (2026-12-26)
Les deux points « Important » sont **tranchés par le chef de projet le 2026-12-26**. **Non vérifié sur appareil.**

1. `quad.pieces.sans_controle` prend le texte proposé par la revue, dans `fr.json`, le tableau de cette fiche et la maquette 020.
2. Moteur saisi par le pilote sans taille annoncée : le palier garde `cal.esc.source_fiche_sans_taille`, comme un OK. L'orange garde `cal.esc.source_fiche`.

Vérifications : tests ciblés 2 434 verts, types et lint verts ; suite complète non relancée. Contre-épreuve : remarque retirée du palier, remarque mise aussi à l'orange, texte écourté ; un test échoue à chaque fois. Captures de la fiche dans un navigateur, avec et sans pièce illisible, nuit et terrain, 412 et 320 police × 2 : phrase entière, rien de coupé.
