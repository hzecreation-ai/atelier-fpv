# 044 — Compatibilité des systèmes vidéo (fiche parent)

- Taille : plus de M, donc trois sous-tickets — Écran : oui (un champ, une ligne de contrôle) — US : CAL-5, CAT-1, CAT-2, CAT-3
- Dépend de : 041-2 et 041-4 (fusionnés) ; **avis de l'architecte avant le 044a**, voir plus bas
- Quand : **après la première version** (PO, 2026-12-27)
- Statut : cadré par le PO (2026-12-27), en attente de l'architecte

| Sous-ticket | Contenu | Taille | Dépend de |
|---|---|---|---|
| 044a | champ « système vidéo » : schéma, fiche pièce, formulaire, sauvegarde | S | avis de l'architecte |
| 044b | données du catalogue | S | 044a |
| 044c | contrôle dans le build (rendre visible) | S | 044a et 044b |

Le contrôle passe en dernier : avant les données, il afficherait « non vérifié » sur tous les builds.

## But
Les systèmes vidéo ne se mélangent pas (analogique, DJI, Avatar, Ascent, HDZero, ArtLynk, OpenIPC). Rien ne le dit au pilote aujourd'hui. L'appli n'affiche aucun « ok » à ce sujet : rien de faux, mais un oubli possible, et un achat perdu.

**Pourquoi après la première version** : aucun chiffre ni aucun « ok » n'est faux sans lui, le nom des pièces numériques porte déjà le système (041-4), et il touche au schéma et à la sauvegarde. La première version attend d'abord les licences, ML Kit et la relecture de sécurité.

## Décisions du PO
### 2026-12-25 [P], gardées
- Pas de réserve : elle figurerait sur toutes les unités numériques sans dire laquelle va avec laquelle.
- Un champ pour caméras et VTX, et un contrôle entre les deux. Les lunettes ne sont pas dans l'appli : le texte dit de les vérifier.

### 2026-12-27 [P]
1. **Une valeur par pièce.** Une page qui annonce plusieurs systèmes : champ absent.
2. **Jamais deviné par l'appli.** Champ absent = « Donnée manquante » sur la fiche, « Non vérifié » dans le build. Jamais analogique par défaut.
3. **Champ aussi sur un FC**, seulement si `roles_integres` contient `vtx`.
4. **Deux pièces DJI vendues séparément ne donnent pas « ok »** : DJI a plusieurs générations, qui peuvent ne pas aller ensemble.
5. **Systèmes différents : rouge**, « Bloquant probable ». Texte prudent (« sans doute »). Niveau rouge validé par le porteur, pilote, le 2026-12-28 (067) ; le cas des deux DJI séparés (point 4) reste à relire. **2026-12-28 (069)** : deux DJI séparés non vérifié, vendus ensemble OK avec lunettes à vérifier, acceptés ; système absent : sans objet pour un pilote ; le code sera à comparer au 044c. Comme toute alerte, elle n'empêche jamais d'enregistrer.

## Champ `systeme_video` (044a)
| Valeur | Fiche et formulaire, `cat.systeme_video.*` | Dans une phrase, `cal.systeme_video.*` |
|---|---|---|
| `analogique` | Analogique | analogique |
| `dji` | DJI | DJI |
| `avatar` | Walksnail Avatar | Walksnail Avatar |
| `ascent` | Walksnail Ascent | Walksnail Ascent |
| `hdzero` | HDZero | HDZero |
| `artlynk` | ArtLynk | ArtLynk |
| `openipc` | OpenIPC | OpenIPC |

| Clé | Texte |
|---|---|
| `cat.champ.systeme_video` | Système vidéo |
| `cat.systeme_video.inconnu` | Je ne sais pas |
| `cat.systeme_video.aide` | Il est écrit sur la fiche du fabricant. Si le tien n'est pas dans la liste, ou dans le doute, laisse « Je ne sais pas ». |

- Formulaire : comme le type de batterie (041-14c et 041-19). « Je ne sais pas » coché au départ, champ absent. Valeur connue du catalogue : ni « Je ne sais pas » ni aide ; « Rétablir » remet la valeur du catalogue.
- Le pilote qui saisit un FC à la main n'a pas ce champ si le formulaire ne propose pas les rôles intégrés. À confirmer par l'architecte.

