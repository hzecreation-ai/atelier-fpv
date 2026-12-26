# 011 — Format de sauvegarde (pur)

- Taille : M — Écran : non
- US : SAV-1, SAV-2 (partie logique). Dépend de : 009.
- Branche : `feature/011-format-sauvegarde`
- Statut : **terminé** (2026-12-25), revue + QA verte ; I1 et M1 à régler avant le 031 (BUG-004)
- Réalisé en local sans dépôt distant, sur décision du porteur du 2026-12-25 ; CI non exécutée.

## But
Construire le fichier de sauvegarde à partir de la base, et le réimporter sans jamais abîmer les données en place (architecture §7, ADR 0006). L'écran, le partage et l'accès aux fichiers sont le ticket 031.

## Critères d'acceptation
- [x] Le fichier contient les 12 tables ; une table ou une colonne oubliée fait échouer un test.
- [x] Aller-retour : base remplie dans toutes les tables → fichier → base vide → bases identiques, ordre des lignes compris.
- [x] Lecture et tri complets avant toute écriture ; chaque refus donne une clé de texte.
- [x] Fichier lisible mais abîmé : le reste est importable, et les manques sont rendus avant la confirmation (réponse 2 du PO).
- [x] Import = remplacement complet, dans une seule transaction : une erreur au milieu laisse la base intacte.
- [x] Version plus récente refusée, version plus ancienne convertie par des fonctions pures.
- [x] Fichiers hostiles refusés : JSON tronqué, trop gros, trop imbriqué, version inconnue, clés en double, `__proto__`, nombre infini. Mauvais type, identifiant en double ou renvoi vers une ligne absente : ligne ou champ écarté et noté.
- [x] État de batterie inconnu ou `code` non valable : batterie écartée, avec son historique, et nommée ; jamais reclassée.
- [x] À l'export, toute donnée illisible est signalée, jamais omise en silence.
- [x] La batterie importée est identique à l'originale, marque « chargée » et événements compris.

## Réalisation (2026-12-25)

### Fichiers
- `src/sauvegarde/export.ts` : `exporterSauvegarde(depots, options)` rend `{ nomFichier, contenu, manques }`.
- `src/sauvegarde/import.ts` : `analyserSauvegarde(texte)` (pur, sans la base) rend un refus, ou `{ sauvegarde, dejaNotes, trouves }` ; puis `importerSauvegarde(depots, analyse, { cheminsPhotos, maintenant })`. La confirmation du pilote se place entre les deux.
- `src/sauvegarde/tri.ts` : tri des données abîmées, le même à l'export et à l'import.
- `src/sauvegarde/format.ts` (schémas zod, renvois, unicités), `controle.ts` (contrôles communs à l'export et à l'import), `migrations.ts` (conversions de format, aucune pour l'instant).
- `src/donnees/depots/sauvegarde.ts` : nouveau dépôt, `lireTout` et `remplacerTout`. **Ajout dans `src/donnees`**, avec deux lignes dans `depots/index.ts` ; aucun dépôt existant modifié.
- `src/i18n/fr.json` : 4 textes `sauvegarde.refus.*` et `sauvegarde.export.trop_gros`. Les textes des manques sont à ajouter au 031, avec l'écran.
- Tests : `tests/sauvegarde/`, `tests/jeux/atelier.ts`.

### Choix
- **Lecture directe des tables, par `rowid`**, sans passer par les listes des autres dépôts : l'ordre d'enregistrement est gardé et rien n'est recalculé à l'import (`chargee_depuis`, `modifie_le`).
- **Données abîmées** : un champ facultatif abîmé est vidé, sinon la ligne est écartée avec celles qui en dépendent. Chaque cas est dans les manques. Une pièce perso aux caractéristiques illisibles garde son nom, son poids et son prix. Depuis BUG-013, une pièce de quad à la copie illisible garde sa ligne, avec une copie vide : le poids du quad manque. Depuis BUG-014, elle reste aussi quand sa pièce de « Mes pièces » est absente ou écartée : sa copie suffit. Une pièce de build, sans copie, est toujours écartée.
- L'export relit son propre fichier et échoue s'il est refusé, si un nouveau manque apparaît ou si les manques notés ne se relisent pas à l'identique.
- Un champ inconnu dans une ligne est retiré et noté avec le champ « ? » : son nom vient du fichier, il n'est pas repris. Même « ? » pour une ligne qui n'est pas un objet. Une entrée abîmée de `manques` a `table`, `id` et `nom` à `null`.
- Doublon (identifiant, code de batterie, rôle, réglage) : la première ligne est gardée, les suivantes sont écartées et notées. Exception depuis BUG-004 : des batteries en double aux états différents ou illisibles sont toutes écartées.
- Quand une photo est absente, `photo_chemin` est vidé dans le fichier. À l'import, un chemin sans photo est donc une photo perdue depuis, et compte comme un manque trouvé.
- Photos à l'export : une photo qui ne tient pas est sautée, les suivantes sont essayées.
- **Chemin des photos** : celui du fichier vient de l'autre téléphone (ou d'un fichier piégé), il n'est jamais repris. L'appelant range les photos avant l'import et donne leurs chemins ; une photo oubliée est une erreur.
- Une pièce du catalogue inconnue est acceptée : le fichier peut venir d'un catalogue plus récent.
- Les instantanés des quads ne sont contrôlés que sur leurs champs communs, pour qu'un ancien instantané ne bloque jamais une sauvegarde.
- **Règle pour la suite** : une modification des tables ou de `schemasCaracteristiques` qui refuserait une ancienne sauvegarde demande une nouvelle version de format et sa conversion. `tests/sauvegarde/reference-v1.json` le vérifie, dans la limite des données qu'il contient ; ne jamais le régénérer (`"manques": []` ajouté à la main le 2026-12-25, avant toute diffusion).

