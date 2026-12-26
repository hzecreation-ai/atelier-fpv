# 057 — Corrections de textes avant la première version

- Taille : S — Écran : oui (textes, et « Scanner » caché sur une liste vide) — US : 033, point 2.
- Dépend de : 019, 023, 030 (faits). Suite : 058 (glossaire).
- Statut : **terminé** (2026-12-26), revue + QA verte, fusionné dans `develop` en local — **Non vérifié sur appareil** : critères du Galaxy encore ouverts

## But
Appliquer la relecture des textes faite par le PO pour le 033 : ce qui est obligatoire avant la première version, et le confort.

## Écarts avec la relecture
- **« Terrain » et « Nuit » sont gardés** (porteur, 2026-12-26) : les six textes du §2 qui les concernent ne changent pas.
- **`quad.batteries.deja_aide`** : corrigé avec le 056, présent dans `develop`. **`sauvegarde.rappel.notif.aucune`** : corrigé dans la branche du 032, arrive avec sa fusion.
- **Glossaire** (§4.1) : ticket 058.

## Relecture du PO (2026-12-26), mot pour mot
Critères cochés : vérifiés par les tests et les captures.

**Bilan** : les textes sont bons dans l'ensemble. Aucune promesse (« garanti », « sans risque », « compatible » affirmé), aucun « vous », aucune faute relevée. 6 textes existants à corriger avant la première version, 1 texte à ajouter, 1 petit écran (glossaire), 1 changement de comportement (« Scanner »). Tout le reste est du confort.

« Validé » = texte du §6.6 de `besoins.md` ou d'une maquette validée par le porteur : à lui signaler. Pour le §6.6, changer `fr.json` et le tableau **en même temps** (un test les compare).

### 1. Textes à changer : obligatoire avant la première version

| Clé | Texte actuel | Texte proposé | Raison |
|---|---|---|---|
| `bat.stockage.marquee_stockage` (**validé**, §6.6) | Mise en stockage | Marquer en stockage | Le bouton ne dit pas ce qu'il fait. Un débutant peut croire qu'il lance le stockage, ou l'appuyer avant de l'avoir fait : le rappel s'arrête et la batterie reste pleine. Même mot que « Marquer chargée » et que le menu. |
| `sauvegarde.manque.historique_batterie` | Batterie {{nom}} : une partie de l'historique. Son nombre de cycles peut être trop bas, et l'appli peut se tromper en la disant chargée ou non. Vérifie sa tension, puis marque-la chargée ou mise en stockage. | Batterie {{nom}} : une partie de l'historique. Son nombre de cycles peut être trop bas, et l'appli peut se tromper en la disant chargée ou non. Regarde si elle a gonflé et vérifie sa tension. Si elle n'est pas gonflée, marque-la chargée ou en stockage. | Suit le nouveau nom du bouton. |
| `bat.fiche.charge_sans_date.aide` (**validé**, §6.6) | L'appli ne sait pas depuis quand : l'heure du téléphone a pu être fausse, ou la charge est très ancienne. Vérifie sa tension. Si elle est pleine et que tu ne voles pas bientôt, mets-la en stockage. | L'appli ne sait pas depuis quand : l'heure du téléphone a pu être fausse, ou la charge est très ancienne. Vérifie sa tension et regarde si elle a gonflé. Si elle est pleine, pas gonflée, et que tu ne voles pas bientôt, mets-la en stockage. | Sécurité. D37 : on ne propose jamais le stockage sans parler du gonflement. Ici la charge est peut-être très ancienne : c'est le cas le plus à risque, et le seul texte oublié. |
| `bat.avertissement.general` (**validé**, §6.6) | Ces rappels t'aident à suivre tes batteries. Ils ne remplacent pas les consignes du fabricant de ta batterie et de ton chargeur. | Les rappels de l'appli t'aident à suivre tes batteries. Ils ne remplacent pas les consignes du fabricant de ta batterie et de ton chargeur. | Remarque 3 de la QA : « ces » ne désigne rien à l'écran. Même phrase que dans « À propos ». L'avertissement reste toujours affiché. |
| `cal.esc.orange` | Le courant continu de l'ESC ({{esc, number}} A) laisse moins de 20 % de marge au-dessus du courant maximal du moteur ({{moteur, number}} A). Ça peut passer, mais l'ESC risque de chauffer en vol très agressif. | Le courant continu de l'ESC ({{esc, number}} A) laisse moins de 20 % de marge au-dessus du courant maximal du moteur ({{moteur, number}} A). L'ESC risque de trop chauffer si tu restes longtemps à plein gaz. Un ESC avec plus de marge serait plus prudent. | « Ça peut passer » est un feu vert que rien ne prouve, et le texte ne disait pas quoi faire. Niveau inchangé. |
| `build.choix.rappel_esc` | Ta carte fait FC et ESC ? Choisis-la dans « FC » : l'ESC sera compté avec. | L'ESC alimente les moteurs et règle leur vitesse. Ta carte fait FC et ESC ? Choisis-la dans « FC » : l'ESC sera compté avec. | Remarque 1 : le sigle est expliqué là où le débutant doit choisir. |