### Critères du 044a
- [ ] Caméra, VTX et FC avec VTX intégré acceptent les sept valeurs ; toute autre valeur, ou le champ sur une autre pièce, est refusée.
- [ ] Pièce enregistrée sans toucher au champ : champ absent. Choisi, puis « Je ne sais pas » : champ retiré.
- [ ] Valeur retrouvée après fermeture, puis après export et import, pour une pièce ajoutée comme pour une correction.
- [ ] Une sauvegarde faite avant ce ticket s'importe sans perte ; les quads déjà créés s'ouvrent.
- [ ] Corriger une pièce change les builds, pas les fiches quad.
- [ ] Choix lus avec leur état par le lecteur d'écran, zones de 48 au moins, police au maximum.
- [ ] Textes identiques aux tableaux ; captures nuit et terrain pour le porteur.

## Données (044b)
Règle [P], à ajouter à `docs/catalogue.md` : le système est écrit pour cette pièce (nom, adresse ou texte de la page), ou se déduit d'un signe ci-dessous. Une déduction s'écrit dans `source.remarque`.
- Le nom « Vista » vaut `dji`.
- Caméra dont la page ou le nom donne une définition en TVL, ou PAL et NTSC : `analogique`.
- « Digital » ou « HD » seul : pas de champ.
- La marque seule ne suffit jamais.

Comptes faits à la main par le PO sur les noms, notes et adresses **déjà dans le dépôt**, sans ouvrir de page. À recompter par un test.

### VTX : 95 pièces
| Système | Nombre | Pièces |
|---|---|---|
| `dji` | 11 | O4 Air Unit Pro, O4 Air Unit, O4 Wide, O3 ; Flywoo Naked O4 Pro, O4 Wide Pro, Naked O3 Lite et Ultra ; Caddx Vista, Nebula Pro Vista et Polar Vista |
| `avatar` | 5 | Avatar HD Mini V3, GT 2W, HD V2, HD Mini 1S, HD Mini 1S Lite Kit |
| `ascent` | 1 | Ascent Lite+ |
| `hdzero` | 6 | Freestyle V2, Race V3, Whoop Lite, Whoop V2, Eco ; Foxeer HDZero Race Edition |
| `artlynk` | 1 | BETAFPV P1 Air Unit |
| `openipc` | 1 | RunCam WiFiLink 2 |
| `analogique`, écrit dans l'adresse | 5 | Axisflying TERK 3W et 5W, ROCK 3W ; DeepSpace Talos ; BETAFPV Air VTX |
| `analogique`, d'après la fiche 041-4 | 35 | les autres pièces que cette fiche compte dans ses « 39 analogiques » |
| **non vérifié** | 30 | Walksnail Moonlight et RunCam Link (numériques, système non écrit) ; DarwinFPV Ape ; 27 VTX d'avant le 041-4, sans doute analogiques, mais rien ne l'écrit dans le dépôt |

### FC avec VTX intégré : 9 pièces
`hdzero` : HDZero AIO5. Les huit autres : **non vérifié**.

### Caméras : 70 pièces
| Système | Nombre | Pièces |
|---|---|---|
| `avatar` | 5 | toutes les Walksnail |
| `hdzero` | 5 | Micro V3, Nano V3, Nano V2, Eco, Lux |
| `analogique`, écrit dans l'adresse | 5 | Happymodel Nano5, RunCam Atom-W, BETAFPV Air Camera 16:9, weBLEEDfpv MiniWING, Caddx Ant Lite FPVCycle |
| `analogique`, déduit (TVL, PAL ou NTSC) | 18 | Foxeer Micro et Pico Razer, Micro et Mini Cat 4, Mini Cat 3, Micro et Mini Night Cat 3, T-Rex Mini et Micro, Mini Toothless 2, Predator 5 Nano Five33 ; RunCam Racer 3, Nano7, Nano 4 ; Caddx Ratel Pro, Ratel 2, Baby Ratel 2 ; FXT FX17-B |
| **non vérifié** | 37 | les autres |

Pour les pièces non vérifiées, le développeur du 044b peut rouvrir leur page source, dans les conditions de `docs/catalogue.md`. Rien trouvé : le champ reste absent.

