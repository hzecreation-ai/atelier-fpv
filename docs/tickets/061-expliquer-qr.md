# 061 — Expliquer les QR codes et le scanner

- Taille : S — Écran : oui — Priorité : **avant de donner l'appli à d'autres pilotes**
- US : BAT-2, BAT-3. Dépend de : 024a, 025, 026, 057 (faits), maquette.
- Branche : `feature/061-premier-apk-retours`
- Statut : **terminé** (2026-12-26), revue + QA verte, fusionné dans `develop` en local — **Non vérifié sur appareil** : critères du Galaxy encore ouverts

## Retour du porteur (2026-12-26, premier APK installé)
« c'est quoi le scanner? », puis « j'ai pas ouvert le scanner car ya pas l'option pour l'ouvrir quand j'appuie pour ajouter une batterie ».

Il ne pouvait pas deviner que **l'appli crée le QR code**, qu'il l'imprime et le colle, puis le scanne au retour du vol.

## Constat, lu dans le code

| Endroit | Aujourd'hui |
|---|---|
| Liste vide | ni « Scanner » (057), ni un mot sur les QR codes |
| Formulaire d'ajout | rien. `bat.ajout.numero_etiquette` n'apparaît que si l'on vient d'un code scanné |
| Après une **série** | déjà dit : « Colle un QR code sur chacune… », avec « Créer la planche » |
| Après **une seule** batterie | retour à la liste avec une confirmation : rien sur les QR codes |
| Plus tard | « QR codes à imprimer », dans le menu « … » de la liste |

## Décisions (PO, 2026-12-26)

### 1. Où le dire : deux endroits
- **Liste vide** : une phrase de plus.
- **Après l'ajout d'une seule batterie** : le même écran qu'après une série, au singulier, avec l'accès aux étiquettes.
- **Rien dans le formulaire** : il est déjà long, et l'explication vient juste avant et juste après.
- **Rien de plus sur la fiche** de la batterie.

Coût accepté : un appui de plus (« Plus tard ») pour qui ajoute une batterie sans vouloir de QR code. L'ajout est rare.

### 2. Pas de scanner dans l'ajout
Une batterie neuve n'a pas encore de QR code de l'appli : il n'y a rien à scanner.

| Cas | Réponse |
|---|---|
| Étiquette collée, batterie supprimée | « Scanner » dans la liste, puis « Créer une batterie » : la nouvelle reprend le code |
| Téléphone neuf, avec une sauvegarde | Importer, dans Plus, puis Sauvegarde |
| Téléphone neuf sans sauvegarde, ou dernière batterie supprimée | Liste vide, donc pas de « Scanner ». Dès une première batterie ajoutée à la main, il apparaît et les autres étiquettes sont reprises. Seule la première demande une nouvelle étiquette. **Limite acceptée** : cas rare |
| Code du fabricant | Écarté : aucune source sur son contenu. Le scanner n'accepte que les codes de l'appli |

### 3. « Scanner un QR code » dans la liste
« Scanner » seul ne dit pas quoi viser : la batterie, son étiquette d'origine ou un code. Ailleurs, rien ne change : « Scanner la suivante » arrive après un premier scan.

**Largeur, estimée d'après les tailles du thème, pas mesurée** : à 320, il reste 212 pour le texte.

| Écran | Texte | Bouton |
|---|---|---|
| 320, police × 1 | environ 170, une ligne | 64, inchangé |
| 320, police × 2 | environ 340, deux lignes : « Scanner un / QR code » | environ 112 au lieu de 64 |

Deux lignes sont acceptées si le texte est entier et si la première batterie reste visible au-dessus. À confirmer par capture.

## Textes exacts

| Clé | Où | Texte |
|---|---|---|
| `bat.liste.vide` (remplacé) | liste vide | Ajoute ta première batterie pour compter ses cycles (un vol, puis une recharge) et suivre son état. Tu pourras ensuite imprimer un QR code à coller dessus, puis le scanner au retour du vol. |
| `bat.liste.scanner` (remplacé) | bouton fixe de la liste | Scanner un QR code |
| `bat.ajout.faite` (inchangé) | titre, après une seule batterie | Batterie {{numero}} ajoutée |
| `bat.ajout.une_suite` (nouveau) | dessous | Colle son QR code dessus pour la retrouver en la scannant. |
| `bat.ajout.creer_qr` (nouveau) | bouton principal | Créer son QR code |
| `bat.ajout.plus_tard` (inchangé) | lien | Plus tard |

Après une série : textes inchangés. Aucun texte de sécurité ne change.

## Comportement
- « Créer son QR code » ouvre « QR codes à imprimer » avec cette batterie cochée. Le pilote peut en cocher d'autres, pour ne pas imprimer une page pour un seul code.
- « Plus tard » et le retour du téléphone mènent à la liste. Cet écran remplace le bandeau de confirmation : pas les deux.
- Batterie créée depuis une étiquette scannée : elle a déjà son QR code. Retour à la liste avec la confirmation, comme aujourd'hui.