`build.choix.rappel_vtx`, même raison mais moins gênant (le VTX se devine à côté de la caméra) : voir le tableau suivant. Je recommande de le faire dans le même lot.

**Texte à ajouter, obligatoire** : `build.choix.rappel_fc` : « Le FC (contrôleur de vol) est le cerveau du quad : il lit tes commandes et stabilise le vol. » À afficher comme les autres rappels, en choisissant le FC d'un build ; aujourd'hui, seul ce rôle n'a pas de rappel parmi les trois sigles.

### 2. Textes à changer : confort

| Clé | Texte actuel | Texte proposé | Raison |
|---|---|---|---|
| `build.choix.rappel_vtx` | Ta carte FC intègre un VTX ? Choisis-la dans « FC » : il sera compté avec. | Le VTX envoie l'image de ta caméra à tes lunettes. Ta carte FC intègre un VTX ? Choisis-la dans « FC » : il sera compté avec. | Sigle expliqué au bon endroit. |
| `bat.liste.vide` | Ajoute ta première batterie pour suivre ses cycles et son état. | Ajoute ta première batterie pour compter ses cycles (un vol, puis une recharge) et suivre son état. | « Cycle » expliqué au premier contact. |
| `bat.ri.vide` | Note la valeur lue sur ton chargeur pour suivre son évolution. | La résistance interne monte en général quand une batterie s'use. Si ton chargeur l'affiche, note-la ici pour suivre son évolution. | Dit à quoi elle sert, et que tous les chargeurs ne l'affichent pas. [P], à relire par le pilote expérimenté. |
| `cal.liste.vide` | Compose ton premier build pour estimer son poids, son rapport poussée/poids et son temps de vol. | Compose ton premier build, pièce par pièce, pour estimer son poids, son rapport poussée/poids et son temps de vol. | « Build » se comprend tout seul. |
| `bat.scan.inconnu.aide` | Si tu as une sauvegarde de tes batteries, importe-la d'abord : l'import remplace ce qui est dans l'appli. | Si tu as une sauvegarde de tes batteries, importe-la d'abord, dans Plus, puis Sauvegarde. L'import remplace tout ce qui est dans l'appli. | Ne disait pas où aller. |
| `quad.batteries.deja_aide` (056) | Tu peux seulement les enlever. | Gonflées, retirées ou à l'état inconnu : tu peux seulement les enlever de ce quad. | Ne disait pas pourquoi. |
| `sauvegarde.rappel.notif.aucune` | Aucune sauvegarde notée sur ce téléphone. Fais-en une et garde-la ailleurs, au cas où tu le perdrais ou le casserais. | Aucune sauvegarde notée sur ce téléphone. Fais-en une et garde-la ailleurs : tu pourrais perdre ou casser ton téléphone. | « Le » se lit mal après « garde-la ». |
| `cat.reserve.pile_30_deconseillee` | Le fabricant déconseille une pile de 30,5 mm sur ce châssis. | Le fabricant déconseille une pile FC/ESC de 30,5 mm sur ce châssis. | Seule, « pile » peut faire penser à une batterie. |
| `apparence.terrain` (**validé**, DV2 bis) | Terrain | Clair | Remarque 2, voir ci-dessous. |
| `apparence.nuit` (**validé**, DV2 bis) | Nuit | Sombre | Remarque 2. |
| `apparence.terrain.a11y` | Passer en mode terrain, clair, pour le plein soleil | Passer en affichage clair, pour le plein soleil | Même mot que le bouton. |
| `apparence.nuit.a11y` | Passer en mode nuit, sombre | Passer en affichage sombre | Même mot que le bouton. |
| `reglages.apparence.terrain` (**validé**) | Terrain (clair, pour le plein soleil) | Clair, pour le plein soleil | Même mot que le bouton. |
| `reglages.apparence.nuit` (**validé**) | Nuit (sombre) | Sombre | Même mot que le bouton. |
| `commun.pas_encore_disponible` | Cette partie n'est pas encore disponible. | (à retirer) | Aucun écran ne l'affiche ; deux tests vérifient son absence, à adapter. |

### 3. Réponses aux quatre remarques de la QA