### Critères du 044b
- [ ] Chaque valeur a sa preuve dans la fiche ; chaque déduction est en remarque.
- [ ] Nom ou adresse qui nomme un système et champ différent : les tests échouent.
- [ ] Nombre de pièces par système, avant et après lecture des pages. Aucune autre donnée ne change.

## Contrôle 9 dans le build (044c)
La caméra et le VTX sont ceux qui assurent le rôle, comme au contrôle 7 : la pièce posée à part passe avant celle qui est intégrée. Cas lus dans cet ordre :

| Cas | Niveau | Clé |
|---|---|---|
| Caméra ou VTX non choisi | non vérifié | `cal.video.non_verifie` |
| Une seule pièce assure les deux rôles, système connu ou non | ok | `cal.video.ok_ensemble` |
| Système absent ou illisible sur l'une des deux | non vérifié | `cal.video.non_verifie` |
| Systèmes différents | **rouge** | `cal.video.different` |
| `dji` des deux côtés | non vérifié | `cal.video.non_verifie_dji` |
| Même système | ok | `cal.video.ok` |

| Clé | Texte |
|---|---|
| `cal.sujet.video` | Système vidéo |
| `cal.donnee.systeme_video` | système vidéo |
| `cal.video.ok` | Ta caméra et ton VTX sont annoncés pour le même système vidéo ({{systeme}}). Vérifie que tes lunettes le reçoivent aussi : l'appli ne les connaît pas. |
| `cal.video.ok_ensemble` | Ta caméra et ton VTX sont vendus ensemble. Vérifie que tes lunettes reçoivent leur système vidéo : l'appli ne les connaît pas. |
| `cal.video.different` | Ta caméra ({{camera}}) et ton VTX ({{vtx}}) n'utilisent pas le même système vidéo. Tu n'auras sans doute pas d'image. Choisis une caméra et un VTX du même système, que tes lunettes reçoivent aussi. |
| `cal.video.non_verifie` | Donnée manquante : système vidéo de la caméra ou du VTX. Contrôle non vérifié. Cherche-le sur leurs fiches avant d'acheter. |
| `cal.video.non_verifie_dji` | Ta caméra et ton VTX sont tous les deux DJI, mais de générations peut-être différentes. Contrôle non vérifié : vérifie sur leurs fiches qu'ils vont ensemble, et avec tes lunettes. |

`{{systeme}}`, `{{camera}}` et `{{vtx}}` sont les textes de `cal.systeme_video.*`.

### Critères du 044c
- [ ] Un test par ligne du tableau des cas, plus : caméra à part avec un VTX qui a déjà la sienne ; VTX à part avec un FC qui en intègre un.
- [ ] Aucun « ok » avec un système absent, sauf pièces vendues ensemble.
- [ ] Le rouge n'empêche ni d'enregistrer, ni de créer la fiche quad.
- [ ] Les huit autres contrôles rendent exactement les mêmes résultats.
- [ ] Résultats, comparaison et récapitulatif comptent neuf contrôles ; aucun texte ni commentaire ne dit encore huit.
- [ ] Alerte rouge entière à l'écran et à la lecture, à 320 avec la police × 2 ; captures pour le porteur.
- [ ] `docs/besoins.md` (CAL-5, n° 9), `docs/sources.md` et `docs/catalogue.md` à jour.

Pas de nouvelle maquette : mêmes composants que le type de batterie et les autres contrôles. Les captures sont validées par le porteur avant la fusion.

## Questions à l'architecte, avant le 044a
1. **Schéma** : champ dans les schémas stricts de `camera` et `vtx`, et de `fc` seulement avec `vtx` intégré. Un champ facultatif suffit-il ?
2. **Sauvegarde** : une appli plus ancienne refusera-t-elle un fichier qui contient ce champ ? Faut-il une version de format de plus, et quel message ?
3. **Saisie à la main** : réutiliser `ChoixType` avec huit choix ? Que faire pour un FC avec VTX intégré ?
4. **Fiches quad déjà créées** : leur copie des pièces n'a pas le champ. Proposition du PO : la laisser telle quelle.
5. **Neuvième contrôle** : ce qui suppose qu'il y en a huit (domaine, comparaison, écrans, tests).

## Hors périmètre
Lunettes, générations DJI, filtre par système, format d'image (4:3 ou 16:9), fréquences.
