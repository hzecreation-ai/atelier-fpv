# 041 — Élargir le catalogue (fiche parent)

- Taille : 10 lots pour les tailles actuelles, puis 6 pour de nouvelles tailles de quad ; chaque lot M au plus — Écran : non — US : CAT-1 (D17)
- Dépend de : 007 et 008 fusionnés, puis 043 (réserves), qui modifie les mêmes fichiers.
- **Ne bloque aucun écran** : les lots avancent à côté.
- Statut : à faire

## But
Décision D17 du porteur (2026-12-25) : le catalogue le plus complet possible ; une pièce absente s'ajoute à la main (014). D21 : 2 à 3 pouces d'abord, puis 7 pouces. D22 : pages à lire par le porteur, 20 au plus par lot, les 6 pages de temps de vol en premier.

**La source passe avant la quantité.** Les nombres visés sont des ordres de grandeur : un lot qui trouve moins de pièces prouvées reste bon, s'il dit pourquoi. 1 500 pièces est la taille que l'appli doit supporter (013), pas un objectif.

## Pour qu'une pièce entre

| Donnée | Règle |
|---|---|
| Nom, marque, catégorie | Obligatoires. Le nom distingue la pièce de ses variantes (KV, S, mAh, ampérage, version) |
| Poids | Obligatoire, **publié**, pour une seule unité. Absent ou contradictoire : la pièce n'entre pas |
| Source | Obligatoire : page réellement ouverte, et date |
| Taille de quad (`classes`) | Obligatoire : notre classement, plusieurs valeurs possibles |
| Tout le reste | Facultatif. Non publié ou contradictoire : champ absent, « Donnée manquante » à l'écran |

Une pièce avec son seul poids est donc acceptée. Mais on cherche d'abord les données qui font marcher un calcul ou un contrôle :

| Catégorie | Données à chercher |
|---|---|
| ESC, carte tout-en-un | courant continu par moteur, S, entraxe |
| FC | S, entraxe |
| Châssis | taille d'hélice, entraxes moteur et pile, tailles de caméra |
| Moteur | KV, S, courant maximal, entraxe, tableau de poussée |
| Hélice | diamètre, pas, pales |
| Batterie | S, capacité, C |
| Caméra | format |
| VTX | alimentation, entraxe |
| Récepteur | rien de plus que le poids |

Pièce arrêtée par le fabricant : elle entre si elle est encore courante chez les pilotes. Pas de prix (D15).

## Lots, tailles actuelles
Départ : 447 pièces avec le 007 et le 008. L'ordre part des lacunes, puis des pièces qu'un pilote rachète souvent (casse, usure). C'est un choix du projet [P] : aucun chiffre de vente n'a été consulté.

| Lot | Contenu | Aujourd'hui | À ajouter (environ) |
|---|---|---|---|
| 041-1 | ESC 4-en-1, et FC vendus en pile avec eux | 26 ESC | 40 ESC, 15 FC |
| 041-2 | Récepteurs et caméras | 25 et 38 | 30 et 30 |
| 041-3 | Châssis 5 et 3,5 pouces | 52, toutes tailles | 50 |
| 041-4 | VTX et unités vidéo, analogiques et numériques | 41 | 35 |
| 041-5 | FC seuls et cartes tout-en-un | 55 | 45 |
| 041-6 | Hélices 5 et 3,5 pouces | 68, toutes tailles | 60 |
| 041-7 | Batteries 4S et 6S | 65, toutes tailles | 60 |
| 041-8 | Moteurs 5 pouces | 77, toutes tailles | 45 |
| 041-9 | Moteurs 3,5 pouces et whoops | idem | 45 |
| 041-10 | Whoops : châssis, hélices, batteries | voir ci-dessus | 55 |

**SpeedyBee, sans priorité** : 17 cartes et ESC du catalogue sont marqués « Discontinued » sur le site du fabricant, comme toutes les pages de ce type ouvertes, même récentes (043). Rien ne prouve qu'ils ne se vendent plus : ils restent au catalogue. Aux lots 041-1 et 041-5, ajouter les modèles SpeedyBee manquants comme ceux des autres marques. Une carte ou un ESC SpeedyBee **sans** ce mot : le dire au PO, le mot aurait alors un vrai sens.

Total : environ 510 pièces, soit un catalogue d'environ 950. Les moteurs passent tard : c'est la catégorie la mieux fournie, et chaque tableau de poussée se relit point par point.

**En parallèle** : jamais deux lots sur la même catégorie, donc le même fichier. Au départ, 041-1, 041-2, 041-3 et 041-4 peuvent tourner ensemble. 041-5 attendait 041-1 et le BUG-011 (courant des ESC existants), terminés le 2026-12-27 ; 041-9 attend 041-8 ; 041-10 attend 041-3, 041-6 et 041-7. Le 039 (moteurs) ne tourne pas en même temps que 041-8 ou 041-9.

