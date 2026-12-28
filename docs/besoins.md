# Fiche des besoins — appli « calculateur de build + carnet d'atelier » pour quads FPV

État : **validée par le porteur le 2026-12-18**, avec toutes les propositions de la section 13 (voir D7 à D16).
Nom de l'appli : « Atelier FPV » (nom de travail).

---

## 1. Objectif

Aider un pilote qui construit ses quads FPV à :
1. **savoir avant d'acheter** si son assemblage de pièces tient la route (poids, puissance, temps de vol, pièces qui ne vont pas ensemble) ;
2. **garder la trace** de ses quads et de ses batteries une fois construits (pièces, prix, poids, usure des batteries).

En une phrase : *« Je compose mon quad, l'appli me dit s'il tient la route ; une fois construit, elle devient le carnet de ce quad et de ses batteries. »*

## 2. Décisions du porteur (2026-12-18)

| # | Décision | Date |
|---|----------|------|
| D1 | L'idée retenue combine un **calculateur de build** (avant de construire) et un **carnet d'atelier** (après). | 2026-12-18 |
| D2 | Support : **appli téléphone**. | 2026-12-18 |
| D3 | Pièces : un **petit catalogue de pièces courantes** fourni au départ ; le pilote peut **ajouter les siennes**. | 2026-12-18 |
| D4 | Données : **tout reste sur le téléphone, sans compte**, avec une **sauvegarde possible (export / import)**. | 2026-12-18 |
| D5 | Modèle économique : **gratuit** pour la première version. | 2026-12-18 |
| D6 | Première version (MVP) : **calculateur, fiches quad, suivi des batteries**. Heures de vol et crashs : **version suivante**. | 2026-12-18 |
| D7 | Nom de travail : **« Atelier FPV »**, modifiable plus tard. | 2026-12-18 |
| D8 | Téléphones : **Android et iPhone** ; appareil de test : **Samsung Galaxy S25 Ultra (Android)**. | 2026-12-18 |
| D8 bis | Le porteur a déjà un **compte développeur Google Play** (une appli en test interne). Diffusion de test possible par Google Play ; compte Apple : pas pour l'instant. | 2026-12-18 |
| D9 | Langue : **français d'abord**, conçu pour ajouter l'anglais en V2. | 2026-12-18 |
| D10 | Catalogue de départ : **5 pouces freestyle, 3,5 pouces, whoops 65/75 mm**, environ 15 à 25 pièces par catégorie. | 2026-12-18 |
| D11 | Seuils et facteurs du calcul : **valeurs de la section 7 au départ**, ajustées ensuite avec les quads du porteur. | 2026-12-18 |
| D12 | Rappel de stockage : **2 jours par défaut, réglable**. | 2026-12-18 |
| D13 | Cycle : **compté au scan au retour du vol** (« +1 cycle »). | 2026-12-18 |
| D14 | QR codes : **planche A4** (codes d'environ 15 mm, numéro lisible) ; étiquettes plus tard. | 2026-12-18 |
| D15 | Prix : **en euros, saisis par le pilote**. | 2026-12-18 |
| D16 | Poussée : **fiches des fabricants**, plus les sources du porteur s'il en donne. | 2026-12-18 |
| D17 | Catalogue **le plus complet possible**, pièces regroupées par catégorie (complète D3 et D10, qui fixaient un petit catalogue de départ). Une pièce absente s'**ajoute à la main**. La règle de qualité ne change pas : source notée pour chaque pièce, donnée non publiée laissée manquante. | 2026-12-25 |
| D18 | Corriger une pièce du catalogue vaut pour **tous les builds** qui l'utilisent, **jamais pour les fiches quad**. | 2026-12-25 |
| D19 | Un nouveau build est **créé tout de suite, avec un nom provisoire**. | 2026-12-25 |
| D20 | Lien **« Voir la source »** gardé sur la fiche d'une pièce, même quand la page est une boutique : il prouve le chiffre. Jamais de prix, de mot « acheter » ni de lien affilié (précise le §3). | 2026-12-25 |
| D21 | Nouvelles tailles du catalogue : **2 à 3 pouces d'abord, puis 7 pouces**. | 2026-12-25 |
| D22 | Pages que l'équipe ne peut pas lire : le porteur les ouvre lui-même, **20 au plus par lot**, en commençant par les 6 pages de temps de vol, **avant la publication publique**. | 2026-12-25 |
| D23 | Résultats d’un build : **écran à part**, avec un résumé (poussée/poids et poids) sous la liste des pièces, qui suit chaque changement. | 2026-12-25 |
| D24 | Comparaison de deux builds : **côte à côte, sans désigner de gagnant**, car les fourchettes se recouvrent souvent. | 2026-12-25 |
| D25 | Valider un build en quad : **un court écran prérempli** avant de créer la fiche. | 2026-12-25 |
| D26 | Poids pesé d’un quad : **toujours sans batterie**. | 2026-12-25 |
| D27 | Remplacer une pièce d’un quad : **en un appui**, avec « Annuler » pendant 6 secondes. | 2026-12-25 |
| D28 | Supprimer un quad : **définitif après confirmation** ; ses batteries et leurs cycles restent. | 2026-12-25 |
| D29 | Après « +1 cycle » : **rester sur la fiche**, avec « Annuler » et « Scanner la suivante ». | 2026-12-25 |
| D30 | **Marquer plusieurs batteries d’un coup**, chargées ou en stockage. | 2026-12-25 |
| D31 | Message « tension au repos basse » : **pas au MVP** ; le type de batterie étant facultatif, son absence pourrait rassurer à tort. | 2026-12-25 |
| D32 | Après un export : l’appli **demande si le fichier est arrivé** avant de noter la date de sauvegarde. | 2026-12-25 |
| D33 | Avant un import : **« Sauvegarder d’abord ce téléphone » est le bouton principal**. | 2026-12-25 |
| D34 | Transfert direct d’un téléphone Android à l’autre : **laissé possible** (BUG-001). | 2026-12-25 |
| D35 | iPhone : **un petit module local exclut la base de la sauvegarde iCloud**, dans un ticket à part, avant toute diffusion sur iPhone (BUG-001). | 2026-12-25 |
| D36 | Repère KV des **7 pouces en 6S** : 980 à 1 300 KV, orange au-dessus de 1 300, rouge au-dessus de 1 600. À faire relire par un pilote expérimenté avant la publication. **Remplacée par D38 le 2026-12-28.** | 2026-12-26 |
| D37 | Rappel de stockage : ses six textes disent **« si elle n'est pas gonflée »**, avant la tension. Une batterie a pu gonfler sans que le pilote l'ait vu, ou un ancien rappel rester dans le téléphone. | 2026-12-26 |
| D38 | Repère KV des **7 pouces en 6S** : « ok » de 980 à 1 500 KV, orange au-dessus de 1 500, rouge au-dessus de 1 800. **Remplace D36.** La plage publiée reste 980 à 1 300 [F] ; le haut à 1 500 et les seuils sont [P], validés par le porteur en tant que pilote (ticket 067). | 2026-12-28 |

## 3. Principes produit

1. **Utile à l'établi comme au terrain** : ça marche sans réseau, en quelques gestes, avec des gros boutons.
2. **Honnête sur les chiffres** : tout calcul est présenté comme une **estimation**, avec sa marge d'erreur, et on montre d'où vient le chiffre.
3. **Le pilote reste maître** : il peut corriger n'importe quelle valeur (poids réel pesé, prix payé, poussée mesurée). Sa valeur passe avant celle du catalogue.
4. **Un avertissement n'est pas une interdiction** : l'appli signale une incompatibilité, elle n'empêche jamais d'enregistrer un build.
5. **Ses données lui appartiennent** : rien de ce qu'il note ne part du téléphone sans action volontaire (export). Exception connue, qui ne porte pas sur ses données d'atelier : sur Android, l'outil de Google qui lit les QR codes envoie des mesures techniques, et l'appli le dit (059, précisé le 2026-12-26).
6. **Simple d'abord** : un débutant doit pouvoir faire un premier build sans connaître tous les termes ; les champs avancés sont facultatifs.

### Ce que le produit ne fait pas (MVP)
- Pas de compte, pas de serveur, pas de synchronisation automatique entre téléphones.
- Pas de réseau social, pas de partage public de builds (peut-être plus tard).
- Pas de vente, pas de liens d'achat ni de publicité dans la première version.
- Pas de réglage du contrôleur de vol (pas de remplacement de Betaflight ou équivalent), pas de lecture des journaux de vol (« blackbox »).
- Pas de simulation physique fine (pas de soufflerie virtuelle) : des estimations simples et expliquées.
- Pas de conseil réglementaire (règles de vol, enregistrement des drones) : au mieux un lien vers la source officielle, plus tard.
- Pas de pilotage de chargeur ni de lecture automatique des batteries (tout est saisi ou scanné par le pilote).

## 4. Utilisateurs types et conditions d'usage réelles

**P1 — Le constructeur confirmé (persona principal, profil du porteur)**
Construit et répare ses quads (5 pouces freestyle, parfois petits « whoops » ou « cinewhoops »), possède 3 à 10 quads et 10 à 40 batteries.
- *À l'établi* : à la maison, le soir, téléphone posé à côté du fer à souder, mains parfois sales ou occupées ; il compare des pièces avant de commander.
- *Au terrain* : dehors, plein soleil ou froid, parfois gants, casque-lunettes sur le front, souvent **sans réseau** ; il enchaîne les batteries et veut noter une batterie en **moins de 5 secondes** (scanner le QR code et valider).

**P2 — Le débutant qui prépare son premier build**
Connaît mal les règles de compatibilité, a peur d'acheter des pièces qui ne vont pas ensemble. Utilise surtout le calculateur, chez lui, sur son téléphone, en lisant des guides en parallèle.

## 5. Glossaire (pour tout le monde)

- **Build** : un assemblage de pièces formant un quad (prévu ou réel).
- **Châssis (frame)** : la structure ; elle fixe la taille maximale des hélices et les entraxes de fixation.
- **KV** : vitesse du moteur par volt (un moteur 1900 KV sous 25 V tourne à environ 47 500 tours/minute à vide).
- **Lipo / S / mAh / C** : la batterie ; « S » = nombre d'éléments (6S ≈ 22,2 V), « mAh » = capacité, « C » = courant maximal annoncé.
- **ESC** : le variateur qui alimente les moteurs ; il a un courant maximal et une plage de tensions acceptées.
- **FC** : contrôleur de vol (le « cerveau »).
- **VTX** : émetteur vidéo.
- **Entraxe de fixation** : écartement des trous (ex. 30,5 × 30,5 mm pour la pile FC/ESC, 16 × 16 mm pour un moteur).
- **Poids total (AUW)** : poids en vol, batterie comprise.
- **Rapport poussée/poids** : poussée maximale totale divisée par le poids total (ex. 8:1 = très nerveux).
- **Cycle** : une utilisation complète d'une batterie (vol puis recharge).
- **Tension de stockage** : tension à laquelle on range une batterie qu'on n'utilise pas tout de suite, environ 3,8 V par élément pour une lipo (mode « stockage » des chargeurs) ; pour LiHV et Li-ion, suivre la valeur du fabricant. Une lipo laissée pleine plusieurs jours s'use plus vite et peut gonfler.
- **Batterie gonflée** : enveloppe gonflée, signe d'usure ou de dommage interne. Elle peut prendre feu : on ne la recharge plus et on ne vole plus avec.

## 6. User stories du MVP

Priorités : **M** = indispensable, **S** = souhaitable, **C** = si le temps le permet.

### 6.1 Catalogue de pièces (CAT)

**CAT-1 (M)** — En tant que pilote, je veux choisir mes pièces dans un catalogue le plus complet possible, afin de ne pas tout saisir moi-même (D17).
- Le catalogue contient au moins les catégories : châssis, moteurs, hélices, ESC (ou pile FC+ESC), FC, batteries, caméras, VTX, récepteurs.
- Chaque pièce affiche nom, marque, poids, et ses caractéristiques utiles au calcul (voir section 7).
- Les pièces sont regroupées par catégorie. Une recherche par texte retrouve une pièce en tapant une partie de son nom.
- Le catalogue fonctionne sans réseau, et reste fluide avec environ 1 500 pièces.
- Une pièce entre au catalogue avec au moins un nom, une marque, une catégorie et un poids publié, avec sa source. Une donnée utile non publiée s'affiche « donnée manquante ». Lots prévus : `docs/tickets/041-elargir-catalogue.md`.

**CAT-2 (M)** — En tant que pilote, je veux ajouter ma propre pièce, afin d'utiliser une pièce absente du catalogue.
- Seuls le nom, la catégorie et le poids sont obligatoires ; les autres champs sont facultatifs.
- Quand la recherche ne trouve pas la pièce, un seul appui ouvre l'ajout, avec le nom déjà tapé (D17).
- Une pièce ajoutée est réutilisable dans tous les builds et marquée « ma pièce ».
- Si un champ nécessaire à un calcul manque, le calcul indique clairement « donnée manquante : … » au lieu d'un chiffre faux.

**CAT-3 (S)** — En tant que pilote, je veux corriger une pièce du catalogue (poids pesé, prix payé), afin que mes calculs reflètent mon matériel.
- La correction ne modifie que ma copie ; la valeur d'origine reste visible.

### 6.2 Calculateur de build (CAL)

**CAL-1 (M)** — En tant que pilote, je veux composer un build pièce par pièce, afin de voir ses caractéristiques avant de l'acheter.
- Un build comprend : 1 châssis, 4 moteurs (une référence), hélices, ESC, FC, batterie, caméra, VTX, récepteur, plus des « divers » (vis, sangle, antenne, GoPro…) avec un poids libre.
- Un build peut être enregistré incomplet et repris plus tard.

**CAL-2 (M)** — Je veux voir le **poids total** et le **prix total**.
- Poids total = somme des poids des pièces (moteurs × 4, hélices × 4) + divers, avec et sans batterie.
- Prix total = somme des prix connus ; si un prix manque, c'est signalé (« prix incomplet »).

**CAL-3 (M)** — Je veux voir la **poussée maximale** et le **rapport poussée/poids**, afin de savoir si le quad sera mou ou nerveux.
- Affichage avec une étiquette lisible : moins de 2:1 « insuffisant » (orange), 2 à 3:1 « juste », 3 à 5:1 « tranquille / cinéma », 5 à 8:1 « freestyle », plus de 8:1 « très nerveux (freestyle musclé / course) » (décision du porteur du 2026-12-18, architecture A5).
- Si la poussée moteur+hélice+tension n'est pas connue, l'appli le dit et propose de saisir une valeur (ex. lue sur la fiche du fabricant).

**CAL-4 (M)** — Je veux un **temps de vol estimé**, afin de choisir ma batterie.
- Affiché en fourchette (ex. « 3 min 30 à 5 min ») avec la mention « estimation ». Les deux bornes sont arrondies vers le bas, aux 10 secondes (PO, 2026-12-25) [P].
- Trois styles de vol au choix : vol calme / freestyle / course (le temps baisse de l'un à l'autre).
- Changer la batterie met à jour poids, rapport poussée/poids et temps de vol immédiatement.

**CAL-5 (M)** — Je veux être **averti des incompatibilités**, afin d'éviter d'acheter des pièces qui ne vont pas ensemble.
Contrôles minimum (chacun avec un message en français simple et la raison) :
1. Hélices plus grandes que ce que le châssis accepte (règle exacte ci-dessous).
2. Entraxe des trous moteur différent de celui des bras du châssis.
3. Entraxe de la pile FC/ESC différent de celui du châssis.
4. Courant maximal de l'ESC inférieur au courant maximal du moteur + 20 % de marge.
5. Nombre d'éléments de la batterie (S) hors de la plage acceptée par l'ESC, le FC, le VTX ou le moteur.
6. KV trop élevé pour la tension et la taille d'hélice (risque de surchauffe), selon le tableau de repères de la section « 7 bis. Repères KV » (ex. 5 pouces : environ 1700–2100 KV en 6S, 2300–2700 KV en 4S). Sans repère pour la combinaison : « non vérifié ».
7. Taille de caméra (nano / micro / 20 mm / mini / standard) non prévue par le châssis (règle exacte ci-dessous).
8. Décharge maximale de la batterie (capacité × C) inférieure au courant maximal total estimé (règle exacte ci-dessous).
- Chaque alerte a un niveau : « bloquant probable » (rouge) ou « à vérifier » (orange). Aucune n'empêche d'enregistrer (principe 4).
- Si une donnée manque pour un contrôle, le contrôle est marqué « non vérifié » (et pas « OK »).

**Contrôle 8, décharge de la batterie** (PO, 2026-12-26, ticket 062) [P]. On compare capacité × C à 4 × le courant maximal d'un moteur.

| Capacité × C | Résultat |
|---|---|
| 100 % ou plus | OK, ou non vérifié si le courant ou l'hélice ne permet pas de dire OK |
| de 80 % à moins de 100 % | **non vérifié** `cal.decharge.proche` : l'écart est trop petit pour trancher |
| moins de 80 % | orange `cal.decharge.insuffisante`, jamais rouge |

- Le palier demande tout ce qu'un OK demande, avec 80 % à la place de 100 %, sauf la règle du 071 : elle retire des OK, sans ajouter d'alerte. **L'orange reste sous 100 %** pour une Li-ion, une hélice de moins de 2 pouces ou sans diamètre, un courant de moteur trop peu sûr, ou une hélice peut-être trop gourmande pour les 80 %.
- **Taux continu inconnu, taux maximal publié** (`c_max`, PO, 2026-12-27, ticket 065) : même calcul avec ce maximum. S'il donne orange, l'alerte est affichée, avec la remarque `cal.decharge.taux_max` ; tout autre résultat reste non vérifié, **jamais OK**. Un taux continu, publié ou entré par le pilote, passe toujours avant.
- Plusieurs batteries : toujours non vérifié.
- Validés par le porteur, pilote, le 2026-12-28 (067) : les 80 %, le palier, et l'orange sous 100 % pour une Li-ion. Au second lot (068), même date : OK quand la batterie égale tout juste le courant des moteurs. Aux lots 3 et 4 (069), même date : orange sous 100 % et OK sans marge pour une hélice de moins de 2 pouces, et calcul avec le taux maximal du 065. L'orange sous 100 % pour une hélice sans diamètre ou un courant trop peu sûr est sans objet pour un pilote (revue 069).

**Contrôle 4, courant continu de l'ESC non prouvé** (`courant_annonce_a`, chef de projet, 2026-12-27, ticket 066) [P]. La page annonce un chiffre, sans prouver qu'il est continu et pour un seul moteur : même calcul avec ce chiffre, pris au plus favorable.

| Courant annoncé, comparé au courant maximal du moteur | Résultat |
|---|---|
| sous 100 % | rouge `cal.esc.rouge_annonce` |
| de 100 % à moins de 120 % | orange `cal.esc.orange_annonce` |
| 120 % ou plus | non vérifié, **jamais OK** |

Un courant continu, publié ou entré par le pilote, passe toujours avant. Textes exacts : fiche du ticket 066.

**Contrôle 1, hélice et châssis** (PO, 2026-12-25). Deux données différentes : le **maximum annoncé** par le fabricant (`helice_max_po`) et la **taille conseillée** ou nominale (« 5" », `helice_conseillee_po`). Des châssis vendus comme « 5 pouces » annoncent un maximum de 5,1 pouces [F] ; les seuils sont des choix du projet [P]. Écart = (hélice − taille du châssis) ÷ taille du châssis, limites comprises.

| Donnée du châssis | Écart | Résultat |
|---|---|---|
| Maximum annoncé (prioritaire) | 0 % ou moins | OK |
| | jusqu'à 3 % | orange `cal.helice.orange_max` |
| | plus de 3 % | rouge `cal.helice.rouge_max` |
| Taille conseillée seulement | 0 % ou moins | OK |
| | jusqu'à 3 % | non vérifié `cal.helice.non_verifie_conseillee` |
| | jusqu'à 10 % | orange `cal.helice.orange_conseillee` |
| | plus de 10 % | rouge `cal.helice.rouge_conseillee` |
| Aucune, ou diamètre d'hélice inconnu | – | non vérifié `cal.helice.non_verifie` |

**Châssis de whoop** (PO, 2026-12-26, BUG-017) [P]. La taille du châssis se lit comme au §7 bis : 31, 35, 40 ou 45 mm si elle en est à 0,8 mm au plus, sinon le mm entier. À 45 mm ou moins, l'hélice se lit de la même façon, et les deux tailles se comparent et s'écrivent en mm. Au-dessus, tout reste en pouces. L'unité dépend du châssis seul. Si les deux se lisent à la même taille mais que l'hélice dépasse de 1 mm ou plus en taille réelle (pouces × 25,4), les tailles réelles se comparent, avec les mêmes seuils, et s'écrivent en mm avec une décimale (BUG-019). Limite acceptée : un dépassement réel de moins de 1 mm entre deux pièces de la même taille vendue n'est pas signalé.

| Clé | Texte exact |
|---|---|
| `cal.helice.ok` | Tes hélices ({helice}) ne dépassent pas la taille annoncée pour ce châssis ({chassis}). |
| `cal.helice.orange_max` | Tes hélices ({helice}) dépassent un peu le maximum annoncé pour ce châssis ({chassis}). Vérifie qu'elles ne touchent ni le châssis ni les autres hélices. |
| `cal.helice.rouge_max` | Tes hélices ({helice}) sont plus grandes que le maximum annoncé pour ce châssis ({chassis}). Elles risquent de toucher le châssis ou de se toucher entre elles. Choisis des hélices plus petites ou un autre châssis. |
| `cal.helice.non_verifie_conseillee` | Le fabricant du châssis annonce une taille de {chassis}, sans maximum précis, et tes hélices mesurent {helice}. C'est un écart courant, mais vérifie qu'elles ne touchent rien. Contrôle non vérifié. |
| `cal.helice.orange_conseillee` | Tes hélices ({helice}) sont plus grandes que la taille annoncée pour ce châssis ({chassis}). Vérifie auprès du fabricant qu'elles passent. |
| `cal.helice.rouge_conseillee` | Tes hélices ({helice}) sont bien plus grandes que la taille annoncée pour ce châssis ({chassis}). Elles risquent de toucher le châssis ou de se toucher entre elles. Choisis des hélices plus petites ou un autre châssis. |
| `cal.helice.non_verifie` | Donnée manquante : taille d'hélice acceptée par le châssis ou diamètre de l'hélice. Contrôle non vérifié. |

**Contrôle 7, caméra et châssis** (PO, 2026-12-25). Largeur = distance entre les trous de fixation des deux côtés. Largeurs nominales [F] : nano 14 mm, micro 19 mm, « 20 mm » (DJI O4 Pro), mini 21 mm, standard 28 mm. Une caméra plus étroite se monte avec un adaptateur [F]. Seuils et niveaux [P]. On compare les largeurs nominales des formats :

| Cas | Résultat |
|---|---|
| Format dans la liste acceptée par le châssis | OK |
| Sinon, plus étroite que le plus grand format accepté | orange `cal.camera.adaptateur` |
| Sinon, plus large de 1 mm au plus | orange `cal.camera.serree` |
| Sinon, plus large de plus de 1 mm | rouge `cal.camera.trop_large` |
| Format de la caméra ou formats du châssis inconnus | non vérifié |

| Clé | Texte exact |
|---|---|
| `cal.camera.adaptateur` | Caméra {camera} plus étroite que ce que prévoit le châssis ({chassis}). Il faudra sans doute un adaptateur ou des cales : vérifie qu'il en existe pour ce châssis. |
| `cal.camera.serree` | Caméra {camera} un peu plus large que ce que prévoit le châssis ({chassis}). Elle peut ne pas entrer : vérifie la largeur acceptée sur la fiche du châssis. |
| `cal.camera.trop_large` | Caméra {camera} trop large pour ce châssis ({chassis}). Choisis une caméra plus étroite ou un autre châssis. |
| `cal.camera.non_verifie_camera` | Donnée manquante : taille de la caméra. Contrôle non vérifié. |
| `cal.format_camera.nano` / `.micro` / `.20mm` / `.mini` / `.standard` | nano (14 mm) / micro (19 mm) / 20 mm / mini (21 mm) / standard (28 mm) |

Châssis sans format connu : `cal.camera.non_verifie`, déjà rédigé dans `docs/design/identite.md` §8.

**Contrôles 2, 3, 5 et 8, précisions** (PO, 2026-12-25) [P]. Textes exacts et exemples : `docs/tickets/004-controles-compatibilite.md`.

| Contrôle | Cas | Résultat |
|---|---|---|
| 2, moteur / châssis | un des entraxes du moteur est annoncé par le châssis | OK |
| | écart de 0,5 mm au plus par dimension, ou moteur 16 × 19 sur un châssis 16 × 16 et 19 × 19 | orange |
| | autre | rouge |
| 3, FC et ESC / châssis | écart de 0,5 mm au plus par dimension (« 30 × 30 » = 30,5 × 30,5) | OK |
| | au-delà | rouge |
| | carte à plusieurs entraxes (045) | OK si un seul convient au châssis ; rouge si aucun |
| | FC et ESC séparés, sans entraxe commun accepté par le châssis | orange |
| | VTX | n'entre pas dans le niveau ; simple remarque si aucun de ses entraxes ne convient |
| 5, ESC, FC, moteur | batterie au-dessus du maximum | rouge |
| 5, ESC, FC | batterie sous le minimum | rouge |
| 5, moteur | batterie sous le minimum | orange (moins de poussée) |
| 5, VTX séparé | hors plage | orange (souvent alimenté par une sortie régulée du FC) |
| 5, plage en volts | tension nominale (3,7 V par élément ; Li-ion 3,6 V côté minimum, 3,7 V côté maximum [P]) dans la plage, mais pas la pleine charge (4,2 V) ou la fin de vol (3,5 V ; Li-ion 3,0 V [P], 041-14b) | orange |
| 5, plage en volts | seule une LiHV pleine (4,35 V) dépasse, batterie LiHV ou de type inconnu | OK avec une remarque |
| 5, minimum non publié | moteur | sans effet : seul le maximum compte |
| | ESC, FC, VTX | non vérifié, sauf si le maximum est égal au S de la batterie |
| 8, batterie / moteurs | capacité × C inférieure | orange, jamais rouge ; texte propre à la Li-ion (041-14b) |
| 4, 5 et 6, quantité de batteries différente de 1 | alerte déjà vraie avec une seule batterie (courant, tension trop haute, KV) | gardée |
| | tout le reste, y compris une tension trop basse | non vérifié : série ou parallèle, l'appli ne le sait pas |
| 8, quantité de batteries différente de 1 | tous | non vérifié |
| 4 et 8, courant moteur connu seulement comme un minimum | fiche prévue pour moins de S que le build, ou mesure plus forte faite avec la même hélice et au plus le même S | alerte possible, jamais un OK |
| 4 et 8, courant pris sur la fiche du moteur, essai au S illisible | l'essai atteint ou dépasse la fiche (même hélice, ou hélice impossible à comparer), ou la dépasse (autre hélice) | jamais un OK (ticket 038, règle 7) |
| 4 et 8, S de la batterie inconnu ou pas de batterie | courant du moteur | alerte possible, jamais un OK : `cal.esc.non_verifie_s` |
| 4 et 8, hélice du build ou de l'essai incomplète | essai peut-être fait avec la même hélice, et assez fort pour contredire la valeur retenue (ticket 038) | alerte possible, jamais un OK |
| 4 et 8, courant pris sur la fiche, hélice peut-être plus gourmande [P] (BUG-007) | aucun essai au S du build ou plus n'égale ou ne dépasse l'hélice à la fois en diamètre, en pas et en pales | OK seulement si l'ESC ou la batterie convient aussi à un courant prudent : essai le plus fort × 1,2 par pale de plus × (rapport des diamètres)³ × rapport des pas (au plus 1,25 sous 2 pouces). Sinon non vérifié, `non_verifie_helice` |
| | moteur sans essai utilisable, hélice au-dessus du diamètre maximal de sa plus grande taille annoncée : 1,4 pouce (65 mm), 1,8 (75 mm), 2,1, 2,6, 3,1, 3,7 et 5,3 (2 à 5 pouces) [P] (BUG-023), 7,4 (7 pouces) [P] (041-16) | alerte possible, jamais un OK : `non_verifie_helice_grande`. Diamètre inconnu : les tailles de l'hélice le remplacent, une seule qui convient suffit, sauf pour un moteur de whoop |
| | moteur de whoop sans essai utilisable, hélice au-dessus de sa **plus petite** taille annoncée : 1,221 pouce (65 mm, seul ou avec 75 mm), 1,6 (75 mm, seul ou avec 2 pouces) [P] (porteur, 2026-12-28, 071) | alerte possible, jamais un OK : `non_verifie_helice`, ou `non_verifie_helice_grande` au-dessus de la limite précédente. Diamètre inconnu : demandé, `cal.helice.non_comparable`. Un « non vérifié » du palier (n° 8) reste tel quel. Moteur annoncé seulement dès 2 pouces : inchangé |
| | moteur avec essais, hélice au-dessus **à la fois** de ce diamètre maximal et du plus grand diamètre essayé au S du build ou plus, même profil, courant lisible [P] (BUG-039) | alerte possible, jamais un OK : `non_verifie_helice_grande`. La limite est comprise, sans marge au-dessus de l'essai. Une dimension manquante est demandée avant. Le palier de la décharge (n° 8) ne joue plus : orange dès moins de 100 %. Essai exact ou moteur sans taille annoncée : aucune limite |
| | moteur sans essai utilisable ni taille annoncée (pièce du pilote) [P] (BUG-023) | OK gardé, avec la remarque `cal.esc.source_fiche_sans_taille` |
| | moteur sans aucun essai, plus de 3 pales | même principe : fiche × 1,2 par pale au-dessus de 3 |
| | moteur avec essais, hélice de moins de 2 pouces au diamètre et aux pales connus, seul le pas inconnu, hors vol 3D [P] (BUG-022) | n° 4 : même courant prudent, avec le plafond de 1,25 pour le pas ; aucun essai ne couvre l'hélice ; sinon non vérifié, `non_verifie_helice`. N° 8, sans marge : alerte possible, jamais un OK, `cal.helice.non_comparable` |
| | autre dimension de l'hélice inconnue (sans aucun essai : les pales, et le diamètre si l'hélice n'a pas de taille annoncée et le moteur en a une) | non vérifié, `cal.helice.non_comparable` |
| | aucune hélice choisie | alerte possible, jamais un OK : `cal.helice.a_choisir` |
| | un essai du moteur, à n'importe quel S, sans aucun courant lisible | alerte possible, jamais un OK |
| 4 et 8, profil d'hélice différent de celui de l'essai [P] (048) | hélice classique et essai 3D, ou l'inverse | compte comme un essai avec une autre hélice : peut relever le courant de la fiche, jamais donner un OK ; ignoré par le courant prudent |
| | hélice de vol 3D, courant pris sur la fiche, aucun essai 3D au S du build ou plus | alerte possible, jamais un OK : `cal.helice.non_comparable_3d`, même si une dimension manque |

**CAL-6 (S)** — Je veux **comparer deux builds** côte à côte (poids, poussée/poids, temps de vol, prix), afin de choisir entre deux options.
- La compatibilité est montrée aussi (PO, 2026-12-25) : sans elle, un build qui ne se monte pas pourrait paraître meilleur.

**CAL-7 (M)** — Je veux **valider un build** pour qu'il devienne une fiche quad dans mon atelier.
- Le build validé est copié en fiche quad ; le build d'origine reste disponible pour d'autres essais.

### 6.3 Fiches quad / atelier (QUAD)

**QUAD-1 (M)** — En tant que pilote, je veux voir la liste de mes quads, afin de retrouver un quad et ses pièces.
- Chaque fiche montre : nom, photo (facultative), liste des pièces, poids total, prix total, date de construction, notes libres.

**QUAD-2 (M)** — Je veux saisir le **poids réel pesé**, afin de comparer avec le poids calculé.
- Les deux valeurs sont affichées ; l'écart est indiqué en grammes.

**QUAD-3 (S)** — Je veux remplacer une pièce sur une fiche, afin que la fiche reste vraie.
- Le poids et le prix se recalculent ; l'ancienne pièce apparaît dans un historique simple (date, pièce retirée, pièce posée).

**QUAD-4 (S)** — Je veux associer des batteries à un quad, afin de savoir lesquelles lui vont.

### 6.4 Batteries (BAT)

**BAT-1 (M)** — En tant que pilote, je veux enregistrer mes batteries, afin de suivre leur usure.
- Champs : nom ou numéro, nombre d'éléments (S), capacité (mAh), type (lipo, LiHV, Li-ion ; facultatif, jamais deviné : PO, 2026-12-25 [P]), C, marque, date d'achat, prix (facultatif), poids.
- Ajout en série : créer N batteries identiques en une fois (ex. « 6 × 6S 1100 mAh »), numérotées automatiquement.

**BAT-2 (M)** — Je veux un **QR code par batterie** à coller dessus, afin de la retrouver en un scan.
- L'appli produit une planche de QR codes imprimable (ou une image à partager) ; chaque code porte le numéro de la batterie, lisible aussi à l'œil.
- Le QR code ne contient qu'un identifiant : il fonctionne sans réseau.

**BAT-3 (M)** — Au terrain, je veux **scanner une batterie et noter un cycle** en un geste, afin de compter ses utilisations sans effort.
- Scan → la fiche s'ouvre → un gros bouton « +1 cycle » ; le tout en moins de 5 secondes.
- Saisie facultative au même endroit : quad utilisé, durée du vol, tension au repos après le vol.
- Une erreur peut être annulée (« -1 »).
- « +1 cycle » retire la marque « chargée » : la batterie vient d'être vidée en vol. « -1 » remet la marque, avec sa date d'origine, si c'est ce cycle qui l'avait retirée (PO, 2026-12-25) [P]. Règle unique : une batterie est « chargée » si son dernier marquage est « chargée » (et non « stockage ») et si aucun cycle non annulé n'a été noté depuis.

**BAT-4 (M)** — Je veux noter l'**état** d'une batterie (« bonne », « gonflée », « à surveiller », « retirée »), afin de ne plus voler avec une batterie dangereuse.
- Une batterie « gonflée » ou « retirée » est mise en évidence (couleur et mention) et n'apparaît plus dans les choix par défaut.
- Une batterie qui a été notée gonflée ne redevient « Bonne » ou « À surveiller » qu'après confirmation (PO, 2026-12-25) [P].

**BAT-5 (M)** — Je veux un **rappel de mise en stockage**, afin de ne pas laisser une batterie chargée trop longtemps.
- Je peux marquer une batterie « chargée » (au scan ou à la main).
- (D30) Je peux marquer plusieurs batteries d'un coup, chargées ou en stockage.
- Si elle reste « chargée » X jours (X réglable, 2 par défaut, D12), l'appli envoie une notification sur le téléphone (textes exacts : §6.6).
- La notification marche sans réseau.
- Précisions du PO (2026-12-25) [P] :
  - délai réglable de **1 à 7 jours** : au-delà, le rappel ne protège plus une lipo laissée pleine ;
  - rappel à **18 h**, heure du téléphone, ou à l'heure exacte de l'échéance si elle tombe entre 18 h et 21 h ; échéance après 21 h : rappel le lendemain à 18 h (pas de notification la nuit) ;
  - batterie **gonflée** et marquée « chargée » : jamais comptée dans le rappel de stockage, qui inciterait à la remettre sur le chargeur. Elle a son propre rappel (`bat.gonflee.notif.*`), **chaque jour à 18 h**, dès le prochain 18 h et sans attendre le délai, même sans rouvrir l'appli, jusqu'à ce qu'elle passe en « Retirée » (BUG-040 ; le porteur, pilote, a validé le 2026-12-28 le rappel jusqu'à « Retirée », pas l'heure ni le début), ou que la marque « chargée » ou l'état « Gonflée » soit enlevé. Une seule notification par jour pour toutes les gonflées ;
  - batterie **retirée** : aucun rappel ;
  - durée citée dans le rappel de stockage : **60 jours au plus**, comptés en jours du calendrier. Dès 61 jours, l'heure du téléphone était sans doute fausse à la charge : si une seule batterie du rappel est dans ce cas, textes sans durée (`bat.stockage.notif.*_sans_date`). Le moment du rappel ne change pas (BUG-005). Même seuil dans la liste des batteries (ticket 024), avec « Chargée, date à vérifier ».

**BAT-6 (S)** — Je veux noter la **résistance interne** lue sur mon chargeur, afin de voir l'usure progresser.
- Un petit historique (date, valeur) par batterie.

**BAT-7 (S)** — Je veux voir la liste de mes batteries triée par cycles, état ou date, afin de repérer les plus usées.

### 6.5 Sauvegarde (SAV)

**SAV-1 (M)** — En tant que pilote, je veux **exporter toutes mes données dans un fichier**, afin de ne rien perdre si je change de téléphone.
- Un seul fichier contient pièces ajoutées, builds, quads, batteries et historiques.
- Je choisis où l'envoyer (fichiers du téléphone, mail à moi-même, cloud personnel) via le partage du téléphone.
- Si une donnée ou une photo ne peut pas y entrer, la sauvegarde est créée quand même, l'appli dit ce qui manque et le fichier le note (PO, 2026-12-25) [P].

**SAV-2 (M)** — Je veux **importer** ce fichier, afin de retrouver mes données.
- Avant d'écraser des données existantes, l'appli demande confirmation.
- Un fichier illisible ou d'une autre appli est refusé avec un message clair, sans rien effacer.
- Si le fichier est lisible mais que certaines données sont abîmées, l'appli propose d'importer le reste : elle dit d'abord ce qui manquera, et n'écrit rien sans confirmation. Aucune donnée abîmée n'est devinée ; une batterie dont l'état est inconnu, ou présente deux fois avec des états différents, n'est pas importée (PO, 2026-12-25) [P].

**SAV-3 (S)** — Je veux un rappel de sauvegarde (ex. tous les mois), afin de ne pas oublier.

### 6.6 Textes des messages de sécurité batterie

Relus par le PO le 2026-12-18 (sources : `docs/sources.md`, section « Registre des règles métier »). Règles de rédaction : tutoiement, phrases courtes, **pas de promesse** (« sans risque », « sûr », « garanti » sont interdits), toujours renvoyer aux consignes du fabricant. **Les 44 textes de ce tableau sont acceptés par le porteur, pilote, le 2026-12-28** : `bat.etat.gonflee.alerte` au 067, les 43 autres au 069 (« Les 43 textes me vont »). **Un texte modifié ou ajouté ensuite est à relire.** Les 23 textes hors de ce tableau listés dans la fiche 069 (dont `bat.scan.*`, `bat.ri.vide` et l'import) sont acceptés le même jour (070). Au second lot (068), il avait accepté les **principes** : pas de chargeur pour une gonflée encore chargée, même pour la mettre en stockage ou mesurer sa résistance interne ; rappel jusqu'à « Retirée » (écart 3 du 068, corrigé par le BUG-040) ; les trois signes d'« À surveiller » et « retire-la au moindre doute » ; stockage à la valeur du fabricant pour une LiHV ou une Li-ion ; conditions de mesure de la résistance interne, sans seuil bon ou mauvais. Le porteur est le relecteur : ce n'est pas une relecture indépendante.

| Clé | Où | Texte exact |
|---|---|---|
| `bat.etat.bonne` | libellé d'état | Bonne |
| `bat.etat.a_surveiller` | libellé d'état | À surveiller |
| `bat.etat.gonflee` | libellé d'état | Gonflée |
| `bat.etat.retiree` | libellé d'état | Retirée |
| `bat.etat.a_surveiller.aide` | aide sous le choix « À surveiller » | Par exemple : chauffe inhabituelle, autonomie en baisse ou un élément qui se vide plus vite que les autres. Observe-la à chaque charge et retire-la au moindre doute. Si elle gonfle, même un peu, choisis « Gonflée ». |
| `bat.etat.gonflee.badge` | badge sur la fiche et dans la liste | Gonflée : ne plus utiliser |
| `bat.etat.gonflee.alerte` | message affiché quand on choisit « Gonflée » | Une batterie gonflée est abîmée et peut prendre feu. Ne la recharge plus et ne vole plus avec. Range-la sur une surface qui ne brûle pas, loin de tout ce qui peut s'enflammer. Ne la perce pas et ne l'écrase pas. Pour t'en débarrasser, suis les consignes du fabricant et dépose-la dans un point de collecte de piles et batteries, jamais à la poubelle. |
| `bat.etat.retiree.badge` | badge sur la fiche et dans la liste | Retirée |
| `bat.etat.quitter_gonflee` | confirmation, pour quitter « Gonflée » | {numero} est notée gonflée. Une batterie qui a gonflé reste abîmée, même si elle paraît normale aujourd'hui. Change son état seulement pour corriger une erreur. |
| `bat.etat.a_ete_gonflee` | confirmation, pour quitter « Retirée » ou un état illisible si la batterie a déjà été notée gonflée | {numero} a déjà été notée gonflée. Une batterie qui a gonflé reste abîmée, même si elle paraît normale aujourd'hui. Change son état seulement pour corriger une erreur. |
| `bat.etat.echec_gonflee` | « Gonflée » choisi mais pas enregistré (panne), quel que soit l'état de départ | « Gonflée » n'est pas enregistré. Ne recharge plus {numero} et ne vole plus avec, même si l'appli ne la montre pas comme gonflée. Réessaie. |
| `bat.supprimer.question_gonflee` | confirmation, pour supprimer une batterie gonflée | Supprimer la batterie {numero} ? Elle est notée gonflée : l'appli ne t'avertira plus. Fais-le seulement si tu ne l'as plus, ou pour corriger une erreur. C'est définitif. |
| `bat.supprimer.refusee_aide_gonflee` | suppression refusée d'une batterie gonflée | Elle est notée gonflée. Passe-la en « Retirée » seulement quand tu ne l'as plus : l'appli ne t'avertira plus. |
| `bat.fiche.charge_gonflee.aide` | fiche, sous la mention de charge, batterie gonflée encore notée chargée | Ne la remets pas sur le chargeur, même pour la mettre en stockage. Suis les consignes du fabricant. |
| `bat.illisible.texte` | sous « État illisible », dans la liste et sur la fiche | L'appli ne sait plus si cette batterie est bonne ou gonflée. Regarde-la avant de t'en servir, puis choisis son état. En attendant, elle n'a aucun rappel. |
| `bat.liste.masquees.info` | note sous la liste de choix d'une batterie | Les batteries gonflées ou retirées ne sont plus proposées. |
| `bat.planche.decoupe` | planche de QR codes, sous l'aperçu et sur la page imprimée | Découpe les étiquettes, puis colle-les. Ne coupe jamais sur la batterie : tu pourrais la percer. |
| `bat.ri.aide` | résistance interne, sous l'historique | Compare des mesures faites dans les mêmes conditions : même chargeur, même niveau de charge, batterie à température ambiante. Suis la notice de ton chargeur. |
| `bat.ri.limite` | résistance interne, sous la dernière valeur, toujours visible | Une valeur stable ne prouve pas que ta batterie est en bon état : regarde aussi si elle gonfle ou chauffe. |
| `bat.ri.arret_gonflee` | résistance interne d'une batterie gonflée, à la place du bouton d'ajout | Ne la remets pas sur un chargeur, même pour la mesurer. |
| `bat.stockage.notif.titre` | titre de la notification | Batteries à mettre en stockage |
| `bat.stockage.notif.une` | corps, 1 batterie | 1 batterie chargée depuis {jours} jours : pense à la mettre en stockage si elle n'est pas gonflée (environ 3,8 V par élément pour une lipo, sinon la valeur indiquée par le fabricant). |
| `bat.stockage.notif.plusieurs` | corps, plusieurs batteries | {n} batteries chargées depuis {jours} jours : pense à les mettre en stockage si elles ne sont pas gonflées (environ 3,8 V par élément pour une lipo, sinon la valeur indiquée par le fabricant). |
| `bat.stockage.notif.une_un_jour` | corps, 1 batterie, 1 jour | 1 batterie chargée depuis 1 jour : pense à la mettre en stockage si elle n'est pas gonflée (environ 3,8 V par élément pour une lipo, sinon la valeur indiquée par le fabricant). |
| `bat.stockage.notif.plusieurs_un_jour` | corps, plusieurs batteries, 1 jour | {n} batteries chargées depuis 1 jour : pense à les mettre en stockage si elles ne sont pas gonflées (environ 3,8 V par élément pour une lipo, sinon la valeur indiquée par le fabricant). |
| `bat.stockage.notif.une_sans_date` | corps, 1 batterie, sans date de charge fiable | 1 batterie est notée chargée : pense à la mettre en stockage si elle n'est pas gonflée (environ 3,8 V par élément pour une lipo, sinon la valeur indiquée par le fabricant). |
| `bat.stockage.notif.plusieurs_sans_date` | corps, plusieurs batteries, dont une au moins sans date de charge fiable | {n} batteries sont notées chargées : pense à les mettre en stockage si elles ne sont pas gonflées (environ 3,8 V par élément pour une lipo, sinon la valeur indiquée par le fabricant). |
| `bat.gonflee.notif.titre` | titre de la notification, batterie gonflée encore marquée « chargée » | Batterie gonflée : ne plus utiliser |
| `bat.gonflee.notif.une` | corps, 1 batterie gonflée | 1 batterie gonflée est encore notée chargée. Ne la remets pas sur le chargeur et ne vole plus avec. Garde-la loin de tout ce qui peut s'enflammer. Suis les consignes du fabricant pour t'en débarrasser, puis passe-la en « Retirée ». |
| `bat.gonflee.notif.plusieurs` | corps, plusieurs batteries gonflées | {n} batteries gonflées sont encore notées chargées. Ne les remets pas sur le chargeur et ne vole plus avec. Garde-les loin de tout ce qui peut s'enflammer. Suis les consignes du fabricant pour t'en débarrasser, puis passe-les en « Retirée ». |
| `bat.fiche.cycle_note_plus_chargee` | confirmation du « +1 cycle » si la batterie était marquée « chargée » | Cycle {n} noté. La batterie n'est plus marquée chargée. |
| `bat.numero.deja_pris` | sous le champ du numéro, sans bloquer | Tu as déjà une batterie {numero}. Avec deux numéros identiques, tu risques de les confondre. Numéro libre : {libre}. |
| `bat.numero.deja_pris_retiree` | même endroit, si l'autre batterie est retirée | Une batterie retirée porte déjà le numéro {numero}. Tu peux le réutiliser : pense à enlever l'ancien QR code. |
| `bat.fiche.charge_sans_date.aide` | fiche, sous « Chargée, date à vérifier », bonne ou à surveiller seulement | L'appli ne sait pas depuis quand : l'heure du téléphone a pu être fausse, ou la charge est très ancienne. Vérifie sa tension et regarde si elle a gonflé. Si elle est pleine, pas gonflée, et que tu ne voles pas bientôt, mets-la en stockage. |
| `bat.rappel.erreur_ecartee` | fiche et « État », sous la consigne d'une gonflée ou d'une retirée, tant que la dernière mise à jour des rappels a échoué | Les rappels n'ont pas pu être mis à jour. Si une notification parle de mettre une batterie en stockage, ne remets pas celle-ci sur le chargeur. L'appli réessaiera à sa prochaine ouverture. |
| `bat.rappel.erreur_liste` | premier avis en tête de liste, même échec, si elle contient une gonflée ou une retirée | Les rappels n'ont pas pu être mis à jour. Si une notification parle de mettre une batterie en stockage, ne remets pas sur le chargeur une batterie gonflée ou retirée. L'appli réessaiera à sa prochaine ouverture. |
| `bat.stockage.reglage.aide` | aide du réglage du délai | Une lipo laissée chargée plusieurs jours s'use plus vite et peut gonfler. L'appli te le rappelle après ce délai. |
| `bat.stockage.marquer` | bouton | Marquer chargée |
| `bat.stockage.marquee_stockage` | bouton | Marquer en stockage |
| `cal.decharge.proche` | résultats d'un build, contrôle 8 non vérifié de peu, toujours en entier | Contrôle non vérifié : ta batterie annonce environ {batterie_a} A ({capacite_mah} mAh × {c}C), un peu moins que le courant maximal estimé des {nombre} moteurs ({moteurs_a} A). L'écart est trop petit pour trancher : ces chiffres sont approchés, et le C annoncé est souvent optimiste. Évite les longs pleins gaz. Si ta batterie chauffe plus que d'habitude, choisis-en une avec plus de capacité ou un C plus élevé. Si elle gonfle, ne la recharge plus. |
| `bat.avertissement.general` | bas de l'écran Batteries | Les rappels de l'appli t'aident à suivre tes batteries. Ils ne remplacent pas les consignes du fabricant de ta batterie et de ton chargeur. |
| `glossaire.tension_stockage` | glossaire dans l'appli | Tension de stockage : tension à laquelle on range une batterie qu'on n'utilise pas tout de suite, environ 3,8 V par élément pour une lipo (la plupart des chargeurs ont un mode « stockage »). Pour les autres types (LiHV, Li-ion), suis la valeur du fabricant. Une lipo laissée pleine plusieurs jours s'use plus vite et peut gonfler. |
| `glossaire.types` | glossaire dans l'appli | Lipo, LiHV, Li-ion : types de batterie. Ils n'ont pas les mêmes tensions : règle toujours ton chargeur sur le bon type et suis les consignes du fabricant. |
| `glossaire.batterie_gonflee` | glossaire dans l'appli | Batterie gonflée : batterie dont l'enveloppe a gonflé, signe d'usure ou de dommage interne. Elle peut prendre feu : on ne la recharge plus et on ne vole plus avec. |

Textes de sécurité ajoutés depuis le 2026-12-25 (PO). Ceux du tableau sont acceptés par le porteur, pilote, le 2026-12-28 (069) ; tout nouveau texte est à relire. Textes exacts : `docs/design/maquettes-024-028.md` §8.3. Un test compare le tableau ci-dessus à `fr.json` : **chaque ticket ajoute ses textes aux deux endroits en même temps**, et met à jour le nombre de lignes attendu par `tests/outillage/textes-batteries.test.ts`.
- 024a : `bat.illisible.texte`, ajouté au tableau.
- 024b : `bat.etat.quitter_gonflee`, `bat.etat.a_ete_gonflee`, `bat.supprimer.question_gonflee`, puis (PO, 2026-12-26) `bat.etat.echec_gonflee`, `bat.fiche.charge_gonflee.aide`, `bat.supprimer.refusee_aide_gonflee`, ajoutés au tableau. `glossaire.batterie_gonflee` et les résumés `bat.scan.gonflee.resume` et `.retiree.resume` (`identite.md` §8) sont affichés. Les deux résumés `bat.scan.*`, hors du tableau, sont acceptés le 2026-12-28 (070). Question posée au pilote : comment décharger une batterie gonflée encore chargée ? L'appli ne le dit pas, faute de source : accepté par le porteur, pilote, le 2026-12-28 (067), comme « pas de chargeur, même pour la mettre en stockage » (068). Les textes ajoutés au tableau sont acceptés (069).
- 025 : `bat.planche.decoupe`, ajouté au tableau ; reformulé par le PO le 2026-12-26, **validé par le porteur le 2026-12-28** (069).
- 027 : `bat.fiche.charge_sans_date.aide`, puis (PO, 2026-12-26) `bat.rappel.erreur_ecartee` et `bat.rappel.erreur_liste`, ajoutés au tableau.
- 028 : `bat.ri.aide`, `bat.ri.limite`, `bat.ri.arret_gonflee`, ajoutés au tableau.
- 062 : `cal.decharge.proche`, ajouté au tableau.
- 058 : `glossaire.types`, ajouté au tableau.

**Pas au MVP, décidé par le porteur le 2026-12-25 (D31).** Proposition gardée pour plus tard : si la tension au repos saisie après le vol est inférieure à 3,5 V par élément (lipo), afficher `bat.tension.basse` : « Tension au repos basse (moins de 3,5 V par élément) : la batterie a été trop vidée. Atterris un peu plus tôt la prochaine fois ; si ça se répète, passe-la en « À surveiller ». » Recommandation du PO du 2026-12-25 (choix B3), si le porteur accepte : pas au MVP. Le type de batterie est facultatif : le message manquerait souvent, et son absence pourrait rassurer à tort. S'il est fait un jour, seulement pour une batterie notée « Lipo ».

Validé par le porteur le 2026-12-25 (proposition du PO) : `bat.etat.a_surveiller.aide` citait « léger gonflement » et disait d'observer la batterie « à chaque charge », alors que `bat.etat.gonflee.alerte` interdit de recharger une batterie gonflée. Nouveau texte, reporté dans le tableau : « Par exemple : chauffe inhabituelle, autonomie en baisse ou un élément qui se vide plus vite que les autres. Observe-la à chaque charge et retire-la au moindre doute. Si elle gonfle, même un peu, choisis « Gonflée ». »

## 7. Le calcul : données nécessaires, formules et limites

Tous les résultats sont des **estimations**. Les outils de référence annoncent eux-mêmes environ ±15 % (eCalc) et jusqu'à 50 % d'écart en vol agressif.

**Données par pièce**
- Toutes : poids (g), prix (facultatif).
- Châssis : taille d'hélice maximale (pouces), entraxe moteur, entraxe pile FC/ESC, taille de caméra acceptée.
- Moteur : taille (ex. 2207), KV, entraxe de fixation (un ou plusieurs), courant maximal, plage de S, **tableau de poussée** (poussée et courant selon hélice et tension, tiré des fiches des fabricants).
- Hélice : diamètre, pas, nombre de pales, hélice de vol 3D ou classique (048).
- ESC : courant continu maximal, plage de S, entraxe (un ou plusieurs).
- Batterie : S, capacité (mAh), C, poids, type (lipo, LiHV, Li-ion ; facultatif, jamais deviné : 041-14b).
- FC, VTX, caméra : plage de tension, entraxe (un ou plusieurs) ou format.

**Formules (version simple, expliquée dans l'appli)**
1. *Poids total* = somme des poids (+ divers).
2. *Poussée maximale* = 4 × poussée d'un moteur avec cette hélice et cette tension (lue dans le tableau de poussée ; si la combinaison exacte manque, valeur la plus proche signalée comme « approchée », dans les limites ci-dessous). La valeur saisie par le pilote passe avant le tableau : c'est la poussée d'**un seul** moteur.
3. *Rapport poussée/poids* = poussée maximale ÷ poids total.
4. *Temps de vol* (minutes) = capacité utilisable (Ah) ÷ courant moyen (A) × 60, avec :
   - capacité utilisable ≈ 80 % de la capacité (on ne vide pas une lipo) ;
   - courant moyen = courant en vol stationnaire (lu dans le tableau de poussée au point « poids total ÷ 4 » par moteur) × un facteur de style de vol (calme ≈ 1,2 ; freestyle ≈ 2 ; course ≈ 3 — **hypothèses à caler**, Q5).
   - si le vol stationnaire demande moins que la première mesure du tableau : courant réduit dans la même proportion que la poussée ;
   - Si aucun tableau de poussée n'est connu, ou si l'hélice fait moins de 2 pouces : repli grossier par puissance moyenne par kilo, selon la taille d'hélice, affiché comme « très approximatif ».
   - Valeurs et fourchettes : « Règles du temps de vol » ci-dessous.
5. *Vitesse moteur à vide* ≈ KV × tension (sert au contrôle « KV trop élevé »).
6. *Courant maximal total* ≈ 4 × courant maximal moteur (sert aux contrôles ESC et batterie).

**Limites de la poussée approchée** (PO, 2026-12-25) [P]

Une mesure faite avec une autre hélice n'est utilisée que si **toutes** ces conditions sont remplies ; sinon la poussée est « manquante » et l'appli propose de la saisir.

| Grandeur | Écart maximal (limite comprise) | Exemple accepté | Exemple refusé |
|---|---|---|---|
| Nombre d'éléments (S) | aucun | 6S pour 6S | 4S pour 6S |
| Diamètre | 4 % du diamètre de l'hélice du build | 5,0 pour 5,1 pouces ; 32 pour 31 mm | 3 pour 3,5 pouces ; 35 pour 31 mm |
| Pas | 15 % du pas de l'hélice du build | 4,1 pour 3,6 pouces | 4,3 pour 3,6 pouces |
| Nombre de pales | aucun | 3 pour 3 | 2 pour 3 |
| Profil (048) | aucun | vol 3D pour vol 3D | classique pour vol 3D, et l'inverse |

- Écarts en pourcentage, et non en pouces, pour valoir aussi bien sur un whoop que sur un 5 pouces. Diamètres en mm convertis en pouces, arrondis à deux décimales (31 mm = 1,22 ; 40 mm = 1,57).
- Pourquoi si peu sur le diamètre : à vitesse de rotation égale, la poussée varie comme le diamètre puissance 4, avec un coefficient qui dépend du dessin de l'hélice [F] (cours du MIT, voir `docs/sources.md`). 4 % de diamètre représentent donc déjà environ 17 % de poussée. Les seuils eux-mêmes sont un choix du projet [P].
- Pas ou nombre de pales inconnu pour l'hélice du build : la condition n'est pas vérifiable, le résultat est « approchée » au mieux et la donnée manquante est citée. Diamètre inconnu : poussée « manquante ».
- **Hélice de vol 3D** [P] (ticket 048) : faite pour pousser dans les deux sens, elle a un autre profil. L'essai d'une hélice classique de mêmes dimensions ne vaut pas pour elle, et aucune mesure trouvée ne chiffre l'écart : aucune correction n'est appliquée. Sans essai 3D, la poussée est « manquante » (`cal.poussee.manquante_3d` si un essai classique aurait servi) et le temps de vol vient du repli. L'appli ne déduit jamais le profil : il vient du fabricant, ou de la case cochée par le pilote. Une hélice sans indication est classique.

**Règles du temps de vol** (PO, 2026-12-25)

| Cas | Calcul | Fourchette autour de la valeur centrale [P] |
|---|---|---|
| Vol stationnaire dans le tableau de poussée | interpolation entre les deux mesures | − 25 % / + 15 % |
| Vol stationnaire sous la première mesure | droite entre (0 g, 0 A) et cette mesure [P] | − 25 % / + 30 % |
| Pas de tableau utilisable, ou hélice de moins de 2 pouces (repli) | puissance en vol stationnaire par kilo × facteur de style | − 50 % / + 50 % |

- **Hélice de moins de 2 pouces (whoops)** : repli toujours, même avec un tableau, `cal.temps_vol.petite_helice` [P] (ticket 040). Le banc donne parfois un temps bien plus court que les vols publiés, parfois plus long. Preuves minces : quatre vols, moteurs proches mais non identiques. Exemple : 25,0 g, 1S 300 mAh, freestyle : 3,55 min (1,78 à 5,33).
- **Hélice de 2 pouces ou plus, tableau et repli éloignés** : valeur centrale et bas du tableau gardés. Si la valeur centrale du repli dépasse le haut du tableau, elle devient le haut, l'estimation passe en « très approximative », `cal.temps_vol.tableau_incertain` [P] (ticket 040). Exemple : AF2207.5 1960KV, J40, 718 g, 6S 1600 mAh, freestyle : 2,2 min (1,6 à 4,7). Le repli ne remplace jamais un tableau lisible à partir de 2 pouces : un temps trop long pousserait à vider la batterie.
- **Hélice de 2 à 3 pouces (de 2 compris à 3,3 exclu)** [P] (ticket 041-11) : aucun vol publié ne vérifie nos calculs, et l'appli ne sait pas si l'hélice est sous conduit. Valeur centrale et haut inchangés ; le bas descend à − 50 % avec un tableau, à − 60 % au repli. Toujours « très approximative », avec la note `cal.temps_vol.note_2_3_pouces` après le texte, sauf si aucun temps n'est calculé : « L'appli n'a pu comparer ce calcul à aucun vol réel avec des hélices de 2 à 3 pouces. La fourchette est donc volontairement large vers le bas. »
- **Repli, puissance en vol stationnaire** [P] : **250 W/kg** pour une hélice de 4 pouces ou plus, **300 W/kg** en dessous (3,5 et 3 pouces, whoops) ou si le diamètre est inconnu. Le facteur de style (1,2 / 2 / 3) s'applique ensuite normalement : le vol calme est donc à 300 ou 360 W/kg. Ces valeurs remplacent l'exemple de 170 W/kg, trop optimiste pour nos quads. Pour les whoops, les 300 W/kg encadrent quatre vols publiés, à relire par une personne (`docs/sources.md`), contre des mesures de banc souvent plus défavorables (tickets 038 et 040).
- **Quad plus lourd que la plus forte mesure du tableau** (poids ÷ 4), alors qu'une poussée saisie suffirait : temps de vol non calculé, `cal.temps_vol.au_dela_tableau`, jamais de repli [P] (ticket 038).
- **Courant inconnu dans le haut du tableau** : dès que le tableau a deux mesures complètes (poussée et courant) et cohérentes, le repli ne sert plus. Si poids ÷ 4 dépasse la plus forte mesure complète sans dépasser la plus forte poussée lisible : temps de vol non calculé, `cal.temps_vol.courant_inconnu` [P] (ticket 038, règle 6).
- **Résultat nul, infini ou absurde** malgré des données lisibles : non calculé, `cal.temps_vol.non_calculable` [P] (ticket 038).
- **Tension** : 3,7 V par élément (tension nominale d'une lipo). Gardée aussi pour les LiHV, par prudence. Li-ion : 3,6 V (041-14b). Ces 3,6 V servent au repli et au minimum du contrôle 5 ; côté maximum, le seuil du rouge est de 3,7 V pour tous les types, car une Li-ion pleine atteint 4,2 V comme une lipo.
- **Type de batterie** [P] (ticket 041-14b) : `chimie`, facultatif sur la pièce batterie, donné par le fabricant ou le pilote. Absent ou inconnu : « je ne sais pas », calculs d'une lipo et remarque LiHV gardée ; jamais déduit du nom, de la capacité ou du C. Pour une Li-ion :
  - poussée et temps lus dans un tableau : mêmes chiffres, au mieux « approchée » (donc aussi poussée/poids), avec `cal.poussee.note_li_ion` et `cal.temps_vol.note_li_ion` après l'explication. Les essais sont faits à une tension que la Li-ion ne tient pas à fort courant. Poussée saisie et repli : sans note ;
  - contrôle 8 : orange dès moins de 100 %, sans le palier du ticket 062, texte `cal.decharge.insuffisante_li_ion` ;
  - part utilisable de 80 %, rappels de stockage et règles des batteries du pilote : inchangés.
  - Les 3,0 V par élément ne servent qu'à comparer S à la plage en volts d'une pièce : jamais affichés, ni présentés comme une tension d'atterrissage.
- **Pourquoi une droite et pas une loi en puissance 1,5** : la théorie (poussée ∝ vitesse², puissance ∝ vitesse³) suppose un rendement constant. Sur les tableaux T-Motor qui descendent à 20 % de gaz [F], la loi en puissance 1,5 donne un courant trop faible de 15 à 55 %, donc un temps trop long. La droite surestime le courant sur un moteur de 5 pouces (+ 33 à + 64 %) et tombe juste à ± 11 % environ sur un moteur de whoop.
- **Pourquoi un bas de fourchette plus large** : les tableaux ne comptent pas la consommation de la vidéo et du FC, et les mesures de banc sont souvent optimistes. Le bas est volontairement prudent, pour ne pas pousser à trop décharger la batterie.
- Détail des mesures et exemples chiffrés : `docs/tickets/003-moteur-temps-de-vol.md`.

**Limites à afficher** : vent, température, âge de la batterie, style de pilotage et poids réel changent beaucoup le résultat. Le temps de vol réel (version suivante, VOL-3) servira à recaler l'estimation pour chaque quad.

## 7 bis. Repères KV (contrôle 6 de CAL-5)

Vérifié par le PO le 2026-12-18. Ce sont des **repères d'usage courant**, pas des règles : beaucoup de builds sortent de ces plages et volent très bien. Ils servent seulement à signaler un risque de surchauffe du moteur ou de l'ESC.

**Source des plages** [F] : tableau hélice / moteur / KV / S d'Oscar Liang (voir `docs/sources.md`), hélices tripales sauf mention ; exception : le haut de la plage des 7 pouces est un choix du porteur [P] (D38). Les **seuils d'alerte** sont des choix du projet [P].

| Taille d'hélice (catégorie) | S | Plage courante (KV) | Orange « à vérifier » au-dessus de | Rouge « bloquant probable » au-dessus de |
|---|---|---|---|---|
| 31 mm (whoop 65 mm) | 1S | 23 000 – 30 000 (bipales : souvent plus de 30 000) | 30 000 | 37 500 |
| 40 mm (whoop 75 mm) | 1S | 20 000 – 25 000 | 25 000 | 31 300 |
| 40 mm (whoop 75 mm) | 2S | 12 000 – 14 000 (bipales : souvent un peu plus) | 14 000 | 17 500 |
| 40 mm (whoop 75 mm) | 3S | 8 000 – 11 000 | 11 000 | 13 800 |
| 2 pouces | 4S | 5 000 – 6 000 | 6 000 | 7 500 |
| 2,5 pouces (plage publiée pour un cinewhoop) | 4S | 4 500 – 5 000 | 5 000 | 6 300 |
| 3 pouces | 4S | 3 000 – 4 200 | 4 200 | 5 300 |
| 3 pouces | 6S | 2 500 – 3 000 | 3 000 | 3 800 |
| 3,5 pouces (freestyle et cinewhoop) | 4S | 2 500 – 4 000 | 4 000 | 5 000 |
| 3,5 pouces (freestyle et cinewhoop) | 6S | 1 800 – 3 000 | 3 000 | 3 800 |
| 5 pouces freestyle | 4S | 2 300 – 2 700 (course légère : jusqu'à 3 000) | 2 700 | 3 400 |
| 5 pouces freestyle | 6S | 1 700 – 2 100 (course légère : jusqu'à 2 300) | 2 100 | 2 600 |
| 7 pouces | 6S | 980 – 1 500 [P] (D38 ; plage publiée : 980 – 1 300 [F], à relire par une personne) | 1 500 | 1 800 |
| Toute autre combinaison (ex. 2 ou 2,5 pouces hors 4S, 5 pouces en 3S ou 5S, 7 pouces hors 6S, whoop 65 mm en 2S, 4 pouces, 6 pouces, plus de 7,2 pouces) | – | pas de repère | – | – (contrôle « non vérifié ») |

**Règles d'application** [P]
- Catégorie choisie d'après le **diamètre de l'hélice** du build : jusqu'à 35 mm → ligne 31 mm ; 36 à 45 mm → ligne 40 mm (voir « Tailles voisines ») ; 1,9 à 2,2 pouces → 2 pouces (1,8 pouce est une hélice de whoop) ; 2,3 à 2,7 pouces → 2,5 pouces ; 2,8 à 3,2 pouces → 3 pouces ; 3,3 à 3,7 pouces → 3,5 pouces ; 4,8 à 5,2 pouces → 5 pouces ; 6,8 à 7,2 pouces → 7 pouces ; sinon pas de repère.
- Les hélices de whoop se vendent en 31, 35, 40 et 45 mm. Un diamètre à 0,8 mm au plus d'une de ces tailles est lu comme cette taille : « 1,4 pouce » est une 35 mm, « 1,8 pouce » une 45 mm [P].
- **Tailles voisines** (PO, 2026-12-26, BUG-018). Les plages publiées [F] ne couvrent que 31 et 40 mm. Les appliquer à 32–35 et 41–45 mm est un choix du projet [P] : un KV trop haut pour une petite hélice l'est aussi pour une plus grande, mais un KV correct pour la petite ne l'est pas forcément pour la grande.
  - 41 à 45 mm, en 1S, 2S et 3S : jusqu'au haut de la plage des 40 mm, « non vérifié », jamais « ok ». Au-dessus, mêmes seuils orange et rouge.
  - 32 à 35 mm en 1S : « ok » jusqu'à 25 000 KV, permis même en 40 mm ; « non vérifié » de 25 001 à 30 000 KV. Au-dessus, mêmes seuils.
  - 31 à 35 mm en 2S et 3S : orange au-dessus du seuil rouge des 40 mm pour la même tension (17 500 KV en 2S, 13 800 en 3S), sinon « non vérifié ». Jamais « ok » ni rouge.
  - À partir de 4S, aucune hélice de whoop n'a de repère : « non vérifié ».
- **Moteur 06xx ou 07xx avec une hélice de 36 à 40 mm** : « non vérifié » au lieu de « ok », alertes inchangées [P] (BUG-018). La taille du moteur fait foi, pas la classe. Taille absente ou illisible, avec ces mêmes hélices : « non vérifié » aussi, et la taille du moteur est citée comme donnée manquante (`cal.donnee.taille` : « taille du moteur (ex. 0802) »). On ne la devine pas d'après le nom [P] (BUG-019).
- **Seuil rouge = haut de la plage courante + 25 %** (arrondi à la centaine la plus proche), sauf en 7 pouces, 6S : 1 800, fixé par le porteur (D38) ; « au-dessus de » = strictement supérieur. Au-delà, le moteur est en général prévu pour une autre tension (cas typique : moteur 4S monté en 6S).
- KV **plus bas** que la plage : pas d'alerte (pas de risque de surchauffe ; au pire le quad est moins nerveux, ce que montre déjà le rapport poussée/poids).
- **Hélice petite pour le moteur** (PO, 2026-12-26, ticket 055) [P] : diamètre strictement inférieur à 0,6 × le diamètre maximal de la **plus petite** taille annoncée du moteur (diamètres du BUG-023, CAL-5 n° 4 et 8), soit sous 3,18 pouces pour un moteur 5 pouces et sous 1,08 pouce pour un 75 mm : remarque `cal.kv.helice_petite`, quel que soit le niveau, même sans batterie choisie ou avec plusieurs. Le niveau ne change jamais. Diamètre inconnu ou moteur sans taille annoncée : aucune remarque.
- La plage de S annoncée par le fabricant du moteur reste prioritaire (contrôle 5).

**Textes exacts**
| Clé | Texte |
|---|---|
| `cal.kv.orange` | KV élevé pour des hélices de {taille} en {s}S : le repère courant est {min}–{max} KV. Risque de surchauffe du moteur ou de l'ESC. Vérifie sur la fiche du fabricant que ce moteur est prévu pour cette tension. |
| `cal.kv.rouge` | KV très élevé pour des hélices de {taille} en {s}S (repère courant : {min}–{max} KV). Risque important de surchauffe ou de casse du moteur ou de l'ESC. Ce moteur est peut-être prévu pour une tension plus basse : vérifie sa fiche. |
| `cal.kv.non_verifie` | Pas de repère KV pour des hélices de {taille} en {s}S : contrôle non vérifié. |
| `cal.kv.ok_plus_grande` | Le KV de tes moteurs ne dépasse pas le repère courant pour des hélices de {voisine} en {s}S ({min}–{max} KV). Les tiennes sont plus petites ({taille}) et forcent moins sur le moteur. |
| `cal.kv.non_verifie_plus_petite` | Pas de repère KV pour des hélices de {taille} en {s}S. Ton KV ne dépasse pas celui des hélices de {voisine} ({min}–{max} KV), mais les tiennes sont plus grandes et forcent plus sur le moteur. Regarde sur la fiche du moteur s'il est prévu pour cette taille. Contrôle non vérifié. |
| `cal.kv.orange_plus_petite` | KV élevé pour des hélices de {taille} en {s}S : il dépasse déjà le repère courant des hélices de {voisine}, plus petites ({min}–{max} KV). Risque de surchauffe du moteur ou de l'ESC. Vérifie sur la fiche du fabricant que ce moteur est prévu pour cette tension et cette taille d'hélice. |
| `cal.kv.rouge_plus_petite` | KV très élevé pour des hélices de {taille} en {s}S : il dépasse largement le repère courant des hélices de {voisine}, plus petites ({min}–{max} KV). Risque important de surchauffe ou de casse du moteur ou de l'ESC. Ce moteur est peut-être prévu pour une tension plus basse : vérifie sa fiche. |
| `cal.kv.non_verifie_petit_moteur` | Ton KV ne dépasse pas le repère courant pour des hélices de {taille} en {s}S, mais ton moteur est très petit pour cette taille. Regarde sur sa fiche s'il est prévu pour ces hélices. Contrôle non vérifié. |
| `cal.kv.non_verifie_taille_moteur` | Ton KV ne dépasse pas le repère courant pour des hélices de {taille} en {s}S, mais la taille de ton moteur manque. Un moteur trop petit peut surchauffer avec ces hélices. Regarde sur sa fiche s'il est prévu pour cette taille. Contrôle non vérifié. |
| `cal.kv.orange_sans_repere` | KV très élevé pour du {s}S. Il n'y a pas de repère publié pour des hélices de {taille} en {s}S, mais ton KV dépasse de plus de 25 % celui des hélices de {voisine} ({min}–{max} KV). Des hélices plus petites ne suffisent sans doute pas à compenser. Risque de surchauffe du moteur ou de l'ESC. Vérifie sur la fiche du fabricant que ce moteur est prévu pour du {s}S. |
| `cal.kv.helice_petite` | Ton hélice paraît petite pour ce moteur. Vérifie ton choix : elle poussera sans doute moins, et sa fixation peut être différente. |

## 8. Exigences non fonctionnelles

- **Hors ligne complet** : toutes les fonctions du MVP marchent sans réseau.
- **Rapidité** : ouverture de l'appli + scan d'une batterie en moins de 5 secondes au total ; calculs mis à jour instantanément.
- **Lisibilité dehors** : textes et boutons lisibles en plein soleil, gros boutons utilisables avec des gants fins.
- **Langue** : français pour la première version (anglais : Q3).
- **Unités** : grammes, millimètres, pouces pour les hélices (usage du milieu), volts, ampères, mAh.
- **Données** : ce que le pilote note est stocké uniquement sur le téléphone ; l'équipe n'en reçoit rien ; aucun traceur publicitaire. Avec le Play Store, Google montre à l'éditeur des statistiques et, si l'utilisateur a accepté ce partage dans son téléphone, les plantages de l'appli (précisé le 2026-12-28, `docs/politique-confidentialite.md`). Sur Android, ML Kit (lecture des QR codes) envoie à Google des mesures techniques et un identifiant d'installation : à dire dans l'appli et à déclarer au Play Store (059, corrigé le 2026-12-26).
- **Fiabilité** : aucune perte de données si l'appli est fermée brutalement en pleine saisie.
- **Téléphones** : à préciser (Q2).

## 9. Périmètre (MoSCoW)

| Priorité | Contenu |
|---|---|
| **Must (MVP)** | CAT-1, CAT-2, CAL-1 à CAL-5, CAL-7, QUAD-1, QUAD-2, BAT-1 à BAT-5, SAV-1, SAV-2 |
| **Should (MVP si possible)** | CAT-3, CAL-6, QUAD-3, QUAD-4, BAT-6, BAT-7, SAV-3 ; élargissement du catalogue (D17), par lots qui ne bloquent aucun écran |
| **Version suivante (V2)** | VOL-1 heures de vol par quad ; VOL-2 journal des crashs (date, pièces cassées, coût) ; VOL-3 temps de vol réel vs estimé, recalage de l'estimation ; QUAD-5 réglages notés par quad (versions, profils, notes) ; liste de pièces de rechange en stock |
| **Plus tard (à étudier)** | Partage de builds entre pilotes ; liens vers les boutiques (piste de rentabilité) ; anglais ; mise à jour du catalogue en ligne |
| **Won't (hors périmètre)** | Voir « Ce que le produit ne fait pas » |

## 10. Étude rapide de l'existant (décembre 2026)

| Outil | Ce qu'il fait | Prix | Ce qui manque |
|---|---|---|---|
| **eCalc xcopterCalc** | Calculateur de référence : poids, poussée, temps de vol, courants, à partir d'une grosse base moteurs/hélices. Précision annoncée ±15 %. | Démo gratuite limitée ; version complète payante (abonnement de quelques euros, à vérifier). | Site web pensé pour l'ordinateur, interface technique ; aucun suivi après construction ; pas de contrôle de compatibilité mécanique (entraxes, taille caméra). |
| **RotorBuilds** | Site communautaire : listes de pièces de builds publiés, avec poids et photos. | Gratuit. | Pas de calcul de performance, pas de contrôle de compatibilité, pas de suivi batteries ; site web, pas d'appli hors ligne. |
| **Calculateurs simples** (Omni Calculator, drone-parts.pages.dev, « Drone Flight Time » iOS) | Rapport poussée/poids et temps de vol à partir de quelques chiffres saisis. | Gratuits ou ≈ 1 €. | Aucune base de pièces, pas de compatibilité, estimation très grossière. |
| **Mostly Charged** (iOS) | Suivi de batteries pour pilotes FPV : QR codes imprimables, cycles, âge, résistance interne, gonflement. | ≈ 4 € | iPhone seulement ; ne connaît pas les quads ni les builds. |
| **RC Flight and Battery Log**, **RC Hangar**, **RCLogbook** (iOS) | Carnets de vol et de batteries pour l'aéromodélisme, QR codes, réparations, stock. | ≈ 5 € (RC Flight and Battery Log) | Généralistes (avions, voitures…) ; pas de calculateur ni de compatibilité FPV. |
| **quadfixr** (iOS) | Carnet d'entretien FPV : pièces par quad, crashs, remplacements, coûts. | Gratuit + achats intégrés. | Pas de calculateur avant construction ; suivi batteries non mis en avant ; iPhone seulement. |
| **Guides de compatibilité** (Oscar Liang, boutiques) | Tableaux de repères taille d'hélice / moteur / KV / S. | Gratuit. | Texte à lire, pas d'outil qui vérifie *mon* build. |

**Ce qui nous démarque**
1. **Un seul outil du début à la fin** : le build calculé devient la fiche du quad, puis le carnet de ses batteries. Aujourd'hui il faut au moins trois outils (eCalc, RotorBuilds, une appli batteries).
2. **Contrôle de compatibilité clair, en français** (taille d'hélice, entraxes, ESC, tension, caméra), que les calculateurs existants ne font pas ou peu.
3. **Pensé pour le téléphone et le terrain** : hors ligne, scan QR en un geste, rappel de stockage.
4. **Gratuit, sans compte**, données sur le téléphone.
5. (V2) **Estimation qui apprend** : comparaison temps estimé / temps réel par quad.

## 11. Risques

- **Qualité du catalogue** : les tableaux de poussée sont difficiles à réunir et varient selon les sources ; un chiffre faux décrédibilise l'appli. → Catalogue large (D17) mais vérifié : source notée pour chaque pièce, donnée non publiée laissée manquante, saisie manuelle toujours possible. La quantité ne passe jamais avant la source.
- **Catalogue qui vieillit** : plus il est grand, plus il y a de fiches à tenir à jour. → Date de consultation affichée ; pièce arrêtée gardée tant qu'elle reste courante.
- **Droits sur les données** : recopier la base d'un concurrent (eCalc) est interdit. → Reprendre d'abord les données publiées par les fabricants ; à défaut, la page d'une boutique, pièce par pièce, sans aspirer son catalogue. Un site qui refuse la lecture automatique n'est pas contourné.
- **Estimations jugées fausses** : → fourchettes, mention « estimation », explication de la formule, recalage V2.
- **Sécurité batteries** : un rappel manqué ou un mauvais conseil peut mener à une batterie abîmée. → Messages prudents, pas de promesse ; renvoyer aux consignes du fabricant ; relecture par un pilote expérimenté. Quatre lots et tous les textes du §6.6 relus le 2026-12-28 par le porteur, pilote : ce n'est pas une relecture indépendante (067, 068, 069). Dernière liste acceptée le même jour : 14 règles et 23 textes hors du §6.6 (070). Trois points de plus et 53 textes d'alerte acceptés ensuite, dont une règle nouvelle pour les whoops (071). Restent 107 textes pas relus, et l'exemple que cette règle ne couvre pas : fiches 070 et 071. Reste le plus important : un import peut arrêter le rappel d'une gonflée (BUG-041, BUG-042, en correction).
- **Perte de données** (pas de compte) : → export simple + rappel de sauvegarde.
- **Concurrence iPhone déjà présente** (Mostly Charged, quadfixr) : → miser sur la combinaison calculateur + atelier.

## 12. Hypothèses (non décidées par le porteur)

- H1 : une batterie reste « chargée » 2 jours avant rappel (Q6).
- H2 : seuils d'étiquettes poussée/poids et facteurs de style de vol (Q5). Acceptés par le porteur, pilote, le 2026-12-28 (067), bornes comprises au second lot (068) : 2 juste, 3 tranquille, 5 et 8 freestyle.
- H3 : marge ESC de 20 % au-dessus du courant maximal moteur — **vérifiée par le PO le 2026-12-18, valeur retenue : 20 %** [P], les trois niveaux (067) et « OK » à 120 % tout juste (068) acceptés par le porteur, pilote, le 2026-12-28 ; courant annoncé non prouvé, rouge, orange ou non vérifié, accepté au quatrième lot (069) ; chiffre qui serait un total des quatre sorties : sans objet pour un pilote (revue 069). Précisions :
  - côté ESC, on compare toujours le **courant continu** (jamais le courant de pointe « burst », tenu seulement quelques secondes) [F] ;
  - côté moteur, « courant maximal » = courant à plein gaz lu dans le tableau de poussée du fabricant **avec l'hélice et la tension du build** ; à défaut, le courant maximal (ou de pointe) annoncé sur la fiche du moteur, et le message le précise. La fiche est relevée si un essai du moteur avec une autre hélice, au même S ou moins, la dépasse. Une mesure plus forte faite avec la même hélice, au même S ou moins, remplace la valeur retenue, mais n'est qu'un minimum : alerte possible, jamais OK (PO, 2026-12-25, règle complète dans le ticket 004). De même, la fiche n'est qu'un minimum si tous les essais faits avec l'hélice du build ou, à défaut, tous les essais du moteur, ont moins de S que le build : son chiffre peut valoir pour une hélice plus petite (BUG-008). Si l'hélice du build est peut-être plus gourmande que celles des essais, un OK demande aussi de convenir à un courant prudent, jamais affiché. Exemple : C224 1900KV en 6S, 4 pales : fiche 16,1 A, prudent 19,32 A, OK à partir de 23,18 A d'ESC (BUG-007) ;
  - niveaux : courant continu ESC **inférieur** au courant maximal moteur → rouge « bloquant probable » ; entre 100 % et 120 % du courant maximal moteur → orange « à vérifier » (le plein gaz ne dure que quelques secondes en vol, beaucoup de builds volent ainsi) ; 120 % ou plus → OK ;
  - textes exacts : `cal.esc.rouge` « Le courant continu de l'ESC ({esc} A) est inférieur au courant maximal du moteur ({moteur} A). Risque de surchauffe ou de casse de l'ESC. Choisis un ESC plus costaud ou vérifie les chiffres des fabricants. » ; `cal.esc.orange` « Le courant continu de l'ESC ({esc} A) laisse moins de 20 % de marge au-dessus du courant maximal du moteur ({moteur} A). L'ESC risque de trop chauffer si tu restes longtemps à plein gaz. Un ESC avec plus de marge serait plus prudent. » ; `cal.esc.source_fiche` « Courant moteur pris sur la fiche du moteur, pas dans un tableau de poussée avec ton hélice : chiffre approché. ».
- H4 : capacité utilisable de 80 % — **vérifiée par le PO le 2026-12-18, valeur retenue : 80 %** [P], acceptée par le porteur, pilote, le 2026-12-28, Li-ion comprise (067), pour lipo et LiHV, y compris whoops 1S ; cohérente avec l'usage d'atterrir vers 3,5 V par élément en charge, 3,7 V au repos [F]. Li-ion (long range, hors catalogue de départ) : 80 % conservé par prudence, car leur capacité annoncée baisse sous fort courant même si on les décharge plus bas (vers 3,0 – 2,8 V par élément) [F] ; à revoir en V2 avec les temps de vol réels (VOL-3).
- H5 : contenu du catalogue de départ centré sur le 5 pouces freestyle (Q4). Remplacée par D10, puis D17.

## 13. Questions ouvertes pour le porteur

Tu peux **toutes les accepter d'un coup** en répondant « ok pour les propositions ».

1. **Nom de l'appli** ? *Proposition : nom de travail « Atelier FPV », à changer plus tard.*
2. **Téléphones** : Android, iPhone ou les deux ? *Proposition : les deux, en commençant les essais sur ton téléphone (lequel as-tu ?).*
3. **Langue** : français seulement au départ ? *Proposition : français d'abord, prévu pour ajouter l'anglais en V2 (le public FPV est très international).*
4. **Catalogue de départ** : quelles tailles de quad ? *Proposition : 5 pouces freestyle + 3,5 pouces + whoops 65/75 mm, environ 15 à 25 pièces par catégorie, les plus vendues.*
5. **Seuils et facteurs du calcul** (étiquettes poussée/poids, facteurs calme / freestyle / course) : tu valides les valeurs de la section 7, ou tu nous donnes les tiennes ? *Proposition : on part de ces valeurs, et tu les ajustes avec tes propres quads (temps de vol réels).*
6. **Rappel de stockage** : après combien de jours une batterie chargée doit-elle déclencher un rappel ? *Proposition : 2 jours, réglable.*
7. **Comptage des cycles** : un cycle = un scan après le vol, ou un scan à la recharge ? *Proposition : au retour du vol (« +1 cycle »), c'est le moment où le téléphone est en main.*
8. **Impression des QR codes** : planche A4 à imprimer, ou étiquettes pour petite imprimante d'étiquettes ? *Proposition : planche A4 (petits codes de 15 mm, numéro lisible) ; étiquettes plus tard.*
9. **Prix des pièces** : en euros seulement ? *Proposition : euros, saisis par le pilote (pas de prix automatiques).*
10. **Données de poussée** : tu as des sources que tu utilises déjà (fiches fabricants, tests de bancs de poussée) ? *Proposition : on s'appuie sur les fiches des fabricants ; tu nous indiques tes sources préférées si tu en as.*

## 14. Sources

Voir `docs/sources.md`.
