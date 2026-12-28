# Remplir le catalogue

Notice pour les tickets 006 à 008 et les lots du 041. Format : `src/catalogue/schema.ts` (fait foi). Contrôle : `npx jest src/catalogue`.

## Ajouter une pièce
1. Ouvrir la page **du fabricant** (à défaut : boutique, `type: "boutique"`). Jamais eCalc ni une base concurrente, jamais un résumé de moteur de recherche.
2. Ajouter la pièce dans `src/catalogue/donnees/<categorie>.json`, en copiant la forme d'une pièce existante.
3. Ne recopier que ce qui est **publié**. Donnée non publiée ou contradictoire : ne pas mettre le champ (pas de `null`, `0` ou « à vérifier ») et le noter dans le ticket.
4. Mettre `source.verifie_le` à la date de lecture. Si des chiffres viennent d'une autre page (rapport d'essai…), l'ajouter dans `source.urls_complementaires`.
5. Lancer `npx jest src/catalogue`.

À la livraison d'un lot, changer `versionCatalogue` (`année.mois.numéro`) **dans les neuf fichiers**.

## Ce que l'équipe ne lit pas
Une page **ou une image** dont l'hébergeur interdit la lecture automatique (`robots.txt`), qui la refuse (erreur 403…) ou qui affiche une vérification anti-robot n'est pas lue, et rien n'est contourné. L'image d'une fiche est souvent sur un autre hébergeur que la page : vérifier aussi son `robots.txt`.

**Décision du porteur (2026-12-27)** : l'équipe peut lire tout site, sans lui présenter de liste avant. Son accord ne remplace pas celui des sites. Restent en vigueur :
- `robots.txt` lu d'abord, à part, et respecté ;
- arrêt au premier refus, sans contournement ;
- interdiction de recopier la base d'un concurrent (`docs/besoins.md`, « Droits sur les données »).

Restent donc exclus oscarliang.com (`robots.txt`), eCalc et les bases concurrentes, et les sites qui nous ont refusés. Sites à lire, par ticket, et sites exclus : `docs/sites-a-lire.md`.

Chercher une autre source ; sinon, inscrire la pièce dans la liste « à relire dans un navigateur » de la fiche du lot. Marche à suivre : `docs/tickets/041-elargir-catalogue.md`.

## Champs communs
| Champ | Règle |
|---|---|
| `id` | `categorie-marque-modele`, minuscules, chiffres et tirets. **Ne change jamais** : les builds y renvoient. |
| `nom`, `marque` | Nom sans la marque (la recherche porte sur les deux). |
| `classes` | `7po`, `5po`, `3.5po`, `3po`, `2.5po`, `2po`, `65mm`, `75mm` : notre classement, toujours renseigné, plusieurs valeurs possibles. Hélice : `2po` de 1,9 à 2,2 pouces, `2.5po` de 2,3 à 2,7, `3po` de 2,8 à 3,2, `7po` de 6,8 à 7,2, comme les repères KV. Un châssis annoncé « 7 à 7,5 pouces » ou « 7,5 pouces » est en `7po`, avec 7,5 en `helice_max_po` (chef de projet, 2026-12-27, 041-15) ; si la page écrit qu'il accepte aussi le 8 pouces, 8. Une hélice de 7 pouces pèse de 4 à 11 g [P] : en dehors, relire la page, c'est peut-être le poids d'un sachet ou d'une paire. |
| `poids_g` | Obligatoire, pour **une** unité (un moteur, une hélice). Poids non publié : la pièce n'entre pas au catalogue. |
| `retiree` | `true` pour ne plus proposer une pièce. On ne supprime jamais une pièce livrée. |

Pas de prix : il est saisi par le pilote (D15).

