# 062 — Alerte « Courant de la batterie » trop fréquente, et silence sur la fiche du quad

- Taille : S (062a) + S (062b) — Écran : oui — Priorité : avant de donner l'appli à d'autres pilotes
- US : CAL-5, QUAD-1. Dépend de : 004, 017, 020 (faits).
- Statut : à faire. Seuil [P], à relire par le pilote expérimenté avant la publication.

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

| Batterie | Annonce | Aujourd'hui (100 %) | Sous 90 % | **Sous 80 %** | Sous 67 % |
|---|---|---|---|---|---|
| 1100 mAh 120C | 132 A | 58 | 47 | **33** | 9 |
| 1300 mAh 120C | 156 A | 40 | 28 | **9** | 2 |
| 1100 mAh 160C | 176 A | 27 | 9 | **3** | 0 |
| 1500 mAh 120C | 180 A | 22 | 9 | **2** | 0 |
| 1300 mAh 160C | 208 A | 5 | 2 | **0** | 0 |

Colonne « Aujourd'hui » : mesure de l'équipe. Les autres : comptées à la main dans `moteur.json`, à un ou deux moteurs près. **Le développeur les recompte par un script et corrige le tableau.**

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

- Toujours affiché en entier, comme `cal.decharge.insuffisante` : c'est la sécurité de la batterie. Les remarques sur la source du courant restent.
- **Aucun texte existant ne change**, ni au §6.6 des besoins ni ailleurs. Le nouveau texte parle de gonflement : l'ajouter au tableau du §6.6 et au test qui le compare.

### Critères
- [ ] Moteur à 40 A (160 A en tout), 6S, 5 pouces, lipo : 160 A OK ; 159 A et 128 A non vérifié, `proche` ; 127 A orange.
- [ ] Même build en LiHV ou sans type de batterie : pareil. En Li-ion : orange à 159 A.
- [ ] Hélice de moins de 2 pouces, ou sans diamètre : orange à 159 A. Hélice de 2 pouces : non vérifié.
- [ ] Un test par cas du point 3 et un pour le point 4 : orange à 159 A.
- [ ] Sur tout le catalogue : **aucun build ne passe à OK** ; les seuls changements sont orange vers non vérifié.
- [ ] Non vérifié compté comme tel dans le résumé, la validation et la comparaison, jamais en vert.
- [ ] Tableau des options recompté.
- [ ] `docs/sources.md` (ligne « Décharge de la batterie ») et `docs/besoins.md` mis à jour.
- [ ] Captures nuit et terrain, 412 et 320 police × 2.

## 062b — Fiche du quad
La fiche ne contrôle rien (020), et rien ne le dit. Le porteur a cru le problème réglé : **un silence se lit comme un OK**.

**Minimum retenu** : une phrase sous le titre « Pièces », toujours visible, en texte secondaire.

| Clé | Texte |
|---|---|
| `quad.pieces.sans_controle` (nouveau) | La compatibilité n'est pas contrôlée sur cette fiche. Une alerte vue dans ton build compte toujours. |

- **Pas de lien vers le build** : il a pu changer ou être supprimé, et ses alertes ne seraient plus celles du quad.
- Le contrôle du nombre d'éléments des batteries du quad (029) garde son propre texte.

### Critères
- [ ] Phrase visible sans appui sur toute fiche, avec ou sans build d'origine, pièces illisibles comprises.
- [ ] Aucun mot « OK », aucune couleur d'état.
- [ ] 320 en police × 2 : entière.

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