## Nouvelles tailles de quad, ensuite
Pour chaque taille, un lot « règles » passe **avant** les données : sinon l'appli proposerait des pièces qu'elle calcule mal.

| Lot | Contenu | Taille |
|---|---|---|
| 041-11 | Règles 2 à 3 pouces | S |
| 041-12 | Châssis, hélices et batteries 2 à 3 pouces, environ 75 pièces | M |
| 041-13 | Moteurs 2 à 3 pouces, environ 45 pièces | M |
| 041-14 | Règles 7 pouces longue distance, dont Li-ion | M |
| 041-15 | Châssis, moteurs et hélices 7 pouces, environ 60 pièces | M |
| 041-16 | Batteries longue distance, dont Li-ion, environ 30 pièces | S |

Avec ces lots : environ 1 150 pièces. La suite (4 et 6 pouces, compléments) se décide d'après les pièces que le porteur ne trouve pas.

### Ce que ça change au moteur de calcul

| Sujet | 2 à 3 pouces | 7 pouces |
|---|---|---|
| Classe et filtre | à ajouter au schéma, avec leurs textes `cat.taille.*` | idem |
| Repères KV (contrôle 6) | 3 pouces : déjà là. 2 et 2,5 pouces : à ajouter ; d'ici là, « non vérifié » | à ajouter : environ 980 à 1 300 KV en 6S [F] |
| Repli du temps de vol | 300 W/kg à vérifier. Hélices sous conduit : mêmes doutes que le 040 | 250 W/kg calé sur nos quads actuels, à vérifier pour un quad de croisière |
| Style de vol | inchangé | « Vol calme » (× 1,2) à comparer à une vraie croisière |
| Type de batterie | inchangé | **Li-ion inconnue du modèle** : tension, part utilisable (80 %, H4) et textes de stockage en dépendent. Architecte à consulter : schéma, base et sauvegarde sont touchés |
| Contrôle 8 (décharge) | inchangé | alerte orange probable en Li-ion : texte à relire |
| Bornes de plausibilité | à contrôler | batterie limitée à 700 g et 6 000 mAh : à élargir |

Source des plages KV [F] : tableau hélice / moteur / KV d'Oscar Liang (`docs/sources.md`), relu le 2026-12-25. Il donne en 4S 5 000 à 6 000 KV pour un 2 pouces, et 4 500 à 5 000 KV pour un cinewhoop de 2,5 pouces. Les seuils d'alerte seront [P].

La Li-ion touche à la **sécurité** : valeurs [P] et textes à faire relire par un pilote expérimenté avant la publication publique.

## Pages qui refusent la lecture automatique
**L'équipe ne lit pas** une page ou une image dont l'hébergeur interdit la lecture automatique (`robots.txt`), la refuse (erreur 403…) ou affiche une vérification anti-robot. Pour une image, c'est le `robots.txt` de **son** hébergeur qui compte, souvent différent de celui de la page : le vérifier avant de l'ouvrir. Ni contournement, ni copie en cache, ni résumé de moteur de recherche. Dans l'ordre :

1. **Autre source** : page ou notice PDF du fabricant, puis une boutique qui accepte la lecture.
2. **Liste à lire par le porteur**, dans la fiche du lot : pièce, adresse, données à relever. Il ouvre la page dans son navigateur et donne les valeurs ou une capture ; le développeur saisit. **20 pièces au plus par lot**, les plus courantes.
3. **Pièce laissée de côté**, notée avec sa raison. Le pilote peut l'ajouter à la main.

**Façon de lire (2026-12-25)** : le client s'annonce comme lecteur automatisé, jamais sous un nom de navigateur, et reste le même pour tout le lot. `robots.txt` lu à part, avant toute page, en appliquant aussi les règles qui visent les assistants automatisés par leur nom. **Un seul refus arrête tout pour ce site** : ni autre client, ni autre adresse, ni nouvel essai dans le lot. Panne du site (5xx) : un seul nouvel essai, avec le même client.

Déjà rencontrés (006 à 008) : Pyrodrone, GetFPV, RaceDayQuads, Rotor Riot, CNHL, BETAFPV, RadioMaster, Rush, HGLRC, Diatone, Lumenier, RunCam, HDZero ; Flyfish RC par son `robots.txt`. À revérifier au début de chaque lot : un site peut changer.