## Caractéristiques (toutes facultatives)
| Catégorie | Champs | Contrôles CAL-5 |
|---|---|---|
| `chassis` | `helice_max_po`, `helice_conseillee_po`, `entraxe_moteur_mm`, `autres_entraxes_moteur_mm`, `entraxes_pile_mm`, `formats_camera` | 1, 2, 3, 7 |
| `moteur` | `taille`, `kv`, `entraxe_mm`, `autres_entraxes_mm`, `courant_max_a`, `s_min`, `s_max`, `poussee` | 2, 4, 5, 6, 8 |
| `helice` | `diametre_po`, `pas_po`, `pales`, `profil_3d` | 1, 4, 6, 8 |
| `esc` | `courant_continu_a`, `courant_annonce_a` (seulement sans `courant_continu_a`), `s_min`, `s_max`, `entraxe_mm`, `autres_entraxes_mm` | 3, 4, 5 |
| `fc` | `s_min`, `s_max`, `entraxe_mm`, `autres_entraxes_mm`, `roles_integres`, `courant_continu_a` ou `courant_annonce_a` (seulement avec `esc` intégré) | 3, 5 ; 4 avec `esc` intégré |
| `batterie` | `s`, `capacite_mah`, `c`, `c_max` (seulement sans `c`), `chimie` | 5, 6, 8 |
| `camera` | `format`, `s_min`, `s_max`, `tension_min_v`, `tension_max_v` | 7 |
| `vtx` | `s_min`, `s_max`, `tension_min_v`, `tension_max_v`, `entraxe_mm`, `autres_entraxes_mm`, `roles_integres`, `format` (seulement avec `camera` intégrée) | 3 (remarque), 5 ; 7 avec `camera` intégrée |
| `recepteur` | aucun | – |