1. **Mots jamais expliqués** : oui, étendre le glossaire. Une page simple, plus les explications courtes placées au moment du choix (ci-dessus). Pas de bulle ni de mot souligné partout : cela gênerait les pilotes confirmés. Détail au §4.1.
2. **« Terrain »** : « Clair » et « Sombre », avec le soleil et la lune déjà affichés. Un appui par erreur est sans conséquence, donc confort. **Le porteur a validé « Terrain » (DV2 bis)** : à lui montrer ; par défaut, on change. Les six textes changent ensemble ou pas du tout. Le nom interne `terrain` ne change pas.
3. **« Ces rappels… »** : un mot à changer, obligatoire. L'avertissement reste affiché en permanence, rappel ou non.
4. **« Scanner » sur une liste vide** : à cacher, obligatoire. Détail au §4.2.

### 4. Écran ou changement de comportement

#### 4.1 Glossaire
Ticket 058.

#### 4.2 « Scanner » caché tant qu'il n'y a aucune batterie : obligatoire, taille XS
Aujourd'hui, le premier appui d'un débutant peut demander la caméra pour rien. S'il refuse, il devra passer par les réglages du téléphone le jour où il en aura besoin.

- [x] Liste lue et vide (aucune batterie, ni illisible) : pas de bouton « Scanner » ; « Ajouter » est le seul bouton.
- [x] Dès une batterie, même gonflée, retirée ou illisible : « Scanner » est là, en bouton principal.
- [x] Pendant la lecture ou après une erreur : « Scanner » reste, comme aujourd'hui (geste du terrain).
- [x] « Ajouter » ne change pas de place quand le bouton disparaît.
- [x] La permission de la caméra n'est jamais demandée hors du scanner.

Contrepartie acceptée : sur un téléphone neuf, scanner une ancienne étiquette ne mène plus au conseil d'importer. L'import reste dans Plus, Sauvegarde.

#### 4.3 Rappel pour le FC
- [x] `build.choix.rappel_fc` s'affiche en choisissant le FC d'un build, au même endroit que les autres rappels. Les titres « Choisir le FC » et suivants ne changent pas : ils servent aussi de bouton de retour.

### 5. Vérifié et laissé tel quel
- **Alertes et résumés de batterie gonflée, notifications** : consignes complètes, rien d'affaibli. Longs, mais l'action vient en premier.
- **`perso.champ.prix.aide_lot`** (« Achetés par lot ? ») et « Date d'achat » : ils parlent de ce que le pilote a déjà. D20 n'est pas en cause.
- **Explications du temps de vol** : longues, mais sur l'écran « D'où viennent ces chiffres ? », que le pilote ouvre exprès.
- **`apropos.donnees.texte`** : vrai pour les données du pilote sur Android. Le point ML Kit (M2) reste à vérifier avant le Play Store.
- **Deux noms proches, justifiés** : « Bloquant probable » qualifie le montage, pas l'enregistrement ; « Donnée manquante » concerne un chiffre, « Non vérifié » un contrôle.