## Critères, vérifiés par des tests
- [x] Liste vide : nouveau texte, « Ajouter » seul bouton, pas de « Scanner » (057 inchangé), caméra jamais demandée.
- [x] Liste avec une batterie, en lecture ou en erreur : « Scanner un QR code », aussi pour le lecteur d'écran.
- [x] Une batterie ajoutée à la main : titre, phrase et deux actions au singulier ; titre annoncé au lecteur d'écran ; aucun bandeau.
- [x] « Créer son QR code » : cette batterie est cochée, elle seule. Le retour mène à la liste.
- [x] « Plus tard » et retour du téléphone : liste, avec une seule batterie créée.
- [x] Batterie créée depuis un code scanné : pas de proposition de QR code.
- [x] Série de deux ou plus : mêmes textes ; disposition de l'écran suivant changée (voir « Choix retenus »).
- [x] Formulaire d'ajout : aucun texte ni bouton ajouté.
- [x] Textes identiques au tableau ci-dessus et à la maquette.

## Critères, vérifiés par captures
À 412, et à 320 police × 2, nuit et terrain :
- [x] Liste vide : texte entier en défilant si besoin, « Ajouter » visible sans défiler.
- [x] Liste avec des batteries : bouton entier, sans « … », première batterie visible.
- [x] Écran après l'ajout, avec un numéro long.

## Critère, vérifié sur l'appareil
- [ ] Le porteur part d'une liste vide, ajoute une batterie, arrive à la planche, puis scanne le code imprimé ou affiché sur un autre écran, **sans explication**. Noter où il hésite.

## Maquette, avant le code
- **À faire** : liste vide, bouton de la liste (dont 320 en police × 2), écran après une seule batterie.
- **À mettre à jour** : `docs/design/maquettes-024-028.md` (§ de l'ajout : « Pour une seule batterie : retour à la liste » n'est plus vrai, et ses textes) et `docs/design/identite.md` (texte du bouton, l. 385).
- Le porteur valide le nouveau nom du bouton : « Scanner » était dans les planches validées.

## Hors périmètre
Lire les codes des fabricants ; imprimer depuis la fiche ; visite guidée au premier lancement ; entrée « QR code » du glossaire.

## Ajout du chef de projet (2026-12-26)
Le porteur, une batterie déjà enregistrée, a demandé : « et le code qr de la batterie ajouté, va être généré comment ? ». L'écran après l'ajout ne suffit donc pas : après « Plus tard », ou pour une batterie ancienne, le seul accès reste le menu « … » de la liste.
- [x] Depuis la fiche d'une batterie, un accès au QR code de cette batterie, dans le menu « … » de la fiche, sans rien ajouter à l'écran. Il ouvre la liste à imprimer avec cette seule batterie cochée. Absent pour une batterie gonflée, retirée ou à l'état illisible, comme au 025.

## Choix retenus après la maquette (chef de projet, 2026-12-26)
- « Imprimer son QR code » dans le menu de la fiche : retenu.
- L'écran après une série prend la même disposition que celui d'une seule batterie, avec les mêmes textes qu'aujourd'hui. Cela remplace « Série de deux ou plus : rien ne change », pour la disposition seulement.
- Planche envoyée au porteur ; à confirmer sur l'appareil.

## Réalisation (2026-12-26)
- **Textes** : ceux du tableau, plus `bat.fiche.imprimer_qr` (« Imprimer son QR code », maquette §8.3).
- **« QR code » insécable** : une règle de plus dans `src/i18n/insecables.ts`, donc dans tous les textes de l'appli. `fr.json` garde des espaces simples.
- **Après l'ajout** : `AjoutFait.tsx` remplace `SerieFaite.tsx`, pour une batterie ou une série. Batterie créée depuis un code scanné : inchangé.
- **Double appui** : les deux boutons ignorent la première seconde. C'est la règle du panneau des rappels, sortie dans `usePremiereSeconde.ts` et partagée avec lui, sans changement pour lui. Le retour du téléphone répond tout de suite.
- **Menu de la fiche** : « Imprimer son QR code » en premier, pour une batterie bonne ou à surveiller. Une saisie de cycle en cours est enregistrée avant de partir.
- **« QR codes à imprimer »** : ouvert depuis une fiche, son bouton de retour dit « Retour » et non « Batteries », puisqu'il ramène à la fiche.
- Trois états ajoutés à `tests/jeux/ecrans.ts`. `docs/tickets/012-coquille.md` suit le nouveau texte de la liste vide : un test compare les deux.

### Comment tester
`npx jest tests/ui/expliquer-qr tests/ui/planche-qr tests/ui/mes-batteries tests/ui/scanner tests/ui/double-appui src/i18n`.

Contre-épreuve : quinze défauts introduits un par un, treize détectés. Les deux autres : un garde contre deux retours de suite, inutile, a été retiré ; le numéro insécable du titre a maintenant son test.