## Pièges
- **Plusieurs entraxes** pour un moteur, un ESC, une FC ou un VTX : le premier annoncé dans `entraxe_mm`, les suivants dans `autres_entraxes_mm`, avec les supports fournis s'il en faut. Seulement des valeurs publiées. Autre fixation sans valeur publiée, ou qui ne se décrit pas par un entraxe (« 2 trous M2 à 9 mm ») : code `autre_entraxe`, jamais avec le champ. Un des entraxes demande un support ou une plaque d'après la source : code `entraxe_avec_support`, avec le champ.
- **Hélice du châssis** : deux champs différents, à remplir tous les deux si les deux sont publiés.
  - `helice_max_po` : la fiche annonce un maximum (« max 5.1" », « up to 5.1" ») ou une plage (« 5-5.1" », prendre la borne haute).
  - `helice_conseillee_po` : une seule taille sans le mot maximum (« 5" », « suitable propeller size: 5" »).
  - Ne jamais transformer soi-même 5 en 5,1.
- **Diamètre d'hélice** : si la fiche le donne en mm, diviser par 25,4 et arrondir au dixième de pouce (au centième sous 3 pouces). Ex. : 129,7 mm → 5,1 ; 31 mm → 1,22. Si la fiche donne les deux (PO, 2026-12-25, 041-6) [P] :
  - **Pouces avec une décimale autre que ,0 ou ,5** (« 4.9in », « 5.15in ») : c'est une mesure. Prendre les pouces publiés ; écart de plus de 0,1 pouce avec les mm : contradictoire, ne pas remplir et le noter.
  - **Taille ronde, à partir de 3 pouces** (« 3in », « 3.5in », « 5in ») : c'est une classe. Prendre les **mm convertis au dixième**, si le résultat arrondi est à 0,1 pouce au plus de la taille ronde. Pour « 5in » : de 4,9 à 5,1, soit environ 123,2 à 130,8 mm. Au-delà : contradictoire, ne pas remplir et le noter.
  - **Taille ronde sans mm** : garder la taille publiée.
  - Les mm doivent être le diamètre total de l'hélice (« Prop Diameter », « Prop Disk Diameter »), pas celui du moyeu ou du trou.
  - Le rayon de la boutique (« 5'' », « 5.2'' ») n'est jamais une mesure.
  - Sous 3 pouces : pouces publiés, limite de 0,1 pouce, quelle que soit leur écriture.
- **Poids d'une hélice** : « Weight » sans précision est lu comme le poids d'une hélice s'il est dans l'ordre de grandeur de sa taille : 0,1 à 0,7 g pour un whoop de 31 à 45 mm, 0,3 à 3 g de 2 à 3 pouces (repère de relecture, pas un blocage ; 2026-12-26), 1 à 4 g en 3,5 pouces, 2 à 6 g en 5 pouces (jusqu'à 10 g avec six pales) [P]. Hors de ces plages, ou si la page parle du sachet, de la paire ou du lot : chercher une seconde source qui donne le poids d'une hélice. Sans elle, la pièce n'entre pas. Exception, poids écrit « /pair » (2026-12-26, 041-12) : le diviser par deux et l'écrire en remarque, si rien d'autre sur la page ne le contredit. « Takeoff weight » et « Quad weight » ne sont jamais le poids de l'hélice.
- **Pas d'hélice** : prendre le pas publié, pas celui déduit du nom. Gemfan nomme « 51433 » une hélice dont la fiche annonce 3,5 pouces.
- **Moteurs à plusieurs KV** : une pièce par KV. Vérifier que courant, tension et poussée sont ceux de ce KV.
- **S du moteur** : ne mettre que les bornes annoncées pour ce KV. Un tableau d'essai à 24 V ne donne pas un minimum. Si `s_max` est **déduit** d'une tension (« Input Volts 24V ») ou du nom (« 4S 6S »), l'écrire dans `source.remarque` et dans le ticket, avec le code `s_max_deduit`.
- **Type de batterie** (`chimie`, tickets 041-14b et 041-19) : `lipo`, `lihv` ou `li_ion`, seulement si la page source l'écrit pour cette batterie. Sinon, pas de champ : ne jamais le déduire de la capacité, du C ou du nom.
  - Règle du PO [P] (2026-12-26). Tension par élément = tension du pack écrite sur la page ÷ nombre d'éléments.
  - `lihv` : « LiHV » ou « HV », ou 3,8 V nominal, ou 4,35 V pleine par élément ; rien contre (3,7 V nominal ou 4,2 V pleine).
  - 4,2 V ne contredit pas `lihv` si la page le présente comme une charge possible, réduite ou incomplète, ou comme la limite d'une lipo ordinaire, **et** dit « LiHV » ou « HV » avec 3,8 V nominal ou 4,35 V pleine. Donné comme maximum, ou sans explication : pas de type. 3,7 V nominal contredit toujours.
  - `lipo` : « LiPo » **et** 3,7 V nominal ou 4,2 V pleine par élément, ou une ligne « Type : LiPo » ; rien contre (« LiHV », « HV », 3,8 V, 4,35 V).
  - `li_ion` : « Li-ion » ou « lithium-ion », rien contre.
  - « Lipo » à côté d'une preuve LiHV n'est pas une contradiction. « High voltage » en toutes lettres ne prouve rien seul. Une tension seule ne donne pas `lipo`.
  - Menu, pied de page, étiquettes de boutique, produits conseillés, avis et conseils de charge ne comptent pas.
  - Page qui se contredit : pas de type, à signaler au PO. Recopier dans la fiche du ticket la phrase qui porte la preuve.
  - Un nom avec « LiHV » ou « HV » et un autre type fait échouer les tests.
- **C calculé** [P] (ticket 041-14b) : si la page donne un **courant continu** mais pas de C, `c` = courant continu ÷ capacité en Ah, arrondi au dixième inférieur. Remarque : « C calculé : 45 A continus ÷ 4,5 Ah = 10. »
  - « continuous », « continue » ou « constant » doit être écrit. Un nombre d'ampères seul (« 140A ») ne suffit pas.
  - Le courant est celui du **pack entier**. Ne jamais multiplier celui d'une cellule : câbles, soudures et prise peuvent limiter avant.
  - C continu publié : le prendre tel quel. S'il s'écarte de plus de 10 % du courant continu publié : champ absent, et le noter.
  - Seulement un maximum bref : champ absent, `c_max` et réserve `decharge_max`.
- **Taux maximal** (`c_max`, ticket 065) [P] : le taux **le plus haut** publié pour le pack, quand `c` est absent. Il ne sert qu'à alerter, jamais à dire « ok », et la recherche le connaît (« 150C »).
  - La page donne un taux continu sûr : pas de `c_max`, même si elle donne aussi une pointe.
  - Elle ne donne qu'un maximum : `c_max` et `decharge_max`. Elle annonce un chiffre sans qu'on le sache continu : `c_max` et `decharge_non_confirmee`.
  - Elle ne chiffre rien, ou seulement les cellules ou une croisière conseillée : ni l'un ni l'autre.
  - Deux chiffres publiés, sur la page, dans son titre ou dans son adresse : le plus haut (chef de projet, 2026-12-27). La remarque dit d'où il vient. Courant en ampères pour le pack : ÷ capacité en Ah, arrondi au dixième inférieur, avec le calcul en remarque.
  - Écrire le chiffre dans la remarque : un test le compare.
- **Taux C annoncé sans « continu »** (« Discharge rate: 95C ») [P] :
  - **Lipo et LiHV** (PO, 2026-12-27, ticket 064) : saisi, sauf doute précis. **Champ absent** si la page n'écrit pas « continu » et ne donne pas à part une pointe plus haute, **et** si l'un de ces cas est vrai :
    - **jumelle** : une batterie du catalogue donne le même taux seulement comme maximum, avec même S, même capacité, poids à 5 % près (écart ÷ poids de la plus lourde) et type non contradictoire ;
    - **même gamme** (marque, gamme, version) et même taux qu'une batterie dont le taux est absent pour un doute précis ; sans nom de gamme, même marque et même taux ;
    - la page met elle-même le chiffre à distance (« stated », « manufacturer-stated »).

    Dire pourquoi dans la remarque, mettre le taux dans `c_max` avec `decharge_non_confirmee`, sans `decharge_max`, et ne pas mettre le taux dans le nom. Vérifier dans les deux sens : une nouvelle batterie « maximum » peut rendre douteux un taux déjà saisi.
  - **Li-ion** : champ absent, taux annoncé dans `c_max` avec `decharge_non_confirmee`. La pièce reste au catalogue si son type est écrit, jamais « ok » en décharge (même décision). Une plage de croisière conseillée n'est pas un taux.
- **Hélice de vol 3D** (`profil_3d`, ticket 048) [P] : `true` si la page du fabricant dit que l'hélice est faite pour le vol 3D (elle pousse dans les deux sens). Sinon, pas de champ : `false` est refusé.
  - Ne pas confondre avec une hélice « 3 pales » ou une « D90S » : un « D » ou un « 3 » dans le nom ne suffit pas. Seule exception, décidée par le PO : la Gemfan 513D-3, comme les 353D et 493D, avec une remarque.
  - Le même champ existe dans `poussee[].helice` : le remplir si l'essai a été fait avec une hélice 3D. Oublié, l'essai servirait à tort aux hélices classiques.
- **Tableau de poussée** : valeurs pour **un** moteur, points rangés par gaz croissants, avec le point à 100 % s'il est publié. Diamètre, pas et pales de l'hélice d'essai sont obligatoires : si l'un d'eux n'est publié nulle part, ne pas saisir le tableau. Un nom d'hélice sans marque (« 5140 ») ne prouve rien. Rapprochement avec une réserve (version, variante) : la noter dans `source.remarque`, avec le code `helice_rapprochee`.
- **Exception « 51466 »** (PO, 2026-12-25, ticket 039) [P] : ce code sans marque, avec ou sans « V2 », est accepté comme la Gemfan 51466-3 (5,1 x 3,6, 3 pales), **seulement si** la page du moteur ne cite pas une autre marque pour cette hélice. Remarque : « Hélice notée « 51466 » sans marque, rapprochée de la Gemfan 51466-3. », avec le code `helice_rapprochee`. Aucun autre code n'est concerné : « 5140 », « 51366 » et « BB4943.5 » restent refusés.
- **Nombre de pales non écrit dans l'essai** (PO, 2026-12-27, ticket 041-18) [P] : accepté avec `helice_rapprochee` seulement si la page donne la marque et un code à quatre chiffres, diamètre et pas annoncés (« GF 2540 »), et si un seul modèle de cette marque y correspond au catalogue. Sinon, ne pas saisir : « HQ 3020 » (T3x2 ou T3x2x3), « GF D76 » (ni pas ni pales).
- **Rendement sous 1 g par watt** (PO, 2026-12-27, ticket 041-18) [P] : essai refusé par le contrôle, sans exception pour un moteur nommé. Seule exception générale : 0,6 pour les stators de 7 mm jusqu'à 20 % de gaz.
- **Mesures répétées** : un fabricant recopie parfois le tableau d'un moteur sur la page d'un autre. Comparer avec ses autres moteurs ; ne pas saisir le tableau qui ne suit pas sa propre fiche ou sa propre courbe.
- **ESC** : courant **continu par moteur**, jamais la pointe (« burst », « peak »).
  - **« Continu » doit être écrit** (« continuous », « continue », « constant »). « Rated », « rate », « typical » ou « current » seuls ne suffisent pas.
  - **« Par moteur » non écrit** : accepté pour un ESC 4-en-1 vendu seul ou en pile, car c'est l'usage [P], sauf dans les cas ci-dessous.
  - **Laisser le courant absent** si :
    - la page donne deux courants continus différents pour la même version, titre compris ;
    - elle cite un total (« total », « 4 en tout ») ou un autre chiffre par sortie, sauf un total égal à quatre fois un chiffre écrit « par moteur » : il le confirme (« 55A * 4 » et « 220A across all channels », chef de projet, 2026-12-27) ;
    - le courant continu est limité dans le temps (« for 10 seconds », « can reach 30 seconds »), même si seul le descriptif le dit ;
    - « par moteur » n'est pas écrit et le chiffre sort de 30 à 80 A, ou dépasse 8 A par gramme de carte.
  - **« Up to », « jusqu'à » et « max »** (chef de projet, 2026-12-28, ticket 072) [P], ESC seul ou intégré :
    - « up to » ou « jusqu'à » dans la phrase même qui dit « continu » (« continuous current of up to 20A ») : pas une garantie, courant annoncé ;
    - « Max(imum) continuous current » : c'est le courant continu nominal, donc continu, s'il n'y a ni chiffre plus bas ailleurs, ni condition (refroidissement, durée), ni confusion avec la pointe. « Max current » sans « continuous » : jamais continu ;
    - « up to » dans une autre phrase, avec **le même chiffre**, alors que la fiche technique dit « continu » sans réserve : pas une contradiction, continu gardé. Noter la phrase dans la fiche du ticket ;
    - un chiffre plus bas ailleurs sur la page, pour la même version : contradiction, courant annoncé ;
    - page qu'on ne peut pas relire : courant inchangé, pièce listée « pas relue » dans la fiche.
  - Ne jamais diviser un total par quatre soi-même.
  - Courant absent pour l'une de ces raisons : code `courant_esc_ambigu`, texte de la page cité dans la remarque, et chiffre dans `courant_annonce_a`.
- **Courant annoncé** (`courant_annonce_a`, ticket 066) [P] : ESC seul ou intégré, quand `courant_continu_a` est absent. Le chiffre **le plus haut** de la page, hors pointe. Il ne sert qu'à alerter, jamais à dire « ok », et la fiche de la pièce ne l'affiche pas.
  - Deux chiffres, sur la page, dans son titre ou dans son adresse : le plus haut. Page commune à deux versions : celui de la version.
  - Pointe écrite à part (« burst », « peak ») : ignorée. Si la page ne donne qu'une pointe, la prendre. Un courant « continu » tenu 30 secondes n'est pas une pointe écrite à part : le prendre.
  - Seulement un total écrit comme tel, ou aucun chiffre : pas de champ, la réserve reste. Ne jamais diviser un total par quatre.
  - Tout courant retiré du catalogue y va dans le même commit, sinon une alerte justifiée se perd. Un test compare le chiffre à la remarque.
- **Carte tout-en-un (AIO)** : une seule pièce, dans `fc.json`, avec `roles_integres` : `esc`, `vtx`, `recepteur`, seulement ceux que la carte contient vraiment (ADR 0011). `courant_continu_a` est le courant continu **par moteur** de l'ESC intégré. « Par moteur » doit être écrit sur la page ; sinon, courant absent, chiffre dans `courant_annonce_a` et code `courant_esc_ambigu`. « Continuous current of **up to** 20A per channel » n'est pas une garantie : courant annoncé (chef de projet, 2026-12-28, 041-5). Ne jamais créer en plus une pièce `esc`, `vtx` ou `recepteur` pour la même carte. Récepteur en option avec un seul poids, ou cité mais absent de la liste des fonctions : rôle non saisi, il reste demandé au pilote (041-5) [P].
- **Caméra + VTX vendus ensemble** avec un seul poids : une seule pièce, dans `vtx.json`, avec `roles_integres: ["camera"]` et le `format` de la caméra s'il est publié.
- **Pile FC + ESC** : poids publié par carte → deux pièces (`fc` et `esc`), chacune avec son poids. Seul le poids du lot est publié → une pièce `fc` avec `roles_integres: ["esc"]`. Ne jamais répartir le poids à l'estime. Le courant de cette pièce suit la règle « ESC », pas celle des cartes tout-en-un : l'ESC est une carte séparée (Raptor Mini Stack F7 60A, chef de projet, 2026-12-27).
- `s_min`, `s_max` et `entraxe_mm` valent pour toute la carte : ne pas les répéter par rôle intégré. Aucun rôle intégré : ne pas mettre `roles_integres` (liste vide refusée).
- **Format de caméra**, d'après la largeur publiée entre les trous de fixation : `nano` 13 à 15 mm, `micro` 19 mm, `20mm` 20 mm, `mini` 21 et 22 mm, `standard` 26 à 28 mm. Autre largeur : ne pas remplir. Un châssis « 19-20 mm » donne `["micro", "20mm"]` ; n'inscrire que les formats annoncés par le fabricant.
- **Alimentation en volts** : la recopier dans `tension_min_v` / `tension_max_v`. Ne remplir `s_min` / `s_max` que si la fiche parle en S.
- **Deux poids pour la même version** : retenir celui qu'une pesée du fabricant confirme, même sur une version sœur annoncée au même poids, avec `poids_approche`. Si rien ne tranche, `retiree`. Si seul le contenu du poids est contradictoire (TPU, visserie), garder le poids avec `poids_approche`, sans code sur le contenu.
- Pages en français ou en anglais : la virgule décimale devient un point en JSON.

## Réserves montrées au pilote
`source.remarque` est une note d'équipe, **jamais affichée**. Ce que le pilote doit savoir passe par un code dans `source.reserves` (ADR 0005), placé après la remarque :

```json
"remarque": "Poids net annoncé à ± 20 g.",
"reserves": ["poids_a_20g"],
```

- **Où chercher** : **sur la page source de chaque pièce, même quand elle n'a pas de remarque**. Relire les seules remarques en fait oublier, et aucun test ne le voit. Chercher : marge du poids (« ± »), « approx. », « without antenna », « exclude cable », « receiver only », durée du courant, plusieurs nombres de S, « Discontinued » dans la fiche du produit lui-même.
- **Quand** : la réserve change la confiance dans un chiffre, le poids à prévoir ou le montage. Pas de code pour le travail de saisie (lecture sur une image, conversion en pouces, « 30 x 30 » saisi 30,5).
- **Comment** : écrire d'abord la remarque, puis choisir le code dont le texte est **vrai pour cette pièce**. Textes : `cat.reserve.*` dans `fr.json` ; règle du PO : `docs/design/maquettes-013-015.md` §8.
- Aucune réserve : ne pas mettre le champ.
- **Aucun code ne convient** : ne rien inventer, inscrire la remarque dans la fiche du lot pour le PO. Un nouveau code demande son texte (PO), puis `schema.ts`, `verification.ts` et `fr.json`.

| Code | Pièces | Valeur demandée |
|---|---|---|
| `s_max_deduit` | moteur, ESC, FC, caméra, VTX | `s_max` présent |
| `s_max_ambigu` | les mêmes | `s_max` absent |
| `s_contradictoire` | les mêmes | – |
| `helice_rapprochee` | moteur | `poussee` présent |
| `kv_contradictoire` | moteur | `kv` absent |
| `courant_gamme` | moteur | `courant_max_a` absent |
| `courant_bref`, `courant_autre_essai` | moteur | `courant_max_a` présent |
| `socle_a_verifier` | moteur démontable | – |
| `pile_30_deconseillee` | châssis | 30,5 mm dans `entraxes_pile_mm` |
| `poids_a_10g`, `poids_a_15g` ou `poids_a_20g` | batterie, châssis | un seul des trois |
| `pas_contradictoire` | hélice | `pas_po` présent |
| `format_ambigu` | caméra, VTX | `format` absent |
| `support_19` | caméra | – |
| `alimentation` | caméra, VTX | – |
| `autre_entraxe` | moteur, ESC, FC, VTX | `entraxe_mm` présent, `autres_entraxes_mm` absent |
| `entraxe_avec_support` | ESC, FC, VTX | `autres_entraxes_mm` présent |
| `courant_esc_ambigu` | ESC, FC avec `esc` intégré | `courant_continu_a` absent |
| `decharge_max` ou `decharge_non_confirmee` | batterie | `c_max` présent, `c` absent ; jamais les deux |
| `vtx_walksnail` | caméra | – |
| `montage_croix` | châssis | – |
| `piece_arretee` | toutes | – |
| `poids_sans_nacelle` | châssis | – |
| `poids_approche` | toutes | – |
| `poids_sans_antenne` ou `poids_avec_antenne` | FC, VTX, récepteur | jamais les deux |
| `poids_sans_cable` | moteur, ESC, FC, caméra, VTX, récepteur | – |
| `poids_fil_court` | moteur, si aucun poids avec les fils complets n'est publié | jamais avec `poids_sans_cable` |
| `poids_recepteur_seul` | récepteur | – |
| `poids_avec_tpu` ou `poids_sans_tpu` | châssis | jamais les deux |
| `poids_avec_dissipateur` | ESC, FC, VTX | – |

**Marge de poids** : montrée à partir de 10 g pour le quad entier. En dessous, elle reste dans la remarque.

- **Batterie ou châssis** : `poids_a_10g`, `poids_a_15g` ou `poids_a_20g`, selon la marge **écrite sur la page**. Un seul de ces codes par pièce.
- Le code de marge **remplace** `poids_approche`, même si la page écrit aussi « approx. » : il dit la même chose, en plus précis. `poids_approche` sert quand aucune marge n'est chiffrée, ou si le poids est douteux pour une autre raison (deux sources qui se contredisent) ; dans ce dernier cas, les deux codes peuvent être posés.
- **Marge supérieure à la moitié du poids publié** (petites batteries de whoop) : `poids_approche` à la place du code de marge, et la marge dans la remarque. Afficher « ± 20 g » sur une batterie de 6 g n'aiderait pas le pilote.
- **Autre marge de 10 g ou plus** (± 12 g, ± 25 g, ± 10 %) : ne pas arrondir à un code voisin, le texte serait faux. Demander un texte au PO.
- **Moteur ou hélice** (marge × 4 au-dessus du seuil) : demander un texte au PO.

## Ce que le test refuse
Champ inconnu ou mal orthographié, champ commun absent, source sans URL https ou sans date, date dans le futur, identifiant en double, `autres_entraxes_mm` sans `entraxe_mm` ou avec un entraxe répété, pièce dans le mauvais fichier, versions différentes entre fichiers, plage inversée, `roles_integres` vide, en double ou avec un rôle impossible pour la pièce, `courant_continu_a` d'un `fc` sans `esc` intégré, `courant_annonce_a` avec `courant_continu_a`, sans la réserve `courant_esc_ambigu` ou sans ESC, `format` d'un `vtx` sans `camera` intégrée, `c_max` avec `c` ou sans sa réserve, tableau de poussée hors de la plage S du moteur, réserve inconnue, en double, contraire à une autre ou qui ne convient pas à la pièce, liste de réserves vide, valeur hors des bornes de plausibilité (`src/catalogue/verification.ts`). Ces bornes attrapent les fautes d'unité ; si une vraie pièce en sort, élargir la borne plutôt que de modifier la donnée.

Bornes larges pour le 7 pouces longue distance (041-14a) [P] : 12S au plus pour un ESC ou un FC, 8S ailleurs ; batterie jusqu'à 2 000 g et 16 000 mAh, dès 1C ; moteur dès 500 KV.

Énergie d'une batterie longue distance, vérifiée par les tests (041-16) [P] : 95 à 190 Wh/kg en lipo et LiHV (3,7 et 3,8 V par élément), 170 à 300 en Li-ion (3,6 V). Hors de sa plage, un type, un poids ou une capacité est sans doute faux : relire la page, ou écarter la pièce.

Avertissement **non bloquant**, affiché par `npx jest src/catalogue/verification.test.ts` (à lancer seul : selon le terminal, la suite complète masque la sortie des tests réussis) : un essai de poussée dépasse `courant_max_a` de plus de 10 %. Relire la source ; si le fabricant publie bien ces chiffres, les garder.