### 6. Pour le porteur
Une seule question : **« Clair » et « Sombre » à la place de « Terrain » et « Nuit » ?** Recommandé et par défaut : oui. À lui montrer aussi, avec les captures : la page Glossaire et les textes déjà validés qui changent (« Marquer en stockage », la charge sans date, l'avertissement du bas de liste).

## Réalisation (2026-12-26)
**Non vérifié sur appareil.**

- `src/i18n/fr.json` : 12 textes changés, `build.choix.rappel_fc` ajouté, `commun.pas_encore_disponible` retiré. Les textes du §6.6 changent en même temps dans `docs/besoins.md`.
- `app/(onglets)/batteries.tsx` : « Scanner » absent quand la liste est lue et vide. Sa place reste vide, « Ajouter » est au même endroit au pixel près (412 × 915).
- `app/build/[id]/choisir/[role].tsx` : rappel du FC, au même endroit que les autres.
- Maquettes et identité visuelle à jour, ainsi que les tableaux des fiches 011 et 012 que les tests comparent.

**Deux ajustements demandés par les captures**
- **Police agrandie (× 1,3 et plus), aucune batterie** : « Ajouter » est fixe en bas, à la place de « Scanner ». Le nouveau texte est plus long : à 320 en police × 2, le bouton sortait de l'écran. C'est une exception au critère « ne change pas de place ».
- **Fiche d'une batterie chargée** : le bouton de charge est un peu plus large que « -1 » (5 pour 4). « Marquer en stockage » passait sur deux lignes à 412, plus haut que « -1 ». Il y passe encore à 360 et à 320, entier.

**Tests**
- « Scanner » : absent sur une liste vide, là pour une seule batterie dans chaque état et illisible, pendant la lecture et après une erreur ; il part et revient avec la dernière batterie ; caméra jamais demandée depuis la liste.
- Adaptés : l'ancien test « Scanner reste, en second » vérifiait le contraire, il est remplacé ; la question de la caméra part d'une liste avec une batterie ; rappel attendu pour le FC ; les deux vérifications de `commun.pas_encore_disponible` disparaissent avec la clé, et le tableau du 012 passe de 22 à 21 textes.
- **Contre-épreuves**, un test échoue à chaque fois, annulées : « Scanner » toujours là ; caché aussi pendant la lecture ou après une erreur ; illisible comptée comme aucune ; place non réservée ; « Ajouter » sous la phrase en police agrandie ; rappel du FC oublié ; texte du §6.6 changé dans `fr.json` seul.

**Captures** avant et après, 12 écrans, 412 et 320 police × 2, nuit et terrain : aucun texte coupé par un nouveau texte.

Résultats : tests ciblés, 58 suites, 2 096 tests verts ; types et lint sans erreur. Suite complète laissée à la QA.

### Points d'attention pour la revue
- Scan inconnu à 320 en police × 2 : « Rescanner » était déjà sous le bas de l'écran, il descend de 144 de plus. Il reste accessible en défilant.
- `sauvegarde.manque.historique_batterie` : pas de capture, le texte est plus court qu'avant.
- `bat.scan.inconnu.aide` reste caché tant que la sauvegarde l'est.
- `bat.ri.vide` est [P], à relire par un pilote expérimenté avant la publication.
- À montrer au porteur : « Marquer en stockage », la charge sans date et l'avertissement du bas de liste, déjà validés et changés ici.

## Revue + QA (2026-12-26)
**Rouge : un seul texte à corriger (remarque 1).** Le reste est vert.

**Vérifié**
- **§6.6** : `fr.json` et `besoins.md` identiques (test). Les trois textes changés n'enlèvent aucune consigne ; la charge sans date en gagne une.
- **D37** : les 25 textes qui contiennent « stockage » relus un par un. Un seul oubli, remarque 1.
- **`cal.esc.orange`** : rien n'a changé dans `src/domaine`, donc ni le niveau ni le calcul. Le conseil est juste : l'ESC tient au moins le courant maximal du moteur, mais avec moins de 20 % de marge ; c'est le plein gaz prolongé qui le chauffe.
- **« Scanner »** : liste vide, remplie puis vidée par un import fait dans l'onglet Plus, en police × 1, × 1,29, × 1,3 et × 2 ; relecture en panne puis réparée. Les états et la première lecture sont couverts par les tests du développeur.
- **Fiche d'une batterie chargée** (412, 360 et 320, police jusqu'à × 2) : les trois boutons gardent au moins 56 de haut, bien plus de 48 de large, et 12 entre eux ; « -1 » fait encore 119 de large à 320. « Marquer en stockage » et « -1 » font chacun leur geste, sans toucher à l'autre.
- **Captures** « après », 12 écrans, deux largeurs, deux thèmes, et les largeurs limites : aucun nouveau texte coupé, boutons entiers.
- Suite complète, 231 fichiers et 8 853 tests réussis, dont 1 `it.failing` (remarque 1) ; types, lint, expo-doctor (20/20), export Android et iOS.

| N° | Classe | Remarque |
|---|---|---|
| 1 | Important | `sauvegarde.manque.historique_batterie` dit « Vérifie sa tension, puis marque-la chargée ou en stockage » sans parler du gonflement, contraire à D37. Il s'affiche aussi pour une batterie notée gonflée, qu'on ne peut pas marquer. Proposition, à valider par le PO : « … Regarde si elle a gonflé et vérifie sa tension. Si elle n'est pas gonflée, marque-la chargée ou en stockage. » Test `it.failing` prêt. |
| 2 | Mineur | Scan inconnu à 320 en police × 2 : « Rescanner » est hors de l'écran. On comprend qu'il faut défiler, car la phrase est coupée en plein milieu (« dans Plus, puis… »), et « Fermer » reste en haut. Plus tard, le fixer en bas comme « Ajouter » serait plus sûr. Ne bloque pas. |

**Contre-épreuves** (code cassé, test en échec, code restauré) : « Scanner » caché en erreur ; toujours là ; deux « Ajouter » en police agrandie ; boutons collés ; bouton de charge plus étroit que « -1 » ; gonflement retiré de la charge sans date ; texte du §6.6 changé dans `fr.json` seul.

**Tests** : `tests/ui/textes-premiere-version-revue.test.tsx`. Tout nouveau texte qui parle de stockage sans parler du gonflement y échoue, sauf s'il est ajouté à la liste des textes sans conseil.

**Non vérifié** : essai sur le Galaxy S25 Ultra, dont les appuis au doigt sur les trois boutons.

**Remarque 1 corrigée (chef de projet, 2026-12-26)** : texte de la revue appliqué ; il reprend D37. Test repassé en `it`.