Captures dans un navigateur, regardées à 412 et à 320 × 640 police × 2, nuit et terrain : rien de coupé, « QR code » jamais séparé. À 320, « Scanner un QR code » tient sur deux lignes, et le numéro, les caractéristiques et l'état de la première batterie restent visibles. « Ajouter » de la liste vide garde sa hauteur de 56.

Types et lint verts. `tests/ui` : 2 137 tests verts sur 2 145. `src`, textes, outillage, QR et rappels : 3 106 verts.

**Les huit échecs ne viennent pas du ticket** : `charge-rappels` et `charge-rappels-revue`, lancés après 21 h (`HEURE_LIMITE_RAPPEL_STOCKAGE`), attendent « 2 jours » quand le rappel, reporté au lendemain, en annonce 3. Mêmes échecs sur `develop` à la même heure ; 108 sur 108 avec l'horloge à 15 h. Ces tests devraient fixer leur heure : à corriger à part.

Suite complète d'un seul tenant et construction non lancées (QA).

## Revue + QA (2026-12-26)

**Verdict : vert.** Aucun défaut bloquant ni important.

**Vérifié**
- **Ajout** : une batterie, une série, trois ajouts à la suite. Double appui et retours du téléphone pendant une écriture lente, écriture en panne puis nouvel essai, deux retours au même instant, retour depuis le formulaire, l'écran suivant, la planche et l'aperçu : une seule écriture, rien en double, rien de perdu. Le brouillon est effacé, le formulaire rouvert propose le numéro suivant.
- **Batterie créée depuis un code scanné** : inchangé, pas de proposition de QR code.
- **« Imprimer son QR code »** : suivi jusqu'au PDF, décodé : son code et son numéro, aucun autre. Absent si elle est gonflée ou retirée ; état illisible : l'écran « État » s'ouvre, sans menu. Si l'état change menu ouvert : l'action disparaît dès que la fiche est relue. Pas encore relue : la planche ne propose pas la batterie, même devenue illisible ou supprimée, et « Voir la planche » est désactivé si rien n'est coché.
- **`usePremiereSeconde`** : même calcul que dans l'ancien panneau des rappels ; ses tests passent sans changement. Retour du téléphone immédiat dans les deux cas.
- **Espace insécable** : ajoutée aux textes de l'appli seulement. Un numéro « QR code 1 » tapé par le pilote reste tel quel en base, dans l'annonce et sous son code imprimé ; le nom du PDF est fixe. Elle figure dans le titre imprimé en haut de la planche, comme déjà celle de « 50 mm » : sans effet visible. Pour le lecteur d'écran, même signe que dans les autres textes depuis BUG-012 ; pas écouté sur un téléphone.
- **États inscrits et audités** : « une ajoutée », « série ajoutée » et « retirée, menu », dans `tests/jeux/ecrans.ts`.
- **Captures refaites** dans un autre navigateur, avec les couleurs du thème : 9 vues, à 412 et à 320 police × 2, nuit et terrain. Nuit regardée en entier, terrain sur les écrans principaux. Rien de coupé, « QR code » jamais séparé, première batterie reconnaissable au-dessus du bouton.

| N° | Classe | Remarque |
|---|---|---|
| 1 | mineur | À 320 police × 2, un numéro long comme « FREESTYLE-6S-12 » passe à la ligne avant « 12 » : il est plus large que l'écran. Rien n'est perdu. Rien à faire |
| 2 | mineur | « Hors périmètre » cite encore « imprimer depuis la fiche », ajouté ensuite par le chef de projet. L'ajout l'emporte |

**Contre-épreuves** : treize défauts introduits un par un, code restauré ensuite. Douze détectés, dont la double écriture, la question d'abandon pendant l'écriture (après renfort du test), le brouillon gardé, l'action proposée à une gonflée, la première seconde supprimée (écran d'ajout et rappels).
Les deux du développeur, rejouées : le numéro sécable du titre est bien détecté ; le garde contre deux retours de suite était bien inutile, l'action jouée deux fois mène toujours à la liste (c'est le treizième, sans effet à détecter).

**Tests lancés après 21 h (hors ticket, commit à part)** : `charge-rappels` et `charge-rappels-revue` partent maintenant de 15 h. L'appli ne se trompe pas : une batterie chargée après 21 h est rappelée un jour plus tard, à 18 h (`docs/besoins.md`, 027), et la durée citée compte les jours du calendrier, donc 3 au lieu de 2 ; `src/domaine/batteries/rappels.test.ts` le vérifie déjà. Pas de bug. Autres tests d'écran et de rappels rejoués avec l'horloge à 23 h 36, et ceux des rappels et des batteries juste après minuit : aucun autre ne dépend de l'heure.

**Tests** : 9 642 verts sur 9 642, 256 fichiers, en douze parts, lancés après 21 h ; dont 18 ajoutés (`tests/ui/expliquer-qr-revue.test.tsx`). Types, lint, expo-doctor (20 sur 20), construction Android et iPhone, licences : verts.

**Non vérifié** : sur appareil, dont le parcours complet du porteur, du QR code imprimé au scan, la lecture par TalkBack et l'impression réelle.