### Remarques de la revue du 009
- M1 : toutes les opérations de l'import sont attendues, dans une seule transaction.
- M2 : `code`, `etat` et `archive` validés avant écriture. M3 : `NaN` et infinis refusés à l'import, vidés ou écartés et notés à l'export. M7 : ordre conservé.
- M4, M5, M6 : hors de ce ticket.

### Comment tester
`npx jest tests/sauvegarde`, puis `npm run verifier`.

### Résultats (Windows)
Après les réponses du PO :
- `npm run verifier` passe entièrement : types et lint 0 erreur, **35 suites, 867 tests verts** dont 152 pour ce ticket, `expo-doctor` 20/20. 100 % des lignes de `src/sauvegarde` et du nouveau dépôt.
- 12 contre-épreuves (manques non notés, état reclassé, date de dernière sauvegarde, priorité et coût des photos, relecture, transaction…), toutes détectées ; code restauré. 11 autres sur la première version.
- Mesure de la première version, non refaite : fichier de 15 Mo (100 photos, 10 000 cycles), sur PC avec sql.js, moins de 0,3 s par étape.

## À la fusion du 035
Essayé le 2026-12-25 dans une copie jetable du 035 (dae330f) avec la première version de ce ticket (non refait depuis ; le dépôt de sauvegarde n'a pas changé) : types sans erreur, 270 tests de `tests/sauvegarde` et `tests/donnees` verts. Aucun ajustement de code attendu.
- Les nouvelles formes de `batteries.lister()`, `batteriesDuQuad()`, `cycles.lister()` et `listerEvenements()` n'ont pas d'effet : l'export ne les utilise pas. Une batterie à l'état inconnu est déjà notée.
- Relancer `tests/sauvegarde` après la fusion : le test « +1 » puis « -1 » après import n'éprouve vraiment les dépôts qu'avec le 035. Avant, « +1 » ne touche pas à la marque.
- Conflits possibles seulement dans `docs/tests.md`.

## À confirmer par le PO
Questions posées sur la première version, tranchées le 2026-12-25 : la section suivante fait foi, et le code la suit.
1. **Textes** `sauvegarde.refus.*` de `fr.json` : proposés ici, aucun n'était fixé. Les deux derniers affichent le nom technique de la table et du champ (« batteries, ligne 2, champ code »).
2. Un fichier avec **une seule** donnée non valable est refusé en entier, y compris pour une photo abîmée : jamais d'import partiel.
3. Export d'une base abîmée : le fichier est produit, et l'écran 031 devra dire ce qui manque. Le fichier lui-même ne note pas qu'il est incomplet ; l'ajouter plus tard demanderait une version 2 du format.
4. Les réglages sont remplacés aussi, dont la date de dernière sauvegarde.
5. Taille maximale : 50 millions de caractères, soit environ 350 quads avec photo. Au-delà, l'export échoue.

## Réponses du PO (2026-12-25)

Choix du projet [P]. SAV-1 et SAV-2 sont complétés dans `docs/besoins.md`. Les réponses 2, 3, 4, 5 et 6 changent le code : **à faire dans ce ticket, avant la fusion**. Elles remplacent ce que disent les critères et les choix ci-dessus (refus d'un état inconnu, « jamais d'import partiel »).

### 1. Textes de refus
Il n'en reste que quatre. `etat_inconnu` et `donnee_invalide` sont supprimés (réponse 2). Aucun nom de table ni de champ n'est jamais affiché.

| Clé | Texte exact |
|---|---|
| `sauvegarde.refus.trop_gros` | Ce fichier est trop gros pour que l'appli puisse le lire. Tes données n'ont pas changé. |
| `sauvegarde.refus.illisible` | Ce fichier est abîmé ou incomplet : l'appli ne peut pas le lire. Si tu as une autre copie de ta sauvegarde, essaie-la. Tes données n'ont pas changé. |
| `sauvegarde.refus.autre_appli` | Ce fichier n'est pas une sauvegarde d'Atelier FPV. Choisis un fichier dont le nom contient « atelierfpv ». Tes données n'ont pas changé. |
| `sauvegarde.refus.version_recente` | Cette sauvegarde vient d'une version plus récente de l'appli. Mets l'appli à jour, puis réessaie. Tes données n'ont pas changé. |

### 2. Donnée abîmée : importer le reste, en le disant
Un pilote qui a perdu son téléphone n'a souvent que ce fichier : une seule valeur abîmée ne doit pas lui faire perdre tout son atelier.
- **Refus total** seulement si le fichier n'est pas lisible dans son ensemble : JSON tronqué, autre appli, version plus récente, trop gros, clés en double, `__proto__`, nombre infini, imbrication démesurée, enveloppe ou table absente, conversion de version impossible. Aussi (`illisible`) si le fichier contenait des lignes et qu'aucune n'est gardée.
- **Sinon, même tri qu'à l'export** : champ facultatif abîmé → vidé ; ligne sans laquelle on ne peut pas faire → écartée, avec celles qui en dépendent. Rien n'est deviné ni corrigé.
- **Photo abîmée** : le quad est gardé sans photo. Photo sans quad : ignorée.
- **État de batterie inconnu** : la batterie est écartée, avec son historique, et signalée par son numéro. On ne lui donne jamais un autre état : « Bonne » ou « À surveiller » pourrait faire recharger une batterie gonflée.
- **`chargee_depuis` illisible** : vidé et signalé avec un texte à part, car la batterie n'aurait plus de rappel.
- `analyserSauvegarde` rend la liste des manques avec la sauvegarde. Le pilote la lit **avant** de confirmer ; sans confirmation, rien n'est écrit. L'écriture reste en une seule transaction.
- L'export relit toujours son fichier et n'accepte que **zéro nouveau manque** à la relecture : sinon ce contrôle ne prouverait plus rien.

### 3. Fichier incomplet : le noter dedans, dès la version 1
Oui. Champ `manques` obligatoire à la racine, liste vide si tout y est. Il remplace `signalements` et `photosAbsentes` par une seule liste :

`{ "table": "batteries", "id": "…", "nom": "B-07", "champ": "etat", "effet": "ligne_ecartee" }`

- `nom` : numéro de la batterie, ou nom du quad, du build ou de la pièce ; pour une ligne d'historique, de cycle ou de pièce montée, celui de son parent ; `null` s'il est illisible. 100 caractères au plus.
- Photo absente : `table` « quads », `champ` « photo », `effet` « champ_vide ».
- À l'import, l'analyse rend séparément les manques **déjà notés** dans le fichier et ceux **trouvés à la lecture**.
- Une entrée abîmée de `manques` ne fait pas refuser le fichier : elle compte comme un manque sans nom.
- `reference-v1.json` : ajouter `"manques": []` à la main. **Seule exception** à la règle « ne jamais le régénérer », possible car aucun fichier n'a encore été diffusé.

### 4. Réglages
- Remplacés aussi : confirmé pour `jours_rappel_stockage` et `rappel_sauvegarde`.
- **Corrigé pour `derniere_sauvegarde`** : la valeur du fichier est celle de la sauvegarde d'avant, donc fausse. Après l'import, elle vaut la date `exporteLe` du fichier, ou l'heure de l'import si `exporteLe` est dans le futur. S'il y a le moindre manque, déjà noté ou trouvé, elle est **effacée** : le pilote doit refaire une sauvegarde. Effacée aussi si l'import a gardé l'état d'une batterie de ce téléphone (PO, 2026-12-25, ticket 031b) : le fichier ne le contient pas.

### 5. Taille
- 50 millions de caractères : confirmé, à vérifier sur appareil au 031.
- **Corrigé à l'export : une base trop grosse ne doit pas empêcher de sauvegarder.** Les données passent d'abord, puis les photos, quads non archivés d'abord et modifiés le plus récemment d'abord, tant que le fichier tient. Les autres photos vont dans `manques`.
- Si les données seules dépassent la limite, l'export échoue avec `sauvegarde.export.trop_gros` : « Sauvegarde impossible : tes données dépassent la taille maximale du fichier. Rien n'a été effacé. »

### 6. Nom du fichier
Date et heure **du téléphone** : `atelier-fpv-2026-12-25-2115.atelierfpv.json`. L'heure évite qu'une deuxième sauvegarde du jour en remplace une meilleure. L'appelant donne ce moment local en option ; `exporteLe` reste en UTC. Architecture §7 et ADR 0006 à mettre à jour (nom, `manques`, import partiel).

### À tester
| Cas | Attendu |
|---|---|
| Fichier avec une photo abîmée | import possible, quad sans photo, 1 manque |
| Batterie B-07 à l'état « Gonflée » au lieu de `gonflee` | B-07, ses cycles et ses événements écartés, les autres batteries intactes, B-07 nommée |
| Poids d'un quad illisible | quad gardé, poids vide, 1 manque |
| `chargee_depuis` illisible | batterie gardée, champ vide, 1 manque |
| Quad écarté | ses pièces, son historique et ses liens écartés ; les cycles de ses batteries gardés, sans quad |
| Toutes les lignes abîmées | refus `illisible` |
| Sauvegarde vide mais valable | acceptée, aucun manque |
| Export incomplet puis import | les mêmes manques, « déjà notés » |
| `exporteLe` dans le futur | `derniere_sauvegarde` = heure de l'import |
| Import avec un manque, ou avec un état gardé (031b) | `derniere_sauvegarde` effacée |
| Photos au-delà de la limite | fichier produit avec toutes les données, photos restantes dans `manques` |
| Export le 26 à 0 h 30, heure de Paris | nom daté du 26 |

## Pour le ticket 031
- Vérifier la taille du fichier (`TAILLE_MAX`) avant de le lire.
- Donner `momentLocal` avec `fuseauDuTelephone.versLocal`, pris au même instant qu'`exporteLe`.
- Après un export réussi, écrire `derniere_sauvegarde`.
- Une photo que le téléphone n'arrive pas à ranger (`null` dans `cheminsPhotos`) n'est pas un manque du fichier : à dire à part.
- Ne pas filtrer les fichiers sur leur extension : un partage peut les renommer.
- Conseiller d'exporter avant d'importer si le téléphone contient déjà des données (architecture, risques).
- Afficher les manques, après l'export comme avant la confirmation de l'import. Au-delà de 10 lignes, les 10 premières puis `sauvegarde.manque.autres`. Une ligne par quad ou batterie, pas une par cycle. Les batteries d'abord.
- Replanifier les rappels de stockage après un import.

Textes exacts (PO, 2026-12-25) :

| Clé | Où | Texte |
|---|---|---|
| `sauvegarde.export.incomplet` | après l'export | Ta sauvegarde est créée, mais elle est incomplète. Il y manque : |
| `sauvegarde.import.abime` | avant la confirmation, manques trouvés à la lecture | Une partie de ce fichier est abîmée. L'appli peut importer le reste. Il manquera : |
| `sauvegarde.import.deja_incomplet` | avant la confirmation, manques déjà notés | Cette sauvegarde était déjà incomplète quand tu l'as créée. Il y manque : |
| `sauvegarde.import.autre_copie` | sous l'une de ces deux listes | Si tu as une autre copie de ta sauvegarde, regarde d'abord si elle est complète. |
| `sauvegarde.import.bouton_reste` | bouton, à la place de « Importer » | Importer le reste |
| `sauvegarde.manque.batterie` | batterie écartée | Batterie {nom}, avec son historique. Avant de la recréer, vérifie son état : si elle est gonflée, ne la recharge pas. |
| `sauvegarde.manque.charge` | `chargee_depuis` vidé | Batterie {nom} : l'appli ne sait plus si elle est chargée. Vérifie-la, et marque-la chargée si c'est le cas. |
| `sauvegarde.manque.batterie_double` | batterie en double sans conflit d'état : une ligne est gardée (BUG-004) | Batterie {nom} : elle était en double dans le fichier, une seule est gardée. Vérifie sa fiche et son état. |
| `sauvegarde.manque.historique_batterie` | cycle ou événement écarté | Batterie {nom} : une partie de l'historique. Son nombre de cycles peut être trop bas, et l'appli peut se tromper en la disant chargée ou non. Vérifie sa tension, puis marque-la chargée ou mise en stockage. |
| `sauvegarde.manque.mesure_batterie` | mesure de résistance interne écartée | Batterie {nom} : une partie des mesures de résistance interne. |
| `sauvegarde.manque.quad` | quad écarté | Quad {nom}, avec ses pièces et son historique. |
| `sauvegarde.manque.pieces_quad` | pièce montée ou historique écarté, ou copie d'une pièce montée vidée (BUG-013) | Quad {nom} : une partie des pièces ou de l'historique. Son poids et son prix peuvent être faux. |
| `sauvegarde.manque.photo` | photo | Quad {nom} : la photo. |
| `sauvegarde.manque.build` | build écarté | Build {nom}. |
| `sauvegarde.manque.pieces_build` | pièce d'un build écartée | Build {nom} : une partie des pièces. Ses résultats peuvent être faux. |
| `sauvegarde.manque.piece` | pièce ajoutée écartée | Pièce {nom}. |
| `sauvegarde.manque.champ` | autre champ vidé | {nom} : une information. |
| `sauvegarde.manque.reglage` | réglage écarté | Un réglage de l'appli, remis à sa valeur de départ. |
| `sauvegarde.manque.sans_nom` | à la place de {nom} | sans nom |
| `sauvegarde.manque.autres` | fin de liste | et {n} autre / et {n} autres |

**M4 de la revue, tranché par le PO (2026-12-25) [P]** : le texte `historique_batterie` ci-dessus est complété. Juste après l'import, la marque « chargée » est celle du fichier ; c'est un « -1 » fait plus tard qui peut la remettre ou la perdre à tort, car il la recalcule d'après un historique incomplet. Un nouveau marquage par le pilote suffit à la rendre fiable : le texte le demande. Pas de changement de code.

Choix de la ligne pour une batterie :
- ligne écartée, et son identifiant est absent des batteries gardées → `batterie` ; présent → `batterie_double` ;
- une seule ligne par batterie, la première qui s'applique : `batterie`, `historique_batterie`, `charge`, `batterie_double`, `mesure_batterie`, `champ`.

## Non vérifié
- **Non vérifié sur appareil** : `expo-sqlite` réel, durée et mémoire d'un gros fichier sur téléphone ; à essayer avec le 031.
- CI non exécutée. Conditions d'affichage : sans objet.

## Revue + QA (2026-12-25)

**Verdict : vert.** Aucun point bloquant pour la fusion : aucune perte silencieuse trouvée. **I1 est à régler avant 031** (rien n'appelle encore l'import). Relu : `feature/011-format-sauvegarde` avec `develop` à jour (cfc1433), passe faite sur `qa/011-format-sauvegarde`. Code de production non modifié.

### Commandes (Windows)
- Types et lint : 0 erreur. `expo-doctor` : 20/20. Export Android et iOS : réussi, dossier supprimé.
- Tests : **42 suites, 1 089 tests verts**, 10 désactivés (BUG-002, BUG-003) ; 1 064 avant la passe, 25 ajoutés dans `tests/sauvegarde/revue-robustesse.test.ts`, dont 3 `it.failing` (I1, M1).
- Couverture : 100 % des lignes de `src/sauvegarde` et du dépôt de sauvegarde.

### Critères d'acceptation et réponses du PO
1. [x] 12 tables, toutes les colonnes ; colonne renommée ou table absente : échec.
2. [x] Aller-retour : 150 bases au hasard (graine fixe), remplies en SQL direct, identiques ligne à ligne et dans l'ordre. Puis 8 actions par base (« +1 », « -1 », « chargée », « stockage ») des deux côtés : mêmes tables et mêmes rappels à chaque pas.
3. [x] Tri avant écriture : `analyserSauvegarde` ne reçoit pas la base. Quatre refus, textes conformes à la réponse 1.
4. [x] Fichier abîmé : **chaque champ de chaque ligne** du fichier de référence avec 24 valeurs, et 500 fichiers à plusieurs défauts. Comparaison écrite à part : toute différence est notée, rien n'est remplacé par une autre valeur, aucun lien orphelin, et la base accepte toujours le reste.
5. [x] Tout ou rien : panne à chacune des étapes de l'import, de l'ouverture à la validation : base intacte. Aucune opération ne passe par la base globale, à l'import comme à l'export.
6. [x] Versions récente et ancienne. 7. [x] Fichiers hostiles, dont 1 million de niveaux, SQL dans les noms de table et de champ, photo de 40 millions de caractères.
8. [x] État inconnu : batterie écartée et nommée, avec son historique (sauf doublon, voir I1).
9. [x] Export d'une base abîmée : manques notés, relus à l'identique. 10. [x] Marque « chargée » et événements.
11. [x] Réglages, `derniere_sauvegarde`, `manques` obligatoire, données avant photos : conformes aux réponses 3 à 5.
12. [x] Nom du fichier : 12 instants, changements d'heure compris, comparés à `Intl` sous 6 fuseaux (Los Angeles, Inde, Kiritimati, UTC, Paris, Lord Howe).

Rien hors périmètre dans le diff.

### Contre-épreuves
**27 sur 27 détectées**, une par une, code restauré (`git diff` de `src` vide) : manques non notés (4), état reclassé, cascade, unicité, ordre, transaction (3), réglages (2), chemin de photo, clé en double, version, `__proto__`, profondeur, `manques` facultatif, nom, photos (2), format modifié (3), schéma plus large que la base.

### Choix du développeur
- **Doublon, première ligne gardée** : peut tromper le pilote pour une batterie, voir I1. Sans danger pour les autres tables.
- **Champ inconnu retiré, noté « ? »** : ne trompe pas, le pilote est averti.
- **Photo trop grosse sautée** : ne trompe pas, elle est dans les manques.

### Remarques
**Bloquant** : aucune.

**Important, non bloquant** :
- **I1 — batterie en double avec deux états (sécurité).** Même identifiant (ou même code) deux fois, « bonne » puis « gonflee » : la batterie reste « bonne », et la ligne « gonflee » est écartée. De même, un état illisible suivi d'un doublon « bonne » donne « bonne ». Le manque est noté, mais il annonce comme absente une batterie que l'appli montre « bonne ». Il faut un fichier modifié à la main ou mal fusionné, donc rare. Correction proposée, à confirmer par le PO : si deux lignes de batterie ont le même identifiant ou le même code et des états différents, les écarter toutes, avec leur historique. Deux tests `it.failing` prêts.

**Mineur** :
- **M1 — identifiant `__proto__`** (fichier piégé) : accepté à l'import, puis tout export avec une photo de ce quad échoue. Correction : refuser cet identifiant dans le schéma `id` de `format.ts`. Test `it.failing` prêt.
- **M2 — ce que le format ne peut pas voir** : une valeur changée mais plausible, une ligne effacée dont rien ne dépend, une photo coupée proprement. Une empreinte du contenu les détecterait ; gratuit à ajouter tant qu'aucun fichier n'est diffusé, une version 2 ensuite. À trancher par l'architecte.
- **M3 — caractéristiques des instantanés non contrôlées** (choix noté plus haut) : l'import ne remplace donc pas la correction de BUG-003.
- **M4 — cycle ou événement écarté** : un « -1 » fait après l'import peut remettre ou perdre à tort la marque « chargée ». Le texte `sauvegarde.manque.historique_batterie` ne parle que du nombre de cycles : à compléter par le PO avant 031.
- `reference-v1.json` contient toutes les tables, mais 2 catégories sur 9 et 2 états sur 4. Les autres valeurs de la version 1 sont figées dans `revue-robustesse.test.ts`.

### Non vérifié
- **Non vérifié sur appareil** : `expo-sqlite` et moteur Hermes réels, durée et mémoire d'un gros fichier. À faire avec 031.
- CI non exécutée (pas de dépôt distant). Thème, police, petit écran : sans objet.