### À relire dans un navigateur, tickets précédents
| Pièces | Raison |
|---|---|
| **SpeedyBee (4)**, du 007 : moteur 1507 3600KV et son tableau, châssis Master3X, AIO F405 V2 35A et 40A | fiches en image, hébergeur interdit par son `robots.txt` |
| **Flyfish RC (4)**, du 006 : Volador II VX5 O4, Volador II VD5 O4, FIFTY5 O4 Pro, Tony 5 O3 | `robots.txt` du site |
| 28 pièces du 006 et 57 du 008, listées dans leurs fiches | lues une seule fois |
| 29 pièces du 041-2, listées dans sa fiche | lues une seule fois ; quatre sites refusent depuis la lecture |
| 6 pièces Flywoo du 041-4, listées dans sa fiche | lues une seule fois ; le site refuse depuis la lecture |
| Flywoo GOKU VTX625 V2 (045) : [page](https://flywoo.net/products/flywoo-goku-vtx625-transmitter), entraxes 20, 16 et 26 mm à confirmer | le site refuse la lecture automatique |
| 32 pièces du 041-1 (Holybro, HGLRC, Rush, SEQURE, Lumenier, XILO), listées dans sa fiche | lues une seule fois |

Les 22 pièces GEPRC du 007 ont été relues sur la page brute : plus rien à faire. Commencer par les huit premières, par une autre source ou par le porteur. Ce qui reste non confirmé avant la publication publique lui est présenté : garder ou retirer.

### Essais GEPRC à saisir, lot 041-9
SPEEDX2 1804 2450KV, 1804 3450KV et 2105.5 3450KV ont des essais avec « GF D90*3 », hélice du catalogue, publiés **en image**. À relire **en pleine taille**, deux fois, avant toute saisie, si l'hébergeur de l'image l'autorise ; sinon, liste du navigateur. Une ligne illisible n'est pas saisie.

## Règles communes à tous les lots
- Notice : `docs/catalogue.md`. Jamais eCalc ni une base concurrente. Une boutique se lit pièce par pièce, sans aspirer son catalogue.
- Pièce déjà au catalogue pour une autre taille : ajouter la classe, pas un doublon.
- Une pièce dont la taille annoncée n’a pas encore de classe attend le lot qui la crée. Si la page n’annonce aucune taille, le classement reste le nôtre, d’après les pièces voisines (PO, 2026-12-25, 041-4).
- **Taille d'une pièce** (PO, 2026-12-26, 041-12) [P] : une taille en pouces écrite pour cette pièce. Le nom d'un quad ne compte que si une page lue écrit la taille de ce quad. Une catégorie de boutique ou de fabricant confirme un classement, elle ne le fonde pas. Sans taille écrite : pièces voisines, nommées dans la remarque. Vaut à partir de maintenant ; les classes déjà fixées ne changent pas.
- **Tableau de comparaison** (PO, 2026-12-26, 041-12) [P] : relever l'en-tête de la colonne avec la valeur, et le noter dans la citation. Une page qui décrit plusieurs versions : vérifier que la phrase vise bien celle du catalogue, par exemple par son poids.
- **Taille d'un moteur** (PO, 2026-12-26, 041-9 et 041-13) [P] : la taille annoncée pour un KV précis passe avant la plage générale de la page. Sans taille pour ce KV, on suit la plage, limitée aux tailles essayées à une tension courante. Sans essai valable, on garde les tailles de la plage que confirment un moteur voisin et le repère KV, s'il existe. **Un essai calculé par le fabricant n'est pas un essai** : deux tableaux proportionnels à chaque point ne sont pas deux mesures. La partie « sans essai valable » vaut pour les pages lues à partir du 2026-12-26 ; les classes déjà fixées ne changent pas.
- Une erreur vue dans une pièce existante est notée dans la fiche du lot, pas corrigée en passant.
- `versionCatalogue` est dans les neuf fichiers : elle change une seule fois, **à la fusion**, pas dans chaque lot.
- Chaque lot reçoit sa fiche à son lancement (`041-1-esc.md`…), avec les pièces écartées et leur raison.

## Critères d'acceptation, pour chaque lot de données
- [ ] Chaque pièce a les données obligatoires, lues sur une page réellement ouverte.
- [ ] Aucune valeur devinée ; les données absentes ou écartées sont listées dans la fiche.
- [ ] Aucun doublon de marque et de nom dans une catégorie.
- [ ] Tableaux de poussée relus une seconde fois, point par point.
- [ ] Codes de réserve posés (043) ; remarque utile sans code : signalée au PO.
- [ ] La QA relit à la source toutes les pièces à tableau de poussée, et au moins une sur trois parmi les autres [P]. Une erreur trouvée : tout le lot est relu.
- [ ] Liste pour le porteur : 20 pièces au plus.
- [ ] `npm run verifier` passe.

Un lot « règles » a ses propres critères, écrits par le PO avant le développement, et ses valeurs dans `docs/sources.md`.

## À surveiller
Au-delà de 150 pièces dans une catégorie [P], un filtre par marque devient sans doute utile : à proposer au porteur, avec une maquette.

## Hors périmètre
Mise à jour du catalogue en ligne, prix, photos des pièces, envoi par les pilotes de leurs pièces ajoutées.
